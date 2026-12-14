import "server-only";
import sanitizeHtml from "sanitize-html";

function hrefPermitido(href: string) {
  return /^https?:\/\//i.test(href) || /^mailto:/i.test(href) || /^\/(?!\/)/.test(href);
}

function srcPermitido(src: string) {
  return /^\/imagenes\/[a-z0-9]{20,40}\.webp$/.test(src) || /^\/voces\/[a-z0-9][a-z0-9-]*\.webp$/.test(src);
}

/** Deja solo el HTML que el artículo público sabe mostrar. */
export function sanitizarHtmlArticulo(html: string) {
  return sanitizeHtml(html, {
    enforceHtmlBoundary: false,
    parseStyleAttributes: false,
    allowedTags: ["p", "br", "h2", "h3", "strong", "em", "u", "a", "ul", "ol", "li", "blockquote", "img"],
    allowedAttributes: {
      a: ["href", "rel", "target"],
      img: ["src", "alt"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowProtocolRelative: false,
    transformTags: {
      b: "strong",
      i: "em",
      h1: "h2",
      a: (_etiqueta, atributos) => {
        const href = atributos.href ?? "";
        return {
          tagName: "a",
          attribs: {
            href: hrefPermitido(href) ? href : "",
            rel: "noopener noreferrer",
            target: "_blank",
          },
        };
      },
    },
    exclusiveFilter(frame) {
      if (frame.tag === "img") return !srcPermitido(frame.attribs.src ?? "");
      if (frame.tag === "a" && !hrefPermitido(frame.attribs.href ?? "")) return "excludeTag";
      return false;
    },
  }).trim();
}
