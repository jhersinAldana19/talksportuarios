import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Servidor autónomo para la imagen Docker de la VPS (ver deploy/README-VPS.md).
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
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
