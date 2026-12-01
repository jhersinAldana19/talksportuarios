import type { MetadataRoute } from "next";
import { SITIO } from "@/lib/sitio";

// Objetivo SEO + GEO: que Google y las IA (ChatGPT, Claude, Perplexity) lean y citen el sitio.
// Los bots de IA se nombran explícitamente para dejar clara la autorización.
// El panel y la API quedan fuera para todos.
const PRIVADO = ["/admin", "/api/"];

const BOTS_PERMITIDOS = [
  "Googlebot",
  "Bingbot",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: BOTS_PERMITIDOS, allow: "/", disallow: PRIVADO },
      { userAgent: "*", allow: "/", disallow: PRIVADO },
    ],
    sitemap: `${SITIO.url}/sitemap.xml`,
    host: SITIO.url,
  };
}
