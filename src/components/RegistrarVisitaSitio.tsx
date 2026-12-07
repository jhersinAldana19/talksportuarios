"use client";

import { useEffect } from "react";

/** Una visita al sitio por pestaña. No suma cada página ni la recarga. */
export function RegistrarVisitaSitio() {
  useEffect(() => {
    const clave = "visita-sitio";
    try {
      if (sessionStorage.getItem(clave)) return;
      sessionStorage.setItem(clave, "1");
    } catch {
      return;
    }

    void fetch("/api/visitas/sitio", { method: "POST", keepalive: true });
  }, []);

  return null;
}
