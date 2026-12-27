-- Ruolo del redattore: `admin` gestisce anche gli accessi e il sistema.
-- Chi c'è già resta `base`: il primo admin si nomina con `db:redattore ruolo`.
ALTER TABLE redattori ADD COLUMN ruolo ENUM('base','admin') NOT NULL DEFAULT 'base';
