-- Contadi di Arezzo, Cortona e Castiglion Fiorentino: 46 luoghi.
--
-- - 19 stavano sul punto di un altro luogo, quasi sempre il capoluogo della
--   loro podesteria (Subbiano, Verghereto, Monte San Savino, Civitella).
-- - 27 stanno nelle stesse zone, da 1 a 29 km dal loro paese. Sei erano a
--   oltre 13 km, quasi tutti scambiati con un omonimo (Gello, San Leo, Maiano).
--
-- Fonti e regole come nella 016, nella 017 e nella 018: toponimi di RETORE
-- (Regione Toscana, CC BY), che riporta i nomi delle mappe di CASTORE, e
-- Repetti; il luogo si cerca dentro la sua podesteria, con l'ordine del catasto
-- come conferma. Solo per Montepetroso (1140) il punto viene da OpenStreetMap:
-- RETORE non ha il nome e il Repetti descrive il luogo senza darne i gradi.
--
-- Restano `approssimata` 6 luoghi. Capoione (1187) si legge come Capolona e va
-- alla Badia a Capolona, dove il nome antico è rimasto.
--
-- Tutte diventano `revisionato = 1`. Si aggiornano solo le righe ancora sul
-- punto sbagliato: rieseguire la migrazione non cambia nulla.

UPDATE luoghi_geo SET lat = 43.323090, lng = 12.103680, certezza = 'sicura', nome_moderno = 'Teverina', fonte = 'RETORE: Teverina (Repetti: TEVERINA (VILLA DI))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1068 AND lat = 43.310723 AND lng = 12.094638 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.336590, lng = 12.085580, certezza = 'sicura', nome_moderno = 'Vaglie', fonte = 'RETORE: Vaglie (Repetti: VAGLIE o VAGLI di Cortona)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1083 AND lat = 43.369717 AND lng = 12.115160 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.256590, lng = 12.009820, certezza = 'sicura', nome_moderno = 'Montalla', fonte = 'RETORE: Montalla (Repetti: MONTALLA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1088 AND lat = 43.254169 AND lng = 12.014167 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.266220, lng = 12.016870, certezza = 'sicura', nome_moderno = 'Metelliano', fonte = 'RETORE: Metelliano (Repetti: MITIGLIANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1090 AND lat = 43.254169 AND lng = 12.014167 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.360990, lng = 11.914300, certezza = 'sicura', nome_moderno = 'Cozzano', fonte = 'RETORE: Cozzano (Repetti: COZZANA o COZZANO in Val di Chiana)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1109 AND lat = 43.372879 AND lng = 11.879561 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.360570, lng = 12.004580, certezza = 'sicura', nome_moderno = 'Polvano', fonte = 'RETORE: Polvano (Repetti: POLVANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1118 AND lat = 43.383383 AND lng = 11.980665 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.355220, lng = 11.994720, certezza = 'sicura', nome_moderno = 'Il Toppo', fonte = 'RETORE: Il Toppo', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1121 AND lat = 43.410036 AND lng = 11.797627 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.495950, lng = 12.021820, certezza = 'sicura', nome_moderno = 'Toppole', fonte = 'RETORE: Toppole (Repetti: TOPPOLE o TOPPOLI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1134 AND lat = 43.496400 AND lng = 12.054581 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.777010, lng = 12.069360, certezza = 'sicura', nome_moderno = 'Cotolo', fonte = 'RETORE: Cotolo', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1139 AND lat = 43.792648 AND lng = 12.003210 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.820908, lng = 12.071169, certezza = 'approssimata', nome_moderno = 'Monte Petroso', fonte = 'OpenStreetMap: Castello di Monte Petroso (Repetti: MONTE PETROSO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1140 AND lat = 43.651518 AND lng = 12.064837 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.822409, lng = 12.103865, certezza = 'sicura', nome_moderno = 'La Rocchetta', fonte = 'Repetti: ROCCHETTA DEL PRIORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1141 AND lat = 43.792648 AND lng = 12.003210 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.752510, lng = 12.082500, certezza = 'sicura', nome_moderno = 'Colorio', fonte = 'RETORE: Colorio (Repetti: COLORIO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1142 AND lat = 43.792648 AND lng = 12.003210 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.603581, lng = 11.804724, certezza = 'approssimata', nome_moderno = 'Montaguto di Talla', fonte = 'Repetti: MONTAGUTO, o MONTAGUTELLO DI TALLA', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1177 AND lat = 43.654028 AND lng = 11.788439 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.578070, lng = 11.871860, certezza = 'sicura', nome_moderno = 'Subbiano', fonte = 'RETORE: Subbiano (Repetti: SUBBIANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1184 AND lat = 43.583333 AND lng = 11.800000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.533710, lng = 11.797380, certezza = 'sicura', nome_moderno = 'Pieve San Giovanni', fonte = 'RETORE: Pieve San Giovanni', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1185 AND lat = 43.583333 AND lng = 11.800000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.573850, lng = 11.821080, certezza = 'sicura', nome_moderno = 'Bibbiano', fonte = 'RETORE: Bibbiano (Repetti: BIBBIANO (S. MARIA A))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1186 AND lat = 43.583333 AND lng = 11.800000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.527430, lng = 11.829070, certezza = 'approssimata', nome_moderno = 'Badia a Capolona', fonte = 'RETORE: Badia a Capolona (Repetti: CAPOLONA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1187 AND lat = 43.583333 AND lng = 11.800000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.557870, lng = 11.894010, certezza = 'sicura', nome_moderno = 'Montegiovi', fonte = 'RETORE: Montegiovi', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1188 AND lat = 43.583333 AND lng = 11.800000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.576000, lng = 11.956060, certezza = 'sicura', nome_moderno = 'Savorgnano', fonte = 'RETORE: Savorgnano (Repetti: SAVORNIANO, o SAVORGNANO nella Val Tiberina)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1189 AND lat = 43.583333 AND lng = 11.902540 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.586030, lng = 11.838740, certezza = 'sicura', nome_moderno = 'Belfiore', fonte = 'RETORE: Belfiore (Repetti: BELFIORE (S. APOLLINARE A))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1190 AND lat = 43.567563 AND lng = 11.881853 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.556030, lng = 11.840070, certezza = 'sicura', nome_moderno = 'San Martino sopr''Arno', fonte = 'RETORE: S. Martino sopr’ Arno (Repetti: ARNO (S. MARTINO SOPR’))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1191 AND lat = 43.583333 AND lng = 11.800000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.591200, lng = 11.903640, certezza = 'approssimata', nome_moderno = 'Catenaia', fonte = 'RETORE: Catenaia (Repetti: CATENAJA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1192 AND lat = 43.583333 AND lng = 11.800000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.629470, lng = 11.853530, certezza = 'sicura', nome_moderno = 'Santa Mama', fonte = 'RETORE: Santa Mama (Repetti: MAMMA (S.) A S. MAMANTE)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1194 AND lat = 43.583333 AND lng = 11.800000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.626950, lng = 12.061670, certezza = 'sicura', nome_moderno = 'Sigliano', fonte = 'RETORE: Sigliano (Repetti: SIGLIANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1200 AND lat = 43.609935 AND lng = 12.041589 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.726740, lng = 12.019690, certezza = 'sicura', nome_moderno = 'Bulciano', fonte = 'RETORE: Bulciano (Repetti: BULCIANO e BULCIANELLA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1204 AND lat = 43.758489 AND lng = 12.041589 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.639610, lng = 12.100820, certezza = 'sicura', nome_moderno = 'Brancialino', fonte = 'RETORE: Brancialino (Repetti: BRANCIALINO (SS. Fabiano e Sebastiano))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1207 AND lat = 43.616835 AND lng = 12.114199 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.538420, lng = 11.976790, certezza = 'sicura', nome_moderno = 'Gello', fonte = 'RETORE: Gello (Repetti: GELLO DI ANGHIARI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1210 AND lat = 43.313450 AND lng = 11.786013 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.340330, lng = 11.675220, certezza = 'sicura', nome_moderno = 'Gargonza', fonte = 'RETORE: Gargonza (Repetti: GARGONZA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1214 AND lat = 43.331423 AND lng = 11.725351 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.358870, lng = 11.638010, certezza = 'sicura', nome_moderno = 'Palazzuolo Alto', fonte = 'RETORE: Palazzuolo Alto (Repetti: PALAZZUOLO o PALAZZOLO del Monte San Savino)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1215 AND lat = 43.331423 AND lng = 11.725351 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.386850, lng = 11.733750, certezza = 'sicura', nome_moderno = 'Oliveto', fonte = 'RETORE: Oliveto (Repetti: OLIVETO DI CIVITELLA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1220 AND lat = 43.416667 AND lng = 11.716667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.399260, lng = 11.687810, certezza = 'sicura', nome_moderno = 'Cornia', fonte = 'RETORE: Cornia', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1221 AND lat = 43.416667 AND lng = 11.716667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.469690, lng = 11.726100, certezza = 'sicura', nome_moderno = 'Montarfoni', fonte = 'RETORE: Montarfoni (Repetti: MONT’ARFONE o MONTARFONI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1225 AND lat = 43.476088 AND lng = 11.716667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.436510, lng = 11.645620, certezza = 'sicura', nome_moderno = 'Badia Agnano', fonte = 'RETORE: Badia Agnano (Repetti: AGNANO di Val d''Ambra)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1231 AND lat = 43.405196 AND lng = 11.768214 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.533620, lng = 11.899440, certezza = 'sicura', nome_moderno = 'La Chiassa', fonte = 'RETORE: La Chiassa (Repetti: CHIASSA (S. MARIA DELLA))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1237 AND lat = 43.562049 AND lng = 11.926185 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.517210, lng = 11.887450, certezza = 'sicura', nome_moderno = 'Tregozzano', fonte = 'RETORE: Tregozzano (Repetti: TREGOZZANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1252 AND lat = 43.508142 AND lng = 11.881853 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.446070, lng = 11.834950, certezza = 'sicura', nome_moderno = 'Agazzi', fonte = 'RETORE: Agazzi (Repetti: AGAZZI e VIGNALE DI AGAZZI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1253 AND lat = 43.437315 AND lng = 11.845672 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.363490, lng = 11.891820, certezza = 'sicura', nome_moderno = 'Vitiano', fonte = 'RETORE: Vitiano (Repetti: VITIANO DELLA PIEVE AL TOPPO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1262 AND lat = 43.400550 AND lng = 11.968689 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.432630, lng = 11.871800, certezza = 'sicura', nome_moderno = 'San Marco', fonte = 'RETORE: San Marco (Repetti: VILLA ALBA, o VILLALBA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1264 AND lat = 43.404154 AND lng = 11.881853 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.423890, lng = 11.882290, certezza = 'sicura', nome_moderno = 'Saccione', fonte = 'RETORE: Saccione (Repetti: SACCIONE (S. AGATA A))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1267 AND lat = 43.408677 AND lng = 11.913183 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.423890, lng = 11.979670, certezza = 'sicura', nome_moderno = 'Maiano', fonte = 'RETORE: Maiano (Repetti: MAJANO (PIANO DI))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1283 AND lat = 43.484597 AND lng = 11.758547 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.445960, lng = 12.027040, certezza = 'approssimata', nome_moderno = 'Quercia di Corneto', fonte = 'RETORE: Quercia di Corneto', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1286 AND lat = 43.463576 AND lng = 11.943255 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.440370, lng = 12.033280, certezza = 'sicura', nome_moderno = 'Bivignano', fonte = 'RETORE: Bivignano (Repetti: BIVIGNANO (S. MARIA A))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1291 AND lat = 43.463576 AND lng = 12.086526 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.434440, lng = 12.004600, certezza = 'approssimata', nome_moderno = 'Le Croci', fonte = 'RETORE: Le Croci', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1292 AND lat = 43.538565 AND lng = 12.096882 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.455270, lng = 11.789090, certezza = 'sicura', nome_moderno = 'Ruscello', fonte = 'RETORE: Ruscello (Repetti: RUSCELLO in Val di Chiana)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1294 AND lat = 43.463576 AND lng = 11.799984 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.518230, lng = 11.850380, certezza = 'sicura', nome_moderno = 'Petrognano', fonte = 'RETORE: Petrognano (Repetti: PETROGNANO nel Val d’Arno aretino)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1303 AND lat = 43.522997 AND lng = 11.881853 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.475290, lng = 11.842880, certezza = 'sicura', nome_moderno = 'San Leo', fonte = 'RETORE: San Leo', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1308 AND lat = 43.533554 AND lng = 12.090490 AND revisionato = 0;
