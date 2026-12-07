-- Visitas al sitio público, una por sesión, agrupadas por día (America/Lima).
CREATE TABLE "VisitaSitio" (
    "fecha" TEXT NOT NULL,
    "total" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "VisitaSitio_pkey" PRIMARY KEY ("fecha")
);
