import { Mail, Code2 } from 'lucide-react';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import { useT } from '../i18n';
import { contattiPageMessages } from './ContattiPage.messages';

export default function ContattiPage() {
  const t = useT(contattiPageMessages);

  return (
    <div className="min-h-screen flex flex-col bg-bg-main text-text-main">
      <Header showHomeLink={true} />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 md:px-10 py-8 md:py-12">
        <div className="border-b border-border-base pb-5 mb-8">
          <h2 className="text-3xl md:text-4xl font-serif font-semibold text-accent-strong">{t("title")}</h2>
        </div>

        <div className="bg-bg-card border border-border-base rounded-lg p-6 md:p-8 shadow-xs">
          <p className="mb-8 leading-relaxed font-serif text-lg text-text-main">
            {t("intro")}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-bg-main/70 border border-border-base rounded-lg p-5 flex flex-col gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs small-caps text-text-accent font-semibold">
                <Mail className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                {t("email")}
              </span>
              <a href="mailto:antonio.orfitelli@edu.unifi.it" className="text-primary font-medium text-base hover:underline underline-offset-4 break-all">
                antonio.orfitelli@edu.unifi.it
              </a>
              <a href="mailto:ipavon@ipavon.com" className="text-primary font-medium text-base hover:underline underline-offset-4 break-all">
                ipavon@ipavon.com
              </a>
            </div>

            <div className="bg-bg-main/70 border border-border-base rounded-lg p-5 flex flex-col gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs small-caps text-text-accent font-semibold">
                <Code2 className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                GitHub
              </span>
              <a
                href="https://github.com/AntonioOrf/Catasto"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary font-medium text-base hover:underline underline-offset-4 break-all"
              >
                github.com/AntonioOrf/Catasto
              </a>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
