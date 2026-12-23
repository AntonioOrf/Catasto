import { Link } from 'react-router-dom';
import { useT } from '../../i18n';
import { footerMessages } from './Footer.messages';

export default function Footer() {
  const t = useT(footerMessages);

  return (
    <footer className="bg-bg-sidebar border-t border-border-base py-5 px-4 sm:px-6 lg:px-8 text-xs sm:text-sm text-text-accent mt-auto">
      <div className="flex flex-col sm:flex-row items-center justify-between max-w-[1440px] mx-auto gap-3">
        <div className="text-center sm:text-left">
          {t("copyright", { year: new Date().getFullYear() })}
        </div>
        <nav aria-label="Informazioni e contatti" className="flex items-center gap-5">
          <Link to="/informazioni" className="hover:text-primary transition-colors underline-offset-4 hover:underline">
            {t("info")}
          </Link>
          <Link to="/glossario" className="hover:text-primary transition-colors underline-offset-4 hover:underline">
            {t("glossary")}
          </Link>
          <Link to="/contatti" className="hover:text-primary transition-colors underline-offset-4 hover:underline">
            {t("contacts")}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
