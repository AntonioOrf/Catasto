-- Contado di Prato: 22 luoghi vanno al loro posto.
--
-- - 16 stavano sul punto della città, come se fossero popoli dentro le mura:
--   il catasto li mette nel contado, ma il nome non era stato riconosciuto.
-- - 6 erano fuori posto. Solano e Capraia (644) era a Capraia sull'Arno, più di
--   20 km a sud; Canneto (632), Savignano (636), Faltugnano (638), Casi (639) e
--   Maglio (648) erano da 1 a 3 km più in là.
--
-- Fonti: toponimi di RETORE (Regione Toscana), con il punto messo sulla chiesa o
-- sul borgo nelle mappe del catasto ottocentesco (CASTORE), e Repetti. Per i 13
-- popoli compresi nella carta del territorio del Cinquecento del Comune di Prato
-- («I segni del territorio») il punto cade nel popolo giusto.
--
-- Nomi riconosciuti: Cello (626) è Gello, Meletto (634) è Meretto, Suffìgnano
-- (647) è Sofignano, Calonica (659) è Colonica, Gricialiana (669) è Gricigliana.
-- Armignano, unito a Galciana (655), non ha un punto suo.
--
-- Restano `approssimata`:
-- - Gello (626): la chiesa di S. Bartolomeo non esiste più, il popolo passò a
--   S. Maria del Soccorso;
-- - Monterubiolo (656): che sia Montalbiolo è una deduzione. Il santo è lo stesso
--   (S. Lorenzo) e il Repetti dice che fece parte della Comunità di Prato fino al
--   1833, quando passò a Carmignano.
--
-- Tutte diventano `revisionato = 1`. Si aggiornano solo le righe ancora sul
-- punto sbagliato: rieseguire la migrazione non cambia nulla.

UPDATE luoghi_geo SET lat = 43.870590, lng = 11.080640, certezza = 'approssimata', nome_moderno = 'Gello', fonte = 'RETORE: Gello (Repetti: GELLO DI PRATO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 626 AND lat = 43.880622 AND lng = 11.096792 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.918160, lng = 11.131770, certezza = 'sicura', nome_moderno = 'San Leonardo in Collina', fonte = 'RETORE: Chiesa di S. Leonardo (Repetti: LEONARDO (S.) IN COLLINA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 630 AND lat = 43.880622 AND lng = 11.096792 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.910520, lng = 11.123590, certezza = 'sicura', nome_moderno = 'Canneto', fonte = 'RETORE: Chiesa di Canneto (Repetti: CANNETO in Val di Bisenzio)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 632 AND lat = 43.901631 AND lng = 11.125939 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.930490, lng = 11.131480, certezza = 'sicura', nome_moderno = 'Meretto', fonte = 'RETORE: Meletto', note = 'rivista', revisionato = 1
WHERE id_registrazione = 634 AND lat = 43.880622 AND lng = 11.096792 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.934980, lng = 11.107590, certezza = 'sicura', nome_moderno = 'Cerreto', fonte = 'RETORE: Cerreto (Repetti: CERRETO DI PRATO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 635 AND lat = 43.880622 AND lng = 11.096792 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.954090, lng = 11.151270, certezza = 'sicura', nome_moderno = 'Savignano', fonte = 'RETORE: Savignano (Repetti: SAVIGNANO nella Valle del Bisenzio)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 636 AND lat = 43.949245 AND lng = 11.136228 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.929420, lng = 11.140740, certezza = 'sicura', nome_moderno = 'Faltugnano', fonte = 'RETORE: Chiesa di Faltugliano (Repetti: FALTOGNANO, o FALTUGNANO nella Valle del Bisenzio)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 638 AND lat = 43.949245 AND lng = 11.136228 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.962040, lng = 11.113400, certezza = 'sicura', nome_moderno = 'Casi', fonte = 'RETORE: Casi (Repetti: CASI)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 639 AND lat = 43.984610 AND lng = 11.096792 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.949510, lng = 11.119860, certezza = 'sicura', nome_moderno = 'Grisciavola', fonte = 'RETORE: Grisciavola', note = 'rivista', revisionato = 1
WHERE id_registrazione = 640 AND lat = 43.880622 AND lng = 11.096792 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.941450, lng = 11.097080, certezza = 'sicura', nome_moderno = 'Solano', fonte = 'RETORE: Solano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 644 AND lat = 43.734444 AND lng = 11.001389 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.970710, lng = 11.150390, certezza = 'sicura', nome_moderno = 'Pieve di Sofignano', fonte = 'RETORE: Pieve di Sofignano', note = 'rivista', revisionato = 1
WHERE id_registrazione = 647 AND lat = 43.880622 AND lng = 11.096792 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.944860, lng = 11.135810, certezza = 'sicura', nome_moderno = 'Maglio di Sotto', fonte = 'RETORE: Maglio di Sotto (Repetti: MAGLIO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 648 AND lat = 43.928658 AND lng = 11.124397 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.908140, lng = 11.113570, certezza = 'sicura', nome_moderno = 'Santa Lucia', fonte = 'RETORE: S. Lucia', note = 'rivista', revisionato = 1
WHERE id_registrazione = 649 AND lat = 43.880622 AND lng = 11.096792 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.866980, lng = 11.068550, certezza = 'sicura', nome_moderno = 'Pieve di San Giusto', fonte = 'RETORE: Chiesa di S. Giusto (Repetti: PIAZZANESE)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 653 AND lat = 43.880622 AND lng = 11.096792 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.888670, lng = 11.057200, certezza = 'sicura', nome_moderno = 'Galciana', fonte = 'RETORE: Galciana (Repetti: GALCIANA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 655 AND lat = 43.880622 AND lng = 11.096792 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.811400, lng = 11.030760, certezza = 'approssimata', nome_moderno = 'Montalbiolo', fonte = 'RETORE: Montalbiolo (Repetti: PRATO nella Valle del Bisenzio)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 656 AND lat = 43.880622 AND lng = 11.096792 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.836230, lng = 11.106490, certezza = 'sicura', nome_moderno = 'San Giorgio a Colonica', fonte = 'RETORE: Chiesa di S. Giorgio (Repetti: COLONICA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 659 AND lat = 43.880622 AND lng = 11.096792 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.853440, lng = 11.085520, certezza = 'sicura', nome_moderno = 'Santa Maria a Cafaggio', fonte = 'RETORE: Chiesa di Cafaggio (Repetti: CAFAGGIO di PRATO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 662 AND lat = 43.880622 AND lng = 11.096792 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.843000, lng = 11.047000, certezza = 'sicura', nome_moderno = 'Tavola', fonte = 'RETORE: Chiesa di Tavola', note = 'rivista', revisionato = 1
WHERE id_registrazione = 663 AND lat = 43.880622 AND lng = 11.096792 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.878410, lng = 11.055670, certezza = 'sicura', nome_moderno = 'Vergaio', fonte = 'RETORE: Vergaio', note = 'rivista', revisionato = 1
WHERE id_registrazione = 665 AND lat = 43.880622 AND lng = 11.096792 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 43.876160, lng = 11.039220, certezza = 'sicura', nome_moderno = 'Casale', fonte = 'RETORE: Casale (Repetti: CASALE DI PRATO)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 666 AND lat = 43.880622 AND lng = 11.096792 AND revisionato = 0;
UPDATE luoghi_geo SET lat = 44.010650, lng = 11.137440, certezza = 'sicura', nome_moderno = 'Gricigliana', fonte = 'RETORE: Gricigliana (Repetti: GRICIGLIANA)', note = 'rivista', revisionato = 1
WHERE id_registrazione = 669 AND lat = 43.880622 AND lng = 11.096792 AND revisionato = 0;
