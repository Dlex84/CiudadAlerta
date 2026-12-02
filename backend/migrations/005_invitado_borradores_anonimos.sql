-- Soporte para modo invitado, borradores y reportes anónimos

-- 1. Permitir reportes sin usuario registrado (anónimos)
ALTER TABLE reports
  ALTER COLUMN created_by DROP NOT NULL,
  ADD COLUMN is_anonymous boolean NOT NULL DEFAULT false,
  ADD COLUMN contact_note text;

-- 2. Ampliar los estados permitidos para incluir 'borrador'
ALTER TABLE reports
  DROP CONSTRAINT IF EXISTS reports_status_check;

ALTER TABLE reports
  ADD CONSTRAINT reports_status_check
  CHECK (status IN ('borrador', 'reportado', 'validado', 'en_revision', 'en_proceso', 'resuelto', 'rechazado'));