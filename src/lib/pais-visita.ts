function ipCliente(solicitud: Request) {
  const reenviada = solicitud.headers.get("x-forwarded-for");
  const candidato = (reenviada?.split(",")[0] ?? solicitud.headers.get("x-real-ip") ?? "").trim();
  return candidato.replace(/^::ffff:/, "");
}

function esPrivada(ip: string) {
  if (!ip || ip === "::1" || ip.startsWith("127.") || ip.startsWith("10.") || ip.startsWith("192.168.")) return true;
  const partes = ip.split(".").map(Number);
  return partes[0] === 172 && partes[1] >= 16 && partes[1] <= 31;
}

/** Código de país de la conexión. Null si es la red local o no se pudo saber. No guarda la IP. */
export async function paisDeSolicitud(solicitud: Request): Promise<string | null> {
  const cabecera =
    solicitud.headers.get("cf-ipcountry") ?? solicitud.headers.get("x-vercel-ip-country");
  if (cabecera && /^[A-Za-z]{2}$/.test(cabecera) && cabecera !== "XX" && cabecera !== "T1") {
    return cabecera.toUpperCase();
  }

  const ip = ipCliente(solicitud);
  if (esPrivada(ip)) return null;

  const control = new AbortController();
  const limite = setTimeout(() => control.abort(), 1200);
  try {
    const respuesta = await fetch(`https://get.geojs.io/v1/ip/country/${encodeURIComponent(ip)}`, {
      signal: control.signal,
    });
    const codigo = (await respuesta.text()).trim().toUpperCase();
    return /^[A-Z]{2}$/.test(codigo) ? codigo : null;
  } catch {
    return null;
  } finally {
    clearTimeout(limite);
  }
}
