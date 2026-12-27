-- Decisioni prese prima della colonna: la data migliore è l'ultimo cambiamento.
UPDATE segnalazioni SET decisa_at = updated_at, updated_at = updated_at
 WHERE stato IN ('accettata','respinta') AND decisa_at IS NULL;
