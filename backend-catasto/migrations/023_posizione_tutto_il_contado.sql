-- Tutta la mappa ricontrollata: 238 luoghi vanno al loro posto.
--
-- Il controllo fatto per il contado di Prato (022) è ripetuto su tutti i luoghi
-- non ancora rivisti: ogni nome del catasto è cercato fra i toponimi vicini al
-- suo piviere o alla sua podesteria.
--
-- - 120 luoghi non avevano un punto loro e stavano su quello della pieve o del
--   capoluogo.
-- - 118 erano fuori posto, 38 dei quali dati per `sicura` o `localita`:
--   omonimi scambiati (Marcignana, 131, era a San Gimignano; i Torri della Val
--   di Pesa, 192, 194, 196 e 224, erano al Torri di un altro piviere) oppure
--   distanze del Repetti contate da un punto sbagliato (Vaglia, 696, a 18 km).
--
-- Fonti: toponimi di RETORE (Regione Toscana); il Repetti per i nomi dubbi. Dove
-- c'è, il punto è quello della chiesa o del cimitero; altrimenti del borgo.
--
-- Sono `localita` i popoli di cui resta solo il nome del luogo o del popolo nel
-- catasto ottocentesco. Restano `approssimata`:
-- - 117, 132, 143, 221, 591, 824, 932, 994: il nome c'è, ma non è certo che sia
--   lo stesso luogo;
-- - 194 e 196: S. Martino e S. Lorenzo a Torri, sul punto della pieve di S.
--   Vincenzo a Torri; 1029 e 1033: S. Martino a Vico e S. Martino a Sveglia, sul
--   punto dell'altra chiesa dello stesso luogo; 478: S. Margherita a Montegrossi;
-- - 537: S. Pietro al Pino, dalla distanza da Greve data dal Repetti;
-- - 713 e 769: Montecaroso e S. Piero a Santerno, senza la chiesa.
--
-- S. Bartolo a Castello (930) non si trova: resta `solo_piviere`, ma sul punto
-- giusto di Dicomano, che era 5 km più a ovest.
--
-- Tutte diventano `revisionato = 1`. Si aggiornano solo le righe ancora sul
-- punto di prima: rieseguire la migrazione non cambia nulla.

UPDATE luoghi_geo SET lat = 43.674010, lng = 11.299050, certezza = 'sicura', nome_moderno = 'Petigliolo', fonte = 'RETORE: Petigliolo', note = 'rivista', revisionato = 1
WHERE id_registrazione = 50 AND lat = 43.628830 AND lng = 11.209938 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.720570, lng = 11.274340, certezza = 'sicura', nome_moderno = 'Montauto', fonte = 'RETORE: Montauto', note = 'rivista', revisionato = 1
WHERE id_registrazione = 51 AND lat = 43.710155 AND lng = 11.378163 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.706820, lng = 11.267470, certezza = 'sicura', nome_moderno = 'San Lorenzo a Colline', fonte = 'RETORE: S. Lorenzo a Colline', note = 'rivista', revisionato = 1
WHERE id_registrazione = 61 AND lat = 43.699650 AND lng = 11.392706 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.656830, lng = 11.276610, certezza = 'sicura', nome_moderno = 'Poneta', fonte = 'RETORE: Poneta', note = 'rivista', revisionato = 1
WHERE id_registrazione = 64 AND lat = 43.691998 AND lng = 11.235370 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.759390, lng = 11.185120, certezza = 'sicura', nome_moderno = 'San Bartolo in Tuto', fonte = 'RETORE: San Bartolomeo in Tuto', note = 'rivista', revisionato = 1
WHERE id_registrazione = 72 AND lat = 43.778711 AND lng = 11.147857 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.671090, lng = 10.978390, certezza = 'sicura', nome_moderno = 'Santa Maria Oltrorme', fonte = 'RETORE: Chiesa di S. Maria Oltrorme', note = 'rivista', revisionato = 1
WHERE id_registrazione = 96 AND lat = 43.720752 AND lng = 10.928202 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.719790, lng = 10.931350, certezza = 'sicura', nome_moderno = 'Santa Maria a Ripa', fonte = 'RETORE: Santa Maria Ripa', note = 'rivista', revisionato = 1
WHERE id_registrazione = 98 AND lat = 43.744922 AND lng = 10.987961 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.725350, lng = 10.923460, certezza = 'sicura', nome_moderno = 'Avane', fonte = 'RETORE: Avane', note = 'rivista', revisionato = 1
WHERE id_registrazione = 100 AND lat = 43.735245 AND lng = 10.924054 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.698710, lng = 10.945220, certezza = 'sicura', nome_moderno = 'San Giusto', fonte = 'RETORE: Villa di S. Giusto (Repetti: PETROJO alla sinistra dell''Arno)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 107 AND lat = 43.720752 AND lng = 10.928202 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.657600, lng = 10.856000, certezza = 'approssimata', nome_moderno = 'La Selva', fonte = 'RETORE: La Selva', note = 'rivista', revisionato = 1
WHERE id_registrazione = 117 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.689350, lng = 10.891050, certezza = 'sicura', nome_moderno = 'Pino', fonte = 'RETORE: Pino', note = 'rivista', revisionato = 1
WHERE id_registrazione = 121 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.712600, lng = 10.855910, certezza = 'sicura', nome_moderno = 'Roffia', fonte = 'RETORE: Chiesa di Rofia', note = 'rivista', revisionato = 1
WHERE id_registrazione = 123 AND lat = 43.710234 AND lng = 10.852823 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.711500, lng = 10.845640, certezza = 'sicura', nome_moderno = 'Ontraino', fonte = 'RETORE: Ontraino', note = 'rivista', revisionato = 1
WHERE id_registrazione = 125 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.711610, lng = 10.877580, certezza = 'sicura', nome_moderno = 'Isola', fonte = 'RETORE: Chiesa dell''Isola', note = 'rivista', revisionato = 1
WHERE id_registrazione = 130 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.717440, lng = 10.887200, certezza = 'sicura', nome_moderno = 'Marcignana', fonte = 'RETORE: Marcignana', note = 'rivista', revisionato = 1
WHERE id_registrazione = 131 AND lat = 43.533380 AND lng = 11.024845 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.658580, lng = 10.820110, certezza = 'approssimata', nome_moderno = 'Pellicciano', fonte = 'RETORE: Pellicciano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 132 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.683340, lng = 10.904190, certezza = 'sicura', nome_moderno = 'Brusciana', fonte = 'RETORE: Chiesa di Brusciana', note = 'rivista', revisionato = 1
WHERE id_registrazione = 133 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.666980, lng = 10.854800, certezza = 'sicura', nome_moderno = 'Marzana', fonte = 'RETORE: Chiesa di Marzana', note = 'rivista', revisionato = 1
WHERE id_registrazione = 135 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.613770, lng = 10.934680, certezza = 'sicura', nome_moderno = 'Collepatti', fonte = 'RETORE: Collepatti', note = 'rivista', revisionato = 1
WHERE id_registrazione = 139 AND lat = 43.601667 AND lng = 10.935895 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.529780, lng = 10.875140, certezza = 'sicura', nome_moderno = 'Vignale', fonte = 'RETORE: Vignale', note = 'rivista', revisionato = 1
WHERE id_registrazione = 142 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.630500, lng = 10.861420, certezza = 'approssimata', nome_moderno = 'San Giovanni', fonte = 'RETORE: C. S. Giovanni', note = 'rivista', revisionato = 1
WHERE id_registrazione = 143 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.631910, lng = 10.833460, certezza = 'sicura', nome_moderno = 'Balconevisi', fonte = 'RETORE: Balconevisi', note = 'rivista', revisionato = 1
WHERE id_registrazione = 144 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.634230, lng = 10.811940, certezza = 'sicura', nome_moderno = 'Bucciano', fonte = 'RETORE: Bucciano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 145 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.638480, lng = 10.900940, certezza = 'sicura', nome_moderno = 'Campriano', fonte = 'RETORE: Campriano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 146 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.634330, lng = 10.892300, certezza = 'sicura', nome_moderno = 'Mellicciano', fonte = 'RETORE: Mellicciano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 147 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.660100, lng = 10.885030, certezza = 'sicura', nome_moderno = 'San Quintino', fonte = 'RETORE: San Quintino', note = 'rivista', revisionato = 1
WHERE id_registrazione = 150 AND lat = 43.682609 AND lng = 10.810815 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.656500, lng = 10.875140, certezza = 'sicura', nome_moderno = 'San Quintinello', fonte = 'RETORE: San Quintinello', note = 'rivista', revisionato = 1
WHERE id_registrazione = 151 AND lat = 43.682609 AND lng = 10.810815 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.674730, lng = 10.811330, certezza = 'sicura', nome_moderno = 'Leporaia', fonte = 'RETORE: Leporaio', note = 'rivista', revisionato = 1
WHERE id_registrazione = 152 AND lat = 43.679650 AND lng = 10.769547 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.651810, lng = 10.787090, certezza = 'sicura', nome_moderno = 'Montebicchieri', fonte = 'RETORE: Monte Bicchieri', note = 'rivista', revisionato = 1
WHERE id_registrazione = 153 AND lat = 43.627128 AND lng = 10.779087 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.600070, lng = 10.909010, certezza = 'sicura', nome_moderno = 'Santo Stefano', fonte = 'RETORE: Santo Stefano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 158 AND lat = 43.682609 AND lng = 10.810815 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.668420, lng = 11.028030, certezza = 'sicura', nome_moderno = 'Celiaula', fonte = 'RETORE: Coeliaula', note = 'rivista', revisionato = 1
WHERE id_registrazione = 181 AND lat = 43.684080 AND lng = 11.032870 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.691650, lng = 11.019470, certezza = 'sicura', nome_moderno = 'Botinaccio', fonte = 'RETORE: Botinaccio', note = 'rivista', revisionato = 1
WHERE id_registrazione = 186 AND lat = 43.684080 AND lng = 11.032870 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.684080, lng = 11.009700, certezza = 'sicura', nome_moderno = 'La Leccia', fonte = 'RETORE: La Leccia', note = 'rivista', revisionato = 1
WHERE id_registrazione = 187 AND lat = 43.684080 AND lng = 11.032870 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.708340, lng = 11.107240, certezza = 'sicura', nome_moderno = 'San Niccolò a Torri', fonte = 'RETORE: S. Niccolo'' a Torri', note = 'rivista', revisionato = 1
WHERE id_registrazione = 192 AND lat = 43.763418 AND lng = 11.172935 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.719920, lng = 11.132500, certezza = 'sicura', nome_moderno = 'Marciola', fonte = 'RETORE: S. a Maria a Marciola', note = 'rivista', revisionato = 1
WHERE id_registrazione = 193 AND lat = 43.699155 AND lng = 11.139361 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.699400, lng = 11.095640, certezza = 'approssimata', nome_moderno = 'Torri', fonte = 'RETORE: S. Vincenzo a Torri', note = 'rivista', revisionato = 1
WHERE id_registrazione = 194 AND lat = 43.763418 AND lng = 11.172935 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.699400, lng = 11.095640, certezza = 'approssimata', nome_moderno = 'Torri', fonte = 'RETORE: S. Vincenzo a Torri', note = 'rivista', revisionato = 1
WHERE id_registrazione = 196 AND lat = 43.763418 AND lng = 11.172935 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.624860, lng = 11.087320, certezza = 'localita', nome_moderno = 'Santa Maria alla Torre', fonte = 'RETORE: Popolo di S. Maria alla Torre', note = 'rivista', revisionato = 1
WHERE id_registrazione = 201 AND lat = 43.630974 AND lng = 11.072766 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.628250, lng = 11.018830, certezza = 'localita', nome_moderno = 'Le Sodere', fonte = 'RETORE: Le Sodere', note = 'rivista', revisionato = 1
WHERE id_registrazione = 214 AND lat = 43.630974 AND lng = 11.072766 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.599820, lng = 11.038220, certezza = 'sicura', nome_moderno = 'Pulicciano', fonte = 'RETORE: Pulicciano di sotto', note = 'rivista', revisionato = 1
WHERE id_registrazione = 217 AND lat = 43.630974 AND lng = 11.072766 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.679580, lng = 11.139940, certezza = 'sicura', nome_moderno = 'San Giovanni in Sugana', fonte = 'RETORE: S. Giovanni in Sugana', note = 'rivista', revisionato = 1
WHERE id_registrazione = 218 AND lat = 43.687508 AND lng = 11.160818 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.712630, lng = 11.167420, certezza = 'approssimata', nome_moderno = 'La Querciola', fonte = 'RETORE: La Querciola', note = 'rivista', revisionato = 1
WHERE id_registrazione = 221 AND lat = 43.679698 AND lng = 11.142312 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.701260, lng = 11.129560, certezza = 'sicura', nome_moderno = 'San Michele a Torri', fonte = 'RETORE: S. Michele a Torri', note = 'rivista', revisionato = 1
WHERE id_registrazione = 224 AND lat = 43.763418 AND lng = 11.172935 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.658500, lng = 11.128990, certezza = 'sicura', nome_moderno = 'San Piero alla Ripa', fonte = 'RETORE: San Piero alla Ripa', note = 'rivista', revisionato = 1
WHERE id_registrazione = 229 AND lat = 43.627155 AND lng = 11.140845 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.649910, lng = 11.128210, certezza = 'sicura', nome_moderno = 'San Quirico in Collina', fonte = 'RETORE: San Quirico in Collina', note = 'rivista', revisionato = 1
WHERE id_registrazione = 231 AND lat = 43.621006 AND lng = 11.195064 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.584980, lng = 11.084060, certezza = 'sicura', nome_moderno = 'Ruballa', fonte = 'RETORE: S. Gaudenzio a Ruballa', note = 'rivista', revisionato = 1
WHERE id_registrazione = 243 AND lat = 43.591729 AND lng = 11.056865 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.588990, lng = 11.130700, certezza = 'sicura', nome_moderno = 'Santa Maria Novella', fonte = 'RETORE: Fattoria Santa Maria Novella', note = 'rivista', revisionato = 1
WHERE id_registrazione = 247 AND lat = 43.599850 AND lng = 11.117019 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.526890, lng = 11.020890, certezza = 'sicura', nome_moderno = 'Pulicciano', fonte = 'RETORE: Torre di Pulicciano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 254 AND lat = 43.582069 AND lng = 11.076814 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.535390, lng = 10.985800, certezza = 'sicura', nome_moderno = 'Gavignalla', fonte = 'RETORE: S. Andrea Gavignalla', note = 'rivista', revisionato = 1
WHERE id_registrazione = 258 AND lat = 43.582069 AND lng = 11.076814 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.544460, lng = 10.994800, certezza = 'sicura', nome_moderno = 'Agresto', fonte = 'RETORE: L''Agresto', note = 'rivista', revisionato = 1
WHERE id_registrazione = 259 AND lat = 43.582069 AND lng = 11.076814 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.565180, lng = 10.977610, certezza = 'sicura', nome_moderno = 'Varna', fonte = 'RETORE: Varna', note = 'rivista', revisionato = 1
WHERE id_registrazione = 261 AND lat = 43.582069 AND lng = 11.076814 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.497870, lng = 10.908230, certezza = 'sicura', nome_moderno = 'Montignoso', fonte = 'RETORE: Fattoria di Montignoso', note = 'rivista', revisionato = 1
WHERE id_registrazione = 262 AND lat = 43.582069 AND lng = 11.076814 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.535110, lng = 11.067750, certezza = 'sicura', nome_moderno = 'Lancialberti', fonte = 'RETORE: Chiesa di S. M:a Lancialberti', note = 'rivista', revisionato = 1
WHERE id_registrazione = 265 AND lat = 43.529547 AND lng = 11.062320 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.554350, lng = 11.118700, certezza = 'sicura', nome_moderno = 'Bagnano', fonte = 'RETORE: V. Bagnano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 267 AND lat = 43.550556 AND lng = 11.094824 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.512850, lng = 11.102340, certezza = 'sicura', nome_moderno = 'Vico d''Elsa', fonte = 'RETORE: Vico d''Elsa', note = 'rivista', revisionato = 1
WHERE id_registrazione = 270 AND lat = 43.490434 AND lng = 11.166667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.488500, lng = 11.195440, certezza = 'localita', nome_moderno = 'Cepperello', fonte = 'RETORE: Mulino Cepparello', note = 'rivista', revisionato = 1
WHERE id_registrazione = 272 AND lat = 43.490434 AND lng = 11.166667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.504550, lng = 11.118330, certezza = 'sicura', nome_moderno = 'Poppiano', fonte = 'RETORE: Poppiano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 279 AND lat = 43.649786 AND lng = 11.113926 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.544870, lng = 11.192100, certezza = 'sicura', nome_moderno = 'San Romolo a Tignano', fonte = 'RETORE: S. Romolo a Tignano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 282 AND lat = 43.567908 AND lng = 11.184683 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.582580, lng = 11.150810, certezza = 'sicura', nome_moderno = 'Uglione', fonte = 'RETORE: Uglione', note = 'rivista', revisionato = 1
WHERE id_registrazione = 286 AND lat = 43.567908 AND lng = 11.184683 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.557810, lng = 11.162360, certezza = 'sicura', nome_moderno = 'Magliano', fonte = 'RETORE: Magliano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 291 AND lat = 43.567908 AND lng = 11.184683 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.533780, lng = 11.232580, certezza = 'sicura', nome_moderno = 'San Donato in Poggio', fonte = 'RETORE: San Donato in Poggio', note = 'rivista', revisionato = 1
WHERE id_registrazione = 293 AND lat = 43.527363 AND lng = 11.240530 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.613430, lng = 11.241570, certezza = 'sicura', nome_moderno = 'Pieve di Campoli', fonte = 'RETORE: Pieve di Campoli', note = 'rivista', revisionato = 1
WHERE id_registrazione = 317 AND lat = 43.589836 AND lng = 11.215127 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.631460, lng = 11.239500, certezza = 'sicura', nome_moderno = 'Montecampolesi', fonte = 'RETORE: Montecampolesi', note = 'rivista', revisionato = 1
WHERE id_registrazione = 319 AND lat = 43.625904 AND lng = 11.229367 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.627120, lng = 11.270680, certezza = 'sicura', nome_moderno = 'Sant''Angelo a Vico l''Abate', fonte = 'RETORE: Sant''Angiolo Vico L''Abate', note = 'rivista', revisionato = 1
WHERE id_registrazione = 322 AND lat = 43.612907 AND lng = 11.241029 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.594700, lng = 11.245040, certezza = 'sicura', nome_moderno = 'Santa Maria a Macerata', fonte = 'RETORE: Santa Maria a Macerata', note = 'rivista', revisionato = 1
WHERE id_registrazione = 324 AND lat = 43.594391 AND lng = 11.272924 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.603040, lng = 11.231210, certezza = 'sicura', nome_moderno = 'San Gaudenzio', fonte = 'RETORE: S. Gaudenzio', note = 'rivista', revisionato = 1
WHERE id_registrazione = 325 AND lat = 43.612907 AND lng = 11.241029 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.590250, lng = 11.213480, certezza = 'sicura', nome_moderno = 'Fabbrica', fonte = 'RETORE: Fabbrica', note = 'rivista', revisionato = 1
WHERE id_registrazione = 326 AND lat = 43.612907 AND lng = 11.241029 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.623160, lng = 11.207870, certezza = 'localita', nome_moderno = 'Montauto', fonte = 'RETORE: Montauto', note = 'rivista', revisionato = 1
WHERE id_registrazione = 328 AND lat = 43.612907 AND lng = 11.241029 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.645920, lng = 11.216230, certezza = 'sicura', nome_moderno = 'Caserotta', fonte = 'RETORE: V. Caserotta', note = 'rivista', revisionato = 1
WHERE id_registrazione = 332 AND lat = 43.657417 AND lng = 11.206343 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.649140, lng = 11.202030, certezza = 'sicura', nome_moderno = 'San Piero di Sopra', fonte = 'RETORE: S. Piero di Sopra', note = 'rivista', revisionato = 1
WHERE id_registrazione = 336 AND lat = 43.658976 AND lng = 11.195128 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.644230, lng = 11.196640, certezza = 'sicura', nome_moderno = 'San Piero di Sotto', fonte = 'RETORE: San Piero di Sotto', note = 'rivista', revisionato = 1
WHERE id_registrazione = 337 AND lat = 43.658976 AND lng = 11.195128 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.676930, lng = 11.184240, certezza = 'sicura', nome_moderno = 'Petriolo', fonte = 'RETORE: Petriolo', note = 'rivista', revisionato = 1
WHERE id_registrazione = 340 AND lat = 43.658976 AND lng = 11.195128 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.662180, lng = 11.151550, certezza = 'sicura', nome_moderno = 'Mucciana', fonte = 'RETORE: Mucciana', note = 'rivista', revisionato = 1
WHERE id_registrazione = 342 AND lat = 43.658976 AND lng = 11.195128 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.759710, lng = 11.253170, certezza = 'sicura', nome_moderno = 'Arcetri', fonte = 'RETORE: S. Leonardo in Arcetri', note = 'rivista', revisionato = 1
WHERE id_registrazione = 347 AND lat = 43.778056 AND lng = 11.250000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.737460, lng = 11.238840, certezza = 'sicura', nome_moderno = 'San Felice a Ema', fonte = 'RETORE: S. Felice a Ema', note = 'rivista', revisionato = 1
WHERE id_registrazione = 350 AND lat = 43.748345 AND lng = 11.250000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.754950, lng = 11.326630, certezza = 'sicura', nome_moderno = 'Santa Maria a Quarto', fonte = 'RETORE: S. Maria a Quarto', note = 'rivista', revisionato = 1
WHERE id_registrazione = 357 AND lat = 43.818750 AND lng = 11.240850 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.743650, lng = 11.324820, certezza = 'localita', nome_moderno = 'Baroncelli', fonte = 'RETORE: Popolo di S: Tommaso a Baroncelli', note = 'rivista', revisionato = 1
WHERE id_registrazione = 359 AND lat = 43.755305 AND lng = 11.299321 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.743960, lng = 11.373260, certezza = 'sicura', nome_moderno = 'Terzano', fonte = 'RETORE: Terzano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 363 AND lat = 43.755305 AND lng = 11.299321 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.725700, lng = 11.325390, certezza = 'sicura', nome_moderno = 'Antella', fonte = 'RETORE: Cimitero dell''Antella', note = 'rivista', revisionato = 1
WHERE id_registrazione = 364 AND lat = 43.736038 AND lng = 11.308194 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.737770, lng = 11.297970, certezza = 'sicura', nome_moderno = 'San Piero a Ema', fonte = 'RETORE: S. Piero a Ema', note = 'rivista', revisionato = 1
WHERE id_registrazione = 376 AND lat = 43.650000 AND lng = 11.383333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.694650, lng = 11.314690, certezza = 'sicura', nome_moderno = 'Casciano', fonte = 'RETORE: Casciano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 377 AND lat = 43.704318 AND lng = 11.318182 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.661160, lng = 11.381960, certezza = 'localita', nome_moderno = 'Musignana', fonte = 'RETORE: Musignana', note = 'rivista', revisionato = 1
WHERE id_registrazione = 381 AND lat = 43.745255 AND lng = 11.445422 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.672830, lng = 11.355780, certezza = 'sicura', nome_moderno = 'San Polo in Chianti', fonte = 'RETORE: San Polo in Chianti', note = 'rivista', revisionato = 1
WHERE id_registrazione = 382 AND lat = 43.650000 AND lng = 11.383333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.596030, lng = 11.342220, certezza = 'localita', nome_moderno = 'Convertoie', fonte = 'RETORE: Convertoie', note = 'rivista', revisionato = 1
WHERE id_registrazione = 390 AND lat = 43.630515 AND lng = 11.351731 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.582610, lng = 11.332870, certezza = 'localita', nome_moderno = 'Melazzano', fonte = 'RETORE: Popolo di S. Leone a Melezzano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 391 AND lat = 43.630515 AND lng = 11.351731 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.775170, lng = 11.411060, certezza = 'sicura', nome_moderno = 'Sant''Eugenio', fonte = 'RETORE: S. Eugenio', note = 'rivista', revisionato = 1
WHERE id_registrazione = 402 AND lat = 43.804694 AND lng = 11.392706 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.767480, lng = 11.358480, certezza = 'sicura', nome_moderno = 'Rignalla', fonte = 'RETORE: Rignalla', note = 'rivista', revisionato = 1
WHERE id_registrazione = 407 AND lat = 43.761231 AND lng = 11.382562 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.672320, lng = 11.443120, certezza = 'sicura', nome_moderno = 'San Quirico a Montelfi', fonte = 'RETORE: S: Quirico a Montelfi', note = 'rivista', revisionato = 1
WHERE id_registrazione = 415 AND lat = 43.654830 AND lng = 11.435883 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.688420, lng = 11.424960, certezza = 'sicura', nome_moderno = 'Borri', fonte = 'RETORE: S. Stefano a Borri', note = 'rivista', revisionato = 1
WHERE id_registrazione = 419 AND lat = 43.657686 AND lng = 11.417298 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.614220, lng = 11.464710, certezza = 'sicura', nome_moderno = 'Scampata', fonte = 'RETORE: Popolo di S: Bartolommeo a Scampata', note = 'rivista', revisionato = 1
WHERE id_registrazione = 422 AND lat = 43.609855 AND lng = 11.476266 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.594810, lng = 11.492470, certezza = 'sicura', nome_moderno = 'Tartigliese', fonte = 'RETORE: Chiesa di Tartigliese', note = 'rivista', revisionato = 1
WHERE id_registrazione = 425 AND lat = 43.622500 AND lng = 11.466667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.553620, lng = 11.419880, certezza = 'sicura', nome_moderno = 'Monte Domenichi', fonte = 'RETORE: Monte Domenichi', note = 'rivista', revisionato = 1
WHERE id_registrazione = 435 AND lat = 43.589522 AND lng = 11.434525 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.571930, lng = 11.437190, certezza = 'sicura', nome_moderno = 'San Donato in Avane', fonte = 'RETORE: San Donato in Avane', note = 'rivista', revisionato = 1
WHERE id_registrazione = 437 AND lat = 43.546234 AND lng = 11.454159 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.570080, lng = 11.462910, certezza = 'sicura', nome_moderno = 'Meleto', fonte = 'RETORE: Meleto', note = 'rivista', revisionato = 1
WHERE id_registrazione = 438 AND lat = 43.520250 AND lng = 11.487250 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.477570, lng = 11.556280, certezza = 'localita', nome_moderno = 'Santa Reparata', fonte = 'RETORE: Popolo di S. Reparata', note = 'rivista', revisionato = 1
WHERE id_registrazione = 452 AND lat = 43.518056 AND lng = 11.468333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.430820, lng = 11.691630, certezza = 'sicura', nome_moderno = 'Cacciano', fonte = 'RETORE: Cacciano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 455 AND lat = 43.416173 AND lng = 11.703833 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.502570, lng = 11.568830, certezza = 'sicura', nome_moderno = 'Pietraversa', fonte = 'RETORE: Pietraversa', note = 'rivista', revisionato = 1
WHERE id_registrazione = 457 AND lat = 43.474767 AND lng = 11.567229 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.415890, lng = 11.604840, certezza = 'sicura', nome_moderno = 'Ambra', fonte = 'RETORE: Ambra', note = 'rivista', revisionato = 1
WHERE id_registrazione = 465 AND lat = 43.434633 AND lng = 11.616975 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.430590, lng = 11.354770, certezza = 'sicura', nome_moderno = 'San Romolo', fonte = 'RETORE: San Romolo', note = 'rivista', revisionato = 1
WHERE id_registrazione = 475 AND lat = 43.422420 AND lng = 11.389245 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.483580, lng = 11.452090, certezza = 'sicura', nome_moderno = 'Montegrossi', fonte = 'RETORE: Montegrossi', note = 'rivista', revisionato = 1
WHERE id_registrazione = 477 AND lat = 43.465485 AND lng = 11.429671 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.481610, lng = 11.455860, certezza = 'approssimata', nome_moderno = 'Montegrossi', fonte = 'RETORE: Montegrossi', note = 'rivista', revisionato = 1
WHERE id_registrazione = 478 AND lat = 43.465485 AND lng = 11.429671 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.443520, lng = 11.452370, certezza = 'sicura', nome_moderno = 'Castagnoli', fonte = 'RETORE: Castagnoli', note = 'rivista', revisionato = 1
WHERE id_registrazione = 484 AND lat = 43.407112 AND lng = 11.423194 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.369730, lng = 11.423810, certezza = 'sicura', nome_moderno = 'San Giusto a Rentennano', fonte = 'RETORE: San Giusto Rentennano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 488 AND lat = 43.407112 AND lng = 11.423194 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.386060, lng = 11.416910, certezza = 'sicura', nome_moderno = 'Argenina', fonte = 'RETORE: Argenina', note = 'rivista', revisionato = 1
WHERE id_registrazione = 489 AND lat = 43.378923 AND lng = 11.585000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.413730, lng = 11.461970, certezza = 'sicura', nome_moderno = 'Brolio', fonte = 'RETORE: Castello di Brolio', note = 'rivista', revisionato = 1
WHERE id_registrazione = 492 AND lat = 43.407112 AND lng = 11.423194 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.439310, lng = 11.280210, certezza = 'sicura', nome_moderno = 'La Leccia', fonte = 'RETORE: P. e della Leccia', note = 'rivista', revisionato = 1
WHERE id_registrazione = 500 AND lat = 43.435336 AND lng = 11.285021 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.475230, lng = 11.233660, certezza = 'sicura', nome_moderno = 'Monternano', fonte = 'RETORE: Monternano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 507 AND lat = 43.499569 AND lng = 11.225468 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.465290, lng = 11.265100, certezza = 'sicura', nome_moderno = 'San Niccolò a Sterzi', fonte = 'RETORE: Cimitero di San Niccolo''', note = 'rivista', revisionato = 1
WHERE id_registrazione = 508 AND lat = 43.499569 AND lng = 11.225468 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.467780, lng = 11.256620, certezza = 'localita', nome_moderno = 'Vezzeto', fonte = 'RETORE: Case in Vezzeto', note = 'rivista', revisionato = 1
WHERE id_registrazione = 509 AND lat = 43.499569 AND lng = 11.225468 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.423410, lng = 11.177590, certezza = 'sicura', nome_moderno = 'Staggia', fonte = 'RETORE: Staggia', note = 'rivista', revisionato = 1
WHERE id_registrazione = 510 AND lat = 43.422271 AND lng = 11.182475 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.520160, lng = 11.409360, certezza = 'sicura', nome_moderno = 'Albola', fonte = 'RETORE: Albola', note = 'rivista', revisionato = 1
WHERE id_registrazione = 515 AND lat = 43.507029 AND lng = 11.367802 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.546170, lng = 11.399150, certezza = 'sicura', nome_moderno = 'Badiaccia a Montemuro', fonte = 'RETORE: Badiaccia a Montemuro', note = 'rivista', revisionato = 1
WHERE id_registrazione = 517 AND lat = 43.486472 AND lng = 11.373222 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.514470, lng = 11.314290, certezza = 'sicura', nome_moderno = 'San Piero in Pesa', fonte = 'RETORE: San Piero in Pesa', note = 'rivista', revisionato = 1
WHERE id_registrazione = 524 AND lat = 43.544904 AND lng = 11.315875 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.556920, lng = 11.266520, certezza = 'sicura', nome_moderno = 'Rignana', fonte = 'RETORE: S. Maria a Rignana', note = 'rivista', revisionato = 1
WHERE id_registrazione = 529 AND lat = 43.722098 AND lng = 11.453097 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.568350, lng = 11.251520, certezza = 'sicura', nome_moderno = 'Poggio al Vento', fonte = 'RETORE: Poggio a Vento', note = 'rivista', revisionato = 1
WHERE id_registrazione = 531 AND lat = 43.586617 AND lng = 11.267250 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.584790, lng = 11.290370, certezza = 'sicura', nome_moderno = 'San Cresci', fonte = 'RETORE: S. Cresci', note = 'rivista', revisionato = 1
WHERE id_registrazione = 534 AND lat = 43.589348 AND lng = 11.309834 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.583600, lng = 11.307000, certezza = 'approssimata', nome_moderno = 'San Pietro al Pino', fonte = 'Repetti: PINO (S. PIETRO AL), mezzo miglio a ponente di Greve', note = 'rivista', revisionato = 1
WHERE id_registrazione = 537 AND lat = 43.637100 AND lng = 11.256527 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.580710, lng = 11.304330, certezza = 'sicura', nome_moderno = 'Montefioralle', fonte = 'RETORE: Montefioralle', note = 'rivista', revisionato = 1
WHERE id_registrazione = 538 AND lat = 43.589348 AND lng = 11.309834 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.790510, lng = 11.226140, certezza = 'sicura', nome_moderno = 'San Donato in Polverosa', fonte = 'Repetti: TORRI (S. DONATO A) o IN POLVEROSA', note = 'rivista', revisionato = 1
WHERE id_registrazione = 547 AND lat = 43.790523 AND lng = 11.379452 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.800760, lng = 11.241310, certezza = 'sicura', nome_moderno = 'Santo Stefano in Pane', fonte = 'RETORE: Santo Stefano in Pane', note = 'rivista', revisionato = 1
WHERE id_registrazione = 551 AND lat = 43.799064 AND lng = 11.220903 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.831570, lng = 11.246490, certezza = 'sicura', nome_moderno = 'San Silvestro', fonte = 'RETORE: San Silvestro', note = 'rivista', revisionato = 1
WHERE id_registrazione = 555 AND lat = 43.788560 AND lng = 11.235452 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.836580, lng = 11.175100, certezza = 'sicura', nome_moderno = 'Padule', fonte = 'RETORE: Padule', note = 'rivista', revisionato = 1
WHERE id_registrazione = 568 AND lat = 43.969754 AND lng = 11.096792 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.853000, lng = 11.232730, certezza = 'sicura', nome_moderno = 'Lonciano', fonte = 'RETORE: Lonciano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 569 AND lat = 43.874507 AND lng = 11.223643 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.821550, lng = 11.137270, certezza = 'sicura', nome_moderno = 'Santo Stefano a Campi', fonte = 'RETORE: S. Stefano a Campi', note = 'rivista', revisionato = 1
WHERE id_registrazione = 570 AND lat = 43.818056 AND lng = 11.133333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.800480, lng = 11.135510, certezza = 'sicura', nome_moderno = 'San Piero a Ponti', fonte = 'RETORE: S. Piero a Ponti', note = 'rivista', revisionato = 1
WHERE id_registrazione = 572 AND lat = 43.781774 AND lng = 11.170995 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.781120, lng = 11.092810, certezza = 'sicura', nome_moderno = 'Signa', fonte = 'RETORE: Signa', note = 'rivista', revisionato = 1
WHERE id_registrazione = 583 AND lat = 43.768889 AND lng = 11.083333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.800890, lng = 11.122510, certezza = 'sicura', nome_moderno = 'San Mauro a Signa', fonte = 'RETORE: Cimitero di San Mauro Signa', note = 'rivista', revisionato = 1
WHERE id_registrazione = 584 AND lat = 43.768889 AND lng = 11.083333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.813330, lng = 11.016420, certezza = 'sicura', nome_moderno = 'Carmignano', fonte = 'RETORE: Carmignano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 587 AND lat = 43.816667 AND lng = 10.984444 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.802660, lng = 11.006190, certezza = 'sicura', nome_moderno = 'Santa Cristina a Mezzana', fonte = 'RETORE: Santa Cristina Mezzana', note = 'rivista', revisionato = 1
WHERE id_registrazione = 588 AND lat = 43.816667 AND lng = 10.984444 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.808600, lng = 11.014140, certezza = 'sicura', nome_moderno = 'Marcignano', fonte = 'RETORE: Marcignano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 589 AND lat = 43.816667 AND lng = 10.984444 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.810590, lng = 11.021850, certezza = 'sicura', nome_moderno = 'Bagno', fonte = 'RETORE: Bagno', note = 'rivista', revisionato = 1
WHERE id_registrazione = 590 AND lat = 43.816667 AND lng = 10.984444 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.790590, lng = 11.000660, certezza = 'approssimata', nome_moderno = 'Poggino', fonte = 'RETORE: Poggino', note = 'rivista', revisionato = 1
WHERE id_registrazione = 591 AND lat = 43.816667 AND lng = 10.984444 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.816810, lng = 11.018970, certezza = 'sicura', nome_moderno = 'Renacci', fonte = 'RETORE: I Renacci', note = 'rivista', revisionato = 1
WHERE id_registrazione = 592 AND lat = 43.816667 AND lng = 10.984444 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.810050, lng = 10.985790, certezza = 'sicura', nome_moderno = 'Bacchereto', fonte = 'RETORE: Bacchereto', note = 'rivista', revisionato = 1
WHERE id_registrazione = 593 AND lat = 43.816667 AND lng = 10.943269 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.744330, lng = 11.001820, certezza = 'sicura', nome_moderno = 'Bibbiani', fonte = 'RETORE: Bibbiani', note = 'rivista', revisionato = 1
WHERE id_registrazione = 597 AND lat = 43.768889 AND lng = 11.083333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.776650, lng = 10.932880, certezza = 'localita', nome_moderno = 'Valle', fonte = 'RETORE: C. Valle', note = 'rivista', revisionato = 1
WHERE id_registrazione = 606 AND lat = 43.773129 AND lng = 10.926566 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.905590, lng = 11.201560, certezza = 'sicura', nome_moderno = 'Santa Lucia a Collina', fonte = 'RETORE: S. Lucia a Collina', note = 'rivista', revisionato = 1
WHERE id_registrazione = 677 AND lat = 43.911233 AND lng = 11.168333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.919900, lng = 11.203270, certezza = 'sicura', nome_moderno = 'Sant''Ellero', fonte = 'RETORE: Sant''Ellero', note = 'rivista', revisionato = 1
WHERE id_registrazione = 679 AND lat = 43.911233 AND lng = 11.168333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.938150, lng = 11.200160, certezza = 'sicura', nome_moderno = 'Casaglia', fonte = 'RETORE: Chiesa di Casaglia', note = 'rivista', revisionato = 1
WHERE id_registrazione = 680 AND lat = 43.955799 AND lng = 11.168333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.925880, lng = 11.212720, certezza = 'localita', nome_moderno = 'Querciola', fonte = 'RETORE: Popolo di S. Maria alla Querciola', note = 'rivista', revisionato = 1
WHERE id_registrazione = 689 AND lat = 43.913786 AND lng = 11.224036 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.910860, lng = 11.281230, certezza = 'sicura', nome_moderno = 'Vaglia', fonte = 'RETORE: Vaglia', note = 'rivista', revisionato = 1
WHERE id_registrazione = 696 AND lat = 43.750000 AND lng = 11.266667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.990560, lng = 11.267550, certezza = 'sicura', nome_moderno = 'Villanova', fonte = 'RETORE: Villanova', note = 'rivista', revisionato = 1
WHERE id_registrazione = 707 AND lat = 43.965828 AND lng = 11.270522 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.922000, lng = 11.335900, certezza = 'approssimata', nome_moderno = 'Montecaroso', fonte = 'RETORE: Montecaroso', note = 'rivista', revisionato = 1
WHERE id_registrazione = 713 AND lat = 43.933690 AND lng = 11.360169 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.929200, lng = 11.362240, certezza = 'localita', nome_moderno = 'Monti', fonte = 'RETORE: Monti di sotto', note = 'rivista', revisionato = 1
WHERE id_registrazione = 717 AND lat = 43.933690 AND lng = 11.360169 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.011810, lng = 11.174040, certezza = 'sicura', nome_moderno = 'Montecuccoli', fonte = 'RETORE: Cimitero di Montecuccoli', note = 'rivista', revisionato = 1
WHERE id_registrazione = 732 AND lat = 43.973408 AND lng = 11.182629 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.999110, lng = 11.339980, certezza = 'sicura', nome_moderno = 'San Gavino al Cornocchio', fonte = 'RETORE: San Gavino', note = 'rivista', revisionato = 1
WHERE id_registrazione = 742 AND lat = 43.960312 AND lng = 11.215192 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.105340, lng = 11.411490, certezza = 'sicura', nome_moderno = 'Frena', fonte = 'RETORE: Frena', note = 'rivista', revisionato = 1
WHERE id_registrazione = 758 AND lat = 44.101743 AND lng = 11.390003 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.099470, lng = 11.314810, certezza = 'sicura', nome_moderno = 'Castro San Martino', fonte = 'RETORE: Castro San Martino', note = 'rivista', revisionato = 1
WHERE id_registrazione = 760 AND lat = 44.117500 AND lng = 11.368056 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.136020, lng = 11.371220, certezza = 'approssimata', nome_moderno = 'San Piero a Santerno', fonte = 'RETORE: Popolo di San Piero al Santerno', note = 'rivista', revisionato = 1
WHERE id_registrazione = 769 AND lat = 44.117500 AND lng = 11.378402 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.132360, lng = 11.426890, certezza = 'sicura', nome_moderno = 'Brentosanico', fonte = 'RETORE: Brento Sanico', note = 'rivista', revisionato = 1
WHERE id_registrazione = 770 AND lat = 44.117500 AND lng = 11.368056 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.176500, lng = 11.395130, certezza = 'sicura', nome_moderno = 'Caburaccia', fonte = 'RETORE: Ca Buraccia', note = 'rivista', revisionato = 1
WHERE id_registrazione = 772 AND lat = 44.159517 AND lng = 11.426583 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.164840, lng = 11.333510, certezza = 'sicura', nome_moderno = 'Pietramala', fonte = 'RETORE: Pietramala', note = 'rivista', revisionato = 1
WHERE id_registrazione = 773 AND lat = 44.117500 AND lng = 11.368056 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.142750, lng = 11.240670, certezza = 'sicura', nome_moderno = 'Bruscoli', fonte = 'RETORE: Bruscoli', note = 'rivista', revisionato = 1
WHERE id_registrazione = 774 AND lat = 44.174349 AND lng = 11.176883 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.188940, lng = 11.348330, certezza = 'sicura', nome_moderno = 'Cavrenno', fonte = 'RETORE: Cavrenno', note = 'rivista', revisionato = 1
WHERE id_registrazione = 775 AND lat = 44.199847 AND lng = 11.320544 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.776910, lng = 11.302780, certezza = 'localita', nome_moderno = 'Gignoro', fonte = 'RETORE: San Bartolomeo Gignoro', note = 'rivista', revisionato = 1
WHERE id_registrazione = 783 AND lat = 43.778056 AND lng = 11.291149 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.792760, lng = 11.266240, certezza = 'localita', nome_moderno = 'San Marco Vecchio', fonte = 'RETORE: Popolo di S: Marco Vecchio', note = 'rivista', revisionato = 1
WHERE id_registrazione = 785 AND lat = 43.775684 AND lng = 11.246948 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.826620, lng = 11.464360, certezza = 'sicura', nome_moderno = 'Farneto', fonte = 'RETORE: Chiesa di S. Martino a Farneto', note = 'rivista', revisionato = 1
WHERE id_registrazione = 796 AND lat = 43.842755 AND lng = 11.433333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.853040, lng = 11.396050, certezza = 'sicura', nome_moderno = 'Santa Brigida', fonte = 'RETORE: Santa Brigida', note = 'rivista', revisionato = 1
WHERE id_registrazione = 812 AND lat = 43.854421 AND lng = 11.368152 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.981470, lng = 11.425030, certezza = 'sicura', nome_moderno = 'Mucciano', fonte = 'RETORE: Mucciano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 820 AND lat = 43.995422 AND lng = 11.410159 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.953250, lng = 11.528940, certezza = 'approssimata', nome_moderno = 'Corgnolo', fonte = 'RETORE: Corgnolo', note = 'rivista', revisionato = 1
WHERE id_registrazione = 824 AND lat = 43.998814 AND lng = 11.386468 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.954920, lng = 11.476940, certezza = 'sicura', nome_moderno = 'Rupecanina', fonte = 'RETORE: Chiesa di Rupe Canina', note = 'rivista', revisionato = 1
WHERE id_registrazione = 826 AND lat = 43.952585 AND lng = 11.498389 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.923790, lng = 11.488200, certezza = 'localita', nome_moderno = 'San Pier Maggiore', fonte = 'RETORE: San Pier Maggiore', note = 'rivista', revisionato = 1
WHERE id_registrazione = 830 AND lat = 43.952585 AND lng = 11.498389 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.951350, lng = 11.511870, certezza = 'sicura', nome_moderno = 'Farneto', fonte = 'RETORE: Farneto', note = 'rivista', revisionato = 1
WHERE id_registrazione = 832 AND lat = 43.952585 AND lng = 11.498389 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.916030, lng = 11.403870, certezza = 'sicura', nome_moderno = 'San Cresci in Valcava', fonte = 'RETORE: San Cresci in Valcava', note = 'rivista', revisionato = 1
WHERE id_registrazione = 839 AND lat = 43.922735 AND lng = 11.430243 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.900950, lng = 11.385510, certezza = 'sicura', nome_moderno = 'Sant''Ansano a Monteceraia', fonte = 'RETORE: S. Ansano a Monteceraja', note = 'rivista', revisionato = 1
WHERE id_registrazione = 840 AND lat = 43.915901 AND lng = 11.402867 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.941510, lng = 11.393940, certezza = 'localita', nome_moderno = 'Lutiano', fonte = 'RETORE: Lutiano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 842 AND lat = 43.954248 AND lng = 11.386468 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.942970, lng = 11.409290, certezza = 'sicura', nome_moderno = 'Rabatta', fonte = 'RETORE: Rabatta', note = 'rivista', revisionato = 1
WHERE id_registrazione = 848 AND lat = 43.954248 AND lng = 11.386468 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.962200, lng = 11.473970, certezza = 'sicura', nome_moderno = 'Incastro', fonte = 'RETORE: Incastro', note = 'rivista', revisionato = 1
WHERE id_registrazione = 851 AND lat = 43.982405 AND lng = 11.470230 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.961150, lng = 11.466230, certezza = 'localita', nome_moderno = 'Padule', fonte = 'RETORE: Padule', note = 'rivista', revisionato = 1
WHERE id_registrazione = 852 AND lat = 43.982405 AND lng = 11.470230 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.985500, lng = 11.443130, certezza = 'sicura', nome_moderno = 'Vezzano', fonte = 'RETORE: S. Maria a Vezzano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 854 AND lat = 43.982405 AND lng = 11.470230 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.967440, lng = 11.446960, certezza = 'sicura', nome_moderno = 'Aglioni', fonte = 'RETORE: Aglioni', note = 'rivista', revisionato = 1
WHERE id_registrazione = 856 AND lat = 43.982405 AND lng = 11.470230 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.949560, lng = 11.429650, certezza = 'sicura', nome_moderno = 'Vespignano', fonte = 'RETORE: Vespignano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 857 AND lat = 43.982405 AND lng = 11.470230 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.941980, lng = 11.419590, certezza = 'sicura', nome_moderno = 'Mattagnano', fonte = 'RETORE: Mattagnano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 858 AND lat = 43.982405 AND lng = 11.470230 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.942910, lng = 11.441960, certezza = 'sicura', nome_moderno = 'Pesciola', fonte = 'RETORE: Pesciola', note = 'rivista', revisionato = 1
WHERE id_registrazione = 859 AND lat = 43.982405 AND lng = 11.470230 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.925190, lng = 11.470610, certezza = 'sicura', nome_moderno = 'Montisassi', fonte = 'RETORE: Montisassi', note = 'rivista', revisionato = 1
WHERE id_registrazione = 863 AND lat = 43.907860 AND lng = 11.474210 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.719910, lng = 11.481600, certezza = 'sicura', nome_moderno = 'Campo Filacchi', fonte = 'RETORE: Campo Filacchi', note = 'rivista', revisionato = 1
WHERE id_registrazione = 891 AND lat = 43.725923 AND lng = 11.504841 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.891650, lng = 11.528780, certezza = 'sicura', nome_moderno = 'Dicomano', fonte = 'RETORE: Dicomano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 917 AND lat = 43.885556 AND lng = 11.468056 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.879510, lng = 11.586810, certezza = 'sicura', nome_moderno = 'Cornia', fonte = 'RETORE: Cornia', note = 'rivista', revisionato = 1
WHERE id_registrazione = 921 AND lat = 43.885556 AND lng = 11.468056 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.864610, lng = 11.534950, certezza = 'sicura', nome_moderno = 'San Detole', fonte = 'RETORE: Sandetole', note = 'rivista', revisionato = 1
WHERE id_registrazione = 922 AND lat = 43.885556 AND lng = 11.468056 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.924430, lng = 11.575210, certezza = 'sicura', nome_moderno = 'San Bavello', fonte = 'RETORE: San Bavello', note = 'rivista', revisionato = 1
WHERE id_registrazione = 928 AND lat = 43.885556 AND lng = 11.468056 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.891650, lng = 11.528780, certezza = 'solo_piviere', nome_moderno = NULL, fonte = 'Centro del piviere: Dicomano (RETORE)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 930 AND lat = 43.885556 AND lng = 11.468056 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.910370, lng = 11.542570, certezza = 'approssimata', nome_moderno = 'Santa Croce', fonte = 'RETORE: Pod. S. Croce', note = 'rivista', revisionato = 1
WHERE id_registrazione = 932 AND lat = 43.885556 AND lng = 11.468056 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.134060, lng = 11.572670, certezza = 'sicura', nome_moderno = 'Rocca San Michele', fonte = 'RETORE: Rocca San Michele', note = 'rivista', revisionato = 1
WHERE id_registrazione = 940 AND lat = 44.144116 AND lng = 11.549726 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.098660, lng = 11.565080, certezza = 'sicura', nome_moderno = 'Salecchio', fonte = 'RETORE: Cimitero di Salecchio', note = 'rivista', revisionato = 1
WHERE id_registrazione = 941 AND lat = 44.106162 AND lng = 11.548520 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.115980, lng = 11.534850, certezza = 'sicura', nome_moderno = 'Visano', fonte = 'RETORE: Campeggio Visano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 942 AND lat = 44.122352 AND lng = 11.514772 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.089530, lng = 11.573650, certezza = 'sicura', nome_moderno = 'Frassino', fonte = 'RETORE: Frassino', note = 'rivista', revisionato = 1
WHERE id_registrazione = 943 AND lat = 44.106162 AND lng = 11.548520 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.035360, lng = 11.546330, certezza = 'sicura', nome_moderno = 'Crespino', fonte = 'RETORE: Crespino', note = 'rivista', revisionato = 1
WHERE id_registrazione = 944 AND lat = 44.016367 AND lng = 11.528290 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.638550, lng = 11.583990, certezza = 'sicura', nome_moderno = 'San Michele di Sopra', fonte = 'RETORE: Chiesa di S. Michele di sopra', note = 'rivista', revisionato = 1
WHERE id_registrazione = 952 AND lat = 43.622473 AND lng = 11.545263 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.632310, lng = 11.562970, certezza = 'sicura', nome_moderno = 'San Michele di Sotto', fonte = 'RETORE: San Michele', note = 'rivista', revisionato = 1
WHERE id_registrazione = 959 AND lat = 43.622473 AND lng = 11.545263 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.630860, lng = 11.539880, certezza = 'localita', nome_moderno = 'Santa Maria a Scò', fonte = 'RETORE: Popolo di S. Maria a Sco''', note = 'rivista', revisionato = 1
WHERE id_registrazione = 962 AND lat = 43.622473 AND lng = 11.545263 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.639760, lng = 11.534480, certezza = 'sicura', nome_moderno = 'San Miniato', fonte = 'RETORE: San Miniato', note = 'rivista', revisionato = 1
WHERE id_registrazione = 964 AND lat = 43.644867 AND lng = 11.547908 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.613930, lng = 11.604350, certezza = 'sicura', nome_moderno = 'Cocollo', fonte = 'RETORE: Il Cocollo', note = 'rivista', revisionato = 1
WHERE id_registrazione = 970 AND lat = 43.581425 AND lng = 11.638092 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.580400, lng = 11.637010, certezza = 'sicura', nome_moderno = 'Gropina', fonte = 'RETORE: Cimitero di Gropina', note = 'rivista', revisionato = 1
WHERE id_registrazione = 976 AND lat = 43.618280 AND lng = 11.631935 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.732830, lng = 11.728760, certezza = 'approssimata', nome_moderno = 'Celli', fonte = 'RETORE: Celli', note = 'rivista', revisionato = 1
WHERE id_registrazione = 994 AND lat = 43.740025 AND lng = 11.687132 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.735240, lng = 11.869280, certezza = 'sicura', nome_moderno = 'Giona', fonte = 'RETORE: Poggio di Giona', note = 'rivista', revisionato = 1
WHERE id_registrazione = 995 AND lat = 43.758574 AND lng = 11.904511 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.769020, lng = 11.676390, certezza = 'sicura', nome_moderno = 'Strapitognoli', fonte = 'RETORE: Strapitognoli', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1003 AND lat = 43.740025 AND lng = 11.687132 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.789280, lng = 11.664190, certezza = 'localita', nome_moderno = 'Campi', fonte = 'RETORE: Popolo di S. Margherita a Campi', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1004 AND lat = 43.680297 AND lng = 11.742665 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.742260, lng = 11.693160, certezza = 'sicura', nome_moderno = 'Castel San Niccolò', fonte = 'RETORE: Castel S. Niccolo''', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1005 AND lat = 43.743719 AND lng = 11.709192 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.680660, lng = 11.746200, certezza = 'sicura', nome_moderno = 'Ortignano', fonte = 'RETORE: Ortignano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1006 AND lat = 43.740025 AND lng = 11.687132 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.811370, lng = 11.382480, certezza = 'sicura', nome_moderno = 'Montecapri', fonte = 'RETORE: Montecapri', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1013 AND lat = 43.791728 AND lng = 11.395953 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.843700, lng = 11.313700, certezza = 'sicura', nome_moderno = 'Sant''Andrea a Sveglia', fonte = 'RETORE: Sant''Andrea Sveglia', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1025 AND lat = 43.846511 AND lng = 11.283333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.803880, lng = 11.459420, certezza = 'approssimata', nome_moderno = 'Vico', fonte = 'RETORE: Vico', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1029 AND lat = 43.813044 AND lng = 11.433333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.843700, lng = 11.313700, certezza = 'approssimata', nome_moderno = 'Sveglia', fonte = 'RETORE: S. Andrea a Sveglia', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1033 AND lat = 43.846511 AND lng = 11.283333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.528730, lng = 11.916430, certezza = 'sicura', nome_moderno = 'Campriano', fonte = 'RETORE: Campriano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1239 AND lat = 43.532199 AND lng = 11.921016 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.567010, lng = 10.514400, certezza = 'sicura', nome_moderno = 'Fauglia', fonte = 'RETORE: Fauglia', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1403 AND lat = 43.550556 AND lng = 10.501389 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.609600, lng = 10.599210, certezza = 'sicura', nome_moderno = 'Perignano', fonte = 'RETORE: Perignano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1406 AND lat = 43.604934 AND lng = 10.589692 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.666260, lng = 10.641330, certezza = 'sicura', nome_moderno = 'Pontedera', fonte = 'RETORE: Pontedera', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1493 AND lat = 43.666667 AND lng = 10.633333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.988370, lng = 10.919840, certezza = 'sicura', nome_moderno = 'Uzzo', fonte = 'RETORE: Uzzo', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1562 AND lat = 44.007610 AND lng = 10.900000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.025180, lng = 10.909020, certezza = 'sicura', nome_moderno = 'Sammommè', fonte = 'RETORE: Sammomme''', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1564 AND lat = 44.067032 AND lng = 10.900000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.950990, lng = 10.965990, certezza = 'sicura', nome_moderno = 'San Quirico', fonte = 'RETORE: San Quirico', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1569 AND lat = 43.964846 AND lng = 10.943759 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.906500, lng = 10.965020, certezza = 'sicura', nome_moderno = 'Badia a Pacciana', fonte = 'RETORE: Badia a Pacciana', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1572 AND lat = 43.891316 AND lng = 10.958345 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.913410, lng = 10.963660, certezza = 'sicura', nome_moderno = 'Chiazzano', fonte = 'RETORE: Chiazzano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1573 AND lat = 43.933333 AND lng = 10.961885 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.886610, lng = 10.957860, certezza = 'sicura', nome_moderno = 'San Sebastiano', fonte = 'RETORE: San Sebastiano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1576 AND lat = 43.873912 AND lng = 10.900000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.905900, lng = 10.908970, certezza = 'sicura', nome_moderno = 'Ramini', fonte = 'RETORE: Ramini', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1581 AND lat = 43.903623 AND lng = 10.900000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.905930, lng = 10.887390, certezza = 'sicura', nome_moderno = 'Bargi', fonte = 'RETORE: Podere Bargi', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1582 AND lat = 43.901820 AND lng = 10.856241 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.918820, lng = 10.891060, certezza = 'sicura', nome_moderno = 'San Pantaleo', fonte = 'RETORE: San Pantaleo', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1587 AND lat = 43.927648 AND lng = 10.880942 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.917760, lng = 10.875920, certezza = 'sicura', nome_moderno = 'Spazzavento', fonte = 'RETORE: Spazzavento', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1589 AND lat = 43.921964 AND lng = 10.861884 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.868660, lng = 10.922390, certezza = 'sicura', nome_moderno = 'Casalguidi', fonte = 'RETORE: Casalguidi', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1594 AND lat = 43.864145 AND lng = 10.891245 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.851130, lng = 10.876970, certezza = 'sicura', nome_moderno = 'Cecina', fonte = 'RETORE: Cimitero di Cecina', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1595 AND lat = 43.847587 AND lng = 10.852275 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.887840, lng = 10.871970, certezza = 'sicura', nome_moderno = 'Vinacciano', fonte = 'RETORE: Vinacciano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1598 AND lat = 43.885154 AND lng = 10.862080 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.970790, lng = 10.807900, certezza = 'sicura', nome_moderno = 'Momigno', fonte = 'RETORE: Campo Sportivo di Momigno', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1604 AND lat = 43.977017 AND lng = 10.810569 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.770200, lng = 10.990750, certezza = 'sicura', nome_moderno = 'Castra', fonte = 'RETORE: San Pietro Castra', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1608 AND lat = 43.835000 AND lng = 11.000000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.081170, lng = 11.024710, certezza = 'sicura', nome_moderno = 'Treppio', fonte = 'RETORE: Treppio', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1610 AND lat = 44.029474 AND lng = 11.092624 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.934370, lng = 11.020520, certezza = 'sicura', nome_moderno = 'Montale', fonte = 'RETORE: Montale', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1612 AND lat = 43.900000 AND lng = 10.984167 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.080000, lng = 11.059560, certezza = 'sicura', nome_moderno = 'Fossato', fonte = 'RETORE: Fossato', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1613 AND lat = 44.027477 AND lng = 11.067778 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.987680, lng = 11.097010, certezza = 'sicura', nome_moderno = 'Migliana', fonte = 'RETORE: Migliana', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1614 AND lat = 43.900000 AND lng = 10.984167 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.906240, lng = 11.005890, certezza = 'sicura', nome_moderno = 'Agliana', fonte = 'RETORE: Agliana', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1615 AND lat = 43.900000 AND lng = 10.984167 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.688910, lng = 10.658310, certezza = 'sicura', nome_moderno = 'Montecalvoli', fonte = 'RETORE: Montecalvoli', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1644 AND lat = 43.683333 AND lng = 10.816667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.712880, lng = 10.791380, certezza = 'sicura', nome_moderno = 'Santa Croce sull''Arno', fonte = 'RETORE: Santa Croce sull''Arno', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1646 AND lat = 43.718889 AND lng = 10.800000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.498160, lng = 11.105060, certezza = 'sicura', nome_moderno = 'Cusona', fonte = 'RETORE: Cusona', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1657 AND lat = 43.509817 AND lng = 11.101106 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.430380, lng = 11.025200, certezza = 'sicura', nome_moderno = 'Ranza', fonte = 'RETORE: Ranza', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1671 AND lat = 43.423233 AND lng = 11.043211 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.526450, lng = 11.046730, certezza = 'sicura', nome_moderno = 'Santa Lucia', fonte = 'RETORE: Santa Lucia', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1679 AND lat = 43.542076 AND lng = 11.043211 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.351540, lng = 11.100200, certezza = 'sicura', nome_moderno = 'Paurano', fonte = 'RETORE: Paurano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1697 AND lat = 43.335430 AND lng = 11.069707 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.373140, lng = 11.097030, certezza = 'sicura', nome_moderno = 'Lano', fonte = 'RETORE: Lano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1698 AND lat = 43.358356 AND lng = 11.116667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.400130, lng = 11.042230, certezza = 'sicura', nome_moderno = 'Montegabbro', fonte = 'RETORE: Monte gabbro', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1699 AND lat = 43.417778 AND lng = 11.034860 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.380230, lng = 11.118800, certezza = 'sicura', nome_moderno = 'Mensanello', fonte = 'RETORE: Mensanello', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1701 AND lat = 43.358356 AND lng = 11.116667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.405860, lng = 11.104750, certezza = 'sicura', nome_moderno = 'Vico', fonte = 'RETORE: Villa Vico', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1708 AND lat = 43.513110 AND lng = 11.098428 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.368880, lng = 10.898170, certezza = 'sicura', nome_moderno = 'Mazzolla', fonte = 'RETORE: Cimitero di Mazzolla', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1731 AND lat = 43.358320 AND lng = 10.917849 AND revisionato = 0;
