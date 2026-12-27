-- Quando la segnalazione è stata accettata o respinta. `updated_at` non basta:
-- cambia anche quando si scrive una nota o si cancellano i dati personali.
ALTER TABLE segnalazioni ADD COLUMN decisa_at TIMESTAMP NULL DEFAULT NULL;
