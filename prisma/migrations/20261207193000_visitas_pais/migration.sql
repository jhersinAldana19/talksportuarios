-- País de la visita. No guarda la dirección IP.
CREATE TABLE "VisitaPais" (
    "fecha" TEXT NOT NULL,
    "pais" TEXT NOT NULL,
    "total" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "VisitaPais_pkey" PRIMARY KEY ("fecha","pais")
);
