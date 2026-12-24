-- Posizione di San Miniato.
--
-- `coordinates.json` dei dati del Repetti mette San Miniato a 43.566667, 10.85,
-- circa 12,5 km a sud della città: la 007 ha preso da lì i due terzieri, i 15
-- luoghi del contado senza una posizione loro, che hanno quella della pieve, e
-- Leporaia e Montebicchieri, calcolati a 4 e 5 miglia da San Miniato.
--
-- Il punto giusto è piazza del Duomo (OpenStreetMap). La stessa correzione è in
-- `utils/repetti.ts`, così un nuovo abbinamento non riporta l'errore.
--
-- Si spostano solo le righe ancora sul punto sbagliato e non riviste a mano:
-- rieseguire la migrazione non cambia nulla.

UPDATE luoghi_geo SET lat = 43.679650, lng = 10.851710
WHERE lat = 43.566667 AND lng = 10.850000 AND fonte LIKE 'Repetti%: SAN MINIATO, %' AND revisionato = 0;

UPDATE luoghi_geo SET lat = 43.679650, lng = 10.769547
WHERE id_registrazione = 152 AND lat = 43.566667 AND lng = 10.767991 AND revisionato = 0;

UPDATE luoghi_geo SET lat = 43.627128, lng = 10.779087
WHERE id_registrazione = 153 AND lat = 43.514145 AND lng = 10.777514 AND revisionato = 0;
