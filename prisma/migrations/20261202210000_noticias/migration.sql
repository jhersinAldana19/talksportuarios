-- Noticias editables desde el panel, con fotos en la tabla Imagen.
CREATE TABLE "Noticia" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "extracto" TEXT,
    "contenido" TEXT NOT NULL,
    "fechaPublicacion" TIMESTAMP(3) NOT NULL,
    "autor" TEXT NOT NULL DEFAULT 'Talks Portuarios',
    "estado" "Estado" NOT NULL DEFAULT 'BORRADOR',
    "patrocinado" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Noticia_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Noticia_slug_key" ON "Noticia"("slug");
CREATE INDEX "Noticia_estado_fechaPublicacion_idx" ON "Noticia"("estado", "fechaPublicacion");

CREATE TABLE "NoticiaImagen" (
    "id" TEXT NOT NULL,
    "noticiaId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "esPortada" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "NoticiaImagen_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "NoticiaImagen_noticiaId_orden_idx" ON "NoticiaImagen"("noticiaId", "orden");

ALTER TABLE "NoticiaImagen" ADD CONSTRAINT "NoticiaImagen_noticiaId_fkey" FOREIGN KEY ("noticiaId") REFERENCES "Noticia"("id") ON DELETE CASCADE ON UPDATE CASCADE;
