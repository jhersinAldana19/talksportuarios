import { prisma } from "@/lib/prisma";

function diaLima(fecha = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(fecha);
}

/** Suma una visita al día de hoy en Lima. La llama el sitio público, una vez por sesión. */
export async function registrarVisitaSitio() {
  const fecha = diaLima();
  await prisma.visitaSitio.upsert({
    where: { fecha },
    create: { fecha, total: 1 },
    update: { total: { increment: 1 } },
  });
}

/** Total histórico y lo acumulado en el mes en curso (Lima). */
export async function resumenVisitasSitio() {
  const filas = await prisma.visitaSitio.findMany();
  const mes = diaLima().slice(0, 7);
  let total = 0;
  let esteMes = 0;
  for (const fila of filas) {
    total += fila.total;
    if (fila.fecha.startsWith(mes)) esteMes += fila.total;
  }
  return { total, esteMes };
}
