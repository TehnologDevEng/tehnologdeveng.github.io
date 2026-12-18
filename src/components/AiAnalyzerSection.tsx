import { Activity, Cpu, ShieldAlert } from 'lucide-react';

export function AiAnalyzerSection() {
  return (
    <section id="ai-analyzer" className="py-14 sm:py-20 bg-[#080b13]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="max-w-3xl mb-10">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400 mb-2">
            <span className="text-slate-300 font-semibold">04.</span>
            <span className="text-amber-400">R&amp;D · В разработке</span>
            <span aria-hidden="true">·</span>
            <span>Следующий этап развития платформы</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mb-3">
            ESP AI ANALYZER
          </h2>

          <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
            Концепт системы предиктивной диагностики фонда УЭЦН. Продукт объединит расчётную базу
            инженерных комплексов с потоковой телеметрией контроллеров станций управления для
            раннего выявления предаварийных режимов до отказа оборудования.
          </p>
        </div>

        {/* 3-Column Structured Architecture Roadmap */}
        <div className="rounded-xl border border-slate-800/90 bg-[#0d1220] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-800/80">
          <div className="p-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0b0f19] border border-slate-800 text-blue-400 mb-4">
              <Activity className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-semibold text-white mb-2">
              Потоковый мониторинг СУ
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Непрерывный сбор высокочастотных параметров с контроллеров: фазные токи, частота ЧРП,
              давление на приёме, температура и вибрация ПЭД.
            </p>
          </div>

          <div className="p-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0b0f19] border border-slate-800 text-emerald-400 mb-4">
              <Cpu className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-semibold text-white mb-2">
              Распознавание аномалий
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Выявление паттернов газовых пробок, срыва подачи, засорения рабочих органов,
              теплового перегруза двигателя и несоответствия уставок ЗСП.
            </p>
          </div>

          <div className="p-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0b0f19] border border-slate-800 text-rose-400 mb-4">
              <ShieldAlert className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-semibold text-white mb-2">
              Предписания технологу
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Автоматическое формирование инженерных рекомендаций по корректировке частоты ЧРП,
              уставок защит и планированию превентивных мероприятий.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
