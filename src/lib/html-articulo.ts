export type BloqueArticulo =
  | { tipo: "parrafo"; texto: string }
  | { tipo: "titulo"; texto: string }
  | { tipo: "lista"; items: string[] }
  | { tipo: "pasos"; items: string[] };

const RUTA_IMAGEN = /\/imagenes\/[a-z0-9]{20,40}\.webp/g;

export function esHtml(contenido: string) {
  return /<(p|h2|h3|ul|ol|img|blockquote)\b/i.test(contenido);
}

export function escaparHtml(texto: string) {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function decodificar(texto: string) {
  return texto
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function parrafos(texto: string) {
  return texto
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** El texto antiguo del panel: párrafo, subtítulo (##), lista (- ) o pasos (1. ). */
export function bloquesDe(texto: string): BloqueArticulo[] {
  return parrafos(texto).map((parte) => {
    if (parte.startsWith("## ")) return { tipo: "titulo", texto: parte.replace(/^##\s+/, "").trim() };
    const lineas = parte
      .split("\n")
      .map((linea) => linea.trim())
      .filter(Boolean);
    if (lineas.length > 0 && lineas.every((linea) => linea.startsWith("- "))) {
      return { tipo: "lista", items: lineas.map((linea) => linea.slice(2).trim()) };
    }
    if (lineas.length > 1 && lineas.every((linea) => /^\d+\.\s/.test(linea))) {
      return { tipo: "pasos", items: lineas.map((linea) => linea.replace(/^\d+\.\s/, "").trim()) };
    }
    return { tipo: "parrafo", texto: lineas.join(" ") };
  });
}

/** Pasa el texto antiguo (## y listas) al HTML que usa el editor. */
export function htmlDeTextoPlano(texto: string) {
  const limpio = texto.trim();
  if (!limpio) return "";
  if (esHtml(limpio)) return limpio;
  return bloquesDe(limpio)
    .map((bloque) => {
      if (bloque.tipo === "titulo") return `<h2>${escaparHtml(bloque.texto)}</h2>`;
      if (bloque.tipo === "lista") {
        return `<ul>${bloque.items.map((item) => `<li><p>${escaparHtml(item)}</p></li>`).join("")}</ul>`;
      }
      if (bloque.tipo === "pasos") {
        return `<ol>${bloque.items.map((item) => `<li><p>${escaparHtml(item)}</p></li>`).join("")}</ol>`;
      }
      return `<p>${escaparHtml(bloque.texto)}</p>`;
    })
    .join("");
}

export function textoPlanoDe(contenido: string) {
  if (!esHtml(contenido)) {
    return bloquesDe(contenido)
      .map((bloque) => {
        if (bloque.tipo === "titulo") return bloque.texto;
        if (bloque.tipo === "lista" || bloque.tipo === "pasos") return bloque.items.join("\n");
        return bloque.texto;
      })
      .join("\n\n")
      .trim();
  }
  return decodificar(
    contenido
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|h2|h3|li|blockquote)>/gi, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/\n{3,}/g, "\n\n"),
  )
    .replace(/[ \t]+\n/g, "\n")
    .trim();
}

export function primerParrafoDe(contenido: string) {
  if (!esHtml(contenido)) {
    const primero = bloquesDe(contenido).find((bloque) => bloque.tipo === "parrafo");
    return primero && primero.tipo === "parrafo" ? primero.texto : "";
  }
  const parrafo = contenido.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  return textoPlanoDe(parrafo?.[1] ?? contenido);
}

export function urlsDeContenido(contenido: string) {
  return [...new Set(contenido.match(RUTA_IMAGEN) ?? [])];
}

export function partesDeHtml(html: string) {
  const partes: string[] = [];
  for (const coincidencia of html.matchAll(/>([^<]+)</g)) {
    const texto = decodificar(coincidencia[1] ?? "").trim();
    if (texto) partes.push(texto);
  }
  return partes;
}

export function aplicarPartesHtml(html: string, partes: string[]) {
  let indice = 0;
  return html.replace(/>([^<]+)</g, (todo, interior: string) => {
    if (!interior.trim()) return todo;
    const nuevo = escaparHtml(partes[indice++] ?? decodificar(interior).trim());
    return `>${nuevo}<`;
  });
}
