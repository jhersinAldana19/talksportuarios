-- Voces del sector: artículos técnicos, con foto, y banner editable desde el panel.
ALTER TABLE "ConfiguracionSitio" ADD COLUMN "heroVocesUrl" TEXT;

CREATE TABLE "Articulo" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "extracto" TEXT,
    "contenido" TEXT NOT NULL,
    "fechaPublicacion" TIMESTAMP(3) NOT NULL,
    "autor" TEXT NOT NULL DEFAULT 'Talks Portuarios',
    "estado" "Estado" NOT NULL DEFAULT 'BORRADOR',
    "patrocinado" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Articulo_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Articulo_slug_key" ON "Articulo"("slug");
CREATE INDEX "Articulo_estado_fechaPublicacion_idx" ON "Articulo"("estado", "fechaPublicacion");

CREATE TABLE "ArticuloImagen" (
    "id" TEXT NOT NULL,
    "articuloId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "esPortada" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "ArticuloImagen_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ArticuloImagen_articuloId_orden_idx" ON "ArticuloImagen"("articuloId", "orden");

ALTER TABLE "ArticuloImagen" ADD CONSTRAINT "ArticuloImagen_articuloId_fkey" FOREIGN KEY ("articuloId") REFERENCES "Articulo"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Artículo de ejemplo. Lo firma Tecport Latam y presenta una tecnología de un proveedor: sale etiquetado.
INSERT INTO "Articulo" ("id", "slug", "titulo", "extracto", "contenido", "fechaPublicacion", "autor", "estado", "patrocinado", "updatedAt")
VALUES (
    'vozmantenimientopredict01',
    'del-mantenimiento-reactivo-a-la-gestion-predictiva',
    'Del mantenimiento reactivo a la gestión predictiva: cómo el monitoreo estructural inteligente puede transformar los activos portuarios',
    'La continuidad de un puerto depende de la condición real de sus grúas y estructuras. El monitoreo continuo complementa las inspecciones y permite decidir con más oportunidad.',
    $voz$## El desafío: conocer la condición real de los activos

La continuidad de las operaciones portuarias depende, en gran medida, de la disponibilidad y confiabilidad de sus equipos e infraestructuras. Grúas portuarias, equipos de manipulación de contenedores y otras estructuras sometidas a exigencias operativas constantes necesitan estrategias de mantenimiento que permitan gestionar sus condiciones de manera eficiente y segura.

Tradicionalmente, las inspecciones periódicas han sido una herramienta fundamental para evaluar el estado de los activos. Sin embargo, estas ofrecen información sobre la condición de una estructura en momentos determinados. ¿Qué sucede entre una inspección y la siguiente?

La condición estructural puede evolucionar durante ese intervalo. Por eso, complementar las inspecciones convencionales con tecnologías de monitoreo continuo abre nuevas posibilidades para comprender mejor el comportamiento de los activos y orientar las decisiones de mantenimiento.

El objetivo no es reemplazar las inspecciones ni el criterio de ingeniería, sino incorporar información adicional que permita actuar con mayor oportunidad.

## De inspeccionar a monitorear: un cambio de enfoque

El mantenimiento moderno está evolucionando hacia una gestión basada en datos.

En un enfoque tradicional, las organizaciones inspeccionan, identifican hallazgos y planifican las reparaciones correspondientes. En un modelo basado en monitoreo, se incorpora una nueva capacidad: observar la evolución de determinadas condiciones estructurales a lo largo del tiempo.

Este cambio permite pasar de una fotografía puntual del estado del activo a una visión más amplia de su comportamiento.

La información obtenida puede ayudar a:

- Orientar las inspecciones hacia zonas de mayor interés.
- Identificar cambios en puntos estructurales críticos.
- Comprender la evolución de determinadas anomalías.
- Planificar intervenciones con mayor anticipación.
- Sustentar decisiones de reparación, continuidad o renovación de activos.

## Tecnología de detección magnética: una nueva ventana hacia la estructura

Entre las tecnologías disponibles para el monitoreo estructural se encuentra la detección magnética desarrollada por Villari.

Su principio se basa en que el acero presenta un campo magnético natural y que la aparición o propagación de una grieta puede alterar localmente ese campo.

Mediante sensores instalados en ubicaciones previamente seleccionadas, es posible registrar variaciones magnéticas en la estructura. Posteriormente, los algoritmos procesan esas señales para identificar tendencias y aportar información sobre la evolución de posibles grietas.

La tecnología utiliza el concepto de variación magnética local (LMV, por sus siglas en inglés: Local Magnetic Variance), que representa diferencias medidas entre campos magnéticos.

La selección de los puntos de monitoreo es fundamental. Entre las ubicaciones que pueden requerir especial atención se encuentran:

- Soldaduras críticas y uniones susceptibles a fatiga.
- Zonas sometidas a elevadas tensiones.
- Áreas donde existen grietas o indicios previos.
- Puntos de difícil acceso para las inspecciones convencionales.

Es importante considerar que la capacidad de detección depende de la ubicación de los sensores y de las características de la anomalía. La presentación técnica de Villari ilustra una zona de detección temprana próxima a la sonda, lo que refuerza la importancia de realizar una adecuada evaluación de ingeniería antes de definir su instalación.

## Del dato a la decisión: el verdadero valor del monitoreo

La instalación de sensores, por sí sola, no transforma una estrategia de mantenimiento. El valor aparece cuando la información recopilada se convierte en conocimiento útil para tomar decisiones.

El proceso puede entenderse en cuatro etapas:

1. Monitorear. Los sensores registran cambios magnéticos en los puntos estructurales seleccionados.
2. Comprender. Los algoritmos procesan las señales y permiten analizar su evolución.
3. Predecir. La interpretación de las tendencias, junto con la evaluación de ingeniería, ayuda a identificar posibles riesgos y anticipar necesidades de intervención.
4. Actuar. La información permite orientar inspecciones, planificar trabajos y tomar decisiones sobre el mantenimiento del activo.

Este enfoque contribuye a que las decisiones no dependan exclusivamente de inspecciones puntuales o de la aparición de una falla, sino que incorporen información sobre la evolución de la condición estructural.

El monitoreo, sin embargo, no determina por sí solo si un equipo puede continuar operando. Esa decisión debe sustentarse en la evaluación de ingeniería y en las condiciones específicas de cada activo.

## Una experiencia internacional: el caso de una grúa STS

La presentación de Villari incluye un caso de monitoreo estructural aplicado a una grúa STS que había alcanzado su vida útil de diseño.

De acuerdo con la información presentada, el escenario inicial contemplaba tres inspecciones anuales, con un costo individual de USD 15.000, equivalente a USD 45.000 al año.

Como parte de la solución se instalaron 200 sensores en uniones soldadas críticas, con el apoyo de un socio de ingeniería.

El caso reporta la posibilidad de extender hasta seis años adicionales la operación del activo más allá de su vida útil de diseño.

Estas cifras corresponden al caso específico presentado por Villari y no constituyen una garantía de resultados para otras grúas o instalaciones. La posibilidad de extender la vida útil de cualquier activo requiere una evaluación técnica particular, considerando su condición, historial, operación y criterios de seguridad.

La experiencia demuestra, no obstante, el potencial que puede tener el monitoreo estructural cuando se integra adecuadamente con la ingeniería y la gestión del mantenimiento.

## ¿Qué gana una operación portuaria?

La incorporación de información continua sobre la condición estructural puede aportar valor en diferentes dimensiones:

- Inspecciones mejor orientadas: priorizar zonas y momentos de revisión.
- Intervenciones planificadas: organizar el mantenimiento según la condición observada.
- Disponibilidad operacional: reducir la exposición a paradas imprevistas.
- Gestión de vida útil: contar con más información para evaluar decisiones de continuidad, reparación o reemplazo.

Para medir estos beneficios es necesario establecer una línea base y comparar indicadores como disponibilidad, horas de parada no planificada, gasto de mantenimiento y decisiones sobre la vida útil de los activos.

No se trata simplemente de incorporar más tecnología, sino de utilizar mejor la información para gestionar los recursos y los riesgos de la operación.

## El siguiente paso: inteligencia aplicada a los activos portuarios

La industria portuaria enfrenta el desafío de operar con mayores niveles de eficiencia, confiabilidad y seguridad. En ese contexto, la evolución del mantenimiento hacia modelos predictivos representa una oportunidad para transformar la manera en que se administran los activos.

La integración de sensores, plataformas digitales, análisis de datos e ingeniería permite avanzar hacia una gestión más informada, donde las decisiones de mantenimiento se apoyan cada vez más en la condición real de los equipos.

Desde Tecport Latam consideramos que el futuro del mantenimiento portuario no consiste únicamente en mantener los equipos con mayor frecuencia, sino en comprender mejor su condición, anticipar necesidades y tomar decisiones oportunas.

Porque gestionar inteligentemente un activo no significa solamente prolongar su vida útil: significa proteger su disponibilidad, optimizar su desempeño y contribuir a la continuidad de las operaciones portuarias.$voz$,
    TIMESTAMP '2026-12-14 17:00:00',
    'Tecport Latam',
    'PUBLICADO',
    true,
    CURRENT_TIMESTAMP
);

INSERT INTO "ArticuloImagen" ("id", "articuloId", "url", "orden", "esPortada")
VALUES ('vozimgmantenimientopred01', 'vozmantenimientopredict01', '/voces/monitoreo-grua.webp', 0, true);
