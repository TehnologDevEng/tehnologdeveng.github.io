import { useEffect, useState } from 'react';
import { X, ExternalLink, Check, BookOpen, Layers, Play, ArrowUpRight } from 'lucide-react';
import { modalsData } from '../data/engineeringData.ts';
import { PreviewAppId } from '../types.ts';

interface ModalDetailProps {
  modalId: string | null;
  onClose: () => void;
  onOpenPreview: (appId: PreviewAppId) => void;
}

export function ModalDetail({ modalId, onClose, onOpenPreview }: ModalDetailProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'instruction'>('overview');

  useEffect(() => {
    setActiveTab('overview');
  }, [modalId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (modalId) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [modalId, onClose]);

  if (!modalId) return null;
  const data = modalsData[modalId];
  if (!data) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative flex flex-col w-full max-w-2xl max-h-[90vh] rounded-xl border border-slate-700/90 bg-[#0f1523] text-slate-100 shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 p-5 sm:p-6 pb-4">
          <div className="min-w-0">
            <div className="text-xs font-mono text-blue-400">
              Спецификация комплекса
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white mt-1 leading-snug">
              {data.title}
            </h3>
            {data.subtitle && (
              <p className="text-xs text-slate-400 mt-1">{data.subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors shrink-0 cursor-pointer"
            aria-label="Закрыть окно"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Switch */}
        {data.instruction && (
          <div className="flex border-b border-slate-800 px-5 sm:px-6 bg-[#0b0f19]">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`flex items-center gap-2 py-3 px-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'overview'
                  ? 'border-blue-500 text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Обзор и обновления</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('instruction')}
              className={`flex items-center gap-2 py-3 px-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'instruction'
                  ? 'border-blue-500 text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Руководство и методика</span>
            </button>
          </div>
        )}

        {/* Modal Body */}
        <div className="overflow-y-auto p-5 sm:p-6 space-y-6 text-sm">
          {activeTab === 'overview' || !data.instruction ? (
            <>
              <div>
                <h4 className="text-xs font-semibold text-slate-400 mb-2">
                  Назначение комплекса
                </h4>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {data.description}
                </p>
              </div>

              {data.highlights && data.highlights.length > 0 && (
                <div className="rounded-lg border border-slate-800 bg-[#0b0f19] p-4">
                  <h4 className="text-xs font-semibold text-blue-400 mb-2.5">
                    Последние улучшения
                  </h4>
                  <ul className="space-y-2">
                    {data.highlights.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-slate-200 leading-relaxed">
                        <ArrowUpRight className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <h4 className="text-xs font-semibold text-slate-400 mb-3">
                  Функциональный состав
                </h4>
                <div className="space-y-2.5">
                  {data.features.map((feat, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300">
                      <Check className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                      <span className="leading-snug">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-800 text-xs font-mono">
                <span className="text-blue-400 font-semibold">{data.instruction.version}</span>
                <span className="text-slate-400">Методические указания технологу</span>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-white mb-1.5">
                  1. Назначение программы
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {data.instruction.purpose}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-white mb-2">
                  2. Основные исходные данные
                </h4>
                <div className="divide-y divide-slate-800 border border-slate-800 rounded-lg overflow-hidden text-xs bg-[#0b0f19]">
                  {data.instruction.inputs.map((inp, idx) => (
                    <div key={idx} className="p-3 flex justify-between gap-4">
                      <div>
                        <span className="font-semibold text-white">{inp.name}</span>
                        <p className="text-slate-400 text-[11px] mt-0.5">{inp.desc}</p>
                      </div>
                      {inp.unit && (
                        <span className="font-mono text-blue-400 text-xs shrink-0 self-center">
                          {inp.unit}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-white mb-2">
                  3. Порядок работы и расчёта
                </h4>
                <ol className="space-y-2 text-xs text-slate-300 list-decimal list-inside bg-[#0b0f19] p-4 rounded-lg border border-slate-800">
                  {data.instruction.calculationSteps.map((step, idx) => (
                    <li key={idx} className="leading-relaxed">
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-white mb-2">
                  4. Инженерные рекомендации
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {data.instruction.recommendations.map((rec, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-amber-400 mt-0.5 shrink-0" />
                      <span className="leading-relaxed">{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 bg-[#0b0f19] p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            {data.previewId && (
              <button
                type="button"
                onClick={() => {
                  const target = data.previewId!;
                  onClose();
                  onOpenPreview(target);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 text-emerald-400" />
                <span>Превью здесь</span>
              </button>
            )}

            {data.externalUrl && (
              <a
                href={data.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition-colors"
              >
                <span>{data.externalUrlText || 'Открыть в новой вкладке'}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 bg-slate-800/80 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition-colors cursor-pointer"
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
}
