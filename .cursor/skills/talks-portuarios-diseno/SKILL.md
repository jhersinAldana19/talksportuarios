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

## 2. Jerarquía sí; tamaños de afiche no

La lámina define roles: título, texto, filtro, botón, enlace, menú, eyebrow. Esa jerarquía se respeta. Los píxeles grandes de la lámina son de pieza gráfica y en la web se ven toscos, así que aquí van estos:

- **Menú del header y del panel:** Inter 500, 13 px en el header (alto de línea 16 px) y 14 px en el panel. Mayúscula y minúscula («Inicio», «Talks», «Eventos», «Aliados»). Ni bold ni `uppercase`. No inventes ítems como «Comunidad».
- **Botones y enlaces de texto:** Inter 500, 14 px (`0.875rem`), alto de línea 1.25, padding del botón `0.7rem 1.15rem`, fondo `#DB165A`, texto `#FFFFFF`, hover `#C0124E`. Sin flecha, sin ícono, sin subrayado, sin mayúsculas sostenidas. Nunca 18 px ni bold.
- **Título del inicio:** Inter Light 300, 30 px en el celular y 48 px desde 640 px, un solo color (blanco sobre la foto). Nunca 64 px.
- **Título de página** (Talks, Nuevo Talk, Eventos): Inter Light 300, 24 px y 36 px en pantallas anchas. Nunca bold. La jerarquía frente al texto la da el tamaño.
- **Título de un grupo en el formulario** (Identidad, Video, Qué es): Inter 600, 22 px, color del título. Tiene que pesar más que la etiqueta del campo (13 px / 500). Si va en Light, la etiqueta gana y el grupo desaparece. No es eyebrow, no va en mayúsculas y no compite en tamaño con el título de la página.
- **Texto corrido:** Inter 400, 16 px, interlineado 1.25, `#1A1A1A`.
- **Filtros de serie:** el mismo cuerpo, 14 px, peso 500, en mayúscula y minúscula. No van a 24 px ni en mayúsculas sostenidas.
- **Énfasis:** Inter 700 solo en un enlace dentro del texto o en un nombre propio que deba destacar. No en frases enteras.
- **Eyebrow** (12 px, 700, mayúsculas, tracking amplio): como máximo una por sección, y solo si nombra algo real y corto. No en cada campo de formulario ni en «Contenido patrocinado».
- **Campos del panel:** el ancho lo da la fila, no un tope suelto. Lo que cabe junto va en la misma fila y cada campo llena su celda: título junto al slug, nombre junto al cargo, fecha junto a la modalidad. Un número o una fecha ocupa una columna de su medida, al lado del campo que usa el resto. Un párrafo (resumen, descripción, bio) usa la fila entera. No dejes un campo corto solo, con un vacío al lado. En el celular la fila pasa a una columna. Estados visibles y distintos: reposo, hover, foco, error (solo después de intentar) y deshabilitado. El foco es un anillo de 2 px, no un resplandor.

## 3. Prohibido lo que delata un diseño genérico de IA

Antes de entregar, revisa la pantalla contra esta lista. Cada punto viene de la sección «Qué no hacer» de MARCA.md.

1. **Una palabra del título pintada aparte.** Nada de «Conecta con el *puerto*» con «puerto» en `#DB165A`, en cursiva o en otra familia. El título entero va en un solo color: `#252875` sobre fondo claro, `#FFFFFF` sobre la barra o sobre la foto con velo. Inter 300 en ambos casos.
2. **Etiqueta en mayúsculas encima de cada sección.** Una eyebrow por pantalla es un dato; una por sección es plantilla. Si dudas, quítala.
3. **Numeración 01 / 02 / 03** en bloques que no son pasos ordenados. Úsala solo si el orden importa (pasos de inscripción). Los 36 Talks llevan su número real, no un «01» decorativo. Crear o editar un registro del panel es una sola página: cada grupo de campos va en su propia superficie blanca, borde `#DDDDF0`, radio 3 px, sin sombra, y esa superficie ocupa el ancho de la columna de trabajo. No dejes un bloque estrecho con un vacío gris al lado. Dentro, lo que cabe junto comparte la fila y llena su celda. Un párrafo usa la fila entera. La fecha y el número van en una columna de su medida, al lado del campo que ocupa el resto. El listado va en una sola superficie blanca, sin sombra y sin caja alrededor de cada fila. La cabecera de columna es 11 px, peso 500, mayúsculas y `#656565`: nombra la columna, no es un título. En la fila, el nombre va a 14 px / 600 y el dato secundario debajo, a 13 px / 400 y `#656565`. El estado es una pastilla chica con un punto, en los colores de la marca, no una celda entera en magenta ni un verde ajeno. La acción es un ícono sin borde. Los separadores son `#E4E4E4`. El campo, sobre la superficie blanca del formulario, usa el fondo `#F1F1F8` para distinguirse.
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

Talks Portuarios es una comunidad, no una empresa de equipos. Si tomas como referencia otro sitio del grupo (por ejemplo Tecport Global), lleva el cuidado de la tabla y del formulario: cabecera quieta, fila con nombre y dato secundario, estado en pastilla, acción en ícono, hover suave. **No** copies su navbar, su hero, su botón ni el verde de sus estados. El header de Talks es la barra `#252875` con `logo-contraste.png` y menú a 13 px/500; el botón es el de la regla 2; el hero sigue la regla 4.

## Revisión final

Antes de dar una pantalla por terminada:

- [ ] Solo hay valores de las escalas de MARCA.md; ninguno de `#111966` ni `#E60D55`.
- [ ] El PNG del logo corresponde al fondo donde está.
- [ ] Menú a 13 px/500, botones y enlaces a 14 px/500 sin flecha ni mayúsculas. Título de página en Inter 300; título de grupo del formulario en 22 px/600. Un solo color (azul en claro, blanco sobre oscuro). Ningún título a 64 px.
- [ ] Ningún título con una palabra de otro color o en cursiva.
- [ ] Como máximo una eyebrow; ninguna numeración decorativa.
- [ ] Las tarjetas no son todas iguales; ningún enlace termina en `→`.
- [ ] Hay un solo elemento memorable.
- [ ] Lo patrocinado está etiquetado.
- [ ] El texto es concreto y en español del Perú.
- [ ] Se ve bien en modo claro y oscuro (tokens de `globals.css`).
