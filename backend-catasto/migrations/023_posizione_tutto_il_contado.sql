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
-- Fonti: toponimi di RETORE (Regione Toscana) e il Repetti per i nomi dubbi; il
-- punto è poi portato sulla chiesa, o sul borgo se la chiesa non si distingue,
-- guardando ogni luogo sulle mappe del catasto ottocentesco (CASTORE, Regione
-- Toscana). Sono 227 i luoghi letti lì, con `CASTORE` nella fonte: RETORE dà
-- spesso la posizione della scritta, che in 74 casi era a più di 200 m.
--
-- Senza riscontro su CASTORE, restano sul punto di RETORE o del Repetti:
-- - 326, 696, 932, 1493, 1610: manca la tavola (Pontedera, 1493, è messa al
--   centro del vuoto lasciato dall'abitato);
-- - 152, 291, 537, 591, 769: sulla tavola il luogo non si riconosce.
--
-- Sono `localita` i popoli di cui resta solo il nome del luogo o del popolo nel
-- catasto ottocentesco. Restano `approssimata`:
-- - 117, 132, 143, 221, 591, 824, 932, 994: il nome c'è, ma non è certo che sia
--   lo stesso luogo;
-- - 194 e 196: S. Martino e S. Lorenzo a Torri, sul punto della pieve di S.
--   Vincenzo a Torri; 1033: S. Martino a Sveglia, sul punto di S. Andrea;
--   1029 e 478: S. Martino a Vico e S. Margherita a Montegrossi, sul borgo;
-- - 537: S. Pietro al Pino, dalla distanza da Greve data dal Repetti;
-- - 713 e 769: Montecaroso e S. Piero a Santerno, senza la chiesa.
--
-- S. Bartolo a Castello (930) non si trova: resta `solo_piviere`, ma sul punto
-- giusto di Dicomano, che era 5 km più a ovest.
--
-- Tutte diventano `revisionato = 1`. Si aggiornano solo le righe ancora sul
-- punto di prima: rieseguire la migrazione non cambia nulla.

UPDATE luoghi_geo SET lat = 43.674230, lng = 11.299240, certezza = 'sicura', nome_moderno = 'Petigliolo', fonte = 'RETORE: Petigliolo; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 50 AND lat = 43.628830 AND lng = 11.209938 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.720120, lng = 11.278600, certezza = 'sicura', nome_moderno = 'Montauto', fonte = 'RETORE: Montauto; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 51 AND lat = 43.710155 AND lng = 11.378163 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.706160, lng = 11.269520, certezza = 'sicura', nome_moderno = 'San Lorenzo a Colline', fonte = 'RETORE: S. Lorenzo a Colline; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 61 AND lat = 43.699650 AND lng = 11.392706 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.653050, lng = 11.275120, certezza = 'sicura', nome_moderno = 'Poneta', fonte = 'RETORE: Poneta; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 64 AND lat = 43.691998 AND lng = 11.235370 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.753720, lng = 11.184150, certezza = 'sicura', nome_moderno = 'San Bartolo in Tuto', fonte = 'RETORE: San Bartolomeo in Tuto; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 72 AND lat = 43.778711 AND lng = 11.147857 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.671090, lng = 10.978390, certezza = 'sicura', nome_moderno = 'Santa Maria Oltrorme', fonte = 'RETORE: Chiesa di S. Maria Oltrorme; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 96 AND lat = 43.720752 AND lng = 10.928202 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.719700, lng = 10.930910, certezza = 'sicura', nome_moderno = 'Santa Maria a Ripa', fonte = 'RETORE: Santa Maria Ripa; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 98 AND lat = 43.744922 AND lng = 10.987961 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.725170, lng = 10.921600, certezza = 'sicura', nome_moderno = 'Avane', fonte = 'RETORE: Avane; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 100 AND lat = 43.735245 AND lng = 10.924054 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.697320, lng = 10.942300, certezza = 'sicura', nome_moderno = 'San Giusto', fonte = 'RETORE: Villa di S. Giusto (Repetti: PETROJO alla sinistra dell''Arno); CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 107 AND lat = 43.720752 AND lng = 10.928202 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.657960, lng = 10.855750, certezza = 'approssimata', nome_moderno = 'La Selva', fonte = 'RETORE: La Selva; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 117 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.689260, lng = 10.891550, certezza = 'sicura', nome_moderno = 'Pino', fonte = 'RETORE: Pino; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 121 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.712380, lng = 10.856470, certezza = 'sicura', nome_moderno = 'Roffia', fonte = 'RETORE: Chiesa di Rofia; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 123 AND lat = 43.710234 AND lng = 10.852823 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.711010, lng = 10.835200, certezza = 'sicura', nome_moderno = 'Ontraino', fonte = 'RETORE: Santo Stefano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 125 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.711520, lng = 10.877330, certezza = 'sicura', nome_moderno = 'Isola', fonte = 'RETORE: Chiesa dell''Isola; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 130 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.716990, lng = 10.883720, certezza = 'sicura', nome_moderno = 'Marcignana', fonte = 'RETORE: Marcignana; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 131 AND lat = 43.533380 AND lng = 11.024845 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.660240, lng = 10.817320, certezza = 'approssimata', nome_moderno = 'Pellicciano', fonte = 'RETORE: Pellicciano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 132 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.683160, lng = 10.904690, certezza = 'sicura', nome_moderno = 'Brusciana', fonte = 'RETORE: Chiesa di Brusciana; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 133 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.667160, lng = 10.854450, certezza = 'sicura', nome_moderno = 'Marzana', fonte = 'RETORE: Chiesa di Marzana; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 135 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.614530, lng = 10.934620, certezza = 'sicura', nome_moderno = 'Collepatti', fonte = 'RETORE: Collepatti; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 139 AND lat = 43.601667 AND lng = 10.935895 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.527330, lng = 10.875730, certezza = 'sicura', nome_moderno = 'Vignale', fonte = 'RETORE: Vignale; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 142 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.627400, lng = 10.861980, certezza = 'approssimata', nome_moderno = 'San Giovanni', fonte = 'RETORE: C. S. Giovanni; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 143 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.631510, lng = 10.834390, certezza = 'sicura', nome_moderno = 'Balconevisi', fonte = 'RETORE: Balconevisi; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 144 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.634680, lng = 10.810510, certezza = 'sicura', nome_moderno = 'Bucciano', fonte = 'RETORE: Bucciano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 145 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.639690, lng = 10.902620, certezza = 'sicura', nome_moderno = 'Campriano', fonte = 'RETORE: Campriano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 146 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.633570, lng = 10.892610, certezza = 'sicura', nome_moderno = 'Mellicciano', fonte = 'RETORE: Mellicciano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 147 AND lat = 43.679650 AND lng = 10.851710 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.659790, lng = 10.886580, certezza = 'sicura', nome_moderno = 'San Quintino', fonte = 'RETORE: San Quintino; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 150 AND lat = 43.682609 AND lng = 10.810815 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.657290, lng = 10.874080, certezza = 'sicura', nome_moderno = 'San Quintinello', fonte = 'RETORE: San Quintinello; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 151 AND lat = 43.682609 AND lng = 10.810815 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.674730, lng = 10.811330, certezza = 'sicura', nome_moderno = 'Leporaia', fonte = 'RETORE: Leporaio', note = 'rivista', revisionato = 1
WHERE id_registrazione = 152 AND lat = 43.679650 AND lng = 10.769547 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.652260, lng = 10.790690, certezza = 'sicura', nome_moderno = 'Montebicchieri', fonte = 'RETORE: Monte Bicchieri; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 153 AND lat = 43.627128 AND lng = 10.779087 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.600200, lng = 10.908450, certezza = 'sicura', nome_moderno = 'Santo Stefano', fonte = 'RETORE: Santo Stefano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 158 AND lat = 43.682609 AND lng = 10.810815 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.668110, lng = 11.029460, certezza = 'sicura', nome_moderno = 'Celiaula', fonte = 'RETORE: Coeliaula; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 181 AND lat = 43.684080 AND lng = 11.032870 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.691470, lng = 11.022640, certezza = 'sicura', nome_moderno = 'Botinaccio', fonte = 'RETORE: Botinaccio; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 186 AND lat = 43.684080 AND lng = 11.032870 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.685070, lng = 11.008890, certezza = 'sicura', nome_moderno = 'La Leccia', fonte = 'RETORE: La Leccia; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 187 AND lat = 43.684080 AND lng = 11.032870 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.708120, lng = 11.106740, certezza = 'sicura', nome_moderno = 'San Niccolò a Torri', fonte = 'RETORE: S. Niccolo'' a Torri; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 192 AND lat = 43.763418 AND lng = 11.172935 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.720050, lng = 11.132060, certezza = 'sicura', nome_moderno = 'Marciola', fonte = 'RETORE: S. a Maria a Marciola; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 193 AND lat = 43.699155 AND lng = 11.139361 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.698970, lng = 11.098350, certezza = 'approssimata', nome_moderno = 'Torri', fonte = 'RETORE: S. Vincenzo a Torri; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 194 AND lat = 43.763418 AND lng = 11.172935 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.698970, lng = 11.098350, certezza = 'approssimata', nome_moderno = 'Torri', fonte = 'RETORE: S. Vincenzo a Torri; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 196 AND lat = 43.763418 AND lng = 11.172935 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.630980, lng = 11.096040, certezza = 'sicura', nome_moderno = 'Santa Maria alla Torre', fonte = 'RETORE: Chiesa della Torre; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 201 AND lat = 43.630974 AND lng = 11.072766 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.630180, lng = 11.021060, certezza = 'localita', nome_moderno = 'Le Sodere', fonte = 'RETORE: Le Sodere; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 214 AND lat = 43.630974 AND lng = 11.072766 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.600810, lng = 11.042620, certezza = 'sicura', nome_moderno = 'Pulicciano', fonte = 'RETORE: Pulicciano di sotto; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 217 AND lat = 43.630974 AND lng = 11.072766 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.679580, lng = 11.142180, certezza = 'sicura', nome_moderno = 'San Giovanni in Sugana', fonte = 'RETORE: S. Giovanni in Sugana; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 218 AND lat = 43.687508 AND lng = 11.160818 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.712940, lng = 11.167420, certezza = 'approssimata', nome_moderno = 'La Querciola', fonte = 'RETORE: La Querciola; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 221 AND lat = 43.679698 AND lng = 11.142312 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.701750, lng = 11.129500, certezza = 'sicura', nome_moderno = 'San Michele a Torri', fonte = 'RETORE: S. Michele a Torri; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 224 AND lat = 43.763418 AND lng = 11.172935 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.657780, lng = 11.128620, certezza = 'sicura', nome_moderno = 'San Piero alla Ripa', fonte = 'RETORE: San Piero alla Ripa; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 229 AND lat = 43.627155 AND lng = 11.140845 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.651080, lng = 11.128090, certezza = 'sicura', nome_moderno = 'San Quirico in Collina', fonte = 'RETORE: San Quirico in Collina; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 231 AND lat = 43.621006 AND lng = 11.195064 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.584200, lng = 11.085300, certezza = 'sicura', nome_moderno = 'Ruballa', fonte = 'RETORE: S. Gaudenzio a Ruballa; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 243 AND lat = 43.591729 AND lng = 11.056865 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.588900, lng = 11.130080, certezza = 'sicura', nome_moderno = 'Santa Maria Novella', fonte = 'RETORE: Fattoria Santa Maria Novella; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 247 AND lat = 43.599850 AND lng = 11.117019 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.525140, lng = 11.021010, certezza = 'sicura', nome_moderno = 'Pulicciano', fonte = 'RETORE: Torre di Pulicciano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 254 AND lat = 43.582069 AND lng = 11.076814 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.535390, lng = 10.988590, certezza = 'sicura', nome_moderno = 'Gavignalla', fonte = 'RETORE: S. Andrea Gavignalla; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 258 AND lat = 43.582069 AND lng = 11.076814 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.544350, lng = 10.997220, certezza = 'sicura', nome_moderno = 'Agresto', fonte = 'RETORE: L''Agresto; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 259 AND lat = 43.582069 AND lng = 11.076814 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.566570, lng = 10.976460, certezza = 'sicura', nome_moderno = 'Varna', fonte = 'RETORE: San Giovanni Battista; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 261 AND lat = 43.582069 AND lng = 11.076814 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.495170, lng = 10.901110, certezza = 'sicura', nome_moderno = 'Montignoso', fonte = 'RETORE: Fattoria di Montignoso; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 262 AND lat = 43.582069 AND lng = 11.076814 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.534930, lng = 11.070850, certezza = 'sicura', nome_moderno = 'Lancialberti', fonte = 'RETORE: Chiesa di S. M:a Lancialberti; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 265 AND lat = 43.529547 AND lng = 11.062320 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.554170, lng = 11.118140, certezza = 'sicura', nome_moderno = 'Bagnano', fonte = 'RETORE: V. Bagnano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 267 AND lat = 43.550556 AND lng = 11.094824 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.513300, lng = 11.096670, certezza = 'sicura', nome_moderno = 'Vico d''Elsa', fonte = 'RETORE: Vico d''Elsa; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 270 AND lat = 43.490434 AND lng = 11.166667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.488500, lng = 11.195440, certezza = 'localita', nome_moderno = 'Cepperello', fonte = 'RETORE: Mulino Cepparello; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 272 AND lat = 43.490434 AND lng = 11.166667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.503810, lng = 11.119070, certezza = 'sicura', nome_moderno = 'Poppiano', fonte = 'RETORE: Poppiano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 279 AND lat = 43.649786 AND lng = 11.113926 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.544960, lng = 11.191670, certezza = 'sicura', nome_moderno = 'San Romolo a Tignano', fonte = 'RETORE: S. Romolo a Tignano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 282 AND lat = 43.567908 AND lng = 11.184683 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.582670, lng = 11.149820, certezza = 'sicura', nome_moderno = 'Uglione', fonte = 'RETORE: Uglione; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 286 AND lat = 43.567908 AND lng = 11.184683 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.557810, lng = 11.162360, certezza = 'sicura', nome_moderno = 'Magliano', fonte = 'RETORE: Magliano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 291 AND lat = 43.567908 AND lng = 11.184683 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.537600, lng = 11.236110, certezza = 'sicura', nome_moderno = 'San Donato in Poggio', fonte = 'RETORE: San Donato in Poggio; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 293 AND lat = 43.527363 AND lng = 11.240530 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.612940, lng = 11.240950, certezza = 'sicura', nome_moderno = 'Pieve di Campoli', fonte = 'RETORE: Pieve di Campoli; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 317 AND lat = 43.589836 AND lng = 11.215127 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.631190, lng = 11.239500, certezza = 'sicura', nome_moderno = 'Montecampolesi', fonte = 'RETORE: Montecampolesi; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 319 AND lat = 43.625904 AND lng = 11.229367 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.627250, lng = 11.270310, certezza = 'sicura', nome_moderno = 'Sant''Angelo a Vico l''Abate', fonte = 'RETORE: Sant''Angiolo Vico L''Abate; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 322 AND lat = 43.612907 AND lng = 11.241029 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.594740, lng = 11.244540, certezza = 'sicura', nome_moderno = 'Santa Maria a Macerata', fonte = 'RETORE: Santa Maria a Macerata; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 324 AND lat = 43.594391 AND lng = 11.272924 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.603490, lng = 11.233750, certezza = 'sicura', nome_moderno = 'San Gaudenzio', fonte = 'RETORE: S. Gaudenzio; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 325 AND lat = 43.612907 AND lng = 11.241029 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.590250, lng = 11.213480, certezza = 'sicura', nome_moderno = 'Fabbrica', fonte = 'RETORE: Fabbrica', note = 'rivista', revisionato = 1
WHERE id_registrazione = 326 AND lat = 43.612907 AND lng = 11.241029 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.621400, lng = 11.197450, certezza = 'sicura', nome_moderno = 'San Colombano', fonte = 'RETORE: Chiesa di S. Colombano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 328 AND lat = 43.612907 AND lng = 11.241029 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.645650, lng = 11.219210, certezza = 'sicura', nome_moderno = 'Caserotta', fonte = 'RETORE: V. Caserotta; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 332 AND lat = 43.657417 AND lng = 11.206343 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.649030, lng = 11.201530, certezza = 'sicura', nome_moderno = 'San Piero di Sopra', fonte = 'RETORE: S. Piero di Sopra; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 336 AND lat = 43.658976 AND lng = 11.195128 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.643890, lng = 11.196370, certezza = 'sicura', nome_moderno = 'San Piero di Sotto', fonte = 'RETORE: San Piero di Sotto; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 337 AND lat = 43.658976 AND lng = 11.195128 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.676860, lng = 11.183490, certezza = 'sicura', nome_moderno = 'Petriolo', fonte = 'RETORE: Petriolo; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 340 AND lat = 43.658976 AND lng = 11.195128 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.662450, lng = 11.150990, certezza = 'sicura', nome_moderno = 'Mucciana', fonte = 'RETORE: Mucciana; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 342 AND lat = 43.658976 AND lng = 11.195128 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.759710, lng = 11.255350, certezza = 'sicura', nome_moderno = 'Arcetri', fonte = 'RETORE: S. Leonardo in Arcetri; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 347 AND lat = 43.778056 AND lng = 11.250000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.739840, lng = 11.239930, certezza = 'sicura', nome_moderno = 'San Felice a Ema', fonte = 'RETORE: S. Felice a Ema; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 350 AND lat = 43.748345 AND lng = 11.250000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.754550, lng = 11.326510, certezza = 'sicura', nome_moderno = 'Santa Maria a Quarto', fonte = 'RETORE: S. Maria a Quarto; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 357 AND lat = 43.818750 AND lng = 11.240850 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.744250, lng = 11.326160, certezza = 'localita', nome_moderno = 'Baroncelli', fonte = 'RETORE: Popolo di S: Tommaso a Baroncelli; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 359 AND lat = 43.755305 AND lng = 11.299321 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.743510, lng = 11.374130, certezza = 'sicura', nome_moderno = 'Terzano', fonte = 'RETORE: Terzano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 363 AND lat = 43.755305 AND lng = 11.299321 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.726780, lng = 11.322900, certezza = 'sicura', nome_moderno = 'Antella', fonte = 'RETORE: Cimitero dell''Antella; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 364 AND lat = 43.736038 AND lng = 11.308194 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.737730, lng = 11.297720, certezza = 'sicura', nome_moderno = 'San Piero a Ema', fonte = 'RETORE: S. Piero a Ema; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 376 AND lat = 43.650000 AND lng = 11.383333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.695100, lng = 11.314690, certezza = 'sicura', nome_moderno = 'Casciano', fonte = 'RETORE: Casciano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 377 AND lat = 43.704318 AND lng = 11.318182 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.660850, lng = 11.382640, certezza = 'localita', nome_moderno = 'Musignana', fonte = 'RETORE: Musignana; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 381 AND lat = 43.745255 AND lng = 11.445422 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.671660, lng = 11.363110, certezza = 'sicura', nome_moderno = 'San Polo in Chianti', fonte = 'RETORE: San Polo in Chianti; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 382 AND lat = 43.650000 AND lng = 11.383333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.596030, lng = 11.345010, certezza = 'localita', nome_moderno = 'Convertoie', fonte = 'RETORE: Convertoie; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 390 AND lat = 43.630515 AND lng = 11.351731 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.580500, lng = 11.331570, certezza = 'localita', nome_moderno = 'Melazzano', fonte = 'RETORE: Popolo di S. Leone a Melezzano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 391 AND lat = 43.630515 AND lng = 11.351731 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.775260, lng = 11.411180, certezza = 'sicura', nome_moderno = 'Sant''Eugenio', fonte = 'RETORE: S. Eugenio; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 402 AND lat = 43.804694 AND lng = 11.392706 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.767970, lng = 11.358730, certezza = 'sicura', nome_moderno = 'Rignalla', fonte = 'RETORE: Rignalla; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 407 AND lat = 43.761231 AND lng = 11.382562 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.672390, lng = 11.442770, certezza = 'sicura', nome_moderno = 'San Quirico a Montelfi', fonte = 'RETORE: S: Quirico a Montelfi; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 415 AND lat = 43.654830 AND lng = 11.435883 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.688690, lng = 11.424030, certezza = 'sicura', nome_moderno = 'Borri', fonte = 'RETORE: S. Stefano a Borri; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 419 AND lat = 43.657686 AND lng = 11.417298 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.609530, lng = 11.472360, certezza = 'sicura', nome_moderno = 'Scampata', fonte = 'RETORE: Popolo di S: Bartolommeo a Scampata; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 422 AND lat = 43.609855 AND lng = 11.476266 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.594940, lng = 11.495010, certezza = 'sicura', nome_moderno = 'Tartigliese', fonte = 'RETORE: Chiesa di Tartigliese; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 425 AND lat = 43.622500 AND lng = 11.466667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.553440, lng = 11.424160, certezza = 'sicura', nome_moderno = 'Monte Domenichi', fonte = 'RETORE: Monte Domenichi; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 435 AND lat = 43.589522 AND lng = 11.434525 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.571620, lng = 11.438430, certezza = 'sicura', nome_moderno = 'San Donato in Avane', fonte = 'RETORE: San Donato in Avane; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 437 AND lat = 43.546234 AND lng = 11.454159 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.569430, lng = 11.464210, certezza = 'sicura', nome_moderno = 'Meleto', fonte = 'RETORE: Meleto; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 438 AND lat = 43.520250 AND lng = 11.487250 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.479500, lng = 11.565870, certezza = 'sicura', nome_moderno = 'Santa Reparata', fonte = 'RETORE: S. Reparata; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 452 AND lat = 43.518056 AND lng = 11.468333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.430640, lng = 11.692560, certezza = 'sicura', nome_moderno = 'Cacciano', fonte = 'RETORE: Cacciano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 455 AND lat = 43.416173 AND lng = 11.703833 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.504500, lng = 11.572550, certezza = 'sicura', nome_moderno = 'Pietraversa', fonte = 'RETORE: Pietraversa; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 457 AND lat = 43.474767 AND lng = 11.567229 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.416470, lng = 11.602860, certezza = 'sicura', nome_moderno = 'Ambra', fonte = 'RETORE: Ambra; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 465 AND lat = 43.434633 AND lng = 11.616975 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.430280, lng = 11.354340, certezza = 'sicura', nome_moderno = 'San Romolo', fonte = 'RETORE: San Romolo; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 475 AND lat = 43.422420 AND lng = 11.389245 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.483450, lng = 11.451970, certezza = 'sicura', nome_moderno = 'Montegrossi', fonte = 'RETORE: Montegrossi; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 477 AND lat = 43.465485 AND lng = 11.429671 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.481390, lng = 11.455180, certezza = 'approssimata', nome_moderno = 'Montegrossi', fonte = 'RETORE: Montegrossi; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 478 AND lat = 43.465485 AND lng = 11.429671 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.442460, lng = 11.454160, certezza = 'sicura', nome_moderno = 'Castagnoli', fonte = 'RETORE: Castagnoli; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 484 AND lat = 43.407112 AND lng = 11.423194 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.369060, lng = 11.422490, certezza = 'sicura', nome_moderno = 'San Giusto a Rentennano', fonte = 'RETORE: San Giusto Rentennano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 488 AND lat = 43.407112 AND lng = 11.423194 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.386690, lng = 11.417530, certezza = 'sicura', nome_moderno = 'Argenina', fonte = 'RETORE: Argenina; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 489 AND lat = 43.378923 AND lng = 11.585000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.413550, lng = 11.463390, certezza = 'sicura', nome_moderno = 'Brolio', fonte = 'RETORE: Castello di Brolio; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 492 AND lat = 43.407112 AND lng = 11.423194 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.439850, lng = 11.279340, certezza = 'sicura', nome_moderno = 'La Leccia', fonte = 'RETORE: P. e della Leccia; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 500 AND lat = 43.435336 AND lng = 11.285021 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.468440, lng = 11.231090, certezza = 'sicura', nome_moderno = 'San Quirico', fonte = 'RETORE: S. Quirico; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 507 AND lat = 43.499569 AND lng = 11.225468 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.467490, lng = 11.264360, certezza = 'sicura', nome_moderno = 'San Niccolò a Sterzi', fonte = 'RETORE: Cimitero di San Niccolo''; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 508 AND lat = 43.499569 AND lng = 11.225468 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.466610, lng = 11.256930, certezza = 'localita', nome_moderno = 'Vezzeto', fonte = 'RETORE: Case in Vezzeto; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 509 AND lat = 43.499569 AND lng = 11.225468 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.423590, lng = 11.182410, certezza = 'sicura', nome_moderno = 'Staggia', fonte = 'RETORE: Staggia; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 510 AND lat = 43.422271 AND lng = 11.182475 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.521300, lng = 11.410970, certezza = 'sicura', nome_moderno = 'Albola', fonte = 'RETORE: Albola; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 515 AND lat = 43.507029 AND lng = 11.367802 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.545410, lng = 11.398650, certezza = 'sicura', nome_moderno = 'Badiaccia a Montemuro', fonte = 'RETORE: Badiaccia a Montemuro; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 517 AND lat = 43.486472 AND lng = 11.373222 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.514290, lng = 11.315220, certezza = 'sicura', nome_moderno = 'San Piero in Pesa', fonte = 'RETORE: San Piero in Pesa; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 524 AND lat = 43.544904 AND lng = 11.315875 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.556470, lng = 11.266090, certezza = 'sicura', nome_moderno = 'Rignana', fonte = 'RETORE: S. Maria a Rignana; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 529 AND lat = 43.722098 AND lng = 11.453097 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.567720, lng = 11.254190, certezza = 'sicura', nome_moderno = 'Poggio al Vento', fonte = 'RETORE: Poggio a Vento; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 531 AND lat = 43.586617 AND lng = 11.267250 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.584430, lng = 11.292600, certezza = 'sicura', nome_moderno = 'San Cresci', fonte = 'RETORE: S. Cresci; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 534 AND lat = 43.589348 AND lng = 11.309834 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.583600, lng = 11.307000, certezza = 'approssimata', nome_moderno = 'San Pietro al Pino', fonte = 'Repetti: PINO (S. PIETRO AL), mezzo miglio a ponente di Greve', note = 'rivista', revisionato = 1
WHERE id_registrazione = 537 AND lat = 43.637100 AND lng = 11.256527 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.580710, lng = 11.303210, certezza = 'sicura', nome_moderno = 'Montefioralle', fonte = 'RETORE: Montefioralle; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 538 AND lat = 43.589348 AND lng = 11.309834 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.790510, lng = 11.226140, certezza = 'sicura', nome_moderno = 'San Donato in Polverosa', fonte = 'Repetti: TORRI (S. DONATO A) o IN POLVEROSA; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 547 AND lat = 43.790523 AND lng = 11.379452 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.800870, lng = 11.240940, certezza = 'sicura', nome_moderno = 'Santo Stefano in Pane', fonte = 'RETORE: Santo Stefano in Pane; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 551 AND lat = 43.799064 AND lng = 11.220903 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.831660, lng = 11.247740, certezza = 'sicura', nome_moderno = 'San Silvestro', fonte = 'RETORE: San Silvestro; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 555 AND lat = 43.788560 AND lng = 11.235452 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.836850, lng = 11.175970, certezza = 'sicura', nome_moderno = 'Padule', fonte = 'RETORE: Padule; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 568 AND lat = 43.969754 AND lng = 11.096792 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.852820, lng = 11.234600, certezza = 'sicura', nome_moderno = 'Lonciano', fonte = 'RETORE: Lonciano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 569 AND lat = 43.874507 AND lng = 11.223643 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.821550, lng = 11.137270, certezza = 'sicura', nome_moderno = 'Santo Stefano a Campi', fonte = 'RETORE: S. Stefano a Campi; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 570 AND lat = 43.818056 AND lng = 11.133333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.803400, lng = 11.129850, certezza = 'sicura', nome_moderno = 'San Piero a Ponti', fonte = 'RETORE: S. Piero a Ponti; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 572 AND lat = 43.781774 AND lng = 11.170995 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.781120, lng = 11.094990, certezza = 'sicura', nome_moderno = 'Signa', fonte = 'RETORE: Signa; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 583 AND lat = 43.768889 AND lng = 11.083333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.796550, lng = 11.125580, certezza = 'sicura', nome_moderno = 'San Mauro a Signa', fonte = 'RETORE: San Mauro; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 584 AND lat = 43.768889 AND lng = 11.083333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.811800, lng = 11.013430, certezza = 'sicura', nome_moderno = 'Carmignano', fonte = 'RETORE: Carmignano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 587 AND lat = 43.816667 AND lng = 10.984444 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.803900, lng = 11.008090, certezza = 'sicura', nome_moderno = 'Santa Cristina a Mezzana', fonte = 'RETORE: Santa Cristina Mezzana; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 588 AND lat = 43.816667 AND lng = 10.984444 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.809000, lng = 11.013770, certezza = 'sicura', nome_moderno = 'Marcignano', fonte = 'RETORE: Marcignano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 589 AND lat = 43.816667 AND lng = 10.984444 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.810550, lng = 11.021540, certezza = 'sicura', nome_moderno = 'Bagno', fonte = 'RETORE: Bagno; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 590 AND lat = 43.816667 AND lng = 10.984444 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.790590, lng = 11.000660, certezza = 'approssimata', nome_moderno = 'Poggino', fonte = 'RETORE: Poggino', note = 'rivista', revisionato = 1
WHERE id_registrazione = 591 AND lat = 43.816667 AND lng = 10.984444 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.817750, lng = 11.021710, certezza = 'sicura', nome_moderno = 'Renacci', fonte = 'RETORE: I Renacci; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 592 AND lat = 43.816667 AND lng = 10.984444 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.810410, lng = 10.984860, certezza = 'sicura', nome_moderno = 'Bacchereto', fonte = 'RETORE: Bacchereto; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 593 AND lat = 43.816667 AND lng = 10.943269 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.744290, lng = 11.000760, certezza = 'sicura', nome_moderno = 'Bibbiani', fonte = 'RETORE: Bibbiani; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 597 AND lat = 43.768889 AND lng = 11.083333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.773660, lng = 10.934530, certezza = 'localita', nome_moderno = 'Valle', fonte = 'RETORE: C. Valle; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 606 AND lat = 43.773129 AND lng = 10.926566 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.905370, lng = 11.201190, certezza = 'sicura', nome_moderno = 'Santa Lucia a Collina', fonte = 'RETORE: S. Lucia a Collina; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 677 AND lat = 43.911233 AND lng = 11.168333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.920750, lng = 11.202900, certezza = 'sicura', nome_moderno = 'Sant''Ellero', fonte = 'RETORE: Sant''Ellero; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 679 AND lat = 43.911233 AND lng = 11.168333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.939180, lng = 11.197420, certezza = 'sicura', nome_moderno = 'Casaglia', fonte = 'RETORE: Chiesa di Casaglia; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 680 AND lat = 43.955799 AND lng = 11.168333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.932220, lng = 11.214000, certezza = 'localita', nome_moderno = 'Querciola', fonte = 'RETORE: Popolo di S. Maria alla Querciola; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 689 AND lat = 43.913786 AND lng = 11.224036 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.915060, lng = 11.278060, certezza = 'sicura', nome_moderno = 'Vaglia', fonte = 'RETORE: Pieve di San Pietro', note = 'rivista', revisionato = 1
WHERE id_registrazione = 696 AND lat = 43.750000 AND lng = 11.266667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.990690, lng = 11.268050, certezza = 'sicura', nome_moderno = 'Villanova', fonte = 'RETORE: Villanova; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 707 AND lat = 43.965828 AND lng = 11.270522 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.921690, lng = 11.335900, certezza = 'approssimata', nome_moderno = 'Montecaroso', fonte = 'RETORE: Montecaroso; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 713 AND lat = 43.933690 AND lng = 11.360169 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.929510, lng = 11.362860, certezza = 'localita', nome_moderno = 'Monti', fonte = 'RETORE: Monti di sotto; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 717 AND lat = 43.933690 AND lng = 11.360169 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.009720, lng = 11.174790, certezza = 'sicura', nome_moderno = 'Montecuccoli', fonte = 'RETORE: Cimitero di Montecuccoli; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 732 AND lat = 43.973408 AND lng = 11.182629 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.999110, lng = 11.339610, certezza = 'sicura', nome_moderno = 'San Gavino al Cornocchio', fonte = 'RETORE: San Gavino; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 742 AND lat = 43.960312 AND lng = 11.215192 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.105210, lng = 11.411180, certezza = 'sicura', nome_moderno = 'Frena', fonte = 'RETORE: Frena; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 758 AND lat = 44.101743 AND lng = 11.390003 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.099430, lng = 11.314430, certezza = 'sicura', nome_moderno = 'Castro San Martino', fonte = 'RETORE: Castro San Martino; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 760 AND lat = 44.117500 AND lng = 11.368056 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.136020, lng = 11.371220, certezza = 'approssimata', nome_moderno = 'San Piero a Santerno', fonte = 'RETORE: Popolo di San Piero al Santerno', note = 'rivista', revisionato = 1
WHERE id_registrazione = 769 AND lat = 44.117500 AND lng = 11.378402 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.131910, lng = 11.426390, certezza = 'sicura', nome_moderno = 'Brentosanico', fonte = 'RETORE: Brento Sanico; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 770 AND lat = 44.117500 AND lng = 11.368056 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.176500, lng = 11.390500, certezza = 'sicura', nome_moderno = 'Caburaccia', fonte = 'RETORE: Ca Buraccia; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 772 AND lat = 44.159517 AND lng = 11.426583 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.164970, lng = 11.336330, certezza = 'sicura', nome_moderno = 'Pietramala', fonte = 'RETORE: Pietramala; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 773 AND lat = 44.117500 AND lng = 11.368056 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.138610, lng = 11.232320, certezza = 'sicura', nome_moderno = 'Bruscoli', fonte = 'RETORE: Bruscoli; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 774 AND lat = 44.174349 AND lng = 11.176883 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.188850, lng = 11.349960, certezza = 'sicura', nome_moderno = 'Cavrenno', fonte = 'RETORE: Cavrenno; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 775 AND lat = 44.199847 AND lng = 11.320544 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.776690, lng = 11.302720, certezza = 'localita', nome_moderno = 'Gignoro', fonte = 'RETORE: San Bartolomeo Gignoro; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 783 AND lat = 43.778056 AND lng = 11.291149 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.791410, lng = 11.269230, certezza = 'localita', nome_moderno = 'San Marco Vecchio', fonte = 'RETORE: Popolo di S: Marco Vecchio; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 785 AND lat = 43.775684 AND lng = 11.246948 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.826930, lng = 11.463090, certezza = 'sicura', nome_moderno = 'Farneto', fonte = 'RETORE: Chiesa di S. Martino a Farneto; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 796 AND lat = 43.842755 AND lng = 11.433333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.852320, lng = 11.394870, certezza = 'sicura', nome_moderno = 'Santa Brigida', fonte = 'RETORE: Santa Brigida; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 812 AND lat = 43.854421 AND lng = 11.368152 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.980620, lng = 11.423780, certezza = 'sicura', nome_moderno = 'Mucciano', fonte = 'RETORE: Mucciano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 820 AND lat = 43.995422 AND lng = 11.410159 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.952980, lng = 11.528940, certezza = 'approssimata', nome_moderno = 'Corgnolo', fonte = 'RETORE: Corgnolo; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 824 AND lat = 43.998814 AND lng = 11.386468 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.954920, lng = 11.476940, certezza = 'sicura', nome_moderno = 'Rupecanina', fonte = 'RETORE: Chiesa di Rupe Canina; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 826 AND lat = 43.952585 AND lng = 11.498389 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.923880, lng = 11.487260, certezza = 'localita', nome_moderno = 'San Pier Maggiore', fonte = 'RETORE: San Pier Maggiore; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 830 AND lat = 43.952585 AND lng = 11.498389 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.951220, lng = 11.511470, certezza = 'sicura', nome_moderno = 'Farneto', fonte = 'RETORE: Farneto; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 832 AND lat = 43.952585 AND lng = 11.498389 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.916030, lng = 11.403430, certezza = 'sicura', nome_moderno = 'San Cresci in Valcava', fonte = 'RETORE: San Cresci in Valcava; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 839 AND lat = 43.922735 AND lng = 11.430243 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.900990, lng = 11.384570, certezza = 'sicura', nome_moderno = 'Sant''Ansano a Monteceraia', fonte = 'RETORE: S. Ansano a Monteceraja; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 840 AND lat = 43.915901 AND lng = 11.402867 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.942270, lng = 11.394690, certezza = 'localita', nome_moderno = 'Lutiano', fonte = 'RETORE: Lutiano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 842 AND lat = 43.954248 AND lng = 11.386468 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.942990, lng = 11.412820, certezza = 'sicura', nome_moderno = 'Rabatta', fonte = 'RETORE: Rabatta; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 848 AND lat = 43.954248 AND lng = 11.386468 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.961390, lng = 11.473350, certezza = 'sicura', nome_moderno = 'Incastro', fonte = 'RETORE: Incastro; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 851 AND lat = 43.982405 AND lng = 11.470230 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.961330, lng = 11.465790, certezza = 'localita', nome_moderno = 'Padule', fonte = 'RETORE: Padule; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 852 AND lat = 43.982405 AND lng = 11.470230 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.985720, lng = 11.446560, certezza = 'sicura', nome_moderno = 'Vezzano', fonte = 'RETORE: S. Maria a Vezzano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 854 AND lat = 43.982405 AND lng = 11.470230 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.967220, lng = 11.446520, certezza = 'sicura', nome_moderno = 'Aglioni', fonte = 'RETORE: Aglioni; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 856 AND lat = 43.982405 AND lng = 11.470230 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.949200, lng = 11.432580, certezza = 'sicura', nome_moderno = 'Vespignano', fonte = 'RETORE: Vespignano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 857 AND lat = 43.982405 AND lng = 11.470230 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.939660, lng = 11.422090, certezza = 'sicura', nome_moderno = 'Mattagnano', fonte = 'RETORE: Mattagnano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 858 AND lat = 43.982405 AND lng = 11.470230 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.943000, lng = 11.441400, certezza = 'sicura', nome_moderno = 'Pesciola', fonte = 'RETORE: Pesciola; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 859 AND lat = 43.982405 AND lng = 11.470230 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.925500, lng = 11.471980, certezza = 'sicura', nome_moderno = 'Montisassi', fonte = 'RETORE: Montisassi; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 863 AND lat = 43.907860 AND lng = 11.474210 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.719910, lng = 11.481600, certezza = 'sicura', nome_moderno = 'Campo Filacchi', fonte = 'RETORE: Campo Filacchi; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 891 AND lat = 43.725923 AND lng = 11.504841 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.893700, lng = 11.522550, certezza = 'sicura', nome_moderno = 'Dicomano', fonte = 'RETORE: Dicomano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 917 AND lat = 43.885556 AND lng = 11.468056 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.879600, lng = 11.586370, certezza = 'sicura', nome_moderno = 'Cornia', fonte = 'RETORE: Cornia; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 921 AND lat = 43.885556 AND lng = 11.468056 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.864610, lng = 11.534330, certezza = 'sicura', nome_moderno = 'San Detole', fonte = 'RETORE: Sandetole; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 922 AND lat = 43.885556 AND lng = 11.468056 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.922050, lng = 11.571530, certezza = 'sicura', nome_moderno = 'San Bavello', fonte = 'RETORE: San Bavello; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 928 AND lat = 43.885556 AND lng = 11.468056 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.893700, lng = 11.522550, certezza = 'solo_piviere', nome_moderno = NULL, fonte = 'Centro del piviere: Dicomano (RETORE)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 930 AND lat = 43.885556 AND lng = 11.468056 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.910370, lng = 11.542570, certezza = 'approssimata', nome_moderno = 'Santa Croce', fonte = 'RETORE: Pod. S. Croce', note = 'rivista', revisionato = 1
WHERE id_registrazione = 932 AND lat = 43.885556 AND lng = 11.468056 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.134150, lng = 11.572110, certezza = 'sicura', nome_moderno = 'Rocca San Michele', fonte = 'RETORE: Rocca San Michele; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 940 AND lat = 44.144116 AND lng = 11.549726 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.101430, lng = 11.562270, certezza = 'sicura', nome_moderno = 'Salecchio', fonte = 'RETORE: Cimitero di Salecchio; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 941 AND lat = 44.106162 AND lng = 11.548520 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.117730, lng = 11.534850, certezza = 'sicura', nome_moderno = 'Visano', fonte = 'RETORE: Campeggio Visano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 942 AND lat = 44.122352 AND lng = 11.514772 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.089570, lng = 11.573020, certezza = 'sicura', nome_moderno = 'Frassino', fonte = 'RETORE: Frassino; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 943 AND lat = 44.106162 AND lng = 11.548520 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.035900, lng = 11.545080, certezza = 'sicura', nome_moderno = 'Crespino', fonte = 'RETORE: Crespino; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 944 AND lat = 44.016367 AND lng = 11.528290 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.638550, lng = 11.583990, certezza = 'sicura', nome_moderno = 'San Michele di Sopra', fonte = 'RETORE: Chiesa di S. Michele di sopra; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 952 AND lat = 43.622473 AND lng = 11.545263 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.632490, lng = 11.565820, certezza = 'sicura', nome_moderno = 'San Michele di Sotto', fonte = 'RETORE: San Michele; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 959 AND lat = 43.622473 AND lng = 11.545263 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.636350, lng = 11.539940, certezza = 'sicura', nome_moderno = 'Santa Maria a Scò', fonte = 'RETORE: Popolo di S. Maria a Sco''; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 962 AND lat = 43.622473 AND lng = 11.545263 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.639800, lng = 11.534850, certezza = 'sicura', nome_moderno = 'San Miniato', fonte = 'RETORE: San Miniato; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 964 AND lat = 43.644867 AND lng = 11.547908 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.614720, lng = 11.605810, certezza = 'sicura', nome_moderno = 'Cocollo', fonte = 'RETORE: Il Cocollo; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 970 AND lat = 43.581425 AND lng = 11.638092 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.581230, lng = 11.638350, certezza = 'sicura', nome_moderno = 'Gropina', fonte = 'RETORE: Cimitero di Gropina; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 976 AND lat = 43.618280 AND lng = 11.631935 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.732870, lng = 11.728260, certezza = 'approssimata', nome_moderno = 'Celli', fonte = 'RETORE: Celli; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 994 AND lat = 43.740025 AND lng = 11.687132 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.735600, lng = 11.868720, certezza = 'sicura', nome_moderno = 'Giona', fonte = 'RETORE: Poggio di Giona; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 995 AND lat = 43.758574 AND lng = 11.904511 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.769110, lng = 11.675770, certezza = 'sicura', nome_moderno = 'Strapitognoli', fonte = 'RETORE: Strapitognoli; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1003 AND lat = 43.740025 AND lng = 11.687132 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.798830, lng = 11.670140, certezza = 'sicura', nome_moderno = 'Campi', fonte = 'RETORE: Chiesa di Campi; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1004 AND lat = 43.680297 AND lng = 11.742665 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.739700, lng = 11.706590, certezza = 'sicura', nome_moderno = 'Castel San Niccolò', fonte = 'RETORE: Il Castello; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1005 AND lat = 43.743719 AND lng = 11.709192 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.680030, lng = 11.746950, certezza = 'sicura', nome_moderno = 'Ortignano', fonte = 'RETORE: Ortignano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1006 AND lat = 43.740025 AND lng = 11.687132 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.811240, lng = 11.382040, certezza = 'sicura', nome_moderno = 'Montecapri', fonte = 'RETORE: Montecapri; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1013 AND lat = 43.791728 AND lng = 11.395953 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.843700, lng = 11.313350, certezza = 'sicura', nome_moderno = 'Sant''Andrea a Sveglia', fonte = 'RETORE: Sant''Andrea Sveglia; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1025 AND lat = 43.846511 AND lng = 11.283333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.802940, lng = 11.461560, certezza = 'approssimata', nome_moderno = 'Vico', fonte = 'RETORE: Vico; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1029 AND lat = 43.813044 AND lng = 11.433333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.843700, lng = 11.313350, certezza = 'approssimata', nome_moderno = 'Sveglia', fonte = 'RETORE: S. Andrea a Sveglia; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1033 AND lat = 43.846511 AND lng = 11.283333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.526150, lng = 11.926030, certezza = 'sicura', nome_moderno = 'Campriano', fonte = 'RETORE: Campriano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1239 AND lat = 43.532199 AND lng = 11.921016 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.566830, lng = 10.516380, certezza = 'sicura', nome_moderno = 'Fauglia', fonte = 'RETORE: Fauglia; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1403 AND lat = 43.550556 AND lng = 10.501389 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.609290, lng = 10.599520, certezza = 'sicura', nome_moderno = 'Perignano', fonte = 'RETORE: Perignano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1406 AND lat = 43.604934 AND lng = 10.589692 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.663830, lng = 10.638850, certezza = 'sicura', nome_moderno = 'Pontedera', fonte = 'RETORE: Pontedera', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1493 AND lat = 43.666667 AND lng = 10.633333 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.988170, lng = 10.919940, certezza = 'sicura', nome_moderno = 'Uzzo', fonte = 'RETORE: Uzzo; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1562 AND lat = 44.007610 AND lng = 10.900000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.025540, lng = 10.908580, certezza = 'sicura', nome_moderno = 'Sammommè', fonte = 'RETORE: Sammomme''; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1564 AND lat = 44.067032 AND lng = 10.900000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.950990, lng = 10.964740, certezza = 'sicura', nome_moderno = 'San Quirico', fonte = 'RETORE: San Quirico; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1569 AND lat = 43.964846 AND lng = 10.943759 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.906370, lng = 10.966890, certezza = 'sicura', nome_moderno = 'Badia a Pacciana', fonte = 'RETORE: Badia a Pacciana; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1572 AND lat = 43.891316 AND lng = 10.958345 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.912870, lng = 10.962640, certezza = 'sicura', nome_moderno = 'Chiazzano', fonte = 'RETORE: Chiazzano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1573 AND lat = 43.933333 AND lng = 10.961885 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.886480, lng = 10.959420, certezza = 'sicura', nome_moderno = 'San Sebastiano', fonte = 'RETORE: San Sebastiano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1576 AND lat = 43.873912 AND lng = 10.900000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.906170, lng = 10.908820, certezza = 'sicura', nome_moderno = 'Ramini', fonte = 'RETORE: Ramini; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1581 AND lat = 43.903623 AND lng = 10.900000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.905680, lng = 10.887450, certezza = 'sicura', nome_moderno = 'Bargi', fonte = 'RETORE: Podere Bargi; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1582 AND lat = 43.901820 AND lng = 10.856241 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.919580, lng = 10.891560, certezza = 'sicura', nome_moderno = 'San Pantaleo', fonte = 'RETORE: San Pantaleo; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1587 AND lat = 43.927648 AND lng = 10.880942 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.917040, lng = 10.876170, certezza = 'sicura', nome_moderno = 'Spazzavento', fonte = 'RETORE: Spazzavento; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1589 AND lat = 43.921964 AND lng = 10.861884 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.869650, lng = 10.918780, certezza = 'sicura', nome_moderno = 'Casalguidi', fonte = 'RETORE: Casalguidi; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1594 AND lat = 43.864145 AND lng = 10.891245 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.848880, lng = 10.876280, certezza = 'sicura', nome_moderno = 'Cecina', fonte = 'RETORE: Cimitero di Cecina; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1595 AND lat = 43.847587 AND lng = 10.852275 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.887390, lng = 10.871410, certezza = 'sicura', nome_moderno = 'Vinacciano', fonte = 'RETORE: Vinacciano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1598 AND lat = 43.885154 AND lng = 10.862080 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.972950, lng = 10.814790, certezza = 'sicura', nome_moderno = 'Momigno', fonte = 'RETORE: Momigno; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1604 AND lat = 43.977017 AND lng = 10.810569 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.775820, lng = 10.992270, certezza = 'sicura', nome_moderno = 'Castra', fonte = 'RETORE: San Pietro Castra; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1608 AND lat = 43.835000 AND lng = 11.000000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.081170, lng = 11.024710, certezza = 'sicura', nome_moderno = 'Treppio', fonte = 'RETORE: Treppio', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1610 AND lat = 44.029474 AND lng = 11.092624 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.936170, lng = 11.016280, certezza = 'sicura', nome_moderno = 'Montale', fonte = 'RETORE: Montale; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1612 AND lat = 43.900000 AND lng = 10.984167 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.079690, lng = 11.059690, certezza = 'sicura', nome_moderno = 'Fossato', fonte = 'RETORE: Fossato; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1613 AND lat = 44.027477 AND lng = 11.067778 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.987770, lng = 11.100590, certezza = 'sicura', nome_moderno = 'Migliana', fonte = 'RETORE: Migliana; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1614 AND lat = 43.900000 AND lng = 10.984167 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.903720, lng = 11.003400, certezza = 'sicura', nome_moderno = 'Agliana', fonte = 'RETORE: Agliana; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1615 AND lat = 43.900000 AND lng = 10.984167 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.687740, lng = 10.658680, certezza = 'sicura', nome_moderno = 'Montecalvoli', fonte = 'RETORE: Montecalvoli; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1644 AND lat = 43.683333 AND lng = 10.816667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.710450, lng = 10.781690, certezza = 'sicura', nome_moderno = 'Santa Croce sull''Arno', fonte = 'RETORE: Santa Croce sull''Arno; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1646 AND lat = 43.718889 AND lng = 10.800000 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.491950, lng = 11.098370, certezza = 'sicura', nome_moderno = 'Cusona', fonte = 'RETORE: Cusona; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1657 AND lat = 43.509817 AND lng = 11.101106 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.429840, lng = 11.025390, certezza = 'sicura', nome_moderno = 'Ranza', fonte = 'RETORE: Ranza; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1671 AND lat = 43.423233 AND lng = 11.043211 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.526480, lng = 11.047930, certezza = 'sicura', nome_moderno = 'Santa Lucia', fonte = 'RETORE: Santa Lucia; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1679 AND lat = 43.542076 AND lng = 11.043211 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.351090, lng = 11.099640, certezza = 'sicura', nome_moderno = 'Paurano', fonte = 'RETORE: Paurano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1697 AND lat = 43.335430 AND lng = 11.069707 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.374170, lng = 11.096840, certezza = 'sicura', nome_moderno = 'Lano', fonte = 'RETORE: Lano; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1698 AND lat = 43.358356 AND lng = 11.116667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.399550, lng = 11.042040, certezza = 'sicura', nome_moderno = 'Montegabbro', fonte = 'RETORE: Monte gabbro; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1699 AND lat = 43.417778 AND lng = 11.034860 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.381130, lng = 11.118370, certezza = 'sicura', nome_moderno = 'Mensanello', fonte = 'RETORE: Mensanello; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1701 AND lat = 43.358356 AND lng = 11.116667 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.405550, lng = 11.104320, certezza = 'sicura', nome_moderno = 'Vico', fonte = 'RETORE: Villa Vico; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1708 AND lat = 43.513110 AND lng = 11.098428 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.367980, lng = 10.904560, certezza = 'sicura', nome_moderno = 'Mazzolla', fonte = 'RETORE: Mazzolla; CASTORE', note = 'rivista', revisionato = 1
WHERE id_registrazione = 1731 AND lat = 43.358320 AND lng = 10.917849 AND revisionato = 0;
