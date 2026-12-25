-- Omonimi: 72 luoghi abbinati a un paese con lo stesso nome ma in un'altra
-- parte della Toscana, da 20 a 195 km fuori dalla loro circoscrizione (il
-- Casale di Cortona era Casale Marittimo, Sambuca quella della Val di Pesa).
--
-- Fonti e regole come nella 016: toponimi di RETORE (Regione Toscana, CC BY),
-- che riporta i nomi delle mappe di CASTORE, e Repetti; il luogo si cerca
-- dentro la sua circoscrizione, con l'ordine del catasto come conferma.
--
-- Restano `approssimata` 8 luoghi. S. Giovanni (777) va sul punto del suo
-- piviere. Gavignano (1081), Latignano (1208) e Pugnano di Colle (1709) non si
-- trovano nella loro zona e diventano `non_trovata`: meglio fuori dalla mappa
-- che nel paese sbagliato.
--
-- Tutte diventano `revisionato = 1`. Si aggiornano solo le righe ancora sul
-- punto sbagliato: rieseguire la migrazione non cambia nulla.

UPDATE luoghi_geo SET lat = 43.660820, lng = 11.297240, certezza = 'sicura', nome_moderno = 'San Cristofano a Strada', fonte = 'RETORE: San Cristofano a Strada (Repetti: STRADA DELL’IMPRUNETA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 49 AND lat = 43.741969 AND lng = 11.704688 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.735060, lng = 11.279540, certezza = 'sicura', nome_moderno = 'Carpineto', fonte = 'RETORE: Carpineto (Repetti: CARPINETA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 52 AND lat = 43.864711 AND lng = 11.000000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.711070, lng = 10.955220, certezza = 'sicura', nome_moderno = 'Ponzano', fonte = 'RETORE: Ponzano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 95 AND lat = 43.364655 AND lng = 10.989227 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.633290, lng = 10.880360, certezza = 'sicura', nome_moderno = 'Gello', fonte = 'RETORE: Gello', note = 'rivista', revisionato = 1
WHERE id_registrazione = 129 AND lat = 43.666667 AND lng = 10.571724 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.674710, lng = 10.841300, certezza = 'approssimata', nome_moderno = 'Le Colline', fonte = 'RETORE: Le Colline', note = 'rivista', revisionato = 1
WHERE id_registrazione = 134 AND lat = 43.701932 AND lng = 11.271479 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.645100, lng = 10.859310, certezza = 'sicura', nome_moderno = 'Aglioni', fonte = 'RETORE: Aglioni', note = 'rivista', revisionato = 1
WHERE id_registrazione = 138 AND lat = 43.297198 AND lng = 10.614252 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.665680, lng = 10.911630, certezza = 'sicura', nome_moderno = 'Canneto', fonte = 'RETORE: Canneto (Repetti: CANNETO in Val d’Elsa)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 154 AND lat = 43.901631 AND lng = 11.125939 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.659690, lng = 10.985720, certezza = 'sicura', nome_moderno = 'Paterno', fonte = 'RETORE: Paterno (Repetti: PATERNO DE’SCARLATTI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 171 AND lat = 43.438697 AND lng = 11.348727 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.581250, lng = 11.006590, certezza = 'sicura', nome_moderno = 'Petrazzi', fonte = 'RETORE: Petrazzi', note = 'rivista', revisionato = 1
WHERE id_registrazione = 174 AND lat = 43.962885 AND lng = 10.890718 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.691200, lng = 11.075700, certezza = 'sicura', nome_moderno = 'Castiglioni', fonte = 'RETORE: Castiglioni', note = 'rivista', revisionato = 1
WHERE id_registrazione = 190 AND lat = 43.833880 AND lng = 11.510850 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.608500, lng = 11.025070, certezza = 'sicura', nome_moderno = 'San Romano', fonte = 'RETORE: San Romano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 208 AND lat = 43.687158 AND lng = 10.760269 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.558680, lng = 10.986880, certezza = 'sicura', nome_moderno = 'Catignano', fonte = 'RETORE: Catignano (Repetti: CATIGNANO DI GAMBASSI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 256 AND lat = 43.350000 AND lng = 11.210760 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.518450, lng = 11.175870, certezza = 'approssimata', nome_moderno = 'Ponzano', fonte = 'RETORE: Ponzano (Repetti: PONSANO, o PONZANO in Val d’Elsa)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 278 AND lat = 43.316302 AND lng = 10.975678 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.458140, lng = 11.154490, certezza = 'sicura', nome_moderno = 'Calcinaia', fonte = 'RETORE: Calcinaia (Repetti: CALCINAJA in Val d’Elsa)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 301 AND lat = 43.683889 AND lng = 10.616667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.575980, lng = 11.348900, certezza = 'sicura', nome_moderno = 'Santa Lucia a Barbiano', fonte = 'RETORE: Santa Lucia a Barbiano (Repetti: BARBIANO di Cintoja)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 393 AND lat = 43.736539 AND lng = 11.665850 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.527640, lng = 11.452680, certezza = 'sicura', nome_moderno = 'San Pancrazio a Cavriglia', fonte = 'RETORE: San Pancrazio a Cavriglia (Repetti: PANCRAZIO (S.) a CAVRIGLIA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 439 AND lat = 43.627155 AND lng = 11.140845 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.746640, lng = 10.988040, certezza = 'sicura', nome_moderno = 'Castellina', fonte = 'RETORE: Castellina (Repetti: CASTELLINA DI GRETI, o di LIMITE)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 598 AND lat = 43.468056 AND lng = 11.268889 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.801700, lng = 10.944530, certezza = 'sicura', nome_moderno = 'Santa Lucia a Paterno', fonte = 'RETORE: Santa Lucia a Paterno (Repetti: PATERNO DI VINCI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 604 AND lat = 43.592399 AND lng = 11.234269 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.992130, lng = 11.146680, certezza = 'sicura', nome_moderno = 'Montauto', fonte = 'RETORE: Montauto (Repetti: MONTAGUTO, o MONTAUTOLO in Val di Bisenzio)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 670 AND lat = 43.710155 AND lng = 11.378163 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.841320, lng = 11.299070, certezza = 'approssimata', nome_moderno = 'Colle', fonte = 'RETORE: Colle', note = 'rivista', revisionato = 1
WHERE id_registrazione = 722 AND lat = 43.539064 AND lng = 11.439362 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.174460, lng = 11.480720, certezza = 'sicura', nome_moderno = 'Castiglioncello', fonte = 'RETORE: Castiglioncello (Repetti: CASTIGLIONCELLO DI FIRENZUOLA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 766 AND lat = 43.833880 AND lng = 11.510850 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.778056, lng = 11.250000, certezza = 'solo_piviere', nome_moderno = NULL, fonte = 'Repetti (pieve): FIRENZE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 777 AND lat = 43.566667 AND lng = 11.533333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.852210, lng = 11.448220, certezza = 'sicura', nome_moderno = 'Petroio', fonte = 'RETORE: Petroio (Repetti: PETROJO DI ACONE)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 803 AND lat = 43.587362 AND lng = 11.192169 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.000420, lng = 11.395910, certezza = 'sicura', nome_moderno = 'Luco di Mugello', fonte = 'Repetti: LUCO DI MUGELLO', note = 'rivista', revisionato = 1
WHERE id_registrazione = 819 AND lat = 43.655391 AND lng = 11.504424 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.968830, lng = 11.543680, certezza = 'sicura', nome_moderno = 'Uzzana', fonte = 'RETORE: Uzzana (Repetti: UZZANA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 828 AND lat = 43.687761 AND lng = 11.774104 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.952580, lng = 11.530610, certezza = 'sicura', nome_moderno = 'Paterno', fonte = 'RETORE: Paterno', note = 'rivista', revisionato = 1
WHERE id_registrazione = 831 AND lat = 43.743645 AND lng = 11.348495 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.954590, lng = 11.495620, certezza = 'approssimata', nome_moderno = 'San Martino al Rasoio', fonte = 'Repetti: RASOJO (S. MARTINO AL)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 833 AND lat = 43.621009 AND lng = 11.576788 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.816310, lng = 11.506740, certezza = 'sicura', nome_moderno = 'Casi', fonte = 'RETORE: Casi', note = 'rivista', revisionato = 1
WHERE id_registrazione = 869 AND lat = 43.866667 AND lng = 11.952222 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.679230, lng = 11.473700, certezza = 'sicura', nome_moderno = 'Ruota', fonte = 'RETORE: Ruota (Repetti: ROTA, o RUOTA nel Val d''Arno superiore)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 903 AND lat = 43.396277 AND lng = 11.603090 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.874330, lng = 11.549580, certezza = 'approssimata', nome_moderno = 'San Martino', fonte = 'RETORE: San Martino', note = 'rivista', revisionato = 1
WHERE id_registrazione = 924 AND lat = 43.634663 AND lng = 11.875877 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.896240, lng = 11.503780, certezza = 'sicura', nome_moderno = 'Villa', fonte = 'RETORE: Villa (Repetti: VILLA (S. DONATO ALLA))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 934 AND lat = 43.547478 AND lng = 11.620304 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.879930, lng = 11.518200, certezza = 'sicura', nome_moderno = 'Celle', fonte = 'RETORE: Celle (Repetti: CELLE (S. DONNINO A))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 936 AND lat = 43.547478 AND lng = 11.620304 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.115180, lng = 11.546240, certezza = 'sicura', nome_moderno = 'Palazzuolo sul Senio', fonte = 'RETORE: Palazzuolo sul Senio (Repetti: PALAZZUOLO DI ROMAGNA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 947 AND lat = 43.355456 AND lng = 11.644194 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.780070, lng = 11.715780, certezza = 'approssimata', nome_moderno = 'Castello di Romena', fonte = 'RETORE: Castello di Romena (Repetti: ROMENA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1000 AND lat = 44.076734 AND lng = 11.781428 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.806380, lng = 11.295330, certezza = 'sicura', nome_moderno = 'Fiesole', fonte = 'RETORE: Fiesole (Repetti: FIESOLE)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1022 AND lat = 43.588508 AND lng = 11.350450 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.226280, lng = 11.871020, certezza = 'sicura', nome_moderno = 'Farneta', fonte = 'Repetti: BADIA DI FARNETA', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1056 AND lat = 43.740213 AND lng = 11.793551 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.227470, lng = 11.899100, certezza = 'sicura', nome_moderno = 'Borgonuovo', fonte = 'RETORE: Borgonuovo', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1057 AND lat = 43.841667 AND lng = 10.605760 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.178870, lng = 11.919360, certezza = 'sicura', nome_moderno = 'Gabbiano', fonte = 'RETORE: Gabbiano (Repetti: GABBIANO in Val di Chiana)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1060 AND lat = 44.269876 AND lng = 10.027366 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.186250, lng = 11.936460, certezza = 'approssimata', nome_moderno = 'Cintoia', fonte = 'RETORE: Cintoia', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1061 AND lat = 43.630515 AND lng = 11.351731 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.301730, lng = 12.072950, certezza = 'sicura', nome_moderno = 'Casale', fonte = 'RETORE: Casale (Repetti: CASALE DI CORTONA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1073 AND lat = 43.297198 AND lng = 10.614252 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.287130, lng = 11.974230, certezza = 'sicura', nome_moderno = 'San Martino a Bocena', fonte = 'RETORE: San Martino a Bocena (Repetti: BOCENA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1077 AND lat = 42.816667 AND lng = 10.433333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = NULL, lng = NULL, certezza = 'non_trovata', nome_moderno = NULL, fonte = NULL, note = 'rivista', revisionato = 1
WHERE id_registrazione = 1081 AND lat = 43.488950 AND lng = 10.816667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.238470, lng = 11.924310, certezza = 'sicura', nome_moderno = 'Montecchio del Loto', fonte = 'RETORE: Montecchio del Loto (Repetti: MONTECCHIO DEL LOTO, o DE’SERNINI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1093 AND lat = 43.677860 AND lng = 11.836765 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.268370, lng = 12.050320, certezza = 'sicura', nome_moderno = 'Valecchie', fonte = 'RETORE: Valecchie (Repetti: VALECCHIE o VALLECCHIE)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1096 AND lat = 43.982328 AND lng = 10.219994 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.355440, lng = 11.977660, certezza = 'sicura', nome_moderno = 'Santa Cristina', fonte = 'RETORE: Santa Cristina (Repetti: CHIO (S. CRISTINA DI))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1106 AND lat = 43.490559 AND lng = 11.389704 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.359300, lng = 11.997060, certezza = 'sicura', nome_moderno = 'San Savino', fonte = 'RETORE: San Savino (Repetti: COLLE (S. SAVINO AL))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1117 AND lat = 43.694471 AND lng = 10.461305 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.355060, lng = 11.962030, certezza = 'sicura', nome_moderno = 'Santa Margherita', fonte = 'RETORE: Santa Margherita (Repetti: CHIO (S. MARGHERITA A VAL DI ))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1123 AND lat = 43.688156 AND lng = 11.512309 AND revisionato = 0;
UPDATE luoghi_geo SET lat = NULL, lng = NULL, certezza = 'non_trovata', nome_moderno = NULL, fonte = NULL, note = 'rivista', revisionato = 1
WHERE id_registrazione = 1208 AND lat = 43.649022 AND lng = 10.554653 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.515550, lng = 11.922740, certezza = 'sicura', nome_moderno = 'Lucignanello', fonte = 'RETORE: Lucignanello', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1240 AND lat = 43.380286 AND lng = 11.428341 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.469710, lng = 11.925060, certezza = 'sicura', nome_moderno = 'Gragnano', fonte = 'RETORE: Gragnano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1244 AND lat = 44.194365 AND lng = 10.273560 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.417610, lng = 11.909930, certezza = 'sicura', nome_moderno = 'Bossi', fonte = 'RETORE: Bossi (Repetti: BOSSI (S. TOMMASO DE’))', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1271 AND lat = 43.402522 AND lng = 11.261106 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.419370, lng = 11.917960, certezza = 'sicura', nome_moderno = 'Querceto', fonte = 'RETORE: Querceto (Repetti: QUERCETO DI BAGNORO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1273 AND lat = 43.615400 AND lng = 11.243886 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.435610, lng = 11.941850, certezza = 'sicura', nome_moderno = 'Talamone', fonte = 'RETORE: Talamone (Repetti: TALAMONE e PENETO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1278 AND lat = 42.553072 AND lng = 11.134526 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.414120, lng = 11.944260, certezza = 'sicura', nome_moderno = 'Ghiazzano', fonte = 'RETORE: Ghiazzano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1281 AND lat = 43.933333 AND lng = 10.961885 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.417330, lng = 11.960400, certezza = 'sicura', nome_moderno = 'Usciano', fonte = 'RETORE: Usciano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1282 AND lat = 43.724498 AND lng = 10.738041 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.381830, lng = 12.014800, certezza = 'sicura', nome_moderno = 'Castellonchio', fonte = 'RETORE: Castellonchio (Repetti: CASCIANO (S.) DI CASTELLONCHIO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1288 AND lat = 43.750103 AND lng = 11.417571 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.536940, lng = 10.543380, certezza = 'sicura', nome_moderno = 'Colle Alberti', fonte = 'RETORE: Colle Alberti (Repetti: COLLE ALBERTI in Val di Tora)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1401 AND lat = 43.729528 AND lng = 10.868333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.600760, lng = 10.516240, certezza = 'sicura', nome_moderno = 'Pugnano', fonte = 'RETORE: Pugnano (Repetti: PUGNANO, PUNIANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1404 AND lat = 43.806120 AND lng = 10.418730 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.573140, lng = 10.616290, certezza = 'sicura', nome_moderno = 'Cevoli', fonte = 'RETORE: Cevoli (Repetti: CEVOLI, in Val d’Era)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1411 AND lat = 43.682854 AND lng = 10.814953 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.716880, lng = 10.443510, certezza = 'sicura', nome_moderno = 'Ghezzano', fonte = 'RETORE: Ghezzano (Repetti: GHEZZANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1467 AND lat = 43.539671 AND lng = 10.793004 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.970620, lng = 10.913700, certezza = 'sicura', nome_moderno = 'San Romano', fonte = 'RETORE: San Romano (Repetti: ROMANO (SAN) DI VAL DI BRANA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1561 AND lat = 43.687158 AND lng = 10.760269 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.891940, lng = 10.956430, certezza = 'sicura', nome_moderno = 'Sant''Angelo a Piuvica', fonte = 'RETORE: Sant''Angelo a Piuvica (Repetti: PIUVICA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1575 AND lat = 42.977534 AND lng = 11.483333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.939020, lng = 10.880940, certezza = 'approssimata', nome_moderno = 'Sala', fonte = 'Repetti: SALA (CASALE DI) FUORI DI PORTA LUCCHESE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1585 AND lat = 43.733773 AND lng = 11.691653 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.908550, lng = 10.874030, certezza = 'sicura', nome_moderno = 'Gabbiano', fonte = 'RETORE: Gabbiano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1588 AND lat = 43.201647 AND lng = 11.884318 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.101960, lng = 10.990320, certezza = 'sicura', nome_moderno = 'Sambuca Pistoiese', fonte = 'RETORE: Sambuca Pistoiese', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1626 AND lat = 43.567401 AND lng = 11.217269 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.444060, lng = 11.078050, certezza = 'sicura', nome_moderno = 'Monti', fonte = 'RETORE: Monti', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1664 AND lat = 44.229803 AND lng = 9.984066 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.429910, lng = 11.083270, certezza = 'sicura', nome_moderno = 'Montecchio', fonte = 'RETORE: Montecchio', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1692 AND lat = 43.677860 AND lng = 11.836765 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.428870, lng = 11.095830, certezza = 'sicura', nome_moderno = 'San Severo', fonte = 'RETORE: San Severo', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1696 AND lat = 43.463576 AND lng = 11.963722 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.388020, lng = 11.082480, certezza = 'sicura', nome_moderno = 'San Donato', fonte = 'RETORE: San Donato', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1700 AND lat = 43.668353 AND lng = 10.692998 AND revisionato = 0;
UPDATE luoghi_geo SET lat = NULL, lng = NULL, certezza = 'non_trovata', nome_moderno = NULL, fonte = NULL, note = 'rivista', revisionato = 1
WHERE id_registrazione = 1709 AND lat = 43.806120 AND lng = 10.418730 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.419630, lng = 10.920710, certezza = 'sicura', nome_moderno = 'Fibbiano', fonte = 'RETORE: Fibbiano (Repetti: FABIANO DI FIBBIANO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1741 AND lat = 43.731564 AND lng = 10.993962 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.357020, lng = 10.979950, certezza = 'sicura', nome_moderno = 'Scopeto', fonte = 'RETORE: Scopeto', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1744 AND lat = 43.663224 AND lng = 11.539614 AND revisionato = 0;
