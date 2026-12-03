-- Imágenes de la franja de Noticias, administradas desde el panel.
CREATE TABLE "SlideCarrusel" (
    "id" TEXT NOT NULL,
    "imagenUrl" TEXT NOT NULL,
    "titulo" TEXT,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "noticiaId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "SlideCarrusel_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "SlideCarrusel_activo_orden_idx" ON "SlideCarrusel"("activo", "orden");
CREATE INDEX "SlideCarrusel_noticiaId_idx" ON "SlideCarrusel"("noticiaId");

ALTER TABLE "SlideCarrusel" ADD CONSTRAINT "SlideCarrusel_noticiaId_fkey" FOREIGN KEY ("noticiaId") REFERENCES "Noticia"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- La portada de cada nota publicada pasa a ser una imagen del carrusel, para no dejar la franja vacía.
INSERT INTO "SlideCarrusel" ("id", "imagenUrl", "titulo", "orden", "activo", "noticiaId", "createdAt", "updatedAt")
SELECT DISTINCT ON (n."id")
    'carrusel_' || n."id",
    ni."url",
    NULL,
    0,
    true,
    n."id",
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "Noticia" n
INNER JOIN "NoticiaImagen" ni ON ni."noticiaId" = n."id" AND ni."esPortada" = true
WHERE n."estado" = 'PUBLICADO'
ORDER BY n."id", ni."orden";
