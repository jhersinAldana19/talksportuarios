import { createHash } from "node:crypto";
import { cacheLife, cacheTag } from "next/cache";
import { ui } from "@/i18n/interfaz";
import { idiomaDe, type Idioma } from "@/lib/idioma";
import {
  SUBTITULO_HERO_OFICIAL,
  TITULO_HERO_NOTICIAS,
  TITULO_HERO_OFICIAL,
} from "@/lib/marca";
import { prisma } from "@/lib/prisma";
import { SITIO } from "@/lib/sitio";

// Frases fijas del sitio. Si el panel guardó exactamente una de estas, el inglés
// es el de la interfaz y no hace falta llamar al traductor.
const FRASES: Record<string, string> = {
  [TITULO_HERO_OFICIAL]: ui("en").heroTitulo,
  [SUBTITULO_HERO_OFICIAL]: ui("en").heroSubtitulo,
  [TITULO_HERO_NOTICIAS]: ui("en").noticias,
  [SITIO.descripcion]: ui("en").descripcionSitio,
  "Inscribirme": ui("en").inscribirme,
  "Ver Talk": "Watch the talk",
  "Ver aliado": "See the partner",
  "Ver cursos": "See courses",
  "Ver más": ui("en").verMas,
  "Destacado": ui("en").destacados,
  "Contenido patrocinado": ui("en").contenidoPatrocinado,
  "Formación con Sarmiento Academia": "Training with Sarmiento Academia",
  "Escribe tu nombre.": "Enter your name.",
  "El correo no es válido.": "The email is not valid.",
  "El mensaje tiene que contar algo, en menos de 4.000 caracteres.":
    "The message needs to say something, in under 4,000 characters.",
  "Elige un motivo.": "Choose a subject.",
  "El teléfono no es válido.": "The phone number is not valid.",
};

function traducible(texto: string) {
  const limpio = texto.trim();
  if (limpio.length < 2) return false;
  if (/^https?:\/\//i.test(limpio)) return false;
  if (/^\+?[\d\s().-]+$/.test(limpio)) return false;
  return /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(limpio);
}

function trozos(texto: string) {
  const max = 420;
  if (texto.length <= max) return [texto];
  const partes: string[] = [];
  let resto = texto;
  while (resto.length > max) {
    let corte = resto.lastIndexOf(". ", max);
    if (corte < max * 0.4) corte = resto.lastIndexOf(" ", max);
    if (corte < 20) corte = max;
    partes.push(resto.slice(0, corte + 1).trim());
    resto = resto.slice(corte + 1).trim();
  }
  if (resto) partes.push(resto);
  return partes;
}

async function pedirTrozo(q: string): Promise<string | null> {
  const url = new URL("https://api.mymemory.translated.net/get");
  url.searchParams.set("q", q);
  url.searchParams.set("langpair", "es|en");
  const correo = process.env.MYMEMORY_EMAIL?.trim();
  if (correo) url.searchParams.set("de", correo);
  const respuesta = await fetch(url, { signal: AbortSignal.timeout(12000) });
  if (!respuesta.ok) return null;
  const datos = (await respuesta.json()) as {
    quotaFinished?: boolean;
    responseData?: { translatedText?: string };
  };
  const texto = datos.responseData?.translatedText;
  if (datos.quotaFinished || typeof texto !== "string") return null;
  if (/MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID/i.test(texto)) return null;
  return texto;
}

const MARCA = "Talks Portuarios";
const MARCA_TOKEN = "TALKSPORTUARIOS";

function protegerMarca(texto: string) {
  return texto.replaceAll(MARCA, MARCA_TOKEN);
}

function restaurarMarca(texto: string) {
  return texto.replaceAll(MARCA_TOKEN, MARCA);
}

async function traducirConApi(texto: string): Promise<string | null> {
  const partes = trozos(protegerMarca(texto));
  const salidas: string[] = [];
  for (const parte of partes) {
    const traducida = await pedirTrozo(parte);
    if (!traducida) return null;
    salidas.push(traducida);
  }
  return restaurarMarca(salidas.join(" "));
}

function claveDe(texto: string) {
  return createHash("sha256").update(texto).digest("hex");
}

async function traducirEn(texto: string): Promise<string> {
  return traducirEnVersion(texto, "v2");
}

async function traducirEnVersion(texto: string, version: string): Promise<string> {
  "use cache";
  cacheLife("hours");
  cacheTag("traducciones", version);

  const conocida = FRASES[texto];
  if (conocida) return conocida;

  const clave = claveDe(texto);
  let fila: { texto: string } | null = null;
  try {
    fila = await prisma.traduccion.findUnique({
      where: { clave_idioma: { clave, idioma: "en" } },
    });
  } catch {
    fila = null;
  }
  if (fila) return fila.texto;

  let traducido: string | null = null;
  try {
    traducido = await traducirConApi(texto);
  } catch {
    traducido = null;
  }
  if (!traducido) return texto;

  try {
    await prisma.traduccion.upsert({
      where: { clave_idioma: { clave, idioma: "en" } },
      create: { clave, idioma: "en", texto: traducido },
      update: { texto: traducido },
    });
  } catch {
    // Si la tabla aún no está en esta base, la página igual muestra el inglés de esta respuesta.
  }
  return traducido;
}

/**
 * Texto publicado en español, visto en el idioma del visitante.
 * En inglés se usa una frase fija o una traducción guardada. Si el servicio
 * no responde, se deja el español para no tumbar la página.
 */
export async function traducirTexto(idioma: Idioma, texto: string): Promise<string> {
  if (idioma !== "en" || !traducible(texto)) return texto;
  const conocida = FRASES[texto];
  if (conocida) return conocida;
  return traducirEn(texto);
}

export async function traducirCampos<T extends object>(item: T, idioma: Idioma, campos: (keyof T)[]): Promise<T> {
  if (idioma !== "en") return item;
  const copia = { ...item };
  await Promise.all(
    campos.map(async (campo) => {
      const valor = copia[campo];
      if (typeof valor === "string") {
        (copia as Record<string, unknown>)[campo as string] = await traducirTexto(idioma, valor);
      }
    }),
  );
  return copia;
}

export function idiomaDeParams(valor: string) {
  return idiomaDe(valor);
}
