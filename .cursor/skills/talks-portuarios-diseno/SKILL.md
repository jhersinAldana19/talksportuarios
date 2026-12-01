---
name: talks-portuarios-diseno
description: Identidad visual 2026 de Talks Portuarios y reglas para que la interfaz no parezca armada por una IA. Úsala siempre que diseñes, maquetes, retoques o revises cualquier pantalla, página, componente, header, hero, botón, tarjeta, formulario, correo, imagen social o pieza del panel /admin de Talks Portuarios, aunque el pedido no mencione la marca ni el diseño (por ejemplo "agrega una sección", "mejora esta página", "cambia el estilo", "haz la vista de eventos").
---

# Diseño de Talks Portuarios

Fuente única: [MARCA.md](MARCA.md) (manual de identidad 2026 + correcciones hechas sobre el sitio real) y los cuatro PNG de [logos/](logos/). Son los mismos archivos que sirve el sitio desde `public/marca/`. No pidas colores, tipografía ni logo: están aquí. Si falta algo que no está en MARCA.md, haz una sola pregunta; no lo inventes.

En código, usa los tokens que ya existen en `src/app/globals.css` (`bg-marino`, `bg-magenta`, `hover:bg-magenta-oscuro`, `bg-fondo`, `bg-superficie`, `text-texto`, `text-titulo`, `border-borde`). Mapean a los valores de abajo y soportan modo oscuro. No pegues hex fijos en componentes.

Aplica las reglas en este orden. Si dos chocan, gana la de número menor.

## 1. Solo la identidad del manual 2026

**Color.** Cinco valores hacen casi todo el trabajo:

| Uso | Valor | Token |
|---|---|---|
| Barra, títulos, superficies oscuras | `#252875` (Blue 500) | `marino` / `titulo` |
| Botones, acentos, etiqueta «Contenido patrocinado» | `#DB165A` (Magenta 500) | `magenta` |
| Hover del magenta | `#C0124E` (Magenta 600) | `magenta-oscuro` |
| Pie | `#1A1C56` (Blue 700) | `marino-oscuro` |
| Fondo de página | `#F1F1F8` (Blue 50) | `fondo` |
| Superficie (tarjetas, paneles) | `#FFFFFF` | `superficie` |
| Texto | `#1A1A1A` (Gris 100) | `texto` |
| Texto sobre azul o magenta | `#FFFFFF` | `claro` |

Para bordes, separadores y estados usa la escala de MARCA.md (Blue 100 `#DDDDF0`, Blue 200 `#BABBE0`, Gris 80 `#656565` para texto secundario, Gris 20 `#E4E4E4`). Ningún color que no esté en esas tres escalas.

**Prohibido:** el azul viejo `#111966`, el magenta viejo `#E60D55`, cualquier gradiente que no salga de las escalas azul/magenta.

**Tipografía.** Una sola familia: Inter (`--font-inter`, ya cargada en el layout). **Prohibido:** Montserrat, Roboto, Dancing Script y cualquier letra script o cursiva decorativa.

**Logo: elige el PNG por el fondo, no por gusto.**

| Fondo | Archivo |
|---|---|
| Claro (`#F1F1F8`, `#FFFFFF`) | `logo-positivo.png` (olas azul y magenta, TALKS magenta, PORTUARIOS azul) |
| Azul (`#252875`, `#1A1C56`, foto con velo `#08091D`) | `logo-contraste.png` (olas blancas, PORTUARIOS blanco) |
| Espacio cuadrado chico en fondo claro, favicon | `icono-positivo.png` |
| Espacio cuadrado chico en fondo oscuro | `icono-contraste.png` |

- `logo-positivo.png` sobre la barra `#252875` desaparece: ahí va siempre `logo-contraste.png`.
- Los PNG ya son transparentes: sin rectángulo detrás, sin `filter: brightness()` ni `invert()` para fabricar la otra versión.
- «TALKS / PORTUARIOS» ya está dentro del logo. No escribas el nombre al lado en texto.
- Nunca dibujes unas olas propias en SVG o CSS.

## 2. Tipografía: la tabla del manual, tal cual

Inter es la única familia. Los roles de la lámina se aplican así. No los achiques.

- **Headline 1** (título principal del inicio, solo en pantalla grande): Inter Light 300, 64 px, alto de línea 72 px, tracking −1 px, un solo color (blanco sobre la foto del puerto). En el celular usa Headline 3: 32 px / 40 px, tracking 0. No fuerces 64 px en el teléfono.
- **Headline 2** (título de una página interior: Talks, Eventos, Aliados, Formación, el panel): Inter Light 300, 48 px / 56 px desde 640 px. En el celular, 32 px / 40 px.
- **Headline 3** (título de sección: «Últimos Talks», «Próximos eventos», «Destacados»): Inter Light 300, 32 px / 40 px, tracking 0, un solo color (`#252875` en claro, `#FFFFFF` sobre azul o foto).
- **Paragraph 1** (frase corta bajo un título, nombre de un curso, cita de un aliado): Inter Light 300, 24 px / 36 px.
- **Paragraph 2** (texto corrido y títulos de una lista): Inter Regular 400, 16 px / 20 px. Si el título de la lista debe destacarse, Inter Bold 700 en el mismo 16 / 20.
- **Filters** (series: Talks, Next Generation, Edición especial): Inter Light 300, 24 px / 28 px, mayúsculas, tracking 0.
- **CTA** (botón magenta): Inter Bold 700, 18 px / 28 px, tracking 0, padding `0.65rem 1.35rem`, fondo `#DB165A`, texto `#FFFFFF`, hover `#C0124E`. Sin flecha, sin ícono, sin subrayado, sin mayúsculas sostenidas.
- **Text link** («Ver todos», «Ver el Talk», «Visitar…»): Inter Bold 700, 18 px / 28 px, tracking 0, color del título y hover `#DB165A`.
- **Nav.Switch** (Inicio, Talks, Eventos, Aliados, y el menú del panel): Inter Bold 700, 16 px / 20 px, tracking 0, mayúscula y minúscula. Ni `uppercase` ni ítems inventados como «Comunidad».
- **Eyebrow**: Inter Bold 700, 12 px / 20 px, mayúsculas, letter-spacing 20 px. Solo una por sección, y solo si es una etiqueta cortísima encima de un título. No la uses en cada campo de formulario ni en «Contenido patrocinado»: esa frase es larga y se queda en magenta, en una línea legible.

## 3. Prohibido lo que delata un diseño genérico de IA

Antes de entregar, revisa la pantalla contra esta lista. Cada punto viene de la sección «Qué no hacer» de MARCA.md.

1. **Una palabra del título pintada aparte.** Nada de «Conecta con el *puerto*» con «puerto» en `#DB165A`, en cursiva o en otra familia. El título entero va en un solo color: `#252875` sobre fondo claro, `#FFFFFF` sobre la barra o sobre la foto con velo. Inter 300 en ambos casos.
2. **Etiqueta en mayúsculas encima de cada sección.** Una eyebrow por pantalla es un dato; una por sección es plantilla. Si dudas, quítala.
3. **Numeración 01 / 02 / 03** en bloques que no son pasos ordenados. Úsala solo si el orden importa (pasos de inscripción). Los 36 Talks llevan su número real, no un «01» decorativo.
4. **Fondos fuera de marca:** crema, beige, terracota, verde ácido, negro teñido `#111`. El fondo es `#F1F1F8` o `#FFFFFF`; las zonas oscuras son `#252875` o `#1A1C56`.
5. **La misma tarjeta repetida en toda la página** (mismo radio, misma sombra gris, mismo padding). Varía según el contenido: una lista con separadores Blue 100 `#DDDDF0`, una fila destacada sobre `#252875`, una superficie `#FFFFFF` sin sombra. La sombra es la excepción.
6. **Una flecha `→` al final de cada enlace o botón.** Ni en el texto ni como ícono.
7. **Olas inventadas** como fondo, divisor o adorno. El único dibujo de olas es el de los PNG.
8. **Texto del nombre junto al logo** en script, cursiva o Dancing Script.

## 4. Un solo elemento memorable; el resto, quieto

- Lo memorable es **el logo de olas** (`logo-contraste.png` sobre `#252875` o `logo-positivo.png` sobre `#F1F1F8`). Si una pantalla necesita más fuerza, la segunda pieza es **una foto real del puerto del Callao** usada como contenido, con un velo `#08091D` suave para que el título blanco se lea. Nunca una foto de stock de «puerto de noche con grúas naranjas» como decoración.
- Nada más compite: sin blobs, sin gradientes de colores, sin ilustraciones genéricas, sin animaciones de entrada en cada bloque, sin íconos encima de cada párrafo.
- **Contenido patrocinado siempre etiquetado**, en `#DB165A`, visible antes del contenido, con el mismo tamaño en todas partes. Nunca gris pálido ni al pie.
- **Texto en español del Perú, concreto.** Nombra cosas reales: el número del Talk, el invitado, el puerto, la fecha. El lema oficial es «Espacios para aprender, compartir y conectar»; no inventes otros. Evita «potencia», «impulsa», «descubre el futuro», «soluciones innovadoras», «de clase mundial».

## No copiar otros proyectos

Talks Portuarios es una comunidad, no una empresa de equipos. Si tomas como referencia otro sitio del grupo (por ejemplo Tecport Global), lleva solo el cuidado de detalle: jerarquía clara, espaciado consistente, estados de hover y foco. **No** copies su navbar, su hero ni su botón. El header de Talks es la barra `#252875` con `logo-contraste.png` y menú Nav.Switch (Inter Bold, 16 px / 20 px); el botón es el CTA de la regla 2; el hero sigue la regla 4.

## Revisión final

Antes de dar una pantalla por terminada:

- [ ] Solo hay valores de las escalas de MARCA.md; ninguno de `#111966` ni `#E60D55`.
- [ ] El PNG del logo corresponde al fondo donde está.
- [ ] Menú Nav.Switch a 16 px/700, botones y enlaces de texto a 18 px/700 sin flecha ni mayúsculas, títulos en Inter 300 y de un solo color (azul en claro, blanco sobre oscuro). El título del inicio llega a 64 px / 72 px solo desde 1024 px.
- [ ] Ningún título con una palabra de otro color o en cursiva.
- [ ] Como máximo una eyebrow; ninguna numeración decorativa.
- [ ] Las tarjetas no son todas iguales; ningún enlace termina en `→`.
- [ ] Hay un solo elemento memorable.
- [ ] Lo patrocinado está etiquetado.
- [ ] El texto es concreto y en español del Perú.
- [ ] Se ve bien en modo claro y oscuro (tokens de `globals.css`).
