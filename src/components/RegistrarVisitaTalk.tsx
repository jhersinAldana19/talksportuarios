"use client";

import { useEffect } from "react";

/** Cuenta una apertura de la ficha pública. Una vez por pestaña, para no sumar la recarga. */
export function RegistrarVisitaTalk({ slug }: { slug: string }) {
  useEffect(() => {
    const clave = `visita-talk:${slug}`;
    try {
      if (sessionStorage.getItem(clave)) return;
      sessionStorage.setItem(clave, "1");
    } catch {
      return;
    }

    void fetch("/api/visitas/talk", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ slug }),
      keepalive: true,
    });
  }, [slug]);

  return null;
}
