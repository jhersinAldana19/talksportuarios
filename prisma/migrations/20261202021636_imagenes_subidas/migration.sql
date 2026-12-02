-- AlterTable
ALTER TABLE "ConfiguracionSitio" ADD COLUMN     "logoContrasteUrl" TEXT;

-- CreateTable
CREATE TABLE "Imagen" (
    "id" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "datos" BYTEA NOT NULL,
    "ancho" INTEGER NOT NULL,
    "alto" INTEGER NOT NULL,
    "bytes" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Imagen_pkey" PRIMARY KEY ("id")
);
