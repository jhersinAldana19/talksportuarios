import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// En desarrollo Next.js recarga los módulos en cada cambio; guardamos el cliente
// en globalThis para no abrir un pool de conexiones nuevo en cada recarga.
// La clave incluye una revisión: si se añade un modelo (p. ej. Destacado) y el
// proceso sigue vivo, hay que cambiarla o reiniciar `npm run dev` para no
// reutilizar un PrismaClient viejo sin ese modelo.
const globalParaPrisma = globalThis as unknown as {
  prismaTalks?: PrismaClient;
  prismaTalksRev?: string;
};
const PRISMA_REV = "pool-8";

function crearCliente() {
  // En Vercel/serverless preferir el pooler; en local basta DATABASE_URL.
  const connectionString = process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("Falta DATABASE_URL_POOLED o DATABASE_URL");
  }
  // El build abre varios workers: una conexión por worker para no pasar el tope
  // del pooler. En el servidor (y en local) el inicio pide varias lecturas a la
  // vez; con una sola, Next en desarrollo las toma por un bloqueo y corta la página.
  const enBuild = process.env.NEXT_PHASE === "phase-production-build";
  const adapter = new PrismaPg({ connectionString, max: enBuild ? 1 : 8 });
  return new PrismaClient({ adapter });
}

if (globalParaPrisma.prismaTalks && globalParaPrisma.prismaTalksRev !== PRISMA_REV) {
  void globalParaPrisma.prismaTalks.$disconnect();
}

export const prisma =
  globalParaPrisma.prismaTalksRev === PRISMA_REV && globalParaPrisma.prismaTalks
    ? globalParaPrisma.prismaTalks
    : crearCliente();

if (process.env.NODE_ENV !== "production") {
  globalParaPrisma.prismaTalks = prisma;
  globalParaPrisma.prismaTalksRev = PRISMA_REV;
}
