-- Città e sobborghi di Prato: le otto voci (618-625) sono le otto porte della
-- città, e ognuna va al suo posto.
--
-- Sette stavano sullo stesso punto, quello di Prato; Leone o Fuia (621) era
-- sulla località «Il Leone», circa 6 km a sud.
--
-- Fonte: la voce «Prato nella Valle del Bisenzio» del Repetti, che elenca le
-- otto porte del cerchio vecchio (XII secolo) e dice dove stava ognuna. Le
-- coordinate sono stimate sul catasto ottocentesco (CASTORE) a partire dai
-- luoghi citati: precisione di circa 50-100 m. Per Porta Fuia e Porta a Corte
-- c'è anche il riscontro delle mura e degli scavi.
--
-- Restano `approssimata` San Giovanni (618), Santa Trinita (622), Capo di Ponte
-- (624) e Tiezi (625): il Repetti dà la zona e non il punto, e per Capo di Ponte
-- solo una supposizione.
--
-- Tutte diventano `revisionato = 1`. Si aggiornano solo le righe ancora sul
-- punto sbagliato: rieseguire la migrazione non cambia nulla.

UPDATE luoghi_geo SET lat = 43.881910, lng = 11.099100, certezza = 'approssimata', nome_moderno = 'Porta San Giovanni', fonte = 'Repetti: PRATO nella Valle del Bisenzio', note = 'rivista', revisionato = 1
WHERE id_registrazione = 618 AND lat = 43.880622 AND lng = 11.096792 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.882410, lng = 11.097550, certezza = 'sicura', nome_moderno = 'Porta Travaglio', fonte = 'Repetti: PRATO nella Valle del Bisenzio', note = 'rivista', revisionato = 1
WHERE id_registrazione = 619 AND lat = 43.880622 AND lng = 11.096792 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.881460, lng = 11.095110, certezza = 'sicura', nome_moderno = 'Porta Gualdimare', fonte = 'Repetti: PRATO nella Valle del Bisenzio', note = 'rivista', revisionato = 1
WHERE id_registrazione = 620 AND lat = 43.880622 AND lng = 11.096792 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.879640, lng = 11.093450, certezza = 'sicura', nome_moderno = 'Porta Fuia', fonte = 'Repetti: PRATO nella Valle del Bisenzio', note = 'rivista', revisionato = 1
WHERE id_registrazione = 621 AND lat = 43.823705 AND lng = 11.090226 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.877910, lng = 11.094800, certezza = 'approssimata', nome_moderno = 'Porta Santa Trinita', fonte = 'Repetti: PRATO nella Valle del Bisenzio', note = 'rivista', revisionato = 1
WHERE id_registrazione = 622 AND lat = 43.880622 AND lng = 11.096792 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.879240, lng = 11.097900, certezza = 'sicura', nome_moderno = 'Porta a Corte', fonte = 'Repetti: PRATO nella Valle del Bisenzio', note = 'rivista', revisionato = 1
WHERE id_registrazione = 623 AND lat = 43.880622 AND lng = 11.096792 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.879600, lng = 11.099450, certezza = 'approssimata', nome_moderno = 'Porta di Capo di Ponte', fonte = 'Repetti: PRATO nella Valle del Bisenzio', note = 'rivista', revisionato = 1
WHERE id_registrazione = 624 AND lat = 43.880622 AND lng = 11.096792 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.880970, lng = 11.099100, certezza = 'approssimata', nome_moderno = 'Porta Tiezi', fonte = 'Repetti: PRATO nella Valle del Bisenzio', note = 'rivista', revisionato = 1
WHERE id_registrazione = 625 AND lat = 43.880622 AND lng = 11.096792 AND revisionato = 0;
