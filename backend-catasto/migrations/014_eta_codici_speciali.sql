-- Codici speciali delle età, letti finora come anni.
--
-- Il codice della fonte (C. Klapisch-Zuber, B. Marin, N. Veysset,
-- https://journals.openedition.org/acrh/7458, colonna A1) dà le età in anni
-- compiuti, tranne:
--   79  età non dichiarata, o ignota per i luoghi noti solo dai sommari
--   81  79 o 81 anni
--   89  meno di un anno
--   91  89 o 91 anni
--   99  99 anni o più
--
-- 89 e 79 non sono età: 8.783 lattanti e 5.250 età ignote finivano fra gli
-- anziani in schede, statistiche e ricerche. Qui diventano 0 (0 = neonato) e
-- NULL (dato assente), come il portale già li intende. 81, 91 e 99 restano:
-- sono età vere, approssimate, e il portale le mostra come tali.
--
-- Nella fonte chi ha davvero 79 o 89 anni è codificato 81 o 91: nessuna età
-- vera va persa, e rieseguire la migrazione non cambia nulla.

UPDATE parenti SET Eta = 0 WHERE Eta = 89;

UPDATE parenti SET Eta = NULL WHERE Eta = 79;

-- Refusi nelle etichette del dump (codifica, virgolette, spazi doppi, lettere).
-- Si corregge solo l'etichetta attesa: su altri dati non succede nulla.

UPDATE mestieri SET Mestiere = '"Messere" (titolo non precisato)' WHERE id = 8 AND Mestiere = '"Messere"" (titolo non precisato)"';

UPDATE mestieri SET Mestiere = 'Lavoratori dell''amministrazione comunale' WHERE id = 13 AND Mestiere = 'Lavoratori dell''amminstrazione comunale';

UPDATE mestieri SET Mestiere = 'orafo, gioelliere, intagliatore, orpellaio' WHERE id = 49 AND Mestiere = 'orago, gioelliere, intagliatore, orpellaio';

UPDATE mestieri SET Mestiere = 'maestro di grammatica, maestro dell''abaco, studente, ripetitore, "ser"' WHERE id = 77 AND Mestiere = 'maestro di grammatica, maestro dell''abaco, studente, ripetitore, "ser"""';

UPDATE immigrazione SET Immigrazione = 'Proveniente da una località del territorio fiorentino' WHERE Id = 1 AND Immigrazione LIKE 'Proveniente da una località%del territorio fiorentino';

UPDATE immigrazione SET Immigrazione = 'Proveniente da una località italiana non soggetta a Firenze' WHERE Id = 3 AND Immigrazione LIKE 'Proveniente da una località%italiana non soggetta a Firenze';

UPDATE immigrazione SET Immigrazione = 'Proveniente da un altro paese che non sia né l''Italia né la Germania' WHERE Id = 5 AND Immigrazione = 'Proveniente da un altro paese che non sia nè l''Italia né la Germania';

UPDATE immigrazione SET Immigrazione = 'Residente in un altro paese che non sia né l''Italia né la Germania' WHERE Id = 8 AND Immigrazione = 'Residente in un altro paese che non sia nè l''talia nè la Germania';

UPDATE particolarita_parenti SET ParticolaritaParenti = 'persona recentemente deceduta e cancellata dalla dichiarazione come “bocca”' WHERE ID_ParticolaritaParenti = 9 AND ParticolaritaParenti = 'persona recentemente deceduta e cancellata dalla dichiarazione come “bocca""';

UPDATE statocivile_parenti SET StatoCivle = 'neosposata dopo la prima dichiarazione e prima della chiusura del registro, eventualmente aggiunta alla nuova famiglia' WHERE ID_StatoCivile = 8 AND StatoCivle = 'neoisposata dopo la prima dichiarazione e prima della chiusura del registro, eventualmente aggiunta alla nuova famiglia';

UPDATE rapporti_parentela SET Parentela = 'bambino allevato "per amore di Dio"' WHERE ID_Parentela = 8 AND Parentela = 'bambino allevato "per amore di Dio"""';

UPDATE rapporti_parentela SET Parentela = 'parentela più lontana con il 1' WHERE ID_Parentela = 98 AND Parentela = 'parentela piÃ¹ lontana con il 1';

-- Le traduzioni si trovano per etichetta italiana (002): le vecchie chiavi
-- restano, per chi non ha ancora le etichette corrette, e si aggiungono le nuove.
-- Accenti e spazi non contano nel confronto: immigrazione 1, 3 e 5 non servono.

INSERT IGNORE INTO traduzioni_lookup (tabella, valore_it, lingua, valore) VALUES
  ('mestieri', '"Messere" (titolo non precisato)', 'en', '"Messere" (unspecified title)'),
  ('mestieri', 'Lavoratori dell''amministrazione comunale', 'en', 'Municipal administration workers'),
  ('mestieri', 'orafo, gioelliere, intagliatore, orpellaio', 'en', 'Goldsmith, jeweller, engraver, tinsel maker'),
  ('mestieri', 'maestro di grammatica, maestro dell''abaco, studente, ripetitore, "ser"', 'en', 'Grammar master, abacus master, student, tutor, "ser"'),
  ('immigrazione', 'Residente in un altro paese che non sia né l''Italia né la Germania', 'en', 'Resident in a country other than Italy or Germany'),
  ('particolarita_parenti', 'persona recentemente deceduta e cancellata dalla dichiarazione come “bocca”', 'en', 'Person recently deceased and removed from the declaration as a “mouth”'),
  ('statocivile_parenti', 'neosposata dopo la prima dichiarazione e prima della chiusura del registro, eventualmente aggiunta alla nuova famiglia', 'en', 'Newly married after the first declaration and before the register was closed, possibly added to the new household'),
  ('rapporti_parentela', 'bambino allevato "per amore di Dio"', 'en', 'Child raised "for the love of God"'),
  ('rapporti_parentela', 'parentela più lontana con il 1', 'en', 'More distant kinship with no. 1');
