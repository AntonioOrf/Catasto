-- Dopo la 012 Nicchio, Ferza e Drago verde del 1427 hanno il loro quartiere,
-- ma `luoghi_geo.chiave_nomi` (serie|quartiere|piviere|popolo) è rimasta quella
-- della 007, con il quartiere vuoto. La chiave serve ad accorgersi di una
-- rinumerazione dopo un reimport: disallineata darebbe un falso allarme.
--
-- Si aggiornano solo le tre righe con la chiave vecchia: ripeterla non cambia
-- nulla. È un file a parte perché la 012 è già applicata in produzione.

UPDATE luoghi_geo g
JOIN t_struttura_catastale ts ON ts.id_registrazione = g.id_registrazione AND ts.id_serie = 1 AND ts.id_quartiere = 4
SET g.chiave_nomi = REPLACE(g.chiave_nomi, '||', '|Quartiere di Santo Spirito|')
WHERE g.chiave_nomi IN (
  'Firenze 1427 (primi ufficiali)||Gonf. Nicchio|',
  'Firenze 1427 (primi ufficiali)||Gonf. Ferza|',
  'Firenze 1427 (primi ufficiali)||Gonf. Drago verde|'
);
