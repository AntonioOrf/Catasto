/** Oltre, l'immagine non viene dal nostro form (che la riduce a 1600 px) e può pesare molto una volta aperta. */
const LATO_MASSIMO = 4000;

/** Marcatori SOF: contengono le dimensioni. C4, C8 e CC hanno altri significati. */
const isSof = (m: number) => m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc;

/**
 * Vero se i byte sono un JPEG: si scorrono i segmenti fino ai dati
 * dell'immagine, perché i primi byte da soli li può avere qualsiasi file.
 */
export function isJpeg(b: Buffer): boolean {
  if (b.length < 4 || b.readUInt16BE(0) !== 0xffd8 || b.readUInt16BE(b.length - 2) !== 0xffd9) return false;
  let dimensioni = false;
  for (let i = 2; i + 4 <= b.length; ) {
    if (b[i] !== 0xff) return false;
    const marcatore = b[i + 1];
    const lunghezza = b.readUInt16BE(i + 2);
    if (lunghezza < 2 || i + 2 + lunghezza > b.length) return false;
    if (marcatore === 0xda) return dimensioni;
    if (isSof(marcatore)) {
      if (lunghezza < 8) return false;
      const alto = b.readUInt16BE(i + 5);
      const largo = b.readUInt16BE(i + 7);
      if (!alto || !largo || alto > LATO_MASSIMO || largo > LATO_MASSIMO) return false;
      dimensioni = true;
    }
    i += 2 + lunghezza;
  }
  return false;
}
