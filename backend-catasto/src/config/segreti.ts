/**
 * Valori di esempio pubblicati nel repository (.env.prod.example, deploy/,
 * docs/): chiunque li conosce, quindi in produzione equivalgono a nessun
 * segreto. Con ADMIN_TOKEN aprirebbero l'area di moderazione.
 */
const VALORI_DI_ESEMPIO = new Set([
  "stringa_casuale_lunga",
  "token_moderazione_segreto",
  "segreto_di_prova",
  "token_di_prova",
  "test_secret",
  "test_token",
  "cambiami",
]);

const SEGRETI = ["ADMIN_TOKEN", "SEGNALAZIONI_SALT", "MODERAZIONE_SECRET"] as const;

/** In produzione blocca l'avvio se un segreto ha ancora il valore di esempio. */
export function verificaSegreti(env: NodeJS.ProcessEnv = process.env): void {
  if (env.NODE_ENV !== "production") return;
  const daCambiare = SEGRETI.filter((nome) => VALORI_DI_ESEMPIO.has(env[nome]?.trim() ?? ""));
  if (daCambiare.length > 0) {
    throw new Error(
      `${daCambiare.join(", ")}: valore di esempio pubblicato nel repository. Impostare una stringa casuale, ad esempio con: openssl rand -hex 32`,
    );
  }
}
