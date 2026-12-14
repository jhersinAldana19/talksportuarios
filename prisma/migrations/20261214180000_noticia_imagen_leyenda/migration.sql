-- Leyenda y texto alternativo de cada foto de una nota.
ALTER TABLE "NoticiaImagen" ADD COLUMN "leyenda" TEXT NOT NULL DEFAULT '';
ALTER TABLE "NoticiaImagen" ADD COLUMN "alt" TEXT NOT NULL DEFAULT '';
