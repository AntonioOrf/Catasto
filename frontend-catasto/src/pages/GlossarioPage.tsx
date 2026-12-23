import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { GLOSSARY, glossaryAnchor } from "../i18n/glossary";
import { useLanguage, useT } from "../i18n";
import { glossaryMessages } from "../features/glossary/glossary.messages";

/** Tutte le voci del glossario, ciascuna con un'ancora raggiungibile dai suggerimenti. */
export default function GlossarioPage() {
  const t = useT(glossaryMessages);
  const { lang } = useLanguage();
  const { hash } = useLocation();
  const collator = new Intl.Collator(lang, { sensitivity: "base" });
  const entries = [...GLOSSARY].sort((a, b) => collator.compare(a.term[lang], b.term[lang]));

  // Arrivando da "Approfondisci" la voce va portata in vista e messa a fuoco.
  useEffect(() => {
    if (!hash) return;
    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
    target?.scrollIntoView({ block: "start" });
    target?.focus({ preventScroll: true });
  }, [hash]);

  return (
    <div className="min-h-screen flex flex-col bg-bg-main text-text-main">
      <Header showHomeLink={true} />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 md:px-10 py-8 md:py-12">
        <div className="border-b border-border-base pb-5 mb-6">
          <h2 id="glossario-top" className="text-3xl md:text-4xl font-serif font-semibold text-accent-strong">
            {t("pageTitle")}
          </h2>
          <p className="mt-2.5 leading-relaxed text-text-accent max-w-2xl">{t("pageIntro")}</p>
        </div>

        <nav aria-label={t("index")} className="mb-8">
          <ul className="flex flex-wrap gap-2">
            {entries.map((entry) => (
              <li key={entry.id}>
                <a
                  href={`#${glossaryAnchor(entry.id)}`}
                  className="inline-flex items-center min-h-10 px-3.5 rounded-full border border-border-base bg-bg-card text-sm font-medium text-accent-strong hover:bg-item-hover hover:border-primary/50 shadow-xs transition-colors"
                >
                  {entry.term[lang]}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <dl className="space-y-4">
          {entries.map((entry) => (
            <div
              key={entry.id}
              id={glossaryAnchor(entry.id)}
              tabIndex={-1}
              className="scroll-mt-6 bg-bg-card border border-border-base rounded-lg p-5 md:p-6 shadow-xs target:border-primary target:ring-2 target:ring-primary/30 transition-shadow"
            >
              <dt className="text-xl font-serif font-semibold text-accent-strong mb-1.5">{entry.term[lang]}</dt>
              <dd className="leading-relaxed font-serif text-base text-text-main">
                {entry.short[lang]}
                {entry.long && <span className="block mt-2 text-text-main">{entry.long[lang]}</span>}
                <a
                  href="#glossario-top"
                  className="font-sans flex w-fit items-center min-h-8 mt-3 text-xs font-medium text-text-accent hover:text-primary underline underline-offset-4 transition-colors"
                >
                  {t("backToTop")}
                </a>
              </dd>
            </div>
          ))}
        </dl>
      </main>

      <Footer />
    </div>
  );
}
