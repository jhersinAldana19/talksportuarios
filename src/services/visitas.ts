import { prisma } from "@/lib/prisma";

function diaLima(fecha = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(fecha);
}

/** Suma una visita al día de hoy en Lima. La llama el sitio público, una vez por sesión. */
export async function registrarVisitaSitio(pais: string | null) {
  const fecha = diaLima();
  await prisma.visitaSitio.upsert({
    where: { fecha },
    create: { fecha, total: 1 },
    update: { total: { increment: 1 } },
  });
  if (!pais) return;
  await prisma.visitaPais.upsert({
    where: { fecha_pais: { fecha, pais } },
    create: { fecha, pais, total: 1 },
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

/** Visitas agrupadas por país, de mayor a menor. */
export async function visitasPorPais() {
  const filas = await prisma.visitaPais.findMany();
  const porPais = new Map<string, number>();
  for (const fila of filas) porPais.set(fila.pais, (porPais.get(fila.pais) ?? 0) + fila.total);
  return [...porPais.entries()]
    .map(([codigo, total]) => ({ codigo, total }))
    .sort((a, b) => b.total - a.total || a.codigo.localeCompare(b.codigo));
}
