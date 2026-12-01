import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Servidor autónomo para la imagen Docker de la VPS (ver deploy/README-VPS.md).
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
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
