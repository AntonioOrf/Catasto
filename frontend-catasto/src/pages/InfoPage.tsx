import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import { useT } from '../i18n';
import { infoPageMessages } from './InfoPage.messages';

export default function InfoPage() {
  const t = useT(infoPageMessages);

  return (
    <div className="min-h-screen flex flex-col bg-bg-main text-text-main">
      <Header showHomeLink={true} />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 md:px-10 py-8 md:py-12">
        <div className="border-b border-border-base pb-5 mb-8">
          <h2 className="text-3xl md:text-4xl font-serif font-semibold text-accent-strong">{t("title")}</h2>
        </div>

        <div className="space-y-6">
          <section className="bg-bg-card border border-border-base rounded-lg p-6 md:p-8 shadow-xs">
            <h3 className="text-xl font-serif font-semibold mb-4 text-accent-strong">{t("projectTitle")}</h3>
            <p className="mb-4 leading-relaxed font-serif text-base">{t("projectP1")}</p>
            <p className="leading-relaxed font-serif text-base">{t("projectP2")}</p>
          </section>

          <section className="bg-bg-card border border-border-base rounded-lg p-6 md:p-8 shadow-xs">
            <h3 className="text-xl font-serif font-semibold mb-4 text-accent-strong">{t("credits")}</h3>
            <ul className="space-y-3 text-sm sm:text-base text-text-main">
              <li className="flex flex-col sm:flex-row sm:gap-2 pb-2.5 border-b border-border-base/50">
                <strong className="text-accent-strong font-semibold">{t("development")}</strong>
                <span>Antonio Orfitelli, Pasquale Ruotolo</span>
              </li>
              <li className="flex flex-col sm:flex-row sm:gap-2 pb-2.5 border-b border-border-base/50">
                <strong className="text-accent-strong font-semibold">{t("digitization")}</strong>
                <span>{t("digitizationTeam")}</span>
              </li>
              <li className="flex flex-col sm:flex-row sm:gap-2">
                <strong className="text-accent-strong font-semibold">{t("technologies")}</strong>
                <span>React, TailwindCSS, Node.js, Express, MySQL</span>
              </li>
            </ul>
          </section>

          <section className="bg-bg-card border border-border-base rounded-lg p-6 md:p-8 shadow-xs">
            <h3 className="text-xl font-serif font-semibold mb-4 text-accent-strong">{t("statsTitle")}</h3>
            <p className="mb-4 leading-relaxed font-serif text-base">{t("statsP1")}</p>
            <p className="mb-4 leading-relaxed font-serif text-base">{t("statsP2")}</p>
            <p className="leading-relaxed font-serif text-base">{t("statsP3")}</p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
