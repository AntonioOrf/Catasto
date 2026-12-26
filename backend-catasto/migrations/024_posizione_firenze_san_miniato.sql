-- I popoli alle porte di Firenze e i luoghi di San Miniato: 27 posizioni.
--
-- Otto popoli «fuori delle mura» stavano tutti sul punto della città. Sono la
-- parte di una parrocchia cittadina rimasta oltre le mura, quindi ognuno va
-- appena fuori dalla porta della sua parrocchia:
-- - la porta viene dal gazetteer di Firenze della Brown University, che dà la
--   parrocchia di ogni isolato, porte comprese (è del Cinquecento, e avverte
--   che i confini delle parrocchie sono indicativi);
-- - per S. Maria in Verzaia (32) c'è anche il Repetti: il suo popolo si
--   estendeva fuori Porta San Frediano fino al Pignone;
-- - il punto è letto sulle mappe del catasto ottocentesco (CASTORE, Regione
--   Toscana), dove porte e mura ci sono ancora.
-- Sono `localita`: la porta è certa, l'estensione del popolo no. S. Maria
-- Novella (545) è `approssimata`: non ha una porta sua, arrivava alle mura con
-- via Gualfonda.
--
-- Restano sul punto della città S. Giovanni (777), che è la parrocchia del
-- Battistero, e S. Maria degli Scalzi (348), che non si trova.
--
-- San Miniato: 19 luoghi del contado e del piviere di Fabbrica che la 023 non
-- toccava, letti su CASTORE e portati sulla chiesa o sul borgo. Quello più
-- fuori posto era S. Bartolomeo alla Badia (137): stava alla Badia di Carigi, a
-- 14 km, ed è la Badia di Santa Gonda, detta anche di S. Bartolomeo. Resta
-- `approssimata` Monteraggiana (120), riconosciuta per deduzione in Reggiana,
-- accanto a Nocicchio. S. Agnolo a Tubbiana (119) non si trova.
--
-- Tutte diventano `revisionato = 1`. Si aggiornano solo le righe ancora sul
-- punto di prima: rieseguire la migrazione non cambia nulla.

UPDATE luoghi_geo SET lat = 43.770658, lng = 11.239304, certezza = 'localita', nome_moderno = 'Pignone, fuori Porta San Frediano', fonte = 'Repetti: VERZAJA DI FIRENZE; gazetteer Brown Univ. (parrocchie, sec. XVI); CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 32 AND lat = 43.778056 AND lng = 11.250000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.760390, lng = 11.241776, certezza = 'localita', nome_moderno = 'Fuori Porta Romana (San Pier Gattolino)', fonte = 'gazetteer Brown Univ. (parrocchie, sec. XVI); CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 33 AND lat = 43.778056 AND lng = 11.250000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.686681, lng = 10.860474, certezza = 'sicura', nome_moderno = 'San Lorenzo a Nocicchio', fonte = 'RETORE: Chiesa di S. Lorenzo (Repetti: NOCICCHIO); CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 118 AND lat = 43.688539 AND lng = 10.860125 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.685891, lng = 10.853481, certezza = 'approssimata', nome_moderno = 'Reggiana', fonte = 'RETORE: P. di Reggiana (Repetti: NOCICCHIO); CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 120 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.688215, lng = 10.877086, certezza = 'sicura', nome_moderno = 'Sant''Angelo a Montorzo', fonte = 'RETORE: S. Angelo (Repetti: MONT’ORZO); CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 122 AND lat = 43.689875 AND lng = 10.880339 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.688959, lng = 10.863372, certezza = 'sicura', nome_moderno = 'San Pietro alle Fonti', fonte = 'RETORE: S. Piero (Repetti: FONTI); CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 124 AND lat = 43.687444 AND lng = 10.861833 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.673525, lng = 10.880498, certezza = 'localita', nome_moderno = 'Calenzano', fonte = 'RETORE: Calenzano (Repetti: CALENZANO nel Val d’Arno inferiore); CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 126 AND lat = 43.673192 AND lng = 10.880709 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.652269, lng = 10.864161, certezza = 'sicura', nome_moderno = 'Santa Lucia a Cusignano', fonte = 'RETORE: Cura di Cusignano (Repetti: CUSIGNANO); CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 128 AND lat = 43.651904 AND lng = 10.862489 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.633485, lng = 10.879368, certezza = 'sicura', nome_moderno = 'Gello', fonte = 'RETORE: Gello; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 129 AND lat = 43.633290 AND lng = 10.880360 AND revisionato = 1;
UPDATE luoghi_geo SET lat = 43.654121, lng = 10.833442, certezza = 'sicura', nome_moderno = 'San Germano a Moriolo', fonte = 'RETORE: Chiesa di Moriolo (Repetti: MORIOLO); CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 136 AND lat = 43.655489 AND lng = 10.836114 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.688319, lng = 10.822936, certezza = 'sicura', nome_moderno = 'Badia di Santa Gonda', fonte = 'RETORE: La Badia (Repetti: BADIA DI S. GONDA); CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 137 AND lat = 43.579615 AND lng = 10.727854 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.645411, lng = 10.858131, certezza = 'sicura', nome_moderno = 'Aglioni', fonte = 'RETORE: Aglioni; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 138 AND lat = 43.645100 AND lng = 10.859310 AND revisionato = 1;
UPDATE luoghi_geo SET lat = 43.513957, lng = 10.876494, certezza = 'sicura', nome_moderno = 'Iano', fonte = 'RETORE: Iano Castello (Repetti: AGLIANO, CAMPORENA E JANO); CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 140 AND lat = 43.514170 AND lng = 10.876095 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.547573, lng = 10.857488, certezza = 'sicura', nome_moderno = 'Castelfalfi', fonte = 'RETORE: Castelfalfi (Repetti: CASTEL FALFI); CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 141 AND lat = 43.547440 AND lng = 10.857272 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.673127, lng = 10.781897, certezza = 'sicura', nome_moderno = 'Stibbio', fonte = 'RETORE: Stibbio (Repetti: STIBBIO); CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 148 AND lat = 43.673038 AND lng = 10.781928 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.682028, lng = 10.814971, certezza = 'sicura', nome_moderno = 'Cigoli', fonte = 'RETORE: Cigoli (Repetti: CIGOLI); CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 149 AND lat = 43.682854 AND lng = 10.814953 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.636281, lng = 10.937290, certezza = 'sicura', nome_moderno = 'Castelnuovo d''Elsa', fonte = 'RETORE: Castelnuovo (Repetti: CASTELNUOVO di Val d’Elsa); CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 155 AND lat = 43.636580 AND lng = 10.937751 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.619631, lng = 10.913428, certezza = 'sicura', nome_moderno = 'Coiano', fonte = 'RETORE: Coiano (Repetti: COJANO in Val d’Elsa); CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 156 AND lat = 43.619504 AND lng = 10.912608 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.605356, lng = 10.843882, certezza = 'sicura', nome_moderno = 'Collegalli', fonte = 'RETORE: Collegalli (Repetti: COLLE GALLI); CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 157 AND lat = 43.605322 AND lng = 10.843889 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.612109, lng = 10.882501, certezza = 'sicura', nome_moderno = 'Barbialla', fonte = 'RETORE: Barbialla (Repetti: BARBIALLA); CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 159 AND lat = 43.615776 AND lng = 10.876470 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.562649, lng = 10.857052, certezza = 'sicura', nome_moderno = 'Tonda', fonte = 'RETORE: Tonda (Repetti: TONDA); CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 160 AND lat = 43.562692 AND lng = 10.856908 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.764638, lng = 11.266800, certezza = 'localita', nome_moderno = 'Fuori Porta San Niccolò', fonte = 'gazetteer Brown Univ. (parrocchie, sec. XVI); CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 345 AND lat = 43.778056 AND lng = 11.250000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.780392, lng = 11.246134, certezza = 'approssimata', nome_moderno = 'Fuori le mura, verso via Gualfonda', fonte = 'gazetteer Brown Univ. (parrocchie, sec. XVI); CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 545 AND lat = 43.778056 AND lng = 11.250000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.778040, lng = 11.239502, certezza = 'localita', nome_moderno = 'Fuori Porta al Prato', fonte = 'gazetteer Brown Univ. (parrocchie, sec. XVI); CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 546 AND lat = 43.778056 AND lng = 11.250000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.784150, lng = 11.261800, certezza = 'localita', nome_moderno = 'Fuori Porta San Gallo', fonte = 'gazetteer Brown Univ. (parrocchie, sec. XVI); CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 549 AND lat = 43.778056 AND lng = 11.250000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.770600, lng = 11.271524, certezza = 'localita', nome_moderno = 'Fuori Porta alla Croce', fonte = 'gazetteer Brown Univ. (parrocchie, sec. XVI); CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 778 AND lat = 43.778056 AND lng = 11.250000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.778408, lng = 11.267962, certezza = 'localita', nome_moderno = 'Fuori Porta a Pinti', fonte = 'gazetteer Brown Univ. (parrocchie, sec. XVI); CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 779 AND lat = 43.778056 AND lng = 11.250000 AND revisionato = 0;
