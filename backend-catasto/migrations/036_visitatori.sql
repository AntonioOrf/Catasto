-- Stima dei visitatori diversi in un giorno, attiva solo con VISITATORI_STIMATI=true.
-- Hash di IP e browser con una chiave casuale del giorno: tutte e due le tabelle
-- si svuotano dei giorni passati e resta solo il totale in `statistiche_giorno`.
-- Vanno escluse dalle copie del database.
CREATE TABLE IF NOT EXISTS visitatori_sale (
  giorno DATE     NOT NULL,
  sale   CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  PRIMARY KEY (giorno)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS visitatori_giorno (
  giorno DATE     NOT NULL,
  hash   CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  PRIMARY KEY (giorno, hash)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
