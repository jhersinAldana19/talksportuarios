-- Identidad 2026 (Blue 500 / Magenta 500 / blanco).
-- Solo reemplaza la marca anterior si nadie la personalizó desde el panel.
UPDATE "ConfiguracionSitio"
SET
  "colorPrimario" = '#252875',
  "colorSecundario" = '#DB165A',
  "colorTerciario" = '#FFFFFF'
WHERE "id" = 'sitio'
  AND lower("colorPrimario") = '#111966'
  AND lower("colorSecundario") = '#e60d55';
