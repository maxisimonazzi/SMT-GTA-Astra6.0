# Tucumán Abierto — créditos y procedencia

Prototipo 0.2. Código de juego original. Gráficos estilizados con geometría, texturas procedurales y paneles fotográficos. No se generaron imágenes por IA en esta iteración: la herramienta falló al acceder a las referencias; la proyección usa los originales citados.

## Cartografía

© Colaboradores de OpenStreetMap. Datos bajo [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). [Atribución y copyright](https://www.openstreetmap.org/copyright).

Extracto descargado el 25 de septiembre de 2026 de la API pública de OSM:
https://api.openstreetmap.org/api/0.6/map?bbox=-65.2148,-26.8400,-65.1930,-26.8210

El extracto utilizado y disponible para descarga está en `data/osm.json`. Se filtraron vías, geometrías de edificios, parques y puntos de interés. Se conservaron IDs y etiquetas de origen; las posiciones se proyectan localmente a metros. Esta base derivada se distribuye bajo ODbL 1.0. No se corrigieron los datos de OSM mediante observaciones propias.

La descarga contiene 524 vías con etiqueta highway y 387 objetos con building. El escenario filtra accesos, túneles, senderos y objetos building=no; el número visible depende del recorte. 129 edificios del extracto tienen height o building:levels. El número de pisos se convierte a una altura estimada de 3,15 m por piso. Los datos OSM son colaborativos y no equivalen a un relevamiento municipal verificado.

## Fotografías de referencia

Las fotografías se exhiben en «La ciudad y sus fuentes» y se usan como textura de cuatro fachadas. Las versiones WebP de la galería están reducidas. Los JPEG originales se mantienen en `assets/`; `landmarks.js` proyecta sectores, rectifica su perspectiva, recorta siluetas con geometría y repite partes visibles donde la foto tiene oclusiones. No se modificaron los JPEG originales. Las adaptaciones visuales de cada foto CC BY-SA conservan su respectiva licencia. Los cuerpos, dimensiones no relevadas y laterales son aproximaciones; no es una reconstrucción fotogramétrica.

- `assets/gobierno-frente.webp`: «Frente de la Casa de Gobierno de Tucumán», Dario Alpern / Alpertron, 21/07/2010. [Original y ficha](https://commons.wikimedia.org/wiki/File:Frente_de_la_Casa_de_Gobierno_de_Tucum%C3%A1n.jpg). [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- `assets/catedral.webp`: «Catedral san miguel de tucuman», Diazmerce, 01/11/2008. [Original y ficha](https://commons.wikimedia.org/wiki/File:Catedral_san_miguel_de_tucuman.JPG). [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- `assets/casa-historica.webp`: «Casa de Tucumán puerta abierta», Cambalachero, enero de 2013. [Original y ficha](https://commons.wikimedia.org/wiki/File:Casa_de_Tucum%C3%A1n_puerta_abierta.JPG). [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
- `assets/plaza.webp`: «Plaza Independencia en San Miguel de Tucumán, capital de la Provincia de Tucumán», Horacio Cambeiro / Tubby3, 12/04/2025. [Original y ficha](https://commons.wikimedia.org/wiki/File:Plaza_Independencia_en_San_Miguel_de_Tucum%C3%A1n,_capital_de_la_Provincia_de_Tucum%C3%A1n.jpg). [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- `assets/libertad.webp`: «Estatua de la libertad de Tucumán», Cambalachero, enero de 2013. Escultura de Lola Mora. [Original y ficha](https://commons.wikimedia.org/wiki/File:Estatua_de_la_libertad_de_Tucum%C3%A1n.JPG). [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

### Fotografías proyectadas en 3D

- `assets/gobierno-photo.jpg`: original de la foto de Dario Alpern citada arriba; CC BY-SA 4.0. Portal central, ventanas y mansardas; repetición de sectores para las alas y laterales.
- `assets/catedral-photo.jpg`: original de Diazmerce citado arriba; CC BY-SA 3.0. Torre izquierda repetida, pórtico parcialmente simétrico, frontón y detalle de cúpula; no se reconstruyó exactamente la escultura tapada por árboles.
- `assets/casa-photo.jpg`: original de Cambalachero citado arriba; CC0. Portal y ventanas conservados; las alas no visibles quedan simplificadas.
- `assets/sf-porras.jpg`: «06. Tucuman (14), Templo de San Francisco», **José Porras / Elemaki**, 9 de enero de 2007. [Original y ficha](https://commons.wikimedia.org/wiki/File:06._Tucuman_(14),_Templo_de_San_Francisco.JPG). [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Paneles rectificados de fachada y campanario, recorte geométrico del remate. **Representa el ocre de 2007, no el color celeste de la restauración reciente.** La parte baja y los laterales están aproximados.

Las fotos retienen iluminación y sombras originales; las uniones y repeticiones son visibles de cerca. No se atribuye una precisión de materiales, colores actuales o medidas que no se haya relevado.

## Referencias locales

- Ente Tucumán Turismo: [Ciudad Histórica](https://www.tucumanturismo.gob.ar/articulos/articulo/120/ciudad-historica-san-miguel-de-tucuman).
- [Casa de Gobierno](https://www.tucumanturismo.gob.ar/articulos/articulo/506/casa-de-gobierno), 25 de Mayo 90.
- [Casa Histórica](https://www.tucumanturismo.gob.ar/articulos/articulo/741/museo-casa-historica-de-la-independencia), Congreso 141.
- [Plaza Independencia](https://www.tucumanturismo.gob.ar/articulos/articulo/551/plaza-independencia).
- [Iglesia y Convento de San Francisco](https://www.tucumanturismo.gob.ar/articulos/articulo/687/iglesia-y-convento-de-san-francisco). Las fotografías oficiales de 2025 se consultaron para comprobar el campanario central y los colores celeste, crema y salmón; no se redistribuyen.

## Software

- Three.js r180, © 2010–2025 Three.js Authors, MIT. Texto completo: `vendor/THREE-LICENSE.txt`.
- Leaflet 1.9.4, © Vladimir Agafonkin / CloudMade y colaboradores, BSD-2-Clause. Texto completo: `vendor/LEAFLET-LICENSE.txt`.
- Clipper 6.4.2, Angus Johnson y Timo Kähkönen, licencia Boost Software License 1.0; herramienta de generación del suelo durante desarrollo, no se envía al navegador. `data/ground.json` deriva del mismo extracto OSM citado arriba; anchos y marcas siguen siendo aproximaciones.
- Playwright se usa solo para desarrollo y pruebas; no se envía al navegador del jugador.

## Límites de fidelidad

Calles y parques conservan su traza. Los paneles fotográficos conservan rasgos observados; su proyección, las superficies no fotografiadas, mobiliario, palmeras, árboles, ventanas y edificios de relleno son aproximaciones. Las alturas de los hitos no fueron verificadas. Las posiciones de semáforos, sus fases, los vehículos, los pasajeros y los encargos son simulados. La silueta de montañas es escénica, no topográfica. No se usaron imágenes ni datos extraídos de Google Maps. Las misiones arcade no recrean incidentes reales.
