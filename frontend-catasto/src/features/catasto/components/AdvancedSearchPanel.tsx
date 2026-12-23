import { useCallback, useEffect, useState } from "react";
import { Bookmark, Check, Link2, Trash2 } from "lucide-react";
import type { QueryGroup, SavedQuery } from "@catasto/shared";
import QueryBuilder from "./QueryBuilder";
import { describeNode, type OptionsByKey } from "../lib/query-describe";
import { pruneAst } from "../lib/query-ast-utils";
import { buildShareUrl, MAX_SHARE_URL_LENGTH } from "../lib/query-share";
import { deleteQuery, loadSavedQueries, saveQuery } from "../lib/saved-queries";
import { useLanguage, useT } from "../../../i18n";
import { advancedSearchPanelMessages } from "./AdvancedSearchPanel.messages";

interface AdvancedSearchPanelProps {
  ast: QueryGroup;
  onChange: (next: QueryGroup) => void;
  options: OptionsByKey;
}

export default function AdvancedSearchPanel({ ast, onChange, options }: AdvancedSearchPanelProps) {
  const t = useT(advancedSearchPanelMessages);
  const { lang } = useLanguage();
  const [saved, setSaved] = useState<SavedQuery[]>([]);
  const [nome, setNome] = useState("");
  const [shareState, setShareState] = useState<"idle" | "copied" | "too-long" | "error">("idle");

  // localStorage non è disponibile durante il render iniziale su ogni browser
  // (modalità privata con policy restrittive): leggiamo dopo il mount.
  useEffect(() => setSaved(loadSavedQueries()), []);

  const preview = describeNode(pruneAst(ast), options, 0, lang);

  const handleSave = useCallback(() => {
    if (!nome.trim()) return;
    setSaved(saveQuery(nome, ast));
    setNome("");
  }, [nome, ast]);

  const handleShare = useCallback(async () => {
    const url = buildShareUrl(pruneAst(ast));
    if (url.length > MAX_SHARE_URL_LENGTH) {
      setShareState("too-long");
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareState("copied");
    } catch {
      window.prompt(t("copyPrompt"), url);
      setShareState("idle");
    }
  }, [ast, t]);

  useEffect(() => {
    if (shareState === "idle") return;
    const timer = setTimeout(() => setShareState("idle"), 3000);
    return () => clearTimeout(timer);
  }, [shareState]);

  return (
    <div className="bg-bg-main/80 border border-border-base rounded-lg p-4 md:p-5 mt-2 space-y-4">
      <QueryBuilder value={ast} onChange={onChange} options={options} />

      <div className="bg-bg-subtle/70 border-l-2 border-accent rounded-r-ui px-3.5 py-2.5">
        <span className="text-xs small-caps text-text-accent block mb-0.5">
          {t("currentSearch")}
        </span>
        <p className="text-sm text-text-main font-serif italic">{t("preview", { preview })}</p>
      </div>

      <div className="border-t border-border-base pt-3.5 flex flex-wrap items-center gap-2.5">
        <input
          type="text"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSave()}
          aria-label={t("filterNameAria")}
          placeholder={t("filterNamePlaceholder")}
          maxLength={60}
          className="min-h-10 bg-bg-card border border-border-strong text-text-main text-sm rounded-ui px-3 py-1.5 placeholder:text-text-accent/80 focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary"
        />
        <button
          type="button"
          onClick={handleSave}
          disabled={!nome.trim()}
          className="inline-flex items-center gap-1.5 min-h-10 px-3 rounded-ui border border-primary/40 bg-primary/8 text-primary text-xs font-semibold hover:bg-primary/15 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
          {t("saveFilter")}
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 min-h-10 px-3 rounded-ui border border-border-base bg-bg-card text-text-main hover:bg-item-hover text-xs font-semibold ml-auto transition-colors cursor-pointer"
        >
          {shareState === "copied" ? <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" /> : <Link2 className="h-3.5 w-3.5 text-text-accent" aria-hidden="true" />}
          {shareState === "copied" ? t("linkCopied") : t("shareSearch")}
        </button>
      </div>

      {/* Live region sempre montata: gli screen reader annunciano solo i
          cambi di contenuto di una regione già presente nel DOM. */}
      <p role="status" aria-live="polite" className="text-xs text-accent empty:hidden">
        {shareState === "too-long" && t("tooLong")}
      </p>

      {saved.length > 0 && (
        <div className="border-t border-border-base pt-3">
          <span className="text-xs small-caps text-text-accent block mb-2">
            {t("savedFilters")}
          </span>
          <div className="flex flex-wrap gap-2">
            {saved.map((query) => (
              <span
                key={query.id}
                className="inline-flex items-center gap-1 bg-bg-card border border-border-base rounded-full pl-3 pr-1 py-1 text-xs text-text-main shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => onChange(query.ast)}
                  className="hover:text-primary font-medium transition-colors cursor-pointer"
                  title={t("applyFilter")}
                >
                  {query.nome}
                </button>
                <button
                  type="button"
                  onClick={() => setSaved(deleteQuery(query.id))}
                  className="text-text-accent hover:text-accent p-1 rounded-full hover:bg-item-hover transition-colors cursor-pointer"
                  title={t("deleteFilter")}
                  aria-label={t("deleteFilterNamed", { nome: query.nome })}
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
