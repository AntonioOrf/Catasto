/** JPEG 1×1 valido; `lato` ne cambia solo le dimensioni dichiarate, `byte` ne aumenta il peso con un commento. */
export function jpegDiProva({ lato = 1, byte = 0 } = {}): Buffer {
  const base = Buffer.from(
    "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAAA//EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AN//Z",
    "base64",
  );
  const sof = base.indexOf(Buffer.from([0xff, 0xc0]));
  base.writeUInt16BE(lato, sof + 5);
  base.writeUInt16BE(lato, sof + 7);
  const commenti: Buffer[] = [];
  for (let resta = byte - base.length; resta > 0; ) {
    const testo = Math.min(Math.max(resta - 4, 0), 65_000);
    const segmento = Buffer.alloc(testo + 4);
    segmento.writeUInt16BE(0xfffe, 0);
    segmento.writeUInt16BE(testo + 2, 2);
    commenti.push(segmento);
    resta -= segmento.length;
  }
  return Buffer.concat([base.subarray(0, 2), ...commenti, base.subarray(2)]);
}
