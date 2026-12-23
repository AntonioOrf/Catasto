-- Fuochi attribuiti al luogo sbagliato nella conversione dei codici originali.
--
-- Ogni fuoco conserva i codici della fonte (Serie_Fuoco, Quartiere_Fuoco,
-- Gonfalone_Fuoco, Popolo_Fuoco), ma `id_registrazione` è stato ricavato da
-- `t_mappa_conversione`, che in alcuni punti è slittata. I luoghi giusti sono
-- quelli del "Code des localités" pubblicato con la fonte (C. Klapisch-Zuber,
-- B. Marin, N. Veysset, https://journals.openedition.org/acrh/7458):
--
--  * Firenze 1427, Santo Spirito (2.820 fuochi): manca il gonfalone Scala e i
--    nomi slittano di un posto (Scala -> Nicchio -> Ferza -> Drago verde ->
--    Carro, che è di Santa Croce). I volumi 64-68 lo confermano.
--  * podesteria di Lari e Crespina (469): 19 comuni senza fuochi, finiti nelle
--    cappelle di Fuori Porta a Pisa, nella podesteria di Peccioli e a Colleoli.
--  * "Cittadini salvatici" di Pisa (60): finiti nella cappella di San Chimento.
--  * un fuoco di San Gimignano finito a Santa Croce e uno di Firenze 1428-1429,
--    quartiere di San Giovanni senza gonfalone, finito nel Nicchio.
--
-- Cambia solo il luogo di appartenenza: 3.351 fuochi. Ogni riga si sposta solo
-- se ha i codici originali e il luogo di partenza attesi: la migrazione non ha
-- effetto su copie del dump già corrette o con altri dati.

INSERT IGNORE INTO t_quartieri (id_quartiere, nome_quartiere)
SELECT 35, 'Cittadini salvatici' FROM t_serie WHERE id_serie = 18 AND nome_serie = 'Città di Pisa';

-- Luoghi mancanti: Scala nel 1427, i Cittadini salvatici, San Giovanni senza gonfalone.
INSERT IGNORE INTO t_struttura_catastale (id_registrazione, id_serie, id_quartiere, id_piviere, id_popolo)
SELECT 1754, 1, 4, id_piviere, NULL FROM t_pivieri WHERE id_piviere = 16 AND nome_piviere = 'Gonfalone Scala';

INSERT IGNORE INTO t_struttura_catastale (id_registrazione, id_serie, id_quartiere, id_piviere, id_popolo)
SELECT 1755, 18, id_quartiere, NULL, NULL FROM t_quartieri WHERE id_quartiere = 35 AND nome_quartiere = 'Cittadini salvatici';

INSERT IGNORE INTO t_struttura_catastale (id_registrazione, id_serie, id_quartiere, id_piviere, id_popolo)
SELECT 1756, id_serie, 3, NULL, NULL FROM t_serie WHERE id_serie = 2 AND nome_serie = 'Firenze 1428-1429 (Secondi Ufficiali)';

-- Nicchio, Ferza e Drago verde del 1427 sono di Santo Spirito.
UPDATE t_struttura_catastale ts
JOIN t_pivieri p ON p.id_piviere = ts.id_piviere
SET ts.id_quartiere = 4
WHERE ts.id_serie = 1 AND ts.id_quartiere IS NULL AND p.nome_piviere IN ('Gonf. Nicchio', 'Gonf. Ferza', 'Gonf. Drago verde');

-- Codici originali (0 = assente), luogo di partenza e luogo giusto.
UPDATE fuochi f
JOIN (
  SELECT 1 AS serie, 1 AS quartiere, 1 AS piviere, 0 AS popolo, 1 AS da, 1754 AS a
  UNION ALL SELECT 1, 1, 2, 0, 2, 1
  UNION ALL SELECT 1, 1, 3, 0, 3, 2
  UNION ALL SELECT 1, 1, 4, 0, 4, 3
  UNION ALL SELECT 2, 4, 0, 0, 17, 1756
  UNION ALL SELECT 18, 5, 0, 0, 1354, 1755
  UNION ALL SELECT 19, 1, 3, 1, 1397, 1398
  UNION ALL SELECT 19, 1, 3, 2, 1372, 1399
  UNION ALL SELECT 19, 1, 3, 3, 1373, 1400
  UNION ALL SELECT 19, 1, 3, 4, 1374, 1401
  UNION ALL SELECT 19, 1, 3, 5, 1375, 1402
  UNION ALL SELECT 19, 1, 3, 6, 1376, 1403
  UNION ALL SELECT 19, 1, 3, 7, 1377, 1404
  UNION ALL SELECT 19, 1, 3, 8, 1378, 1405
  UNION ALL SELECT 19, 1, 3, 9, 1379, 1406
  UNION ALL SELECT 19, 1, 3, 10, 1380, 1407
  UNION ALL SELECT 19, 1, 3, 11, 1381, 1408
  UNION ALL SELECT 19, 1, 3, 12, 1382, 1409
  UNION ALL SELECT 19, 1, 3, 13, 1383, 1410
  UNION ALL SELECT 19, 1, 3, 14, 1384, 1411
  UNION ALL SELECT 19, 1, 3, 15, 1385, 1412
  UNION ALL SELECT 19, 1, 3, 16, 1386, 1413
  UNION ALL SELECT 19, 1, 3, 17, 1387, 1414
  UNION ALL SELECT 19, 1, 3, 18, 1388, 1415
  UNION ALL SELECT 19, 1, 3, 19, 1389, 1416
  UNION ALL SELECT 30, 1, 0, 0, 1646, 1647
) m ON m.serie = f.Serie_Fuoco
   AND m.quartiere = COALESCE(f.Quartiere_Fuoco, 0)
   AND m.piviere = COALESCE(f.Gonfalone_Fuoco, 0)
   AND m.popolo = COALESCE(f.Popolo_Fuoco, 0)
   AND m.da = f.id_registrazione
JOIN t_struttura_catastale ts ON ts.id_registrazione = m.a AND ts.id_serie = m.serie
SET f.id_registrazione = m.a;

-- Posizione dei luoghi nuovi: i gonfaloni aspettano i poligoni, i Cittadini
-- salvatici stanno sulla città come le cappelle di Pisa (migrazione 007).
INSERT IGNORE INTO luoghi_geo (id_registrazione, lat, lng, certezza, nome_moderno, fonte, chiave_nomi, note, revisionato)
SELECT 1754, NULL, NULL, 'non_trovata', NULL, NULL, 'Firenze 1427 (primi ufficiali)|Quartiere di Santo Spirito|Gonfalone Scala|', 'gonfalone_firenze', 0
FROM t_pivieri WHERE id_piviere = 16 AND nome_piviere = 'Gonfalone Scala';

INSERT IGNORE INTO luoghi_geo (id_registrazione, lat, lng, certezza, nome_moderno, fonte, chiave_nomi, note, revisionato)
SELECT 1755, 43.716667, 10.4, 'solo_piviere', NULL, 'Repetti (pieve): PISA', 'Città di Pisa|Cittadini salvatici||', 'citta', 0
FROM t_quartieri WHERE id_quartiere = 35 AND nome_quartiere = 'Cittadini salvatici';

INSERT IGNORE INTO luoghi_geo (id_registrazione, lat, lng, certezza, nome_moderno, fonte, chiave_nomi, note, revisionato)
SELECT 1756, NULL, NULL, 'non_trovata', NULL, NULL, 'Firenze 1428-1429 (Secondi Ufficiali)|Quart. di San Giovanni||', 'gonfalone_firenze', 0
FROM t_serie WHERE id_serie = 2 AND nome_serie = 'Firenze 1428-1429 (Secondi Ufficiali)';
