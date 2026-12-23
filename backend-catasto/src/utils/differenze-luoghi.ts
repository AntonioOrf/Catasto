import { distanzaKm } from "./repetti.js";

/** Riga di un CSV di `repetti:abbina`: i campi restano testo. */
export type RigaAbbinamento = Record<string, string>;

/** Colonne in testa al CSV delle differenze, prima di quelle degli abbinamenti. */
export const COLONNE_DIFFERENZE = ["spostamento_km", "certezza_prima", "lat_prima", "lng_prima", "repetti_titolo_prima", "pieve_titolo_prima"] as const;

const CAMPI_CONFRONTATI = ["certezza", "lat", "lng", "repetti_titolo", "motivo"] as const;

/** Spostamento del luogo in km, vuoto se prima o dopo non aveva coordinate. */
function spostamento(prima: RigaAbbinamento, dopo: RigaAbbinamento): string {
  if (!prima.lat || !dopo.lat) return "";
  return distanzaKm({ lat: Number(prima.lat), lng: Number(prima.lng) }, { lat: Number(dopo.lat), lng: Number(dopo.lng) }).toFixed(1);
}

/**
 * Luoghi che cambiano fra due abbinamenti, dai più spostati: i più utili da
 * rivedere per primi. I luoghi nuovi nel secondo file contano come cambiati.
 */
export function differenzeAbbinamenti(prima: RigaAbbinamento[], dopo: RigaAbbinamento[]): RigaAbbinamento[] {
  const vecchi = new Map(prima.map((r) => [r.id_registrazione, r]));
  return dopo
    .flatMap((r) => {
      const v = vecchi.get(r.id_registrazione) ?? {};
      if (CAMPI_CONFRONTATI.every((c) => (v[c] ?? "") === (r[c] ?? "")) && vecchi.has(r.id_registrazione)) return [];
      return [
        {
          spostamento_km: spostamento(v, r),
          certezza_prima: v.certezza ?? "",
          lat_prima: v.lat ?? "",
          lng_prima: v.lng ?? "",
          repetti_titolo_prima: v.repetti_titolo ?? "",
          pieve_titolo_prima: v.pieve_titolo ?? "",
          ...r,
        },
      ];
    })
    .sort((a, b) => Number(b.spostamento_km || -1) - Number(a.spostamento_km || -1));
}
