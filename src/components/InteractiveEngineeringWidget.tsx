import { useState, useMemo } from 'react';
import {
  Calculator,
  Cpu,
  AlertTriangle,
  CheckCircle2,
  AlertOctagon,
  RotateCcw,
  ArrowRight,
  Sliders,
} from 'lucide-react';
import { telemetryPresets } from '../data/engineeringData.ts';
import { PreviewAppId, TelemetrySample } from '../types.ts';

interface InteractiveEngineeringWidgetProps {
  onOpenPreview: (appId: PreviewAppId) => void;
}

export function InteractiveEngineeringWidget({ onOpenPreview }: InteractiveEngineeringWidgetProps) {
  const [activeTab, setActiveTab] = useState<'calc' | 'telemetry'>('calc');

  // Calculator states
  const [flowRate, setFlowRate] = useState<number>(95); // m3/day
  const [dynLevel, setDynLevel] = useState<number>(1450); // m
  const [bufPressure, setBufPressure] = useState<number>(16); // atm
  const [density, setDensity] = useState<number>(930); // kg/m3
  const [frequency, setFrequency] = useState<number>(50); // Hz
  const [casingId, setCasingId] = useState<number>(130); // mm (146mm casing inner ~130mm)

  // Telemetry simulation state
  const [selectedPresetId, setSelectedPresetId] = useState<string>('well-214');

  const selectedWell: TelemetrySample = useMemo(() => {
    return telemetryPresets.find((p) => p.id === selectedPresetId) || telemetryPresets[0];
  }, [selectedPresetId]);

  // Engineering hydraulic & motor cooling calculations
  const calcResults = useMemo(() => {
    // Friction loss estimate in tubing 73mm
    const frictionAtQ = (q: number) => 0.00028 * Math.pow(Math.max(q, 1), 1.85) * (dynLevel / 100);
    // Pressure head from buffer pressure
    const bufferHead = (bufPressure * 100000) / (density * 9.81);
    const staticHead = dynLevel + bufferHead;

    // Scaled flow & required head at chosen frequency
    const freqRatio = frequency / 50;
    const scaledFlow = Math.round(flowRate * freqRatio);
    const frictionHead = Math.round(frictionAtQ(scaledFlow));
    const totalHead = Math.round(staticHead + frictionHead);

    // Hydraulic & shaft power
    const qM3s = scaledFlow / 86400;
    const hydPowerKw = (density * 9.81 * qM3s * totalHead) / 1000;
    const pumpEff = 0.62;
    const shaftPowerKw = hydPowerKw / pumpEff;
    const recommendedMotorKw = Math.max(16, Math.ceil((shaftPowerKw * 1.25) / 5) * 5);

    // Recommended pump series & motor OD
    let pumpSeries = 'Габарит 5 (ЭЦН5, Ø 92 мм)';
    let motorOd = 103;
    if (scaledFlow > 135) {
      pumpSeries = 'Габарит 5А (ЭЦН5А, Ø 103 мм)';
      motorOd = 117;
    } else if (scaledFlow < 40) {
      pumpSeries = 'Габарит 3 / 5 малодебитный (Ø 81–92 мм)';
      motorOd = 103;
    }

    // Motor cooling velocity in annular space: v = Q / A_annulus
    const rCasingM = casingId / 2000;
    const rMotorM = motorOd / 2000;
    const annulusAreaM2 = Math.max(0.0005, Math.PI * (rCasingM * rCasingM - rMotorM * rMotorM));
    const coolingVelocity = qM3s / annulusAreaM2;
    const isCoolingOk = coolingVelocity >= 0.1;

    // Specific energy consumption (kWh/m3)
    const motorEff = 0.85;
    const cableEff = 0.94;
    const totalElectricKw = shaftPowerKw / (motorEff * cableEff);
    const specificEnergy = scaledFlow > 0 ? (totalElectricKw * 24) / scaledFlow : 0;

    // Generate Q-H curve points for live SVG chart
    const qMax = Math.max(220, Math.round(flowRate * 1.8));
    // Synthetic pump curve passing through operating point (scaledFlow, totalHead) at current frequency
    // At 50Hz, nominal Q0 = flowRate, H0 = totalHead / freqRatio^2
    const hShutoff50 = (totalHead / (freqRatio * freqRatio)) * 1.28;
    const hMax = Math.max(2600, Math.ceil((Math.max(hShutoff50 * freqRatio * freqRatio, totalHead) * 1.15) / 200) * 200);

    const pumpAtFreq = (q: number, f: number) => {
      const fr = f / 50;
      const qN = q / fr;
      const coeff = (hShutoff50 - totalHead / (freqRatio * freqRatio)) / Math.pow(Math.max(flowRate, 1), 1.85);
      const h50 = hShutoff50 - coeff * Math.pow(Math.max(qN, 0), 1.85);
      return Math.max(0, h50 * fr * fr);
    };

    const steps = 24;
    const tdhPoints: { q: number; h: number }[] = [];
    const pump50Points: { q: number; h: number }[] = [];
    const pumpActivePoints: { q: number; h: number }[] = [];

    for (let i = 0; i <= steps; i++) {
      const q = (qMax / steps) * i;
      tdhPoints.push({ q, h: staticHead + frictionAtQ(q) });
      pump50Points.push({ q, h: pumpAtFreq(q, 50) });
      pumpActivePoints.push({ q, h: pumpAtFreq(q, frequency) });
    }

    return {
      totalHead,
      scaledFlow,
      frictionHead,
      bufferHead: Math.round(bufferHead),
      shaftPowerKw: shaftPowerKw.toFixed(1),
      motorRatingKw: recommendedMotorKw,
      pumpSeries,
      motorOd,
      coolingVelocity: coolingVelocity.toFixed(2),
      isCoolingOk,
      specificEnergy: specificEnergy.toFixed(2),
      chart: {
        qMax,
        hMax,
        tdhPoints,
        pump50Points,
        pumpActivePoints,
        odrMinQ: Math.round(flowRate * freqRatio * 0.78),
        odrMaxQ: Math.round(flowRate * freqRatio * 1.2),
      },
    };
  }, [flowRate, dynLevel, bufPressure, density, frequency, casingId]);

  // SVG mapping helpers
  const svgW = 460;
  const svgH = 210;
  const pad = { top: 16, right: 18, bottom: 30, left: 46 };
  const plotW = svgW - pad.left - pad.right;
  const plotH = svgH - pad.top - pad.bottom;

  const mapX = (q: number) => pad.left + Math.min(1, Math.max(0, q / calcResults.chart.qMax)) * plotW;
  const mapY = (h: number) => pad.top + (1 - Math.min(1, Math.max(0, h / calcResults.chart.hMax))) * plotH;

  const buildPath = (pts: { q: number; h: number }[]) =>
    pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${mapX(p.q).toFixed(1)} ${mapY(p.h).toFixed(1)}`).join(' ');

  return (
    <section id="interactive-demo" className="py-12 sm:py-16 border-b border-slate-800/80 bg-[#0d1220]/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="text-xs font-mono text-blue-400 mb-1.5">
              Интерактивный инженерный стенд
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Экспресс-подбор Q-H и анализ телеметрии
            </h2>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              Предварительная оценка напора, рабочей точки ЧРП и охлаждения ПЭД в реальном времени,
              а также демонстрация диагностики аномалий по потоку телеметрии СУ.
            </p>
          </div>

          {/* Functional Segmented Tab Control */}
          <div className="inline-flex rounded-lg bg-[#0b0f19] border border-slate-800 p-1 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab('calc')}
              className={`flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'calc'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Calculator className="h-3.5 w-3.5" />
              <span>Подбор и кривые Q-H</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('telemetry')}
              className={`flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'telemetry'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Cpu className="h-3.5 w-3.5" />
              <span>Телеметрия СУ</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Hydraulic Express Workbench + Live SVG Q-H Curve */}
        {activeTab === 'calc' && (
          <div className="rounded-xl border border-slate-800/90 bg-[#101625] overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-800/80">
              {/* Left: Parameters & Sliders */}
              <div className="lg:col-span-6 p-5 sm:p-6 space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                    <Sliders className="h-3.5 w-3.5 text-blue-400" />
                    <span>Входные параметры скважины</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFlowRate(95);
                      setDynLevel(1450);
                      setBufPressure(16);
                      setDensity(930);
                      setFrequency(50);
                      setCasingId(130);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-blue-400 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Сбросить</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
                  <div>
                    <div className="flex justify-between items-baseline text-xs mb-1.5">
                      <span className="text-slate-300">Целевой дебит (Q)</span>
                      <span className="font-mono font-semibold text-white tabular-nums">{flowRate} м³/сут</span>
                    </div>
                    <input
                      type="range"
                      min={15}
                      max={250}
                      step={5}
                      value={flowRate}
                      onChange={(e) => setFlowRate(Number(e.target.value))}
                      className="w-full accent-blue-500 cursor-pointer"
                    />
                    <div className="flex justify-between text-[11px] font-mono text-slate-500 mt-1">
                      <span>15</span>
                      <span>250 м³/сут</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-baseline text-xs mb-1.5">
                      <span className="text-slate-300">Динамический уровень (Hдин)</span>
                      <span className="font-mono font-semibold text-white tabular-nums">{dynLevel} м</span>
                    </div>
                    <input
                      type="range"
                      min={400}
                      max={2800}
                      step={20}
                      value={dynLevel}
                      onChange={(e) => setDynLevel(Number(e.target.value))}
                      className="w-full accent-blue-500 cursor-pointer"
                    />
                    <div className="flex justify-between text-[11px] font-mono text-slate-500 mt-1">
                      <span>400</span>
                      <span>2800 м</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-baseline text-xs mb-1.5">
                      <span className="text-slate-300">Буферное давление (Pбуф)</span>
                      <span className="font-mono font-semibold text-white tabular-nums">{bufPressure} атм</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={45}
                      step={1}
                      value={bufPressure}
                      onChange={(e) => setBufPressure(Number(e.target.value))}
                      className="w-full accent-blue-500 cursor-pointer"
                    />
                    <div className="flex justify-between text-[11px] font-mono text-slate-500 mt-1">
                      <span>5</span>
                      <span>45 атм</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-baseline text-xs mb-1.5">
                      <span className="text-slate-300">Плотность эмульсии (ρ)</span>
                      <span className="font-mono font-semibold text-white tabular-nums">{density} кг/м³</span>
                    </div>
                    <input
                      type="range"
                      min={820}
                      max={1150}
                      step={10}
                      value={density}
                      onChange={(e) => setDensity(Number(e.target.value))}
                      className="w-full accent-blue-500 cursor-pointer"
                    />
                    <div className="flex justify-between text-[11px] font-mono text-slate-500 mt-1">
                      <span>820 (нефть)</span>
                      <span>1150 (рассол)</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-baseline text-xs mb-1.5">
                      <span className="text-slate-300">Внутренний Ø ЭК</span>
                      <span className="font-mono font-semibold text-white tabular-nums">{casingId} мм</span>
                    </div>
                    <input
                      type="range"
                      min={118}
                      max={162}
                      step={2}
                      value={casingId}
                      onChange={(e) => setCasingId(Number(e.target.value))}
                      className="w-full accent-blue-500 cursor-pointer"
                    />
                    <div className="flex justify-between text-[11px] font-mono text-slate-500 mt-1">
                      <span>118 (139.7)</span>
                      <span>162 (177.8)</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-baseline text-xs mb-1.5">
                      <span className="text-slate-300">Частота ЧРП (f)</span>
                      <span className="font-mono font-semibold text-amber-400 tabular-nums">{frequency.toFixed(1)} Гц</span>
                    </div>
                    <input
                      type="range"
                      min={35}
                      max={65}
                      step={0.5}
                      value={frequency}
                      onChange={(e) => setFrequency(Number(e.target.value))}
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                    <div className="flex justify-between text-[11px] font-mono text-slate-500 mt-1">
                      <span>35 Гц</span>
                      <span>50 Гц</span>
                      <span>65 Гц</span>
                    </div>
                  </div>
                </div>

                {/* Live Q-H Curve Visualization */}
                <div className="pt-4 border-t border-slate-800/80">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 text-xs">
                    <span className="font-semibold text-slate-200">
                      Характеристика H(Q) и кривая сети TDH(Q)
                    </span>
                    <div className="flex items-center gap-4 text-[11px] text-slate-400 font-mono">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-0.5 w-3 bg-blue-400 inline-block" /> H(Q) {frequency} Гц
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-0.5 w-3 bg-amber-400 inline-block" /> Сеть TDH
                      </span>
                    </div>
                  </div>

                  <div className="rounded-lg bg-[#0b0f19] border border-slate-800/80 p-2">
                    <svg
                      viewBox={`0 0 ${svgW} ${svgH}`}
                      className="w-full h-auto block"
                      role="img"
                      aria-label="График напорной характеристики насоса H(Q) и кривой сети TDH(Q)"
                    >
                      {/* Horizontal grid lines */}
                      {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                        const y = pad.top + plotH * (1 - ratio);
                        const val = Math.round(calcResults.chart.hMax * ratio);
                        return (
                          <g key={ratio}>
                            <line
                              x1={pad.left}
                              y1={y}
                              x2={svgW - pad.right}
                              y2={y}
                              stroke="#1e293b"
                              strokeWidth="1"
                            />
                            <text
                              x={pad.left - 6}
                              y={y + 3}
                              textAnchor="end"
                              fill="#64748b"
                              fontSize="9"
                              fontFamily="JetBrains Mono, monospace"
                            >
                              {val}
                            </text>
                          </g>
                        );
                      })}

                      {/* ODR shaded band */}
                      <rect
                        x={mapX(calcResults.chart.odrMinQ)}
                        y={pad.top}
                        width={Math.max(4, mapX(calcResults.chart.odrMaxQ) - mapX(calcResults.chart.odrMinQ))}
                        height={plotH}
                        fill="rgba(59, 130, 246, 0.08)"
                      />

                      {/* 50 Hz reference curve */}
                      {frequency !== 50 && (
                        <path
                          d={buildPath(calcResults.chart.pump50Points)}
                          fill="none"
                          stroke="#475569"
                          strokeWidth="1.25"
                          strokeDasharray="4 4"
                        />
                      )}

                      {/* System TDH curve */}
                      <path
                        d={buildPath(calcResults.chart.tdhPoints)}
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth="2"
                      />

                      {/* Active frequency pump curve */}
                      <path
                        d={buildPath(calcResults.chart.pumpActivePoints)}
                        fill="none"
                        stroke="#3b82f6"
                        strokeWidth="2.25"
                      />

                      {/* Operating Point crosshair & dot */}
                      <line
                        x1={mapX(calcResults.scaledFlow)}
                        y1={mapY(calcResults.totalHead)}
                        x2={mapX(calcResults.scaledFlow)}
                        y2={pad.top + plotH}
                        stroke="#38bdf8"
                        strokeWidth="1"
                        strokeDasharray="2 2"
                        opacity="0.6"
                      />
                      <circle
                        cx={mapX(calcResults.scaledFlow)}
                        cy={mapY(calcResults.totalHead)}
                        r="4.5"
                        fill="#38bdf8"
                        stroke="#0b0f19"
                        strokeWidth="1.5"
                      />

                      {/* X-axis ticks */}
                      {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                        const qVal = Math.round(calcResults.chart.qMax * ratio);
                        const x = pad.left + plotW * ratio;
                        return (
                          <text
                            key={ratio}
                            x={x}
                            y={svgH - 8}
                            textAnchor="middle"
                            fill="#64748b"
                            fontSize="9"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            {qVal}
                          </text>
                        );
                      })}

                      {/* Axis units */}
                      <text
                        x={pad.left + 4}
                        y={pad.top + 10}
                        fill="#94a3b8"
                        fontSize="9"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        H, м
                      </text>
                      <text
                        x={svgW - pad.right}
                        y={pad.top + plotH - 5}
                        textAnchor="end"
                        fill="#94a3b8"
                        fontSize="9"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        Q, м³/сут
                      </text>
                    </svg>
                  </div>
                </div>
              </div>

              {/* Right: Calculated Engineering Results */}
              <div className="lg:col-span-6 p-5 sm:p-6 flex flex-col justify-between bg-[#0c111e]">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
                    <span className="text-xs font-semibold text-blue-400">
                      Результаты экспресс-расчёта
                    </span>
                    <span className="text-xs font-mono text-slate-400">
                      Законы подобия ЧРП
                    </span>
                  </div>

                  {/* Primary 2x2 KPI metrics */}
                  <div className="grid grid-cols-2 gap-4 py-5 border-b border-slate-800/80">
                    <div>
                      <div className="text-xs text-slate-400">Требуемый напор (TDH)</div>
                      <div className="font-mono text-2xl font-bold text-white tabular-nums mt-0.5">
                        {calcResults.totalHead}{' '}
                        <span className="text-xs font-normal text-slate-400">м</span>
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-400">Подача при {frequency} Гц</div>
                      <div className="font-mono text-2xl font-bold text-white tabular-nums mt-0.5">
                        {calcResults.scaledFlow}{' '}
                        <span className="text-xs font-normal text-slate-400">м³/сут</span>
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-400">Рекомендуемый ПЭД (запас 25%)</div>
                      <div className="font-mono text-xl font-bold text-amber-400 tabular-nums mt-0.5">
                        ≥ {calcResults.motorRatingKw}{' '}
                        <span className="text-xs font-normal text-slate-400">кВт</span>
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-400">Скорость охлаждения ПЭД</div>
                      <div className="flex items-baseline gap-2 mt-0.5">
                        <span
                          className={`font-mono text-xl font-bold tabular-nums ${
                            calcResults.isCoolingOk ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {calcResults.coolingVelocity} м/с
                        </span>
                      </div>
                      <div
                        className={`text-[11px] font-medium mt-0.5 ${
                          calcResults.isCoolingOk ? 'text-emerald-400/90' : 'text-rose-400'
                        }`}
                      >
                        {calcResults.isCoolingOk
                          ? 'Охлаждение в норме (≥ 0.10 м/с)'
                          : 'Ниже 0.10 м/с — требуется кожух (шрауд)'}
                      </div>
                    </div>
                  </div>

                  {/* Secondary detailed breakdown table */}
                  <dl className="divide-y divide-slate-800/70 text-xs mt-2">
                    <div className="py-2.5 flex items-center justify-between gap-4">
                      <dt className="text-slate-400">Рекомендуемый габарит</dt>
                      <dd className="font-medium text-slate-100 text-right">{calcResults.pumpSeries}</dd>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-4">
                      <dt className="text-slate-400">Мощность на валу насоса</dt>
                      <dd className="font-mono text-slate-200 tabular-nums">{calcResults.shaftPowerKw} кВт</dd>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-4">
                      <dt className="text-slate-400">Удельный расход электроэнергии</dt>
                      <dd className="font-mono text-slate-200 tabular-nums">{calcResults.specificEnergy} кВт·ч/м³</dd>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-4">
                      <dt className="text-slate-400">Потери на трение в НКТ / гидростатика Pбуф</dt>
                      <dd className="font-mono text-slate-200 tabular-nums">
                        {calcResults.frictionHead} м / {calcResults.bufferHead} м
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Deep-dive actions into full upgraded tools */}
                <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenPreview('esp')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors cursor-pointer"
                  >
                    <span>Полный подбор по каталогу НТ 2026 в ESP EXPERT</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenPreview('calc')}
                    className="text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                  >
                    Расчёт НКТ, ТМСП и ПКВ →
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: AI Telemetry Diagnostics Simulator */}
        {activeTab === 'telemetry' && (
          <div className="rounded-xl border border-slate-800/90 bg-[#101625] overflow-hidden">
            {/* Well selector bar */}
            <div className="p-5 sm:p-6 border-b border-slate-800/80">
              <div className="text-xs font-semibold text-slate-300 mb-3">
                Выберите сценарий телеметрии со станции управления:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {telemetryPresets.map((preset) => {
                  const isSelected = preset.id === selectedPresetId;
                  const statusMeta = {
                    normal: { label: 'Норма', color: 'text-emerald-400' },
                    warning: { label: 'Отклонение', color: 'text-amber-400' },
                    danger: { label: 'Критично', color: 'text-rose-400' },
                  }[preset.status];

                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSelectedPresetId(preset.id)}
                      className={`text-left rounded-lg px-3.5 py-3 border transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-blue-500/80 bg-[#151e34]'
                          : 'border-slate-800 bg-[#0b0f19] hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-white truncate">{preset.wellName}</span>
                        <span className={`text-[11px] font-mono font-medium shrink-0 ${statusMeta.color}`}>
                          {statusMeta.label}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        {preset.cluster} · {preset.frequency} Гц · {preset.flowRate} м³/сут
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Telemetry Metrics + Verdict */}
            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-800/80">
              <div className="lg:col-span-7 p-5 sm:p-6">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-4">
                  <span className="text-xs font-semibold text-slate-200">
                    Показания датчиков · {selectedWell.wellName} ({selectedWell.cluster})
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    Modbus RTU / TCP · 60 с
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-5">
                  <div>
                    <div className="text-xs text-slate-400">Частота ЧРП</div>
                    <div className="font-mono text-xl font-bold text-white tabular-nums mt-0.5">
                      {selectedWell.frequency} <span className="text-xs font-normal text-slate-400">Гц</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Ток фазы (Iфаз)</div>
                    <div
                      className={`font-mono text-xl font-bold tabular-nums mt-0.5 ${
                        selectedWell.current > 55
                          ? 'text-rose-400'
                          : selectedWell.current < 32
                          ? 'text-amber-400'
                          : 'text-white'
                      }`}
                    >
                      {selectedWell.current} <span className="text-xs font-normal text-slate-400">А</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Давление приёма (Pпр)</div>
                    <div
                      className={`font-mono text-xl font-bold tabular-nums mt-0.5 ${
                        selectedWell.intakePressure < 20 ? 'text-rose-400' : 'text-white'
                      }`}
                    >
                      {selectedWell.intakePressure} <span className="text-xs font-normal text-slate-400">атм</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Температура ПЭД</div>
                    <div
                      className={`font-mono text-xl font-bold tabular-nums mt-0.5 ${
                        selectedWell.motorTemp > 105
                          ? 'text-rose-400'
                          : selectedWell.motorTemp > 90
                          ? 'text-amber-400'
                          : 'text-white'
                      }`}
                    >
                      {selectedWell.motorTemp} <span className="text-xs font-normal text-slate-400">°C</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Фактический дебит</div>
                    <div className="font-mono text-xl font-bold text-white tabular-nums mt-0.5">
                      {selectedWell.flowRate} <span className="text-xs font-normal text-slate-400">м³/сут</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Вибрация агрегата</div>
                    <div
                      className={`font-mono text-xl font-bold tabular-nums mt-0.5 ${
                        selectedWell.vibration > 6
                          ? 'text-rose-400'
                          : selectedWell.vibration > 3.5
                          ? 'text-amber-400'
                          : 'text-white'
                      }`}
                    >
                      {selectedWell.vibration} <span className="text-xs font-normal text-slate-400">мм/с</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 p-5 sm:p-6 bg-[#0c111e] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-4">
                    <span className="text-xs font-semibold text-white">Диагностическое заключение</span>
                    <span className="text-xs font-mono text-slate-400 tabular-nums">
                      Уверенность {selectedWell.aiConfidence}%
                    </span>
                  </div>

                  {selectedWell.status === 'normal' && (
                    <div className="flex items-start gap-3 rounded-lg bg-emerald-950/35 border border-emerald-500/30 p-3.5 text-emerald-200">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-semibold text-emerald-300">Штатная эксплуатация</div>
                        <p className="text-xs text-emerald-200/85 mt-1 leading-relaxed">{selectedWell.diagnosis}</p>
                      </div>
                    </div>
                  )}
                  {selectedWell.status === 'warning' && (
                    <div className="flex items-start gap-3 rounded-lg bg-amber-950/35 border border-amber-500/30 p-3.5 text-amber-200">
                      <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-semibold text-amber-300">Технологическое отклонение</div>
                        <p className="text-xs text-amber-200/85 mt-1 leading-relaxed">{selectedWell.diagnosis}</p>
                      </div>
                    </div>
                  )}
                  {selectedWell.status === 'danger' && (
                    <div className="flex items-start gap-3 rounded-lg bg-rose-950/35 border border-rose-500/30 p-3.5 text-rose-200">
                      <AlertOctagon className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-semibold text-rose-300">Критический риск отказа</div>
                        <p className="text-xs text-rose-200/85 mt-1 leading-relaxed">{selectedWell.diagnosis}</p>
                      </div>
                    </div>
                  )}

                  <div className="mt-4">
                    <div className="text-xs font-semibold text-slate-300 mb-1.5">
                      Рекомендация технологу
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {selectedWell.recommendation}
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800/80">
                  <a
                    href="#ai-analyzer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    <span>Подробнее о концепции ESP AI ANALYZER</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
