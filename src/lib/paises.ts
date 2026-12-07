/** Nombre en español y centro del país, para el mapa del panel. */
export const PAISES: Record<string, { nombre: string; lat: number; lon: number }> = {
  PE: { nombre: "Perú", lat: -9.2, lon: -75.0 },
  CL: { nombre: "Chile", lat: -35.7, lon: -71.5 },
  CO: { nombre: "Colombia", lat: 4.6, lon: -74.1 },
  EC: { nombre: "Ecuador", lat: -1.8, lon: -78.2 },
  BO: { nombre: "Bolivia", lat: -16.3, lon: -63.6 },
  AR: { nombre: "Argentina", lat: -38.4, lon: -63.6 },
  BR: { nombre: "Brasil", lat: -14.2, lon: -51.9 },
  UY: { nombre: "Uruguay", lat: -32.5, lon: -55.8 },
  PY: { nombre: "Paraguay", lat: -23.4, lon: -58.4 },
  VE: { nombre: "Venezuela", lat: 6.4, lon: -66.6 },
  MX: { nombre: "México", lat: 23.6, lon: -102.5 },
  PA: { nombre: "Panamá", lat: 8.5, lon: -80.8 },
  CR: { nombre: "Costa Rica", lat: 9.7, lon: -83.8 },
  GT: { nombre: "Guatemala", lat: 15.8, lon: -90.2 },
  US: { nombre: "Estados Unidos", lat: 37.1, lon: -95.7 },
  CA: { nombre: "Canadá", lat: 56.1, lon: -106.3 },
  ES: { nombre: "España", lat: 40.5, lon: -3.7 },
  PT: { nombre: "Portugal", lat: 39.4, lon: -8.2 },
  FR: { nombre: "Francia", lat: 46.2, lon: 2.2 },
  DE: { nombre: "Alemania", lat: 51.2, lon: 10.4 },
  IT: { nombre: "Italia", lat: 41.9, lon: 12.6 },
  GB: { nombre: "Reino Unido", lat: 54.0, lon: -2.5 },
  NL: { nombre: "Países Bajos", lat: 52.1, lon: 5.3 },
  CN: { nombre: "China", lat: 35.9, lon: 104.2 },
  JP: { nombre: "Japón", lat: 36.2, lon: 138.3 },
  KR: { nombre: "Corea del Sur", lat: 35.9, lon: 127.8 },
  IN: { nombre: "India", lat: 20.6, lon: 79.0 },
  AU: { nombre: "Australia", lat: -25.3, lon: 133.8 },
  NZ: { nombre: "Nueva Zelanda", lat: -40.9, lon: 174.9 },
  KZ: { nombre: "Kazajistán", lat: 48.0, lon: 66.9 },
  RU: { nombre: "Rusia", lat: 61.5, lon: 105.3 },
  ZA: { nombre: "Sudáfrica", lat: -30.6, lon: 22.9 },
};

export function nombrePais(codigo: string) {
  return PAISES[codigo]?.nombre ?? codigo;
}
