-- La foto de una nota no es una imagen del hero.
DELETE FROM "SlideCarrusel"
WHERE "imagenUrl" IN (SELECT "url" FROM "NoticiaImagen");
