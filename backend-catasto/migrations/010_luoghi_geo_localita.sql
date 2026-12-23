-- Livello di certezza `localita`: trovato il paese ma non la chiesa del
-- popolo. Sta fra `sicura` e `approssimata`, ma nell'ENUM e' in fondo: TiDB
-- accetta un valore nuovo solo in coda.
--
-- Va applicata prima della 011, che usa il valore.

ALTER TABLE luoghi_geo
  MODIFY COLUMN certezza ENUM('sicura','approssimata','solo_piviere','non_trovata','localita') NOT NULL;
