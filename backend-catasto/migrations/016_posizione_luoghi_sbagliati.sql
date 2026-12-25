-- Posizione di 55 luoghi messi nel punto sbagliato, da 7 a 115 km di distanza.
--
-- Tre cause: gradi stampati male nel Repetti (Pescia, Poggibonsi, Borgo a
-- Buggiano, Vinci), omonimi scambiati (Chiusi del Casentino con la città della
-- Val di Chiana, Campiglia di Maremma con quella del Valdarno superiore) e
-- luoghi che prendevano la posizione, o la distanza, da questi.
--
-- Fonti: Repetti e toponimi di RETORE (Regione Toscana, CC BY), che riporta i
-- nomi delle mappe dei catasti storici di CASTORE. Valgono uguale: dove non
-- coincidono c'è il punto più probabile. Quattro restano `approssimata`:
-- Rocca di Chiusi, Faeta, Casa a' Frati e Bolsano.
--
-- Sono controllate una per una, quindi diventano `revisionato = 1`: un nuovo
-- abbinamento automatico non le riporta indietro. Si spostano solo le righe
-- ancora sul punto sbagliato: rieseguire la migrazione non cambia nulla.

-- Poggibonsi: longitudine stampata male nel Repetti
UPDATE luoghi_geo SET lat = 43.468900, lng = 11.146900, certezza = 'sicura', nome_moderno = 'Poggibonsi', fonte = 'RETORE: Poggibonsi (Repetti: POGGIBONSI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 300 AND lat = 43.466667 AND lng = 10.816667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.505530, lng = 11.178770, certezza = 'sicura', nome_moderno = 'Cinciano', fonte = 'RETORE: Cinciano (Repetti: CINCIANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 309 AND lat = 43.466667 AND lng = 10.816667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.479180, lng = 11.114090, certezza = 'sicura', nome_moderno = 'Casagliola', fonte = 'RETORE: Casagliola (Repetti: CASAGLIA e CASAGLIUOLA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 307 AND lat = 43.466667 AND lng = 10.816667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.460990, lng = 11.173460, certezza = 'sicura', nome_moderno = 'Luco', fonte = 'RETORE: Luco (Repetti: LUCO in Val d’Elsa)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 312 AND lat = 43.466667 AND lng = 10.816667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.476680, lng = 11.159240, certezza = 'approssimata', nome_moderno = 'Poggio ai Frati', fonte = 'RETORE: Poggio ai Frati', note = 'rivista', revisionato = 1
WHERE id_registrazione = 304 AND lat = 43.466667 AND lng = 10.816667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.450630, lng = 11.137990, certezza = 'sicura', nome_moderno = 'Pian dei Campi', fonte = 'RETORE: Pian dei Campi (Repetti: PIAN DEI CAMPI o DEL CAMPO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 305 AND lat = 43.466667 AND lng = 10.816667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.469850, lng = 11.095140, certezza = 'sicura', nome_moderno = 'Casaglia', fonte = 'RETORE: Casaglia (Repetti: CASAGLIA e CASAGLIUOLA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 308 AND lat = 43.466667 AND lng = 10.816667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.437060, lng = 11.188320, certezza = 'sicura', nome_moderno = 'Lecchi', fonte = 'RETORE: Lecchi (Repetti: LECCHI (S. MARIA A))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 316 AND lat = 43.466667 AND lng = 10.816667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.482100, lng = 11.170380, certezza = 'sicura', nome_moderno = 'Gavignano', fonte = 'RETORE: Gavignano (Repetti: GAVIGNANO in Val d’Elsa)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 302 AND lat = 43.488950 AND lng = 10.816667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.479740, lng = 11.196840, certezza = 'sicura', nome_moderno = 'Cedda', fonte = 'RETORE: Cedda (Repetti: CEDDA (S. PIETRO A))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 310 AND lat = 43.483721 AND lng = 10.873397 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.462280, lng = 11.189380, certezza = 'sicura', nome_moderno = 'Talciona', fonte = 'RETORE: Talciona (Repetti: TALCIONE)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 311 AND lat = 43.466667 AND lng = 10.857603 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.468290, lng = 11.207310, certezza = 'sicura', nome_moderno = 'Villole', fonte = 'RETORE: Villole (Repetti: VILLOLE in Val d’Elsa)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 313 AND lat = 43.466667 AND lng = 10.878072 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.448260, lng = 11.161820, certezza = 'sicura', nome_moderno = 'Megognano', fonte = 'RETORE: Megognano (Repetti: MEGOGNANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 314 AND lat = 43.445658 AND lng = 10.845613 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.416380, lng = 11.219270, certezza = 'approssimata', nome_moderno = 'Bolsano', fonte = 'Repetti: BOLSANO (S. LUCIA A)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 315 AND lat = 43.414145 AND lng = 10.889033 AND revisionato = 0;

-- Podesteria di Pescia: gradi stampati male nel Repetti
UPDATE luoghi_geo SET lat = 43.899150, lng = 10.691580, certezza = 'sicura', nome_moderno = 'Pescia', fonte = 'RETORE: Pescia (Repetti: PESCIA CITTA’ (PISCIA))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1636 AND lat = 43.350000 AND lng = 10.850000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.953950, lng = 10.718590, certezza = 'sicura', nome_moderno = 'Vellano', fonte = 'Repetti: VELLANO', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1638 AND lat = 43.350000 AND lng = 10.850000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.931210, lng = 10.692780, certezza = 'sicura', nome_moderno = 'Pietrabuona', fonte = 'Repetti: PIETRA BUONA', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1637 AND lat = 43.350000 AND lng = 10.850000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.976470, lng = 10.704150, certezza = 'sicura', nome_moderno = 'Castelvecchio di Vellano', fonte = 'RETORE: Castelvecchio di Vellano (Repetti: CASTELVECCHIO DI VELLANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1640 AND lat = 43.350000 AND lng = 10.850000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.962690, lng = 10.708740, certezza = 'sicura', nome_moderno = 'Sorana', fonte = 'Repetti: SORANA', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1639 AND lat = 43.350000 AND lng = 10.850000 AND revisionato = 0;

-- Capitanato di Campiglia: Maremma, non Valdarno superiore
UPDATE luoghi_geo SET lat = 43.059260, lng = 10.618320, certezza = 'sicura', nome_moderno = 'Campiglia Marittima', fonte = 'RETORE: Campiglia Marittima (Repetti: CAMPIGLIA di Maremma)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1441 AND lat = 43.534503 AND lng = 11.780737 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.270760, lng = 10.596970, certezza = 'sicura', nome_moderno = 'Bibbona', fonte = 'RETORE: Bibbona (Repetti: BIBBONA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1442 AND lat = 43.534503 AND lng = 11.780737 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.326850, lng = 10.627770, certezza = 'sicura', nome_moderno = 'Montescudaio', fonte = 'RETORE: Montescudaio (Repetti: MONTE SCUDAJO, o MONTESCUDAJO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1444 AND lat = 43.534503 AND lng = 11.780737 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.160700, lng = 10.611000, certezza = 'sicura', nome_moderno = 'Castagneto Carducci', fonte = 'Repetti: CASTAGNETO DELLA GHERARDESCA', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1447 AND lat = 43.534503 AND lng = 11.780737 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.314400, lng = 10.634000, certezza = 'sicura', nome_moderno = 'Guardistallo', fonte = 'RETORE: Guardistallo (Repetti: GUARDISTALLO, gia Gualdistallo)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1443 AND lat = 43.534503 AND lng = 11.780737 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.234390, lng = 10.618080, certezza = 'sicura', nome_moderno = 'Bolgheri', fonte = 'RETORE: Bolgheri (Repetti: BOLGHERI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1448 AND lat = 43.534503 AND lng = 11.780737 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.297200, lng = 10.614250, certezza = 'sicura', nome_moderno = 'Casale Marittimo', fonte = 'Repetti: CASALE nella Maremma volterrana', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1445 AND lat = 43.534503 AND lng = 11.780737 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.145220, lng = 10.586350, certezza = 'sicura', nome_moderno = 'Torre di Donoratico', fonte = 'RETORE: Torre di Donoratico (Repetti: DONORATICO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1446 AND lat = 43.534503 AND lng = 11.780737 AND revisionato = 0;

-- Podesteria di Chiusi: Casentino, non Val di Chiana
UPDATE luoghi_geo SET lat = 43.698340, lng = 11.937040, certezza = 'sicura', nome_moderno = 'Chiusi della Verna', fonte = 'RETORE: Chiusi della Verna (Repetti: CHIUSI DEL CASENTINO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1149 AND lat = 43.016515 AND lng = 11.947736 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.744440, lng = 11.945640, certezza = 'sicura', nome_moderno = 'Montefatucchio', fonte = 'Repetti: MONTE FATUCCHIO', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1144 AND lat = 43.016515 AND lng = 11.947736 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.697720, lng = 11.988380, certezza = 'sicura', nome_moderno = 'Montalone', fonte = 'Repetti: MONTALONE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1146 AND lat = 43.016515 AND lng = 11.947736 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.768890, lng = 11.918540, certezza = 'sicura', nome_moderno = 'Corezzo', fonte = 'RETORE: Corezzo (Repetti: COREZZO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1145 AND lat = 43.016515 AND lng = 11.947736 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.765520, lng = 11.903060, certezza = 'sicura', nome_moderno = 'Frassineta', fonte = 'Repetti: FRASSINETA nel Val d''Arno casentinese', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1148 AND lat = 43.016515 AND lng = 11.947736 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.697590, lng = 11.855990, certezza = 'sicura', nome_moderno = 'Campi', fonte = 'RETORE: Campi (Repetti: CAMPI DI BIBBIENA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1151 AND lat = 43.016515 AND lng = 11.947736 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.683900, lng = 11.871640, certezza = 'sicura', nome_moderno = 'Sarna', fonte = 'Repetti: SARNA', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1150 AND lat = 43.016515 AND lng = 11.947736 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.700160, lng = 11.948610, certezza = 'approssimata', nome_moderno = 'La Rocca', fonte = 'RETORE: La Rocca (Repetti: CHIUSI DEL CASENTINO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1157 AND lat = 43.016515 AND lng = 11.947736 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.698580, lng = 11.899020, certezza = 'sicura', nome_moderno = 'Dama', fonte = 'RETORE: Dama (Repetti: DAMA (S. LORENZO A))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1152 AND lat = 43.016515 AND lng = 11.947736 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.678320, lng = 11.836430, certezza = 'sicura', nome_moderno = 'Montecchio', fonte = 'RETORE: Montecchio (Repetti: MONTECCHIO nel Val d’Arno casentinese)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1153 AND lat = 43.233644 AND lng = 11.929977 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.653600, lng = 11.851540, certezza = 'sicura', nome_moderno = 'Gargiano', fonte = 'RETORE: Gargiano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1155 AND lat = 43.016515 AND lng = 11.947736 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.744550, lng = 11.897680, certezza = 'sicura', nome_moderno = 'Pezza', fonte = 'Repetti: PEZZA', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1147 AND lat = 43.016515 AND lng = 11.947736 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.728730, lng = 11.953810, certezza = 'sicura', nome_moderno = 'Giampereta', fonte = 'Repetti: GIAMPERETA', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1143 AND lat = 43.016515 AND lng = 11.947736 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.686480, lng = 11.906290, certezza = 'sicura', nome_moderno = 'Fognano', fonte = 'Repetti: FOGNANO, FIGNANO nel Val d’Arno casentinese', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1156 AND lat = 43.016515 AND lng = 11.947736 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.709730, lng = 11.890890, certezza = 'sicura', nome_moderno = 'Tramoggiano', fonte = 'RETORE: Tramoggiano (Repetti: GELLO DELL’ABATE, o sia GELLO del Casentino)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1154 AND lat = 43.016515 AND lng = 11.947736 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.689750, lng = 11.837760, certezza = 'approssimata', nome_moderno = 'Fonte Farneta', fonte = 'RETORE: Fonte Farneta (Repetti: FARNETA (FONTE))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1158 AND lat = 43.016515 AND lng = 11.947736 AND revisionato = 0;

-- Gli altri
UPDATE luoghi_geo SET lat = 43.414940, lng = 11.077920, certezza = 'sicura', nome_moderno = 'Campiglia dei Foci', fonte = 'RETORE: Campiglia dei Foci (Repetti: CAMPIGLIA di Val d’Elsa)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1691 AND lat = 43.534503 AND lng = 11.780737 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.564840, lng = 11.525390, certezza = 'sicura', nome_moderno = 'San Giovanni Valdarno', fonte = 'RETORE: San Giovanni Valdarno (Repetti: SAN GIOVANNI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 441 AND lat = 43.518056 AND lng = 11.468333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.727300, lng = 10.587720, certezza = 'sicura', nome_moderno = 'Buti', fonte = 'Repetti: BUTI', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1491 AND lat = 42.943779 AND lng = 10.753888 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.256830, lng = 12.109550, certezza = 'sicura', nome_moderno = 'Pierle', fonte = 'Repetti: PIERLE e VAL DI PIERLE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1098 AND lat = 42.943779 AND lng = 10.753888 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.846690, lng = 10.939870, certezza = 'sicura', nome_moderno = 'Montemagno di Quarrata', fonte = 'Repetti: MONTE MAGNO DI TIZZANA', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1605 AND lat = 43.720141 AND lng = 10.538303 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.880520, lng = 10.726120, certezza = 'sicura', nome_moderno = 'Borgo a Buggiano', fonte = 'RETORE: Borgo a Buggiano (Repetti: BORGO A BUGGIANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1629 AND lat = 43.683333 AND lng = 10.718056 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.786810, lng = 10.926580, certezza = 'sicura', nome_moderno = 'Vinci', fonte = 'RETORE: Vinci (Repetti: VINCI detto ancora VINCI FIORENTINO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 599 AND lat = 43.800000 AND lng = 10.750000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.785250, lng = 10.907600, certezza = 'sicura', nome_moderno = 'San Pantaleo', fonte = 'RETORE: San Pantaleo (Repetti: PANTALEONE (S.) A S. PANTALEO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 600 AND lat = 43.800000 AND lng = 10.750000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.692740, lng = 10.897260, certezza = 'sicura', nome_moderno = 'Borgo a S. Fiora', fonte = 'RETORE: Borgo a S. Fiora (Repetti: BASTIA nel Val d’arno inferiore)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 166 AND lat = 43.683333 AND lng = 10.718056 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.781770, lng = 10.955270, certezza = 'sicura', nome_moderno = 'Vitolini', fonte = 'RETORE: Vitolini (Repetti: VITOLINI, o VITOLINO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 608 AND lat = 43.778991 AND lng = 10.779108 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.750570, lng = 10.952590, certezza = 'sicura', nome_moderno = 'Collegonzi', fonte = 'RETORE: Collegonzi (Repetti: COLLE GONZI o COLLEGONZI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 610 AND lat = 43.768487 AND lng = 10.793661 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.886300, lng = 10.722590, certezza = 'sicura', nome_moderno = 'Stignano', fonte = 'RETORE: Stignano (Repetti: STIGNANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1630 AND lat = 43.688586 AND lng = 10.710793 AND revisionato = 0;
