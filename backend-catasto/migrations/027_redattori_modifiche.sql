-- Accesso personale della redazione e registro delle modifiche (pannello /admin).
--
-- `redattori`: un token casuale per persona, qui solo il suo SHA-256. I
-- redattori si revocano (`attivo` = 0) e non si cancellano: il registro li cita.
--
-- `modifiche`: registro in sola aggiunta di chi ha cambiato cosa, con il valore
-- prima e dopo. `chiave` identifica la riga nella tabella di `entita`
-- (ID_Fuochi, parenti.ID, id_registrazione, id della segnalazione). Si legge
-- ordinando per created_at e poi id: su TiDB gli id possono non seguire il tempo.

CREATE TABLE IF NOT EXISTS redattori (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome       VARCHAR(100) NOT NULL,
  token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  attivo     TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_redattori_token (token_hash)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS modifiche (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  entita          ENUM('fuoco','parente','luogo','traduzione','segnalazione') NOT NULL,
  chiave          VARCHAR(330) NOT NULL,
  etichetta       VARCHAR(255) NULL,
  campo           VARCHAR(64) NOT NULL,
  valore_prima    TEXT NULL,
  valore_dopo     TEXT NULL,
  motivo          VARCHAR(500) NULL,
  origine         ENUM('pannello','email','migrazione') NOT NULL,
  id_segnalazione INT UNSIGNED NULL,
  id_redattore    INT UNSIGNED NULL,
  annulla_id      INT UNSIGNED NULL,
  created_at      TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_modifiche_annulla (annulla_id),
  KEY idx_modifiche_entita (entita, chiave, campo),
  KEY idx_modifiche_segnalazione (id_segnalazione),
  KEY idx_modifiche_redattore (id_redattore),
  CONSTRAINT fk_modifiche_segnalazione FOREIGN KEY (id_segnalazione) REFERENCES segnalazioni (id),
  CONSTRAINT fk_modifiche_redattore FOREIGN KEY (id_redattore) REFERENCES redattori (id),
  CONSTRAINT fk_modifiche_annulla FOREIGN KEY (annulla_id) REFERENCES modifiche (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Le quattro correzioni già fatte con le migrazioni 025 e 026, con la data in
-- cui sono state applicate. Solo se il nome corretto c'è davvero, e una volta sola. La collation
-- è esplicita perché quella delle tabelle cambia da un database all'altro.
INSERT INTO modifiche (entita, chiave, etichetta, campo, valore_prima, valore_dopo, motivo, origine, id_segnalazione, created_at)
SELECT 'fuoco', c.id, c.dopo, 'nome', c.prima, c.dopo, c.motivo, 'migrazione',
       (SELECT MIN(s.id) FROM segnalazioni s
         WHERE c.id = 55915 AND s.id_fuoco = 55915 AND s.campo = 'nome' AND s.stato = 'accettata'),
       m.applied_at
  FROM (
    SELECT 7696 AS id, 'FILIPPO BRUNELLESC' AS prima, 'FILIPPO BRUNELLESCO' AS dopo,
           '025_nomi_tagliati_brunellesco.sql' AS migrazione, 'Nome tagliato nella fonte digitale' AS motivo
    UNION ALL SELECT 8232, 'BRUNELLESC ALDEROTTO BRUNELLESCHI', 'BRUNELLESCO ALDEROTTO BRUNELLESCHI',
           '025_nomi_tagliati_brunellesco.sql', 'Nome tagliato nella fonte digitale'
    UNION ALL SELECT 8242, 'TOMMASO BRUNELLESC', 'TOMMASO BRUNELLESCO',
           '025_nomi_tagliati_brunellesco.sql', 'Nome tagliato nella fonte digitale'
    UNION ALL SELECT 55915, 'GIOVANNI RUTELLINI', 'GIOVANNI ANTELLINI',
           '026_nome_giovanni_antellini.sql', 'Segnalazione di un utente'
  ) c
  JOIN schema_migrations m ON m.name = c.migrazione COLLATE utf8mb4_bin
  JOIN fuochi f ON f.ID_Fuochi = c.id AND TRIM(f.Nome_Fuoco) = c.dopo COLLATE utf8mb4_bin
 WHERE NOT EXISTS (
   SELECT 1 FROM modifiche x WHERE x.entita = 'fuoco' AND x.chiave = c.id AND x.campo = 'nome' AND x.origine = 'migrazione'
 );
