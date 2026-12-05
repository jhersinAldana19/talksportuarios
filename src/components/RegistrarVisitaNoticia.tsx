"use client";

import { useEffect } from "react";

/** Cuenta una apertura de la ficha /noticias/<slug>. Una vez por pestaña. El listado no cuenta. */
export function RegistrarVisitaNoticia({ slug }: { slug: string }) {
  useEffect(() => {
    const clave = `visita-noticia:${slug}`;
    try {
      if (sessionStorage.getItem(clave)) return;
      sessionStorage.setItem(clave, "1");
    } catch {
      return;
    }

    void fetch("/api/visitas/noticia", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ slug }),
      keepalive: true,
    });
  }, [slug]);

  return null;
}
