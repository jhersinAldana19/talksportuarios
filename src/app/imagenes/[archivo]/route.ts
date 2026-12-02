import { obtenerImagen } from "@/services/imagenes";

// Sirve las imágenes subidas desde el panel (guardadas en la BD).
// Cada subida tiene un id nuevo, así que el contenido de una URL nunca cambia:
// el navegador y Cloudflare pueden guardarla en caché para siempre ("immutable").
export async function GET(_request: Request, { params }: { params: Promise<{ archivo: string }> }) {
  const { archivo } = await params;
  const id = /^([a-z0-9]{20,40})\.webp$/.exec(archivo)?.[1];
  const imagen = id ? await obtenerImagen(id) : null;
  if (!imagen) return new Response("Imagen no encontrada", { status: 404 });

  return new Response(new Uint8Array(imagen.datos), {
    headers: {
      "Content-Type": imagen.tipo,
      "Content-Length": String(imagen.datos.length),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
