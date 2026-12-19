import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Servidor autónomo para la imagen Docker de la VPS (ver deploy/README-VPS.md).
  output: "standalone",
  cacheComponents: true,
  // Apagado a propósito: con `true`, Next precarga una sola plantilla por ruta y la
  // comparte entre todas las fichas (/noticias/[slug], /talks/[slug]...). En producción
  // eso hizo que al hacer clic en una noticia nueva se viera el contenido de otra hasta
  // recargar. Con `false` cada enlace precarga su propia página. No lo vuelvas a activar
  // sin probar la navegación entre fichas con una nota creada después del build.
  partialPrefetching: false,
  experimental: {
    // Subida de imágenes desde el panel (hero y logos, hasta 10 MB cada una).
    // Por defecto Next corta los formularios a 1 MB, y a 10 MB si pasan por proxy.ts (/admin).
    serverActions: { bodySizeLimit: "12mb" },
    proxyClientMaxBodySize: "12mb",
  },
  images: {
    // Miniaturas de YouTube (los videos no se alojan, solo se incrustan).
    remotePatterns: [new URL("https://i.ytimg.com/vi/**")],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
