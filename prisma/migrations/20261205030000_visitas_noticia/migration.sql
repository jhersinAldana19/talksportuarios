-- Visitas a la ficha pública de cada noticia. El listado /noticias no cuenta.
ALTER TABLE "Noticia" ADD COLUMN "visitas" INTEGER NOT NULL DEFAULT 0;
