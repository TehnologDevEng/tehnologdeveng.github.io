import { ArrowUp, Mail } from 'lucide-react';
import { authorData, productsList } from '../data/engineeringData.ts';

export function FooterSection() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-slate-800/80 bg-[#090d16] py-12 text-slate-400 text-xs">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-8">
          {/* Col 1: Brand & bio */}
          <div className="md:col-span-5 space-y-2.5">
            <div className="text-white font-bold text-base tracking-tight">
              {authorData.name}
            </div>
            <p className="text-slate-400 max-w-md leading-relaxed">
              Инженерные веб-комплексы для технологов нефтегазовой отрасли: расчёт режимов работы
              скважин УЭЦН, подбор оборудования по каталогу «Новые Технологии» 2026 и диагностика телеметрии.
            </p>
          </div>

          {/* Col 2: Engineering links */}
          <div className="md:col-span-3 space-y-2.5">
            <div className="font-semibold text-slate-200 text-xs">
              Продукты
            </div>
            <ul className="space-y-2">
              {productsList.map((p) => (
                <li key={p.id}>
                  <a
                    href={p.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-blue-400 transition-colors"
                  >
                    {p.title}
                  </a>
                </li>
              ))}
              <li>
                <a href="#ai-analyzer" className="hover:text-blue-400 transition-colors">
                  ESP AI ANALYZER
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Contacts */}
          <div className="md:col-span-4 space-y-2.5">
            <div className="font-semibold text-slate-200 text-xs">
              Контакты
            </div>
            <ul className="space-y-2">
              <li>
                <a
                  href={`mailto:${authorData.email}`}
                  className="inline-flex items-center gap-2 text-slate-300 hover:text-blue-400 transition-colors font-mono text-xs"
                >
                  <Mail className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                  <span>{authorData.email}</span>
                </a>
              </li>
              <li className="text-slate-500 leading-relaxed">
                По вопросам сотрудничества, внедрения на фонде и доработки расчётных модулей
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-slate-500">
            © {new Date().getFullYear()} {authorData.name} · Инженерные веб-разработки УЭЦН
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <span>Наверх</span>
            <ArrowUp className="h-3 w-3" />
          </button>
        </div>
      </div>
    </footer>
  );
}
