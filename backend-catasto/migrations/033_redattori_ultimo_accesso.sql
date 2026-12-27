-- Ultima volta che il redattore ha usato il pannello, con qualche minuto di scarto.
ALTER TABLE redattori ADD COLUMN ultimo_accesso TIMESTAMP NULL DEFAULT NULL;
