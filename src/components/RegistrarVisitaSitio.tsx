"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Una visita al sitio por pestaña, y una apertura por cada página de esa pestaña. */
export function RegistrarVisitaSitio() {
  const ruta = usePathname();

  useEffect(() => {
    const clavePagina = `visita-pagina:${ruta}`;
    let sitio = false;
    let pagina = false;
    try {
      if (!sessionStorage.getItem("visita-sitio")) {
        sessionStorage.setItem("visita-sitio", "1");
        sitio = true;
      }
      if (!sessionStorage.getItem(clavePagina)) {
        sessionStorage.setItem(clavePagina, "1");
        pagina = true;
      }
    } catch {
      return;
    }
    if (!sitio && !pagina) return;

    void fetch("/api/visitas/sitio", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sitio, ruta: pagina ? ruta : undefined }),
      keepalive: true,
    });
  }, [ruta]);

  return null;
}
