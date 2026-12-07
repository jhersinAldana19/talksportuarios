"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { ANALITICA } from "@/lib/sitio";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** Mide las páginas públicas. No va en el panel: las visitas del equipo no cuentan como público. */
export function Analitica() {
  const ruta = usePathname();
  const primera = useRef(true);

  useEffect(() => {
    if (primera.current) {
      primera.current = false;
      return;
    }
    window.gtag?.("event", "page_view", { page_path: ruta });
  }, [ruta]);

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${ANALITICA}`} strategy="afterInteractive" />
      <Script id="analitica" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${ANALITICA}');`}
      </Script>
    </>
  );
}
