import { connection } from "next/server";
import { auth } from "@/auth";
import { guardarImagenSubida } from "@/services/imagenes";

export async function POST(solicitud: Request) {
  await connection();
  const sesion = await auth();
  if (!sesion?.user?.id) {
    return Response.json({ error: "Tu sesión venció. Vuelve a entrar." }, { status: 401 });
  }

  const formulario = await solicitud.formData();
  const archivo = formulario.get("archivo");
  if (!(archivo instanceof File)) {
    return Response.json({ error: "Elige una imagen." }, { status: 400 });
  }

  const subida = await guardarImagenSubida(archivo, "cuerpo");
  if (!subida.ok) return Response.json({ error: subida.error }, { status: 400 });
  return Response.json({ url: subida.url });
}
