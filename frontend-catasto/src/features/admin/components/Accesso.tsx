import { useState, type FormEvent } from "react";
import { userMessage } from "../../../api/client";
import { useAccedi } from "../api";
import { campo, etichetta, pulsantePieno } from "../stili";

export default function Accesso() {
  const [token, setToken] = useState("");
  const accedi = useAccedi();

  const invia = (e: FormEvent) => {
    e.preventDefault();
    if (token.trim()) accedi.mutate(token.trim());
  };

  return (
    <main className="flex-1 flex items-start justify-center px-4 py-12 sm:py-24">
      <form onSubmit={invia} className="w-full max-w-sm bg-bg-card border border-border-base rounded-lg p-6 space-y-4">
        <h1 className="text-2xl font-serif font-semibold text-accent-strong">Accesso della redazione</h1>
        <div>
          <label htmlFor="admin-token" className={etichetta}>
            Token personale
          </label>
          <input
            id="admin-token"
            type="password"
            autoComplete="current-password"
            required
            value={token}
            onChange={(e) => setToken(e.target.value)}
            aria-describedby="admin-token-aiuto"
            className={`${campo} min-h-11`}
          />
          <p id="admin-token-aiuto" className="mt-1 text-xs text-text-accent">
            Resti collegato su questo browser per 30 giorni.
          </p>
        </div>
        {accedi.isError && (
          <p role="alert" className="text-sm text-text-symbols">
            {userMessage(accedi.error, "Accesso non riuscito")}
          </p>
        )}
        <button type="submit" disabled={accedi.isPending} className={`${pulsantePieno} w-full`}>
          {accedi.isPending ? "Accesso in corso…" : "Accedi"}
        </button>
      </form>
    </main>
  );
}
