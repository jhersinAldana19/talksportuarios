import { connection } from "next/server";
import { prisma } from "@/lib/prisma";

function diaLima(fecha: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(fecha);
}

/** Día civil en Lima. `connection()` evita que Next.js congele `new Date()` al prerenderizar. */
async function hoyLima() {
  await connection();
  return diaLima(new Date());
}

/** Suma una visita al día de hoy en Lima. La llama el sitio público, una vez por sesión. */
export async function registrarVisitaSitio(pais: string | null) {
  const fecha = await hoyLima();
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
  const mes = (await hoyLima()).slice(0, 7);
  let total = 0;
  let esteMes = 0;
  for (const fila of filas) {
    total += fila.total;
    if (fila.fecha.startsWith(mes)) esteMes += fila.total;
  }
  return { total, esteMes };
}

function diaDesde(iso: string, dias: number) {
  const [anio, mes, dia] = iso.split("-").map(Number);
  return new Date(Date.UTC(anio, mes - 1, dia + dias)).toISOString().slice(0, 10);
}

/** Los últimos 30 días, con cero donde no hubo visitas. */
export async function visitasPorDia() {
  const hoy = await hoyLima();
  const inicio = diaDesde(hoy, -29);
  const filas = await prisma.visitaSitio.findMany({ where: { fecha: { gte: inicio } } });
  const porDia = new Map(filas.map((fila) => [fila.fecha, fila.total]));
  return Array.from({ length: 30 }, (_, indice) => {
    const fecha = diaDesde(inicio, indice);
    return { fecha, total: porDia.get(fecha) ?? 0 };
  });
}

const PAGINAS_FIJAS: Record<string, string> = {
  "/": "Inicio",
  "/talks": "Talks",
  "/noticias": "Noticias",
  "/voces": "Voces del sector",
  "/eventos": "Eventos",
  "/aliados": "Aliados",
  "/contacto": "Contacto",
  "/formacion": "Formación",
  "/terminos": "Términos y condiciones",
  "/politica-de-seguridad": "Política de seguridad",
};

/** Aperturas de cada página, de mayor a menor. */
export async function visitasPorPagina() {
  const filas = await prisma.visitaPagina.findMany();
  const porRuta = new Map<string, number>();
  for (const fila of filas) porRuta.set(fila.ruta, (porRuta.get(fila.ruta) ?? 0) + fila.total);
  const lista = [...porRuta.entries()]
    .map(([ruta, total]) => ({ ruta, total }))
    .sort((a, b) => b.total - a.total || a.ruta.localeCompare(b.ruta, "es"));

  const slugsTalk = lista.flatMap((item) => (item.ruta.startsWith("/talks/") ? [item.ruta.slice("/talks/".length)] : []));
  const slugsNota = lista.flatMap((item) =>
    item.ruta.startsWith("/noticias/") ? [item.ruta.slice("/noticias/".length)] : [],
  );
  const slugsVoz = lista.flatMap((item) =>
    item.ruta.startsWith("/voces/") ? [item.ruta.slice("/voces/".length)] : [],
  );
  const [talks, notas, voces] = await Promise.all([
    slugsTalk.length
      ? prisma.talk.findMany({ where: { slug: { in: slugsTalk } }, select: { slug: true, titulo: true } })
      : [],
    slugsNota.length
      ? prisma.noticia.findMany({ where: { slug: { in: slugsNota } }, select: { slug: true, titulo: true } })
      : [],
    slugsVoz.length
      ? prisma.articulo.findMany({ where: { slug: { in: slugsVoz } }, select: { slug: true, titulo: true } })
      : [],
  ]);
  const tituloTalk = new Map(talks.map((talk) => [talk.slug, talk.titulo]));
  const tituloNota = new Map(notas.map((nota) => [nota.slug, nota.titulo]));
  const tituloVoz = new Map(voces.map((voz) => [voz.slug, voz.titulo]));

  return lista.map((item) => {
    const fija = PAGINAS_FIJAS[item.ruta];
    const titulo =
      fija ??
      (item.ruta.startsWith("/talks/") ? tituloTalk.get(item.ruta.slice("/talks/".length)) : undefined) ??
      (item.ruta.startsWith("/noticias/") ? tituloNota.get(item.ruta.slice("/noticias/".length)) : undefined) ??
      (item.ruta.startsWith("/voces/") ? tituloVoz.get(item.ruta.slice("/voces/".length)) : undefined) ??
      item.ruta;
    return { ...item, titulo };
  });
}

export function rutaPublica(ruta: string) {
  return (
    ruta.startsWith("/") &&
    !ruta.startsWith("//") &&
    ruta.length <= 180 &&
    !ruta.includes("?") &&
    !ruta.includes("#") &&
    !ruta.startsWith("/admin") &&
    !ruta.startsWith("/api")
  );
}

/** Suma una apertura de esa página en el día de hoy. */
export async function registrarVisitaPagina(ruta: string) {
  const fecha = await hoyLima();
  await prisma.visitaPagina.upsert({
    where: { fecha_ruta: { fecha, ruta } },
    create: { fecha, ruta, total: 1 },
    update: { total: { increment: 1 } },
  });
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
