-- Contado di Pisa e ultimi omonimi: 92 luoghi.
--
-- - 58 sono del contado: quasi tutti stavano ammucchiati sul punto del
--   capoluogo della loro podesteria (Calci, Cascina, Ripafratta, Rosignano).
-- - 12 sono gli omonimi rimasti dalla 017, abbinati a un paese con lo stesso
--   nome in un'altra parte della Toscana.
-- - 22 stanno nelle stesse podesterie di Pisa, da 1 a 17 km dal loro paese.
--
-- Fonti e regole come nella 016 e nella 017: toponimi di RETORE (Regione
-- Toscana, CC BY), che riporta i nomi delle mappe di CASTORE, e Repetti; il
-- luogo si cerca dentro la sua podesteria, con l'ordine del catasto come
-- conferma.
--
-- Restano `approssimata` 8 luoghi. S. Vito (1472) non esiste più e va sulla
-- pieve di Calci. Campogialli di Cortona (1087) non si trova e diventa
-- `non_trovata`. Alla Pieve di Calci (1474) cambia solo la certezza.
--
-- Tutte diventano `revisionato = 1`. Si aggiornano solo le righe ancora sul
-- punto sbagliato: rieseguire la migrazione non cambia nulla.

UPDATE luoghi_geo SET lat = 43.633360, lng = 11.255180, certezza = 'sicura', nome_moderno = 'Novoli', fonte = 'RETORE: Novoli (Repetti: NOVOLE, o NOVOLI DI CAMPOLI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 320 AND lat = 43.796345 AND lng = 11.219155 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.724560, lng = 11.440750, certezza = 'sicura', nome_moderno = 'Novoli', fonte = 'RETORE: Novoli', note = 'rivista', revisionato = 1
WHERE id_registrazione = 408 AND lat = 43.796345 AND lng = 11.219155 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.854180, lng = 11.264640, certezza = 'sicura', nome_moderno = 'San Martino', fonte = 'RETORE: San Martino', note = 'rivista', revisionato = 1
WHERE id_registrazione = 693 AND lat = 43.675723 AND lng = 11.266667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = NULL, lng = NULL, certezza = 'non_trovata', nome_moderno = NULL, fonte = NULL, note = 'rivista', revisionato = 1
WHERE id_registrazione = 1087 AND lat = 43.540088 AND lng = 11.687179 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.353530, lng = 11.967710, certezza = 'sicura', nome_moderno = 'Collesecco', fonte = 'RETORE: Collesecco (Repetti: COLLESECCO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1107 AND lat = 43.548973 AND lng = 11.792152 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.367660, lng = 12.003470, certezza = 'approssimata', nome_moderno = 'San Martino', fonte = 'RETORE: S. Martino', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1122 AND lat = 43.450006 AND lng = 11.730540 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.526510, lng = 10.738000, certezza = 'sicura', nome_moderno = 'Montecchio', fonte = 'RETORE: Montecchio (Repetti: MONTECCHIO in Val d’Era)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1384 AND lat = 43.523384 AND lng = 10.717910 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.525570, lng = 10.676400, certezza = 'sicura', nome_moderno = 'Terricciola', fonte = 'RETORE: Terricciola', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1386 AND lat = 43.550833 AND lng = 10.702222 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.486260, lng = 10.645010, certezza = 'sicura', nome_moderno = 'Chianni', fonte = 'RETORE: Chianni (Repetti: CHIANNI delle COLLINE PISANE)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1387 AND lat = 43.550833 AND lng = 10.702222 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.547940, lng = 10.721950, certezza = 'sicura', nome_moderno = 'Peccioli', fonte = 'RETORE: Peccioli (Repetti: PECCIOLI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1389 AND lat = 43.550833 AND lng = 10.702222 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.598070, lng = 10.722950, certezza = 'sicura', nome_moderno = 'Alica', fonte = 'RETORE: Alica (Repetti: ALICA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1395 AND lat = 43.601111 AND lng = 10.705125 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.625080, lng = 10.765920, certezza = 'sicura', nome_moderno = 'Usigliano', fonte = 'RETORE: Usigliano (Repetti: USIGLIANO DI PALAJA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1396 AND lat = 43.551811 AND lng = 10.583333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.620630, lng = 10.756460, certezza = 'sicura', nome_moderno = 'Colleoli', fonte = 'RETORE: Colleoli (Repetti: COLLEGOLI, e COLLEOLI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1397 AND lat = 43.622120 AND lng = 10.737656 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.535890, lng = 10.535510, certezza = 'sicura', nome_moderno = 'Lorenzana', fonte = 'RETORE: Lorenzana (Repetti: LORENZANA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1402 AND lat = 43.535278 AND lng = 10.467222 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.539900, lng = 10.597040, certezza = 'sicura', nome_moderno = 'Casciana', fonte = 'RETORE: Casciana (Repetti: CASCIANA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1416 AND lat = 43.552159 AND lng = 10.594207 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.626310, lng = 10.631120, certezza = 'sicura', nome_moderno = 'Ponsacco', fonte = 'RETORE: Ponsacco (Repetti: PONSACCO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1421 AND lat = 43.625556 AND lng = 10.617222 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.551620, lng = 10.647310, certezza = 'sicura', nome_moderno = 'Soiana', fonte = 'RETORE: Soiana (Repetti: SOJANA, e SOJANELLA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1422 AND lat = 43.560906 AND lng = 10.593446 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.583650, lng = 10.681150, certezza = 'sicura', nome_moderno = 'Capannoli', fonte = 'RETORE: Capannoli (Repetti: CAPANNOLI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1424 AND lat = 43.583889 AND lng = 10.668056 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.545040, lng = 10.684510, certezza = 'sicura', nome_moderno = 'Casanova', fonte = 'RETORE: Casanova (Repetti: CASA NUOVA in Val d’Era)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1425 AND lat = 43.650019 AND lng = 10.743127 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.569550, lng = 10.668990, certezza = 'sicura', nome_moderno = 'San Pietro Belvedere', fonte = 'RETORE: San Pietro Belvedere (Repetti: SANTO PIETRO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1426 AND lat = 43.650019 AND lng = 10.743127 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.554950, lng = 10.685760, certezza = 'sicura', nome_moderno = 'Monsollaccio', fonte = 'RETORE: Monsolaccio (Repetti: MONSOLAZZO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1427 AND lat = 43.650019 AND lng = 10.743127 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.405190, lng = 10.475340, certezza = 'sicura', nome_moderno = 'Rosignano Marittimo', fonte = 'RETORE: Rosignano Marittimo', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1428 AND lat = 43.468333 AND lng = 10.466667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.412190, lng = 10.578850, certezza = 'sicura', nome_moderno = 'Castellina Marittima', fonte = 'RETORE: Castellina Marittima (Repetti: CASTELLINA MARITTIMA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1429 AND lat = 43.468333 AND lng = 10.466667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.493780, lng = 10.510780, certezza = 'sicura', nome_moderno = 'Orciano Pisano', fonte = 'RETORE: Piazza d''Orciano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1430 AND lat = 43.468333 AND lng = 10.466667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.491990, lng = 10.585810, certezza = 'approssimata', nome_moderno = 'Montalto', fonte = 'RETORE: Montalto', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1431 AND lat = 43.468333 AND lng = 10.466667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.365820, lng = 10.599220, certezza = 'sicura', nome_moderno = 'Riparbella', fonte = 'RETORE: Riparbella (Repetti: RIPARBELLA, o RIPALBELLA in Val di Cecina)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1433 AND lat = 43.366667 AND lng = 10.585000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.443720, lng = 10.450790, certezza = 'sicura', nome_moderno = 'Castelnuovo della Misericordia', fonte = 'RETORE: Castelnuovo della Misericordia', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1434 AND lat = 43.468333 AND lng = 10.466667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.553060, lng = 10.463330, certezza = 'sicura', nome_moderno = 'Castell''Anselmo', fonte = 'RETORE: Castell''Anselmo (Repetti: CASTELL’ANSELMO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1435 AND lat = 43.468333 AND lng = 10.466667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.546380, lng = 10.477420, certezza = 'sicura', nome_moderno = 'Postignano', fonte = 'RETORE: Postignano (Repetti: POSTIGNANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1437 AND lat = 43.468333 AND lng = 10.466667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.483200, lng = 10.442430, certezza = 'sicura', nome_moderno = 'Gabbro', fonte = 'RETORE: Gabbro (Repetti: GABBRO (CASTEL DI) nei monti Livornesi)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1439 AND lat = 43.468333 AND lng = 10.466667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.577840, lng = 10.449570, certezza = 'approssimata', nome_moderno = 'Nugola', fonte = 'RETORE: Nugola (Repetti: NUGOLA NUOVA e VECCHIA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1440 AND lat = 43.563714 AND lng = 10.438775 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.695840, lng = 10.417330, certezza = 'sicura', nome_moderno = 'Sant''Ermete', fonte = 'RETORE: Sant''Ermete (Repetti: ORTICAJA nel Val d''Arno pisano)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1449 AND lat = 43.683333 AND lng = 10.473374 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.697030, lng = 10.426920, certezza = 'sicura', nome_moderno = 'Putignano', fonte = 'RETORE: Putignano (Repetti: PUTIGNANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1450 AND lat = 43.683333 AND lng = 10.473374 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.690820, lng = 10.433550, certezza = 'approssimata', nome_moderno = 'Fagiana', fonte = 'RETORE: Fagiana', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1451 AND lat = 43.683333 AND lng = 10.473374 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.692490, lng = 10.446890, certezza = 'sicura', nome_moderno = 'Oratoio', fonte = 'RETORE: Oratoio (Repetti: ORATOJO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1452 AND lat = 43.683333 AND lng = 10.473374 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.686170, lng = 10.475370, certezza = 'sicura', nome_moderno = 'Visignano', fonte = 'RETORE: Visignano (Repetti: VISIGNANO nel Val d’Arno pisano)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1453 AND lat = 43.683333 AND lng = 10.452832 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.687590, lng = 10.457300, certezza = 'sicura', nome_moderno = 'Titignano', fonte = 'RETORE: Titignano (Repetti: TITIGNANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1454 AND lat = 43.683333 AND lng = 10.442561 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.694620, lng = 10.482420, certezza = 'sicura', nome_moderno = 'San Lorenzo alle Corti', fonte = 'RETORE: San Lorenzo alle Corti (Repetti: CORTI (S. LORENZO ALLE))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1455 AND lat = 43.706073 AND lng = 10.459086 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.700980, lng = 10.464500, certezza = 'sicura', nome_moderno = 'Pettori', fonte = 'RETORE: Pettori (Repetti: PETTORI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1456 AND lat = 43.711758 AND lng = 10.440108 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.668160, lng = 10.508280, certezza = 'approssimata', nome_moderno = 'Macerata', fonte = 'RETORE: Macerata (Repetti: MACERATA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1457 AND lat = 43.651820 AND lng = 10.491424 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.692490, lng = 10.462730, certezza = 'sicura', nome_moderno = 'Montione', fonte = 'RETORE: Montione (Repetti: MONTIONE nel Val d’Arno pisano)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1458 AND lat = 43.716667 AND lng = 10.482214 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.710340, lng = 10.451470, certezza = 'sicura', nome_moderno = 'San Sisto al Pino', fonte = 'RETORE: San Sisto al Pino (Repetti: PINO (S. SISTO AL))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1459 AND lat = 43.683333 AND lng = 10.473374 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.718080, lng = 10.457220, certezza = 'sicura', nome_moderno = 'Ripoli', fonte = 'RETORE: Ripoli (Repetti: RIPOLI nel Val d’Arno pisano)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1460 AND lat = 43.717443 AND lng = 10.421130 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.696810, lng = 10.450500, certezza = 'sicura', nome_moderno = 'Riglione', fonte = 'RETORE: Riglione (Repetti: RIGLIONE)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1461 AND lat = 43.683333 AND lng = 10.473374 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.684140, lng = 10.493920, certezza = 'sicura', nome_moderno = 'San Prospero', fonte = 'RETORE: San Prospero', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1462 AND lat = 43.683333 AND lng = 10.473374 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.677320, lng = 10.498620, certezza = 'sicura', nome_moderno = 'San Lorenzo a Pagnatico', fonte = 'RETORE: San Lorenzo a Pagnatico (Repetti: PAGNATICO nel Val d''Arno pisano)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1463 AND lat = 43.683333 AND lng = 10.493916 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.686820, lng = 10.506740, certezza = 'approssimata', nome_moderno = 'Trebbiano', fonte = 'RETORE: Trebbiano (Repetti: TREBBIO (S. MARIA AL))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1464 AND lat = 43.683333 AND lng = 10.473374 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.681720, lng = 10.507190, certezza = 'sicura', nome_moderno = 'San Giorgio a Bibbiano', fonte = 'RETORE: S. Giorgio (Repetti: BIBBIANO (S. GIORGIO A))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1465 AND lat = 43.683333 AND lng = 10.493916 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.704750, lng = 10.495140, certezza = 'sicura', nome_moderno = 'San Jacopo', fonte = 'RETORE: San Jacopo', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1466 AND lat = 43.683333 AND lng = 10.473374 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.726480, lng = 10.463670, certezza = 'sicura', nome_moderno = 'Colignola', fonte = 'RETORE: Colignola', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1468 AND lat = 43.725799 AND lng = 10.515281 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.720940, lng = 10.468800, certezza = 'sicura', nome_moderno = 'Mezzana', fonte = 'RETORE: Mezzana (Repetti: MEZZANA nel Val d’Arno pisano)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1469 AND lat = 43.716667 AND lng = 10.482214 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.714270, lng = 10.475740, certezza = 'sicura', nome_moderno = 'Campo', fonte = 'RETORE: Campo (Repetti: CAMPO (S. GIUSTO IN))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1470 AND lat = 43.682632 AND lng = 10.549699 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.725799, lng = 10.515281, certezza = 'solo_piviere', nome_moderno = NULL, fonte = 'Repetti (pieve): CALCI', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1472 AND lat = 43.841667 AND lng = 10.543971 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.725799, lng = 10.515281, certezza = 'sicura', nome_moderno = 'Calci', fonte = 'Repetti: CALCI', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1474 AND lat = 43.725799 AND lng = 10.515281 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.733960, lng = 10.519920, certezza = 'sicura', nome_moderno = 'Sant''Andrea a Lama', fonte = 'RETORE: Chiesa di Sant''Andrea (Repetti: LAMA DI CALCI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1475 AND lat = 43.725799 AND lng = 10.515281 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.733620, lng = 10.516260, certezza = 'sicura', nome_moderno = 'Il Colle', fonte = 'RETORE: Il Colle (Repetti: COLLE (S. SALVATORE AL))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1476 AND lat = 43.725799 AND lng = 10.515281 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.738950, lng = 10.524850, certezza = 'sicura', nome_moderno = 'Castelmaggiore', fonte = 'RETORE: Castelmaggiore', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1477 AND lat = 43.725799 AND lng = 10.515281 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.744540, lng = 10.532300, certezza = 'sicura', nome_moderno = 'Tre Colli', fonte = 'RETORE: Tre Colli', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1478 AND lat = 43.725799 AND lng = 10.515281 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.708860, lng = 10.480040, certezza = 'sicura', nome_moderno = 'San Vittorio', fonte = 'RETORE: S. Vittorio (Repetti: CAPRONA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1480 AND lat = 43.682632 AND lng = 10.549699 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.679550, lng = 10.549650, certezza = 'sicura', nome_moderno = 'Cascina', fonte = 'RETORE: Cascina (Repetti: CASCINA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1481 AND lat = 43.683333 AND lng = 10.535000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.675380, lng = 10.529700, certezza = 'sicura', nome_moderno = 'Marciana', fonte = 'RETORE: Marciana (Repetti: MARCIANA e MARCIANELLA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1482 AND lat = 43.683333 AND lng = 10.535000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.690920, lng = 10.514540, certezza = 'sicura', nome_moderno = 'San Casciano', fonte = 'RETORE: San Casciano (Repetti: SETTIMO (S. CASCIANO A))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1483 AND lat = 43.683333 AND lng = 10.535000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.702110, lng = 10.496430, certezza = 'sicura', nome_moderno = 'Zambra', fonte = 'RETORE: Zambra (Repetti: ZAMBRA e ZAMBRETTA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1484 AND lat = 43.683333 AND lng = 10.535000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.690520, lng = 10.496970, certezza = 'sicura', nome_moderno = 'Casciavola', fonte = 'RETORE: Casciavola (Repetti: CASCIAVOLA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1485 AND lat = 43.683333 AND lng = 10.535000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.683690, lng = 10.515550, certezza = 'sicura', nome_moderno = 'San Frediano a Settimo', fonte = 'RETORE: San Frediano a Settimo (Repetti: SETTIMO (S. FREDIANO A))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1486 AND lat = 43.552159 AND lng = 10.553212 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.683600, lng = 10.521150, certezza = 'sicura', nome_moderno = 'San Benedetto', fonte = 'RETORE: San Benedetto (Repetti: SETTIMO (S. BENEDETTO A))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1487 AND lat = 43.683333 AND lng = 10.535000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.673030, lng = 10.522010, certezza = 'sicura', nome_moderno = 'Marcianella', fonte = 'RETORE: Marcianella (Repetti: MARCIANA e MARCIANELLA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1488 AND lat = 43.683333 AND lng = 10.535000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.688490, lng = 10.487210, certezza = 'sicura', nome_moderno = 'Navacchio', fonte = 'RETORE: Navacchio (Repetti: NAVACCHIO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1489 AND lat = 43.683333 AND lng = 10.535000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.695560, lng = 10.501330, certezza = 'sicura', nome_moderno = 'Laiano', fonte = 'RETORE: Laiano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1490 AND lat = 43.683333 AND lng = 10.535000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.708140, lng = 10.621290, certezza = 'sicura', nome_moderno = 'Bientina', fonte = 'RETORE: Bientina (Repetti: BIENTINA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1495 AND lat = 43.716667 AND lng = 10.616667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.685050, lng = 10.559440, certezza = 'sicura', nome_moderno = 'Cucigliana', fonte = 'RETORE: Cucigliana (Repetti: CUCIGLIANA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1497 AND lat = 43.668070 AND lng = 10.542748 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.686520, lng = 10.542410, certezza = 'sicura', nome_moderno = 'Lugnano', fonte = 'RETORE: Lugnano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1498 AND lat = 43.657566 AND lng = 10.528218 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.774020, lng = 10.392940, certezza = 'sicura', nome_moderno = 'Sant''Andrea in Pescaiola', fonte = 'RETORE: Sant''Andrea in Pescaiola (Repetti: PESCAJOLA (S. ANDREA IN))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1501 AND lat = 43.817355 AND lng = 10.415058 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.778010, lng = 10.400000, certezza = 'sicura', nome_moderno = 'Vecchializia', fonte = 'RETORE: Vecchializia', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1502 AND lat = 43.817355 AND lng = 10.415058 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.775470, lng = 10.402800, certezza = 'sicura', nome_moderno = 'San Biagio', fonte = 'RETORE: San Biagio (Repetti: ULMIANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1503 AND lat = 43.817355 AND lng = 10.415058 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.773100, lng = 10.406530, certezza = 'sicura', nome_moderno = 'San Martino a Ulmiano', fonte = 'RETORE: Chiesa di S. Martino (Repetti: ULMIANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1504 AND lat = 43.817355 AND lng = 10.415058 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.777970, lng = 10.407480, certezza = 'sicura', nome_moderno = 'Limiti', fonte = 'RETORE: Limiti (Repetti: LIMITE, o LIMITI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1507 AND lat = 43.817355 AND lng = 10.415058 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.780140, lng = 10.403080, certezza = 'sicura', nome_moderno = 'Pontasserchio', fonte = 'RETORE: Pontasserchio (Repetti: PONTE A SERCHIO, o PONTASSERCHIO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1508 AND lat = 43.817355 AND lng = 10.415058 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.775060, lng = 10.421610, certezza = 'sicura', nome_moderno = 'Orzignano', fonte = 'RETORE: Orzignano (Repetti: ORSIGNANO, o ORZIGNANO DE''BAGNI DI PISA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1510 AND lat = 43.817355 AND lng = 10.415058 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.746200, lng = 10.424530, certezza = 'sicura', nome_moderno = 'Campolungo', fonte = 'RETORE: Campolungo', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1511 AND lat = 43.817355 AND lng = 10.415058 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.756880, lng = 10.428390, certezza = 'sicura', nome_moderno = 'Gello', fonte = 'RETORE: Gello (Repetti: GELLO e BOTTANO DE’BAGNI DI S. GIULIANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1512 AND lat = 43.817355 AND lng = 10.415058 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.740400, lng = 10.415840, certezza = 'sicura', nome_moderno = 'Bottano', fonte = 'RETORE: Bottano (Repetti: GELLO e BOTTANO DE’BAGNI DI S. GIULIANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1513 AND lat = 43.817355 AND lng = 10.415058 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.795530, lng = 10.422230, certezza = 'approssimata', nome_moderno = 'Molina di Quosa', fonte = 'RETORE: Chiesa delle Molina (Repetti: LUGNANO nella Valle inferiore del Serchio)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1515 AND lat = 43.657566 AND lng = 10.528218 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.788630, lng = 10.407790, certezza = 'sicura', nome_moderno = 'Avane', fonte = 'RETORE: Avane (Repetti: AVANE (PIEVE D’))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1518 AND lat = 43.799099 AND lng = 10.406228 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.782510, lng = 10.392060, certezza = 'sicura', nome_moderno = 'San Frediano', fonte = 'RETORE: San Frediano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1519 AND lat = 43.783342 AND lng = 10.384403 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.770390, lng = 10.362540, certezza = 'sicura', nome_moderno = 'Cafaggiareggio', fonte = 'RETORE: Cafaggiareggio (Repetti: CAFAGGIO REGGIO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1525 AND lat = 43.817355 AND lng = 10.415058 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.798590, lng = 10.409880, certezza = 'sicura', nome_moderno = 'Patrignone', fonte = 'RETORE: Patrignone (Repetti: PATRIGNONE nella Valle del Serchio)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1526 AND lat = 43.817355 AND lng = 10.415058 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.475670, lng = 11.050640, certezza = 'sicura', nome_moderno = 'Casale', fonte = 'RETORE: Casale (Repetti: CASALE DI SAN GIMIGNANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1651 AND lat = 43.297198 AND lng = 10.614252 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.511160, lng = 10.996960, certezza = 'sicura', nome_moderno = 'San Pietro', fonte = 'RETORE: San Pietro', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1681 AND lat = 43.866667 AND lng = 11.952222 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.528770, lng = 11.006140, certezza = 'approssimata', nome_moderno = 'Casciano', fonte = 'RETORE: Casciano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1688 AND lat = 42.871585 AND lng = 11.875073 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.420800, lng = 11.144890, certezza = 'sicura', nome_moderno = 'Paterna', fonte = 'RETORE: Paterna', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1705 AND lat = 43.438697 AND lng = 11.348727 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.294820, lng = 10.727260, certezza = 'sicura', nome_moderno = 'Querceto', fonte = 'RETORE: Querceto (Repetti: QUERCETO DI MONTE CATINI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1723 AND lat = 43.615400 AND lng = 11.243886 AND revisionato = 0;
