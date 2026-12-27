-- Immagine allegata a una segnalazione (una sola), come JPEG già ridotto dal
-- browser. In una tabella a parte: gli elenchi non la leggono mai. Esiste solo
-- finché la segnalazione è da decidere: la decisione la cancella.
CREATE TABLE IF NOT EXISTS segnalazione_immagini (
  id_segnalazione INT UNSIGNED NOT NULL,
  dati            MEDIUMBLOB NOT NULL,
  byte            INT UNSIGNED NOT NULL,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_segnalazione),
  CONSTRAINT fk_immagini_segnalazione FOREIGN KEY (id_segnalazione) REFERENCES segnalazioni (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
