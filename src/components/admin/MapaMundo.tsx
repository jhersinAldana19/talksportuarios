"use client";

import { useEffect, useRef } from "react";

type Charts = {
  charts: {
    load: (version: string, opciones: { packages: string[]; language?: string }) => void;
    setOnLoadCallback: (dibujo: () => void) => void;
  };
  visualization: {
    arrayToDataTable: (filas: (string | number)[][]) => unknown;
    GeoChart: new (nodo: HTMLElement) => { draw: (datos: unknown, opciones: object) => void };
  };
};

declare global {
  interface Window {
    google?: Charts;
  }
}

/** Mapa real de países (GeoChart). El magenta marca desde dónde entraron. */
export function MapaMundo({ paises }: { paises: { codigo: string; total: number }[] }) {
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelado = false;

    function dibujar() {
      const google = window.google;
      const nodo = caja.current;
      if (!google?.visualization || !nodo || cancelado) return;
      const filas: (string | number)[][] = [["País", "Visitas"], ...paises.map((pais) => [pais.codigo, pais.total])];
      const oscuro = document.documentElement.classList.contains("dark");
      new google.visualization.GeoChart(nodo).draw(google.visualization.arrayToDataTable(filas), {
        displayMode: "regions",
        resolution: "countries",
        colorAxis: { colors: ["#F4C5D4", "#DB165A"] },
        datalessRegionColor: oscuro ? "#3a3d6e" : "#E4E4EE",
        backgroundColor: "transparent",
        legend: "none",
        keepAspectRatio: true,
      });
    }

    function cargar() {
      const google = window.google;
      if (!google) return;
      google.charts.load("current", { packages: ["geochart"], language: "es" });
      google.charts.setOnLoadCallback(() => {
        if (!cancelado) dibujar();
      });
    }

    if (window.google?.charts) cargar();
    else {
      const script = document.createElement("script");
      script.src = "https://www.gstatic.com/charts/loader.js";
      script.async = true;
      script.onload = cargar;
      document.head.appendChild(script);
    }

    window.addEventListener("resize", dibujar);
    window.addEventListener("beforeprint", dibujar);
    return () => {
      cancelado = true;
      window.removeEventListener("resize", dibujar);
      window.removeEventListener("beforeprint", dibujar);
    };
  }, [paises]);

  return <div ref={caja} className="audiencia-geochart" />;
}
