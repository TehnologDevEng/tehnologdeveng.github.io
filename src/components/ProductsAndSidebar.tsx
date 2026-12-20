import {
  ExternalLink,
  Info,
  Check,
  Mail,
  Play,
  Copy,
  Calculator,
  Cog,
  BookOpen,
  ArrowUpRight,
} from 'lucide-react';
import { productsList, authorData } from '../data/engineeringData.ts';
import { PreviewAppId } from '../types.ts';

interface ProductsAndSidebarProps {
  onOpenModal: (modalId: string) => void;
  onOpenPreview: (appId: PreviewAppId) => void;
  onCopyEmail: () => void;
  copiedEmail: boolean;
}

export function ProductsAndSidebar({
  onOpenModal,
  onOpenPreview,
  onCopyEmail,
  copiedEmail,
}: ProductsAndSidebarProps) {
  const renderProductIcon = (previewId: PreviewAppId) => {
    if (previewId === 'calc') return <Calculator className="h-5 w-5" />;
    if (previewId === 'esp') return <Cog className="h-5 w-5" />;
    return <BookOpen className="h-5 w-5" />;
  };

  return (
    <section id="products" className="py-12 sm:py-16 border-b border-slate-800/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Products Column (8 cols) */}
          <div className="lg:col-span-8">
            <div className="mb-6">
              <div className="text-xs font-mono text-blue-400 mb-1.5">
                Инженерные веб-комплексы
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Продукты и последние обновления
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                Инженерный калькулятор (12 модулей), комплекс подбора ESP EXPERT v10.5 PRO и интерактивный каталог оборудования.
              </p>
            </div>

            <div className="space-y-6">
              {productsList.map((product, index) => (
                <article
                  key={product.id}
                  className="rounded-xl border border-slate-800/90 bg-[#101625] overflow-hidden transition-colors hover:border-slate-700"
                >
                  {/* Top Header & Inline Metrics */}
                  <div className="p-6 border-b border-slate-800/80">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400 mb-3">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-slate-300 font-semibold">0{index + 1}.</span>
                        <span className="text-blue-400">{product.version}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-400">{product.status}</span>
                        <span aria-hidden="true">·</span>
                        <span>{product.updatedAt}</span>
                      </div>

                      <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
                        {product.metrics.map((m) => (
                          <span key={m.label} className="text-slate-400">
                            {m.label}: <strong className="text-slate-100 font-semibold">{m.value}</strong>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0b0f19] border border-slate-800 text-blue-400 mt-0.5">
                        {renderProductIcon(product.previewId)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-xl font-bold text-white tracking-tight">
                          {product.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-400 mt-1">
                          {product.subtitle}
                        </p>
                      </div>
                    </div>

                    <p className="text-sm text-slate-300 leading-relaxed mt-4">
                      {product.description}
                    </p>
                  </div>

                  {/* Release Highlights */}
                  <div className="px-6 py-4 bg-[#0c111e] border-b border-slate-800/80">
                    <div className="text-xs font-semibold text-blue-400 mb-2.5">
                      Что нового в последних обновлениях
                    </div>
                    <ul className="space-y-1.5">
                      {product.highlights.map((item, hIdx) => (
                        <li key={hIdx} className="flex items-start gap-2 text-xs text-slate-200 leading-relaxed">
                          <ArrowUpRight className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Core Capabilities Grid */}
                  <div className="p-6">
                    <div className="text-xs font-semibold text-slate-400 mb-3">
                      Ключевые расчётные модули и возможности
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
                      {product.features.map((feat, fIdx) => (
                        <div key={fIdx} className="flex items-start gap-2 text-xs text-slate-300">
                          <Check className="h-3.5 w-3.5 text-blue-400 mt-0.5 shrink-0" />
                          <span className="leading-snug">{feat}</span>
                        </div>
                      ))}
                    </div>

                    {/* Footer Actions & Clean Unboxed Tags */}
                    <div className="mt-6 pt-5 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <a
                          href={product.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition-colors whitespace-nowrap"
                        >
                          <span>Открыть приложение</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>

                        <button
                          type="button"
                          onClick={() => onOpenPreview(product.previewId)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0b0f19] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-slate-600 hover:bg-slate-800 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <Play className="h-3.5 w-3.5 text-emerald-400" />
                          <span>Превью здесь</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onOpenModal(product.modalId)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-transparent px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <Info className="h-3.5 w-3.5 text-blue-400" />
                          <span>Спецификация и методика</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-mono text-slate-500">
                        {product.tags.map((tag, tIdx) => (
                          <span key={tIdx} className="inline-flex items-center gap-2">
                            {tIdx > 0 && <span aria-hidden="true">·</span>}
                            <span>{tag}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Right Sidebar: Author & Architecture Note (4 cols) */}
          <aside id="about" className="lg:col-span-4 space-y-6">
            <div className="rounded-xl border border-slate-800/90 bg-[#101625] p-6">
              <div className="flex items-center gap-3.5 pb-5 border-b border-slate-800/80">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-600/15 border border-blue-500/30 text-blue-300 font-mono font-bold text-base">
                  АН
                </div>
                <div>
                  <h3 className="text-base font-bold text-white leading-tight">
                    {authorData.name}
                  </h3>
                  <p className="text-xs text-blue-400 mt-0.5">
                    {authorData.role}
                  </p>
                </div>
              </div>

              <p className="py-4 text-sm text-slate-300 leading-relaxed border-b border-slate-800/80">
                «{authorData.bio}»
              </p>

              {/* Expertise */}
              <div className="py-5 border-b border-slate-800/80">
                <h4 className="text-xs font-semibold text-slate-400 mb-3">
                  Инженерная экспертиза
                </h4>
                <ul className="space-y-2 text-xs text-slate-300">
                  {authorData.expertise.map((exp, eIdx) => (
                    <li key={eIdx} className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-blue-400 mt-0.5 shrink-0" />
                      <span className="leading-snug">{exp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Tech Stack */}
              <div className="py-5 border-b border-slate-800/80">
                <h4 className="text-xs font-semibold text-slate-400 mb-2">
                  Технологический стек
                </h4>
                <div className="text-xs font-mono text-slate-300 leading-relaxed">
                  {authorData.technologies.join(' · ')}
                </div>
              </div>

              {/* Direct Contact */}
              <div className="pt-5">
                <h4 className="text-xs font-semibold text-slate-400 mb-3">
                  Прямой контакт
                </h4>
                <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#0b0f19] px-3 py-2">
                  <a
                    href={`mailto:${authorData.email}`}
                    className="flex items-center gap-2 font-mono text-xs text-blue-400 hover:text-blue-300 transition-colors truncate"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{authorData.email}</span>
                  </a>
                  <button
                    type="button"
                    onClick={onCopyEmail}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700 hover:text-white transition-colors shrink-0 cursor-pointer"
                    title="Скопировать электронную почту"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span className="text-emerald-300">Готово</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-slate-400" />
                        <span>Копия</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed mt-3">
                  Сотрудничество, внедрение расчётов на скважинном фонде и адаптация модулей под регламенты предприятия.
                </p>
              </div>
            </div>

            {/* Offline & JSON Storage Note */}
            <div className="rounded-xl border border-slate-800/90 bg-[#0e1422] p-5">
              <h4 className="text-xs font-semibold text-white mb-2">
                Автономная работа и обмен JSON
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Все комплексы работают полностью в браузере без серверных запросов, сохраняют
                базы скважин и спецификации локально, поддерживают обмен через JSON и печать в A4 / PDF.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
