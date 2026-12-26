-- Brunellesco, tagliato a "BRUNELLESC" in tre fuochi di Firenze 1427.
--
-- Nel dump prenome e patronimico non superano quasi mai le 10 lettere: quelli
-- più lunghi sono tagliati. Il cognome ha più spazio, per questo accanto si
-- legge "BRUNELLESCHI" intero.
--
--   7696  Filippo di Brunellesco (l'architetto), vol. 79, c. 219
--   8232  Brunellesco di Alderotto Brunelleschi, vol. 79, c. 606
--   8242  Tommaso di Brunellesco, vol. 987, c. 603
--
-- Si corregge solo il nome atteso: su altri dati, o rieseguendola, non cambia nulla.

UPDATE fuochi SET Nome_Fuoco = 'FILIPPO BRUNELLESCO' WHERE ID_Fuochi = 7696 AND Nome_Fuoco = 'FILIPPO BRUNELLESC';

UPDATE fuochi SET Nome_Fuoco = 'BRUNELLESCO ALDEROTTO BRUNELLESCHI' WHERE ID_Fuochi = 8232 AND Nome_Fuoco = 'BRUNELLESC ALDEROTTO BRUNELLESCHI';

UPDATE fuochi SET Nome_Fuoco = 'TOMMASO BRUNELLESCO' WHERE ID_Fuochi = 8242 AND Nome_Fuoco = 'TOMMASO BRUNELLESC';
