import { SEGNALAZIONE_LIMITS } from "@catasto/shared";

export type ErroreImmagine = "formato" | "peso";

export class ImmagineNonValida extends Error {
  constructor(readonly motivo: ErroreImmagine) {
    super(motivo);
  }
}

const PESO_MASSIMO_ORIGINALE = 40 * 1024 * 1024;
const LATI = [1600, 1200, 900] as const;
const QUALITA = [0.85, 0.7, 0.55] as const;

const inBlob = (canvas: HTMLCanvasElement, qualita: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", qualita));

const inDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

/**
 * JPEG entro il limite del server, come `data:` URL. Ridisegnare l'immagine
 * toglie anche i metadati della foto, posizione GPS compresa.
 */
export async function comprimiImmagine(file: File): Promise<string> {
  if (file.size > PESO_MASSIMO_ORIGINALE) throw new ImmagineNonValida("peso");
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    // Un formato che il browser non sa leggere, come HEIC fuori da Safari, o un file rovinato.
    throw new ImmagineNonValida("formato");
  }
  try {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new ImmagineNonValida("formato");
    for (const lato of LATI) {
      const scala = Math.min(1, lato / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scala));
      canvas.height = Math.max(1, Math.round(bitmap.height * scala));
      // Il JPEG non ha trasparenza: senza fondo diventerebbe nera.
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      for (const qualita of QUALITA) {
        const blob = await inBlob(canvas, qualita);
        if (blob && blob.size <= SEGNALAZIONE_LIMITS.immagine) return await inDataUrl(blob);
      }
    }
    throw new ImmagineNonValida("peso");
  } finally {
    bitmap.close();
  }
}
