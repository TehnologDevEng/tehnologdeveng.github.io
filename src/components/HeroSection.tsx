import { ArrowRight, Play } from 'lucide-react';
import { authorData, metricsData } from '../data/engineeringData.ts';
import { PreviewAppId } from '../types.ts';

interface HeroSectionProps {
  onOpenPreview: (appId: PreviewAppId) => void;
}

export function HeroSection({ onOpenPreview }: HeroSectionProps) {
  return (
    <section className="relative pt-10 pb-12 sm:pt-14 sm:pb-16 border-b border-slate-800/80">
      {/* Subtle ambient illumination */}
      <div className="absolute top-0 left-1/4 -z-10 h-64 w-96 rounded-full bg-blue-600/8 blur-3xl pointer-events-none" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
          {/* Primary Editorial Focus */}
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-slate-400 mb-4">
              <span className="text-blue-400 font-medium">{authorData.role}</span>
              <span aria-hidden="true">·</span>
              <span>{authorData.location}</span>
              <span aria-hidden="true">·</span>
              <span>Обновлено в декабре 2026</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.12] text-balance max-w-3xl mb-5">
              Инженерные комплексы для технолога{' '}
              <span className="text-blue-400">УЭЦН</span>
            </h1>

            <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
              Единая рабочая платформа для промысловых расчётов: 12-модульный инженерный калькулятор
              с расчётом ЧРП (Fmax), обновлённым ПКВ и ТМСП, комплекс подбора ESP EXPERT v10.4 PRO
              (каталог «Новые Технологии» 2026) и интерактивный каталог нефтепогружного оборудования.
            </p>
          </div>

          {/* Action Area */}
          <div className="lg:col-span-4 flex flex-col lg:items-end justify-end gap-3">
            <a
              href="#products"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 transition-colors whitespace-nowrap"
            >
              <span>Продукты и обновления</span>
              <ArrowRight className="h-4 w-4" />
            </a>

            <div className="flex flex-wrap lg:justify-end gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => onOpenPreview('calc')}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700/90 bg-[#101625] px-3 py-2 text-xs font-semibold text-slate-200 hover:border-slate-600 hover:bg-slate-800/80 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 text-blue-400" />
                <span>Калькулятор</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenPreview('esp')}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700/90 bg-[#101625] px-3 py-2 text-xs font-semibold text-slate-200 hover:border-slate-600 hover:bg-slate-800/80 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 text-emerald-400" />
                <span>ESP EXPERT</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenPreview('catalog')}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700/90 bg-[#101625] px-3 py-2 text-xs font-semibold text-slate-200 hover:border-slate-600 hover:bg-slate-800/80 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 text-amber-400" />
                <span>Каталог</span>
              </button>
            </div>
          </div>
        </div>

        {/* Full-width 4-Column Tabular KPI Strip */}
        <div className="mt-10 rounded-xl border border-slate-800/90 bg-[#0e1422] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 sm:divide-x divide-slate-800/80">
          {metricsData.map((item, idx) => (
            <div key={idx} className="px-5 py-4 sm:py-5">
              <div className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums tracking-tight">
                {item.value}
              </div>
              <div className="text-sm font-semibold text-slate-200 mt-1">
                {item.label}
              </div>
              <div className="text-xs text-slate-400 mt-0.5 leading-snug">
                {item.sub}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
