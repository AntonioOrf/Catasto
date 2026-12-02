import pool from "../config/db.js";

const PORTALE = "https://archivinazionali.cultura.gov.it";
const API_IIIF = "https://public-api.prod.os01.ocp.cineca.it/api/v1/apipublic/resource";

/** Home del Portale Archivi Nazionali: destinazione per i volumi non mappati. */
export const PORTALE_HOME = `${PORTALE}/it/`;

export interface VolumeArchivioNazionale {
  /** Id dell'unità archivistica sul Portale Archivi Nazionali. */
  unitaArchivistica: string;
  /** Manifest IIIF Presentation 3 del volume. */
  manifestUrl: string;
  /** Scheda del volume con il visore Mirador. */
  schedaUrl: string;
}

const UUID = /^[0-9A-F]{32}$/i;
const DIGITS = /^\d+$/;

/**
 * Indirizzi del volume sul Portale Archivi Nazionali a partire da una riga di
 * `archivio_nazionale_volumi` (migrazione 009). I valori finiscono in URL
 * verso servizi esterni: una riga non conforme vale come volume assente.
 */
export function toVolume(row: { unita_archivistica?: unknown; risorsa?: unknown; manifest?: unknown } | undefined): VolumeArchivioNazionale | null {
  if (!row) return null;
  const ua = String(row.unita_archivistica ?? "");
  const risorsa = String(row.risorsa ?? "");
  const manifest = String(row.manifest ?? "");
  if (!DIGITS.test(ua) || !UUID.test(risorsa) || !UUID.test(manifest)) return null;
  return {
    unitaArchivistica: ua,
    manifestUrl: `${API_IIIF}/${risorsa}/manifest/${manifest}`,
    schedaUrl: `${PORTALE}/it/unita-archivistica/-/ua/view/${ua}`,
  };
}

export const ArchivioModel = {
  /** Volume corrispondente all'id ICAR conservato in `codice_archivio`, se digitalizzato. */
  async findVolume(codiceArchivio: string | number): Promise<VolumeArchivioNazionale | null> {
    const [rows]: any = await pool.query(
      "SELECT unita_archivistica, risorsa, manifest FROM archivio_nazionale_volumi WHERE codice_archivio = ?",
      [String(codiceArchivio)],
    );
    return toVolume(rows[0]);
  },
};
