-- Anche le operazioni sugli accessi restano nel registro (mai il token).
ALTER TABLE modifiche MODIFY COLUMN entita
  ENUM('fuoco','parente','luogo','traduzione','segnalazione','redattore') NOT NULL;
