"use client";

import { gsap } from "gsap";
import { useEffect } from "react";

/**
 * Animación de entrada del hero del inicio (GSAP).
 * - El texto entra de izquierda a derecha.
 * - Las fotos entran de derecha a izquierda.
 *
 * No renderiza nada: el contenido sigue en el HTML del servidor (SEO/GEO) y este
 * componente solo lo anima al cargar. Mientras el JavaScript no corre, el CSS del hero
 * (`[data-anim]`) mantiene el contenido oculto para evitar el parpadeo; si algo falla,
 * una animación CSS lo muestra a los pocos segundos.
 */
export function AnimacionHero() {
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>(".hero[data-anim]");
    if (!hero) return;

    const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (sinMovimiento) {
      hero.removeAttribute("data-anim");
      return;
    }

    const contexto = gsap.context(() => {
      const texto = gsap.utils.toArray<HTMLElement>(".hero-texto > *");
      const fotos = gsap.utils.toArray<HTMLElement>(".hero-circulo, .hero-puerto");

      // Se fija el estado inicial y recién entonces se quita el ocultamiento por CSS.
      gsap.set(texto, { autoAlpha: 0, x: -56 });
      gsap.set(fotos, { autoAlpha: 0, x: 72 });
      hero.removeAttribute("data-anim");

      const linea = gsap.timeline({ defaults: { ease: "power3.out" } });
      linea.to(texto, { autoAlpha: 1, x: 0, duration: 0.9, stagger: 0.14 }, 0.05);
      linea.to(fotos, { autoAlpha: 1, x: 0, duration: 1, stagger: 0.18 }, 0.15);
    }, hero);

    return () => {
      contexto.revert();
      hero.setAttribute("data-anim", "");
    };
  }, []);

  return null;
}
