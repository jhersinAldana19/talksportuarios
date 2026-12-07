-- Aperturas de cada página pública, una por sesión y por dirección.
CREATE TABLE "VisitaPagina" (
    "fecha" TEXT NOT NULL,
    "ruta" TEXT NOT NULL,
    "total" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "VisitaPagina_pkey" PRIMARY KEY ("fecha","ruta")
);
