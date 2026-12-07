"use client";

/** Abre el cuadro de impresión con el título del archivo ya puesto. En el destino se elige «Guardar como PDF». */
export function BotonExportarPdf() {
  function exportar() {
    const anterior = document.title;
    const fecha = new Intl.DateTimeFormat("es-PE", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "America/Lima",
    }).format(new Date());
    document.title = `Audiencia Talks Portuarios ${fecha}`;
    const restaurar = () => {
      document.title = anterior;
      window.removeEventListener("afterprint", restaurar);
    };
    window.addEventListener("afterprint", restaurar);
    window.print();
  }

  return (
    <button type="button" className="boton-borde no-imprimir" onClick={exportar}>
      Exportar PDF
    </button>
  );
}
