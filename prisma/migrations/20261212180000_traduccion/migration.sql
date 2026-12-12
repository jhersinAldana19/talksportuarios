-- Vista en inglés de textos publicados en español. No guarda contenido nuevo del panel.
CREATE TABLE "Traduccion" (
    "clave" TEXT NOT NULL,
    "idioma" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Traduccion_pkey" PRIMARY KEY ("clave","idioma")
);
