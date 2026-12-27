-- Contatori di visita e utilizzo: solo totali per giorno (fuso di Roma), nessuna
-- riga per singola visita. Eventi e valori ammessi: packages/shared/src/statistiche.ts.
CREATE TABLE IF NOT EXISTS statistiche_giorno (
  giorno DATE         NOT NULL,
  evento VARCHAR(32)  NOT NULL,
  valore VARCHAR(100) NOT NULL DEFAULT '',
  totale INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (giorno, evento, valore)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
