-- Ultimi luoghi del contado senza posizione, e quelli ancora fuori posto: 140.
--
-- - 122 non avevano un punto e non comparivano sulla mappa: contadi di Arezzo,
--   Cortona, Castiglion Fiorentino, Pisa, Pistoia, San Gimignano, Colle e
--   Volterra, montagna pistoiese, Val di Nievole e due popoli del Podere.
-- - 18 stavano nel posto sbagliato: 14 del contado di San Gimignano e uno di
--   Colle erano scambiati con un omonimo o con un altro luogo, da 12 a 71 km
--   più in là; tre del contado di Pistoia erano da 3 a 13 km fuori posto.
--
-- Fonti e regole come nelle migrazioni dalla 016 alla 019: toponimi di RETORE
-- (Regione Toscana), che riporta i nomi delle mappe di CASTORE, e Repetti; il
-- luogo si cerca dentro la sua circoscrizione, con l'ordine del catasto come
-- conferma dove l'elenco non è alfabetico. Alcuni nomi si riconoscono grazie al
-- Repetti: Bradeglio (1560) è Cireglio, Pagagnano (1248) è unito a Gello,
-- Riparmarancia (1726) è Pomarance.
--
-- Restano `approssimata` 17 luoghi: il nome o il punto non sono certi. Per
-- Fontanella (1111) il punto è il fosso omonimo di OpenStreetMap: RETORE non ha
-- il nome e il Repetti dice solo che il popolo fu unito a Petreto.
--
-- Non si trovano, e restano fuori dalla mappa: Gignano (1063), Torrigna (1072),
-- Renza (1075), Salatri (1113), Comonia (1120), Cadipicci (1124), Sittignano
-- (1197), Gircaldo (1241), Rughetino (1261), Sant'Arcangelo (1269), Cora (1558),
-- Sarlocco (1568), S. Maria a Canagnano (1574), Vorlignano (1702), Conco (1706),
-- Boscone (1707) e i quattro già tolti dalla 017 e dalla 018.
--
-- Tutte diventano `revisionato = 1`. Si aggiornano solo le righe ancora senza
-- punto o sul punto sbagliato: rieseguire la migrazione non cambia nulla.

UPDATE luoghi_geo SET lat = 44.129630, lng = 11.514030, certezza = 'sicura', nome_moderno = 'Bibbiana', fonte = 'RETORE: Bibbiana (Repetti: BIBBIANA nell’Appennino di Palazzuolo in Romagna)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 938 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.105950, lng = 11.483490, certezza = 'sicura', nome_moderno = 'Campanara', fonte = 'RETORE: Campanara', note = 'rivista', revisionato = 1
WHERE id_registrazione = 946 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.259530, lng = 11.978120, certezza = 'sicura', nome_moderno = 'Camucia', fonte = 'RETORE: Camucia', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1058 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.286910, lng = 12.031590, certezza = 'sicura', nome_moderno = 'Castel Giraldi', fonte = 'RETORE: Castel Giraldi', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1059 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.254440, lng = 11.894140, certezza = 'sicura', nome_moderno = 'Cerreto', fonte = 'RETORE: Cerreto (Repetti: CERRETO DI CORTONA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1062 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.256460, lng = 11.872440, certezza = 'sicura', nome_moderno = 'Creti', fonte = 'RETORE: Creti (Repetti: CRETE o CRETI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1064 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.252070, lng = 11.912770, certezza = 'sicura', nome_moderno = 'Fratticciola', fonte = 'RETORE: Fratticciola', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1065 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.343600, lng = 12.100500, certezza = 'sicura', nome_moderno = 'Acquaviva', fonte = 'RETORE: Acquaviva (Repetti: ACQUAVIVA nel Cortonese)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1066 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.361990, lng = 12.094450, certezza = 'approssimata', nome_moderno = 'Troppiano', fonte = 'RETORE: Troppiano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1069 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.364650, lng = 12.103330, certezza = 'approssimata', nome_moderno = 'Ogna', fonte = 'RETORE: Ogna', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1070 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.332350, lng = 12.064730, certezza = 'sicura', nome_moderno = 'Bagnolo', fonte = 'RETORE: Bagnolo (Repetti: BAGNOLO di Cortona)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1071 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.308700, lng = 12.092600, certezza = 'sicura', nome_moderno = 'Valle Dame', fonte = 'RETORE: Valle Dame (Repetti: VALLE A DAME, O VALLE DAME)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1074 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.290100, lng = 11.952440, certezza = 'sicura', nome_moderno = 'Pecciano', fonte = 'RETORE: Pecciano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1079 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.250210, lng = 11.935860, certezza = 'sicura', nome_moderno = 'Monsigliolo', fonte = 'RETORE: Monsigliolo (Repetti: MONSIGLIOLO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1080 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.212260, lng = 12.012230, certezza = 'sicura', nome_moderno = 'Pieve di Terontola', fonte = 'RETORE: Pieve di Terontola (Repetti: TERENTOLA o TERONTOLA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1085 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.230590, lng = 12.003610, certezza = 'approssimata', nome_moderno = 'Ossaia', fonte = 'RETORE: Ossaja (Repetti: OSSAJA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1086 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.276600, lng = 11.925450, certezza = 'sicura', nome_moderno = 'Fratta', fonte = 'RETORE: Fratta (Repetti: FRATTA DI CORTONA o VILLA DELLA FRATTA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1089 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.291400, lng = 11.966040, certezza = 'sicura', nome_moderno = 'Cegliolo', fonte = 'RETORE: Cegliolo (Repetti: CEGLIOLO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1091 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.223170, lng = 12.017380, certezza = 'sicura', nome_moderno = 'Bacialla', fonte = 'RETORE: Bacialla (Repetti: BACIALLA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1094 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.274490, lng = 12.157940, certezza = 'sicura', nome_moderno = 'Danciano', fonte = 'RETORE: Danciano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1099 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.335640, lng = 11.949680, certezza = 'sicura', nome_moderno = 'Pergognano', fonte = 'RETORE: Pergognano (Repetti: PERGOGNANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1103 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.345210, lng = 11.975230, certezza = 'sicura', nome_moderno = 'Petreto', fonte = 'RETORE: Petreto (Repetti: PETRETO in Val di Chiana)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1104 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.333010, lng = 11.969870, certezza = 'approssimata', nome_moderno = 'Fontanelle', fonte = 'OpenStreetMap: Fosso Fontanelle (Repetti: FONTANELLE)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1111 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.347500, lng = 11.990380, certezza = 'sicura', nome_moderno = 'Gaggioleto', fonte = 'RETORE: Gaggioleto', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1114 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.350460, lng = 11.989090, certezza = 'sicura', nome_moderno = 'Pieve di Chio', fonte = 'RETORE: Pieve di Chio (Repetti: CHIO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1115 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.346910, lng = 11.999090, certezza = 'sicura', nome_moderno = 'Castelluzzo', fonte = 'RETORE: Castelluzzo', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1116 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.359120, lng = 11.978210, certezza = 'sicura', nome_moderno = 'Taragnano', fonte = 'RETORE: Taragnano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1119 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.352840, lng = 11.939150, certezza = 'sicura', nome_moderno = 'Senaia', fonte = 'RETORE: Senaia', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1125 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.362870, lng = 11.984770, certezza = 'sicura', nome_moderno = 'Sant’Enea', fonte = 'RETORE: Sant’Enea (Repetti: ENEA (S.))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1126 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.147310, lng = 11.900060, certezza = 'sicura', nome_moderno = 'Valiano', fonte = 'RETORE: Valiano (Repetti: VALIANO nella Val di Chiana)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1131 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.520390, lng = 12.044290, certezza = 'sicura', nome_moderno = 'Pianettole', fonte = 'RETORE: Pianettole (Repetti: PIANETTOLE)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1133 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.637960, lng = 12.095080, certezza = 'approssimata', nome_moderno = 'Case Caciano', fonte = 'RETORE: Case Caciano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1135 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.669270, lng = 12.045090, certezza = 'sicura', nome_moderno = 'Pieve Santo Stefano', fonte = 'RETORE: Pieve Santo Stefano (Repetti: PIEVE S. STEFANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1195 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.713690, lng = 12.048160, certezza = 'sicura', nome_moderno = 'Roti', fonte = 'RETORE: Roti (Repetti: ROTI, o RUOTI (VILLE DI))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1198 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.646290, lng = 12.075800, certezza = 'sicura', nome_moderno = 'Collungo', fonte = 'RETORE: Collungo', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1203 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.741490, lng = 12.002470, certezza = 'approssimata', nome_moderno = 'Castellare', fonte = 'RETORE: Castellare', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1206 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.526690, lng = 11.633710, certezza = 'sicura', nome_moderno = 'Castiglione Ubertini', fonte = 'RETORE: Castiglione Ubertini (Repetti: CASTIGLION UBERTINI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1209 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.503800, lng = 11.740600, certezza = 'approssimata', nome_moderno = 'Penna', fonte = 'RETORE: Penna (Repetti: PENNA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1211 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.527320, lng = 11.770140, certezza = 'sicura', nome_moderno = 'Castiglion Fibocchi', fonte = 'RETORE: Castiglion Fibocchi (Repetti: CASTIGLION FIBOCCHI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1212 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.319880, lng = 11.916380, certezza = 'sicura', nome_moderno = 'Montecchio Vesponi', fonte = 'RETORE: Montecchio Vesponi', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1234 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.526850, lng = 11.864880, certezza = 'sicura', nome_moderno = 'Giovi', fonte = 'RETORE: Giovi (Repetti: GIOVI (CASTELLO e BORGO DI))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1238 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.470090, lng = 11.945280, certezza = 'sicura', nome_moderno = 'San Marino', fonte = 'RETORE: San Marino', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1242 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.477040, lng = 11.929560, certezza = 'sicura', nome_moderno = 'Pomaio', fonte = 'RETORE: Pomaio', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1243 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.505040, lng = 11.953380, certezza = 'sicura', nome_moderno = 'Pietramala', fonte = 'RETORE: Pietramala (Repetti: PIETRAMALA D’AREZZO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1245 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.498580, lng = 11.911090, certezza = 'sicura', nome_moderno = 'Antria', fonte = 'RETORE: Antria (Repetti: ANTRIA (S. ANGELO IN))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1247 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.505280, lng = 11.932550, certezza = 'approssimata', nome_moderno = 'Gello', fonte = 'RETORE: Gello (Repetti: GELLO DEL VALDARNO ARETINO detto Gello e Pagognano)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1248 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.504150, lng = 11.904280, certezza = 'sicura', nome_moderno = 'San Quirico', fonte = 'RETORE: San Quirico', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1251 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.443910, lng = 11.849330, certezza = 'sicura', nome_moderno = 'Vignale', fonte = 'RETORE: Vignale (Repetti: AGAZZI e VIGNALE DI AGAZZI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1254 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.436440, lng = 11.835500, certezza = 'sicura', nome_moderno = 'San Zeno', fonte = 'RETORE: San Zeno (Repetti: ZENO (S.))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1256 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.430550, lng = 11.851050, certezza = 'sicura', nome_moderno = 'Sant’Anastasio', fonte = 'RETORE: Sant’Anastasio (Repetti: ANASTASIO (S.) A QUARTO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1257 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.418500, lng = 11.853180, certezza = 'sicura', nome_moderno = 'Pieve a Quarto', fonte = 'RETORE: Pieve a Quarto', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1258 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.436260, lng = 11.879030, certezza = 'sicura', nome_moderno = 'Santa Firmina', fonte = 'RETORE: S. Firmina (Repetti: FORMENA (S.) o S. FIRMINA a S. FORMENA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1265 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.434000, lng = 11.892230, certezza = 'sicura', nome_moderno = 'Pieve al Bagnoro', fonte = 'RETORE: Pieve al Bagnoro (Repetti: PIEVE DI BAGNORO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1270 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.411810, lng = 11.914270, certezza = 'sicura', nome_moderno = 'Calbi', fonte = 'RETORE: Calbi (Repetti: CALBI e QUOLE)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1272 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.449280, lng = 11.942090, certezza = 'sicura', nome_moderno = 'Peneto', fonte = 'RETORE: Peneto (Repetti: PENETO (S. MARIA A))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1275 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.440450, lng = 11.915820, certezza = 'sicura', nome_moderno = 'San Firenze', fonte = 'RETORE: San Firenze', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1276 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.434720, lng = 11.969660, certezza = 'sicura', nome_moderno = 'Ranconica', fonte = 'RETORE: Ranconica', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1279 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.417490, lng = 11.933130, certezza = 'approssimata', nome_moderno = 'Quole', fonte = 'RETORE: Quole (Repetti: CALBI e QUOLE)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1280 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.413490, lng = 11.990400, certezza = 'sicura', nome_moderno = 'Vignale', fonte = 'RETORE: Vignale', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1284 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.403390, lng = 11.979840, certezza = 'sicura', nome_moderno = 'Parnacciano', fonte = 'RETORE: Parnacciano (Repetti: PARNACCIANO o PANACCIANO E GALLORO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1285 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.420430, lng = 12.042660, certezza = 'sicura', nome_moderno = 'Carpelle', fonte = 'RETORE: Carpelle', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1290 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.440350, lng = 11.797000, certezza = 'sicura', nome_moderno = 'Battifolle', fonte = 'RETORE: Battifolle (Repetti: BATTIFOLLE di Val di Chiana)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1293 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.457450, lng = 11.804850, certezza = 'sicura', nome_moderno = 'Poggiola', fonte = 'RETORE: Poggiola (Repetti: POGGIOLA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1295 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.473430, lng = 11.787310, certezza = 'sicura', nome_moderno = 'Talzano', fonte = 'RETORE: Talzano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1298 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.504370, lng = 11.865360, certezza = 'sicura', nome_moderno = 'Stoppiello', fonte = 'RETORE: Stoppiello', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1302 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.498930, lng = 11.800150, certezza = 'sicura', nome_moderno = 'Monte sopra Rondine', fonte = 'RETORE: Monte sopra Rondine (Repetti: MONTE SOPRA RONDINE)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1304 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.556100, lng = 10.545780, certezza = 'sicura', nome_moderno = 'Vicchio', fonte = 'RETORE: Vicchio (Repetti: VICCHIO DI LORENZANA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1398 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.627270, lng = 10.581370, certezza = 'sicura', nome_moderno = 'Lavaiano', fonte = 'RETORE: Lavaiano (Repetti: LAVAJANO VECCHIO e NUOVO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1405 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.608220, lng = 10.512660, certezza = 'sicura', nome_moderno = 'Valtriano', fonte = 'RETORE: Valtriano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1408 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.551010, lng = 10.587420, certezza = 'sicura', nome_moderno = 'Usigliano', fonte = 'RETORE: Usigliano (Repetti: USIGLIANO DI LARI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1409 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.526730, lng = 10.616470, certezza = 'sicura', nome_moderno = 'Casciana Terme', fonte = 'RETORE: Il Bagno, Terme di Casciana (Repetti: ACQUA (BAGNO A) e BAGNI DI CASCIANA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1410 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.537660, lng = 10.575840, certezza = 'sicura', nome_moderno = 'Sant’Ermo', fonte = 'RETORE: Sant’Ermo (Repetti: ERMETE (S.) A S. ERMO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1412 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.563040, lng = 10.610780, certezza = 'sicura', nome_moderno = 'San Ruffino', fonte = 'RETORE: San Ruffino (Repetti: RUFFINO (S.) o SANROFFINO DI LARI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1413 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.683540, lng = 10.603520, certezza = 'sicura', nome_moderno = 'Calcinaia', fonte = 'RETORE: Calcinaia (Repetti: CALCINAJA nel Val d’Arno pisano)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1494 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 42.764270, lng = 10.881940, certezza = 'sicura', nome_moderno = 'Castiglione della Pescaia', fonte = 'RETORE: Castiglione della Pescaia', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1528 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.989750, lng = 10.870420, certezza = 'sicura', nome_moderno = 'Saturnana', fonte = 'RETORE: Saturnana (Repetti: SATURNANA, o SATORNANA (PIEVE DI))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1559 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.994660, lng = 10.853760, certezza = 'sicura', nome_moderno = 'Cireglio', fonte = 'RETORE: Cireglio (Repetti: CIREGLIO, altrimenti detto BRANDEGLIO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1560 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.968580, lng = 10.954570, certezza = 'sicura', nome_moderno = 'Valdibure', fonte = 'RETORE: Valdibure', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1566 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.936960, lng = 10.932410, certezza = 'sicura', nome_moderno = 'Sant’Agostino', fonte = 'RETORE: Sant’Agostino (Repetti: AGOSTINO (S.))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1567 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.942040, lng = 10.981760, certezza = 'sicura', nome_moderno = 'Santomato', fonte = 'RETORE: Santomato', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1570 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.950030, lng = 10.912420, certezza = 'sicura', nome_moderno = 'Bigiano', fonte = 'RETORE: Bigiano (Repetti: BIGIANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1571 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.914580, lng = 10.945680, certezza = 'sicura', nome_moderno = 'Canapale', fonte = 'RETORE: Canapale (Repetti: CANAPALE (S. MARIA A))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1577 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.909100, lng = 10.915260, certezza = 'sicura', nome_moderno = 'Bonelle', fonte = 'RETORE: Bonelle', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1579 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.909200, lng = 10.933520, certezza = 'sicura', nome_moderno = 'San Pierino Casa al Vescovo', fonte = 'RETORE: San Pierino Casa al Vescovo (Repetti: CASA AL VESCOVO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1580 AND lat = 43.933333 AND lng = 10.961885 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.933140, lng = 10.895060, certezza = 'sicura', nome_moderno = 'Vicofaro', fonte = 'RETORE: Vicofaro', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1583 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.896770, lng = 10.884900, certezza = 'approssimata', nome_moderno = 'Fontana', fonte = 'RETORE: Fontana (Repetti: FONTANA, FONTANELLA, FONTE, FONTANELLE, FONTI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1586 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.915350, lng = 10.890560, certezza = 'sicura', nome_moderno = 'Montebuono', fonte = 'RETORE: Montebuono', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1590 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.923970, lng = 10.907110, certezza = 'sicura', nome_moderno = 'Ciliegiole', fonte = 'RETORE: Ciliegiole', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1591 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.921100, lng = 10.838700, certezza = 'sicura', nome_moderno = 'Castellina', fonte = 'RETORE: Castellina (Repetti: CASTELLINA DI SERRAVALLE)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1599 AND lat = 43.833687 AND lng = 10.889963 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.933300, lng = 10.810390, certezza = 'sicura', nome_moderno = 'Casore del Monte', fonte = 'RETORE: Casore del Monte (Repetti: CASORE)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1601 AND lat = 43.833687 AND lng = 10.889963 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.054820, lng = 10.819260, certezza = 'sicura', nome_moderno = 'Gavinana', fonte = 'RETORE: Gavinana (Repetti: GAVINANA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1619 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.990740, lng = 10.753480, certezza = 'sicura', nome_moderno = 'Crespole', fonte = 'RETORE: Crespole (Repetti: CRESPOLE)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1623 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.091790, lng = 10.491530, certezza = 'sicura', nome_moderno = 'Sommocolonia', fonte = 'RETORE: Sommocolonia', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1628 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.908900, lng = 10.746230, certezza = 'sicura', nome_moderno = 'Massa', fonte = 'RETORE: Massa (Repetti: MASSA e COZZILE, MASSA BUGGIANESE, o MASSA DI VAL DI NIEVOLE)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1631 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.873140, lng = 10.827210, certezza = 'sicura', nome_moderno = 'Monsummano Alto', fonte = 'RETORE: Monsummano Alto (Repetti: MONSUMMANO, e MONSULMANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1634 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.857540, lng = 10.845740, certezza = 'sicura', nome_moderno = 'Montevettolini', fonte = 'RETORE: Montevettolini', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1635 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.451240, lng = 11.054450, certezza = 'sicura', nome_moderno = 'Barbiano', fonte = 'RETORE: Barbiano (Repetti: BARBIANO di S. Gimignano)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1648 AND lat = 43.736539 AND lng = 11.665850 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.471490, lng = 11.091930, certezza = 'sicura', nome_moderno = 'Casaglia', fonte = 'RETORE: Casaglia (Repetti: CASAGLIA e CASAGLIUOLA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1650 AND lat = 44.074776 AND lng = 11.238437 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.432740, lng = 11.004800, certezza = 'sicura', nome_moderno = 'Castelvecchio', fonte = 'RETORE: Castelvecchio', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1652 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.429070, lng = 11.029850, certezza = 'sicura', nome_moderno = 'Ciuciano', fonte = 'RETORE: Ciuciano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1654 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.489160, lng = 11.006900, certezza = 'sicura', nome_moderno = 'Collemucioli', fonte = 'RETORE: Collemucioli', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1655 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.472360, lng = 11.012410, certezza = 'sicura', nome_moderno = 'Fugnano', fonte = 'RETORE: Fugnano (Repetti: FUGNANO di S. Gimignano)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1658 AND lat = 43.507551 AND lng = 11.150983 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.487880, lng = 10.961110, certezza = 'sicura', nome_moderno = 'Guinzano', fonte = 'RETORE: Guinzano (Repetti: LARNIANO in Val d’Elsa)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1659 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.492450, lng = 10.985260, certezza = 'sicura', nome_moderno = 'Larniano', fonte = 'RETORE: Larniano (Repetti: LARNIANO in Val d’Elsa)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1660 AND lat = 43.350000 AND lng = 11.210760 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.478190, lng = 10.981150, certezza = 'sicura', nome_moderno = 'Libbiano', fonte = 'RETORE: Libbiano (Repetti: LIBBIANO in Val d’Elsa)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1661 AND lat = 43.281961 AND lng = 10.807726 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.442880, lng = 11.050380, certezza = 'approssimata', nome_moderno = 'Montauto', fonte = 'RETORE: Montauto', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1662 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.492500, lng = 11.064640, certezza = 'sicura', nome_moderno = 'Montegonfoli', fonte = 'RETORE: Montegonfoli', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1663 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.484070, lng = 11.029020, certezza = 'sicura', nome_moderno = 'Paterno', fonte = 'RETORE: Paterno (Repetti: PATERNO DI SANGIMIGNANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1665 AND lat = 43.438697 AND lng = 11.348727 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.458320, lng = 11.078780, certezza = 'sicura', nome_moderno = 'Pietrafitta', fonte = 'RETORE: Pietrafitta (Repetti: PIETRA FITTA DI SAN GIMIGNANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1667 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.451170, lng = 11.028110, certezza = 'sicura', nome_moderno = 'Pescille', fonte = 'RETORE: Pescille', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1668 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.524380, lng = 11.020310, certezza = 'sicura', nome_moderno = 'Pulicciano', fonte = 'RETORE: Pulicciano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1669 AND lat = 43.639927 AND lng = 11.568813 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.462490, lng = 11.027290, certezza = 'sicura', nome_moderno = 'Racciano', fonte = 'RETORE: Racciano (Repetti: RACCIANO DI S. GIMIGNANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1670 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.481880, lng = 11.074620, certezza = 'sicura', nome_moderno = 'Remignoli', fonte = 'RETORE: Remignoli (Repetti: REMIGNOLI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1672 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.427490, lng = 11.059190, certezza = 'approssimata', nome_moderno = 'Renzano', fonte = 'RETORE: Renzano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1673 AND lat = 43.587393 AND lng = 10.810903 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.497960, lng = 11.042390, certezza = 'sicura', nome_moderno = 'Sant’Andrea', fonte = 'RETORE: Sant’Andrea (Repetti: ANDREA (S.) A SANT’ANDREA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1674 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.525480, lng = 11.048150, certezza = 'sicura', nome_moderno = 'San Benedetto', fonte = 'RETORE: San Benedetto (Repetti: BENEDETTO (S. LUCIA A S.))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1675 AND lat = 43.955585 AND lng = 11.692356 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.406700, lng = 11.026180, certezza = 'sicura', nome_moderno = 'Santa Cristina', fonte = 'RETORE: Santa Cristina (Repetti: CASTELLO DI SAN GIMIGNANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1676 AND lat = 43.546234 AND lng = 11.454159 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.440790, lng = 11.019050, certezza = 'sicura', nome_moderno = 'San Donato', fonte = 'RETORE: San Donato', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1677 AND lat = 43.668353 AND lng = 10.692998 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.517700, lng = 11.056540, certezza = 'approssimata', nome_moderno = 'San Lorenzo in Poggio', fonte = 'RETORE: San Lorenzo in Poggio', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1678 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.504730, lng = 10.956970, certezza = 'approssimata', nome_moderno = 'San Martino', fonte = 'RETORE: San Martino', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1680 AND lat = 43.450006 AND lng = 11.730540 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.492440, lng = 11.027420, certezza = 'sicura', nome_moderno = 'San Quirico', fonte = 'RETORE: San Quirico', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1682 AND lat = 43.964846 AND lng = 10.943759 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.510720, lng = 10.952020, certezza = 'sicura', nome_moderno = 'San Vittore', fonte = 'RETORE: San Vittore', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1683 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.466590, lng = 11.024610, certezza = 'sicura', nome_moderno = 'Signano', fonte = 'RETORE: Signano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1684 AND lat = 44.040644 AND lng = 11.355069 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.461460, lng = 11.056630, certezza = 'sicura', nome_moderno = 'Sovestro', fonte = 'RETORE: Sovestro', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1685 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.500370, lng = 11.082030, certezza = 'sicura', nome_moderno = 'Ulignano', fonte = 'RETORE: Ulignano (Repetti: ULIGNANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1686 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.404250, lng = 11.021540, certezza = 'approssimata', nome_moderno = 'Castel San Gimignano', fonte = 'RETORE: Castel San Gimignano (Repetti: CASTELLO DI SAN GIMIGNANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1687 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.422520, lng = 11.132370, certezza = 'approssimata', nome_moderno = 'Badia di Spugna', fonte = 'RETORE: L’Abbadia (Repetti: SPUGNA (BADIA DI) nella Valle dell’Elsa)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1690 AND lat = 43.414145 AND lng = 10.889033 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.393590, lng = 11.056530, certezza = 'sicura', nome_moderno = 'Buliciano', fonte = 'RETORE: Buliciano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1693 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.387700, lng = 11.090730, certezza = 'sicura', nome_moderno = 'Quartaia', fonte = 'RETORE: Quartaia', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1694 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.446150, lng = 11.099210, certezza = 'sicura', nome_moderno = 'Bibbiano', fonte = 'RETORE: Bibbiano (Repetti: BIBBIANO (S. NICCOLO’A))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1695 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.347560, lng = 11.107400, certezza = 'sicura', nome_moderno = 'Collalto', fonte = 'RETORE: Collalto (Repetti: COLLALTO in Val d’Elsa)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1703 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.395670, lng = 11.160390, certezza = 'sicura', nome_moderno = 'Scarna', fonte = 'RETORE: Scarna (Repetti: SCARNA (CANONICA DI))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1704 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.352750, lng = 10.726850, certezza = 'approssimata', nome_moderno = 'Monte di Gello', fonte = 'RETORE: Monte di Gello (Repetti: GELLO DI CASAGLIA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1719 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.299280, lng = 10.868700, certezza = 'sicura', nome_moderno = 'Pomarance', fonte = 'RETORE: Pomarance (Repetti: POMARANCE)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1726 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.263360, lng = 10.925960, certezza = 'sicura', nome_moderno = 'San Dalmazio', fonte = 'RETORE: San Dalmazio (Repetti: CASTEL S. DALMAZIO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1728 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.218430, lng = 10.811340, certezza = 'sicura', nome_moderno = 'Serrazzano', fonte = 'RETORE: Serrazzano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1729 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.168470, lng = 10.867180, certezza = 'sicura', nome_moderno = 'Sasso Pisano', fonte = 'RETORE: Sasso Pisano (Repetti: SASSO (CASTEL DEL))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1734 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.425200, lng = 10.911420, certezza = 'sicura', nome_moderno = 'Ulignano', fonte = 'RETORE: Ulignano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1739 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.398470, lng = 10.947170, certezza = 'sicura', nome_moderno = 'Sant’Anastasio', fonte = 'RETORE: Sant’Anastasio (Repetti: SANASTASIO, SANISTASIO (S. ANASTASIO))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1742 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.400740, lng = 10.992730, certezza = 'sicura', nome_moderno = 'Monte Miccioli', fonte = 'RETORE: Monte Miccioli (Repetti: MONTE MICCIOLI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1745 AND lat IS NULL AND lng IS NULL AND revisionato = 0;
