-- Visitas a la ficha pública de cada Talk. Los registros existentes empiezan en 0.
ALTER TABLE "Talk" ADD COLUMN "visitas" INTEGER NOT NULL DEFAULT 0;
