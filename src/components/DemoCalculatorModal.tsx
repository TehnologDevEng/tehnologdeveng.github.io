import { useState, useRef, useEffect } from 'react';
import {
  X,
  Maximize2,
  Minimize2,
  RotateCcw,
  ExternalLink,
  Calculator,
  Cog,
  BookOpen,
} from 'lucide-react';
import { PreviewAppId } from '../types.ts';

interface DemoCalculatorModalProps {
  activeApp: PreviewAppId | null;
  onChangeApp: (appId: PreviewAppId) => void;
  onClose: () => void;
}

const APP_CONFIG: Record<
  PreviewAppId,
  { title: string; shortLabel: string; url: string; subtitle: string }
> = {
  calc: {
    title: 'Инженерный калькулятор технолога УЭЦН',
    shortLabel: 'Калькулятор (12 мод.)',
    url: 'https://tehnologdeveng.github.io/engineering-calculator/',
    subtitle: 'ТМСП · НКТ и СУ/ТМПН · Запас напора · Расчёт ЧРП (Fmax) · Режим ПКВ (3 режима) · Штуцер · Q-H',
  },
  esp: {
    title: 'ESP EXPERT v10.4 PRO',
    shortLabel: 'ESP EXPERT v10.4',
    url: 'https://tehnologdeveng.github.io/ESP/',
    subtitle: 'Каталог НТ 2026 (78 насосов, 61 ПЭД/ВПЭД) · Подбор УЭЦН и узловой анализ ЧРП · Кабель + MLE',
  },
  catalog: {
    title: 'УЭЦН Каталог — Нефтепогружное оборудование',
    shortLabel: 'УЭЦН Каталог',
    url: 'https://tehnologdeveng.github.io/catalog/',
    subtitle: '24 серии в 5 категориях · ЭЦН 2А–7А · ПЭД/ПВД · Гидрозащита · Инновации · Конструктор спецификации',
  },
};

export function DemoCalculatorModal({
  activeApp,
  onChangeApp,
  onClose,
}: DemoCalculatorModalProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (activeApp) {
      setIsLoading(true);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [activeApp]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeApp) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeApp, onClose]);

  if (!activeApp) return null;

  const currentConfig = APP_CONFIG[activeApp];

  const handleReload = () => {
    if (iframeRef.current) {
      setIsLoading(true);
      iframeRef.current.src = currentConfig.url;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-2 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className={`relative flex flex-col border border-slate-700/80 bg-[#090d16] shadow-2xl overflow-hidden transition-all duration-200 ${
          isFullscreen
            ? 'h-[98vh] w-[99vw] max-w-none rounded-lg'
            : 'h-[92vh] w-full max-w-7xl rounded-xl'
        }`}
      >
        {/* Top Toolbar */}
        <div className="flex flex-wrap items-center justify-between border-b border-slate-800 bg-[#0d1322] px-4 py-2.5 gap-3 shrink-0">
          {/* App Switcher */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="inline-flex rounded-lg bg-[#080c15] border border-slate-800 p-0.5 shrink-0 overflow-x-auto max-w-full">
              <button
                type="button"
                onClick={() => onChangeApp('calc')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeApp === 'calc'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Calculator className="h-3.5 w-3.5" />
                <span>{APP_CONFIG.calc.shortLabel}</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeApp('esp')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeApp === 'esp'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Cog className="h-3.5 w-3.5" />
                <span>{APP_CONFIG.esp.shortLabel}</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeApp('catalog')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeApp === 'catalog'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>{APP_CONFIG.catalog.shortLabel}</span>
              </button>
            </div>

            <span className="hidden xl:block text-xs text-slate-400 truncate">
              {currentConfig.subtitle}
            </span>
          </div>

          {/* Window Actions */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleReload}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-700 hover:text-white transition-colors cursor-pointer"
              title="Перезагрузить приложение"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Обновить</span>
            </button>

            <a
              href={currentConfig.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
              title="Открыть в отдельной вкладке браузера"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Новая вкладка</span>
            </a>

            <button
              type="button"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-800/80 p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors cursor-pointer"
              title={isFullscreen ? 'Уменьшить окно' : 'На весь экран'}
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-rose-900/60 hover:border-rose-700/70 hover:text-white p-1.5 transition-colors ml-1 cursor-pointer"
              title="Закрыть окно (Esc)"
              aria-label="Закрыть окно"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Live App Iframe */}
        <div className="relative flex-1 w-full bg-[#070a12] overflow-hidden">
          {isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#090d16] text-slate-400 z-10">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
              <span className="text-xs font-mono">Загрузка {currentConfig.title}...</span>
            </div>
          )}

          <iframe
            key={activeApp}
            ref={iframeRef}
            src={currentConfig.url}
            title={currentConfig.title}
            onLoad={() => setIsLoading(false)}
            className="h-full w-full border-0 bg-[#070a12]"
            sandbox="allow-scripts allow-forms allow-same-origin allow-downloads allow-modals allow-popups"
          />
        </div>
      </div>
    </div>
  );
}
