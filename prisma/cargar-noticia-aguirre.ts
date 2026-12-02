/**
 * Carga la primera nota (visita al BAP Aguirre) con sus fotos en la base.
 * Idempotente: si el slug ya existe, no hace nada.
 * Uso: npx tsx --env-file=.env prisma/cargar-noticia-aguirre.ts
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import sharp from "sharp";

const SLUG = "experiencia-a-bordo-bap-aguirre";
const CARPETA = path.join(process.cwd(), "contenido", "experiencia-a-bordo-2026-11-29");

const FOTOS = [
  { archivo: "IMG_5223.jpg", esPortada: true },
  { archivo: "IMG_4944.jpg", esPortada: false },
  { archivo: "IMG_4967.jpg", esPortada: false },
  { archivo: "IMG_5061.jpg", esPortada: false },
  { archivo: "IMG_5069.jpg", esPortada: false },
  { archivo: "IMG_5083.jpg", esPortada: false },
  { archivo: "IMG_5193.jpg", esPortada: false },
];

const CONTENIDO = `Talks Portuarios realizó una nueva visita a la Base Naval del Perú. En una nueva edición de Experiencia a bordo, 23 jóvenes visitaron la Base Naval del Perú el domingo 29 de noviembre de 2026, donde tuvieron la oportunidad de conocer sus instalaciones y subir a bordo del BAP Aguirre, acercándose de manera directa al ámbito marítimo y naval del país.

Agradecemos a la Marina de Guerra del Perú por recibirnos nuevamente y, especialmente, al Cmdte. Luis Real Figueroa por su apoyo y las gestiones que hicieron posible esta experiencia.

Asimismo, expresamos nuestro agradecimiento a Ismael Malasquez Ramírez por el registro fotográfico de la jornada y a todos los participantes que formaron parte de esta actividad.

En Talks Portuarios, seguimos promoviendo espacios de acercamiento al sector marítimo-portuario, conectando a estudiantes y profesionales con experiencias que enriquecen sus conocimientos.`;

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("Falta DATABASE_URL");
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString, max: 1 }) });

  const ya = await prisma.noticia.findUnique({ where: { slug: SLUG }, select: { id: true } });
  if (ya) {
    console.log("La nota ya está cargada.");
    await prisma.$disconnect();
    return;
  }

  const imagenes = [];
  for (const [orden, foto] of FOTOS.entries()) {
    const entrada = await readFile(path.join(CARPETA, foto.archivo));
    const { data, info } = await sharp(entrada)
      .rotate()
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
    const fila = await prisma.imagen.create({
      data: {
        tipo: "image/webp",
        datos: new Uint8Array(data),
        ancho: info.width,
        alto: info.height,
        bytes: data.length,
      },
      select: { id: true },
    });
    imagenes.push({ url: `/imagenes/${fila.id}.webp`, orden, esPortada: foto.esPortada });
  }

  await prisma.noticia.create({
    data: {
      slug: SLUG,
      titulo: "Talks Portuarios realizó una nueva visita a la Base Naval del Perú",
      extracto:
        "El 29 de noviembre de 2026, 23 jóvenes visitaron la Base Naval del Perú y subieron a bordo del BAP Aguirre.",
      contenido: CONTENIDO,
      fechaPublicacion: new Date("2026-11-29T12:00:00-05:00"),
      autor: "Talks Portuarios",
      estado: "PUBLICADO",
      patrocinado: false,
      imagenes: { create: imagenes },
    },
  });

  console.log(`Nota publicada con ${imagenes.length} fotos.`);
  await prisma.$disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
