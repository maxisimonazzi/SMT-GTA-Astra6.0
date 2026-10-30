# Tucumán Abierto — créditos y procedencia

Prototipo 0.8.0. Código de juego original. Gráficos estilizados con geometría, texturas procedurales y paneles fotográficos. Las texturas de los hitos provienen de las fotografías citadas. Los materiales genéricos se dibujan mediante código; no son fotos relevadas de cada propiedad.

## Cartografía

© Colaboradores de OpenStreetMap. Datos bajo [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). [Atribución y copyright](https://www.openstreetmap.org/copyright).

Extracto descargado el 25 de septiembre de 2026 de la API pública de OSM:
https://api.openstreetmap.org/api/0.6/map?bbox=-65.2148,-26.8400,-65.1930,-26.8210

El extracto utilizado y disponible para descarga está en `data/osm.json`. Se filtraron vías, geometrías de edificios, parques y puntos de interés. Se conservaron IDs y etiquetas de origen; las posiciones se proyectan localmente a metros. Esta base derivada se distribuye bajo ODbL 1.0. No se corrigieron los datos de OSM mediante observaciones propias.

La descarga contiene 524 vías con etiqueta highway y 387 objetos con building. El escenario filtra accesos, túneles, senderos y objetos building=no; el número visible depende del recorte. 129 edificios del extracto tienen height o building:levels. El número de pisos se convierte a una altura estimada de 3,15 m por piso. Los datos OSM son colaborativos y no equivalen a un relevamiento municipal verificado.

## Fotografías de referencia

Las fotografías se exhiben en «La ciudad y sus fuentes» y se usan como textura de varias fachadas. Las versiones WebP de la galería están reducidas. Los JPEG originales se mantienen en `assets/`; `landmarks.js` proyecta sectores, rectifica su perspectiva, recorta siluetas con geometría y repite partes visibles donde la foto tiene oclusiones. No se modificaron los JPEG originales. Las adaptaciones visuales de cada foto CC BY-SA conservan su respectiva licencia. Los cuerpos, dimensiones no relevadas y laterales son aproximaciones; no es una reconstrucción fotogramétrica.

- `assets/gobierno-frente.webp`: «Frente de la Casa de Gobierno de Tucumán», Dario Alpern / Alpertron, 21/07/2010. [Original y ficha](https://commons.wikimedia.org/wiki/File:Frente_de_la_Casa_de_Gobierno_de_Tucum%C3%A1n.jpg). [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- `assets/catedral.webp`: «Catedral san miguel de tucuman», Diazmerce, 01/11/2008. [Original y ficha](https://commons.wikimedia.org/wiki/File:Catedral_san_miguel_de_tucuman.JPG). [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- `assets/casa-historica.webp`: «Casa de Tucumán puerta abierta», Cambalachero, enero de 2013. [Original y ficha](https://commons.wikimedia.org/wiki/File:Casa_de_Tucum%C3%A1n_puerta_abierta.JPG). [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
- `assets/plaza.webp`: «Plaza Independencia en San Miguel de Tucumán, capital de la Provincia de Tucumán», Horacio Cambeiro / Tubby3, 12/04/2025. [Original y ficha](https://commons.wikimedia.org/wiki/File:Plaza_Independencia_en_San_Miguel_de_Tucum%C3%A1n,_capital_de_la_Provincia_de_Tucum%C3%A1n.jpg). [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- `assets/nougues-front-2006.jpg`: «Casa del Turista 01», Marcelo Ois Lagarde / ChelOis, 2006. [Ficha y original](https://commons.wikimedia.org/wiki/File:Casa_del_Turista_01.JPG). [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Original sin editar; sectores rectificados para entrada, cuerpo curvo, vanos y pizarra de Casa Nougués. Se repiten vanos; la toma histórica conserva sombras y oclusiones. No se presenta como relevamiento actual.
- `assets/libertad.webp`: «Estatua de la libertad de Tucumán», Cambalachero, enero de 2013. Escultura de Lola Mora. [Original y ficha](https://commons.wikimedia.org/wiki/File:Estatua_de_la_libertad_de_Tucum%C3%A1n.JPG). [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

### Fotografías proyectadas en 3D

- `assets/gobierno-photo.jpg`: original de la foto de Dario Alpern citada arriba; CC BY-SA 4.0. Portal central, ventanas y mansardas; repetición de sectores para las alas y laterales.
- `assets/catedral-photo.jpg`: original de Diazmerce citado arriba; CC BY-SA 3.0. Torre izquierda repetida, pórtico parcialmente simétrico, frontón y detalle de cúpula; el relieve usa ahora el detalle adicional de 2006 citado abajo.
- `assets/casa-photo.jpg`: original de Cambalachero citado arriba; CC0. Portal y ventanas conservados; las alas usan la vista adicional de 2023 citada abajo.
- `assets/sf-porras.jpg`: «06. Tucuman (14), Templo de San Francisco», **José Porras / Elemaki**, 9 de enero de 2007. [Original y ficha](https://commons.wikimedia.org/wiki/File:06._Tucuman_(14),_Templo_de_San_Francisco.JPG). [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Referencia histórica conservada del prototipo 0.2; **no es la textura activa de 0.4**. Representa el ocre de 2007 anterior a la restauración celeste.

- `assets/sf-restored-2025.jpg`: «Convento de San Francisco (San Miguel de Tucumán, Provincia de Tucumán, Argentina)», **Horacio Cambeiro**, 12/04/2025, 2268 × 4032 px según orientación EXIF. [Ficha y original](https://commons.wikimedia.org/wiki/File:Convento_de_San_Francisco_(San_Miguel_de_Tucum%C3%A1n,_Provincia_de_Tucum%C3%A1n,_Argentina).jpg). [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Toma nocturna oblicua: se proyectan sectores sin el farol y se repiten vanos laterales; las columnas, el remate y los laterales siguen aproximados.
- `assets/casa-wide-2023.jpg`: «CasadeTucuman-julio2023 02», **Ezarate**, 21/07/2023, 5054 × 3962 px. [Ficha y original](https://commons.wikimedia.org/wiki/File:CasadeTucuman-julio2023_02.jpg). [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). El sector lateral izquierdo sin peatones se rectifica para las alas; el derecho repite y refleja ese sector, no es un levantamiento independiente.
- `assets/cathedral-pediment.jpg`: «Catedral de San Miguel de Tucumán 08», **Marcelo Ois Lagarde**, 23/07/2006, 2048 × 1536 px. [Ficha y original](https://commons.wikimedia.org/wiki/File:Catedral_de_San_Miguel_de_Tucum%C3%A1n_08.JPG). [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Detalle del relieve, adaptado a un triángulo del frontón; perspectiva y proporciones aproximadas por el encuadre parcial.

Las fotografías originales se distribuyen sin modificación; la proyección UV y las adaptaciones visuales conservan la licencia correspondiente. La textura subida a GPU se reduce en memoria a un máximo de 3.072 px por lado.

Las fotos retienen iluminación y sombras originales; las uniones y repeticiones son visibles de cerca. No se atribuye una precisión de materiales, colores actuales o medidas que no se haya relevado.

## Referencias locales

- Ente Tucumán Turismo: [Ciudad Histórica](https://www.tucumanturismo.gob.ar/articulos/articulo/120/ciudad-historica-san-miguel-de-tucuman).
- [Casa de Gobierno](https://www.tucumanturismo.gob.ar/articulos/articulo/506/casa-de-gobierno), 25 de Mayo 90.
- [Casa Histórica](https://www.tucumanturismo.gob.ar/articulos/articulo/741/museo-casa-historica-de-la-independencia), Congreso 141.
- [Plaza Independencia](https://www.tucumanturismo.gob.ar/articulos/articulo/551/plaza-independencia).
- [Iglesia y Convento de San Francisco](https://www.tucumanturismo.gob.ar/articulos/articulo/687/iglesia-y-convento-de-san-francisco). Las fotografías oficiales de 2025 se consultaron para comprobar el campanario central y los colores celeste, crema y salmón; no se redistribuyen.

- Ente Tucumán Turismo: [relieve del frontis de la Catedral](https://www.tucumanturismo.gob.ar/articulos/articulo/486/huellas-inmortales-un-recorrido-por-obras-escultoricas-emblematicas-de-tucuman). Referencia para identificar el detalle escultórico.

## Software

- Three.js r180, © 2010–2025 Three.js Authors, MIT. Texto completo: `vendor/THREE-LICENSE.txt`.
- Leaflet 1.9.4, © Vladimir Agafonkin / CloudMade y colaboradores, BSD-2-Clause. Texto completo: `vendor/LEAFLET-LICENSE.txt`.
- Clipper 6.4.2, Angus Johnson y Timo Kähkönen, licencia Boost Software License 1.0; herramienta de generación del suelo y lotes de relleno durante desarrollo, no se envía al navegador. `data/ground.json` y `data/infill.json` derivan del mismo extracto OSM citado arriba; anchos y marcas siguen siendo aproximaciones.
- Playwright se usa solo para desarrollo y pruebas; no se envía al navegador del jugador.

## Límites de fidelidad

Calles y parques conservan su traza. Los paneles fotográficos conservan rasgos observados; su proyección, las superficies no fotografiadas, mobiliario, palmeras, árboles, ventanas y edificios de relleno son aproximaciones. Las alturas de los hitos no fueron verificadas. Las posiciones de semáforos, sus fases, los vehículos, los pasajeros y los encargos son simulados. La silueta de montañas es escénica, no topográfica. No se usaron imágenes ni datos extraídos de Google Maps. Las misiones arcade no recrean incidentes reales.

Los 5.775 edificios de relleno y sus módulos de fachada y el arbolado no son un registro de inmuebles, negocios o especies reales. Se recortan contra la cartografía disponible y se preservan predios abiertos conocidos. Los umbrales de rotura de 45/60/85 km/h y la caída de árboles son decisiones de jugabilidad, no datos físicos medidos.


## Nuevas fotografías en 0.5

- `assets/jockey-2023.jpg`: «Jockey Club Tucuman», **Jmmuguerza**, 29/04/2023, 3456 × 4608 px según orientación EXIF. [Ficha y original](https://commons.wikimedia.org/wiki/File:Jockey_Club_Tucuman.jpg). [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Frente superior y portal rectificados; vidrieras inferiores interpretadas para evitar peatones y árboles de la foto. Los balcones añaden volumen simplificado.
- `assets/hacienda-2023.jpg`: «Sala Bicentenario, Tucuman», **Jmmuguerza**, 29/04/2023, 3456 × 4608 px según orientación EXIF. [Ficha y original](https://commons.wikimedia.org/wiki/File:Sala_Bicentenario,_Tucuman.jpg). [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Portal y vano lateral proyectados. El vano se repite, no acredita la secuencia completa de la fachada. Reloj y frontón modelados de forma simplificada.
- `assets/plaza-north-2012.jpg`: «Jockey Club y entorno», **Luis sreynoso**, 08/09/2012, 3454 × 2302 px. [Ficha y original](https://commons.wikimedia.org/wiki/File:Jockey_Club_y_entorno.jpg). [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Sectores de Caja Popular y del antiguo Cine Plaza, hoy Teatro Mercedes Sosa. El teatro conserva en la textura el rótulo histórico PLAZA; el cartel contemporáneo está interpretado. Esta toma no acredita el estado actual de fachadas y ventanas.

Originales JPEG sin editar. Se rectifican y recortan con geometría/UV al renderizar; las adaptaciones mantienen la licencia BY-SA correspondiente. Algunas sombras, oclusiones y reflejos de las fotografías siguen visibles.

## Direcciones y modelos adicionales

- [Hacienda](https://hacienda.mecontuc.gob.ar/): ex Banco Provincia, San Martín 362 / Laprida. En 0.5.1 el cuerpo y la ochava utilizan la huella OSM 109353323, sustituyendo su volumen genérico. El portal y reloj se rectifican juntos de la fotografía de 2023; se repiten vanos laterales. Alturas y profundidad de los ornamentos aproximadas.
- [Jockey Club](https://jockeyclubtucuman.com/contacto): San Martín 451.
- [Caja Popular, Museo institucional](https://www.cajapopular.gov.ar/index.php/museo/): San Martín 469.
- [Plano patrimonial oficial de Corona y Casa Nougués](https://enteculturaltucuman.gob.ar/gestor/wp-content/uploads/2017/02/Solar-Tucum%C3%A1n-Turismo.pdf). Corona / Información Turística: 24 de Septiembre 498, esquina 9 de Julio, separado de Casa Nougués / Ente Tucumán Turismo en el 484. El estudio indica 16,50 m de frente para Corona; no aporta su altura. [Municipalidad, dirección de la oficina turística](https://comunicacionsmt.gob.ar/contenido/2512/el-municipio-enseno-buenas-practicas-ambientales-a-trabajadores-del-ente-tucuman).
- Corona se interpreta a partir de la [foto de Diego Aráoz publicada por LA GACETA en 2014](https://www.lagaceta.com.ar/nota/592185/politica/familia-pelea-recuperar-ex-corona.html). La imagen **no se redistribuye**. Su altura de juego es aproximada; no se afirma un número exacto de plantas.
- [Blue Bell, sucursales oficiales](https://bluebell.com.ar/index.php/sucursales-3/): 25 de Mayo 26. La imagen oficial identificada muestra el interior, por lo que **la fachada del prototipo es interpretada**, no una reconstrucción fotográfica.
- [La Pizzada, Turismo](https://www.tucumanturismo.gob.ar/articulos/articulo/174/bares-y-restaurantes): esquina 25 de Mayo / 24 de Septiembre, al norte del cruce. Marquesinas rojas y frente de esquina como interpretación de una referencia de 2019; rotulación actual sin verificar.
- [Hospital de Día Néstor Kirchner](https://msptucuman.gov.ar/hospitales/hospital-de-dia-presidente-nestor-c-kirchner/): Mendoza 128. Predio de OSM way 337815028; fachada modelada con lamas y columna vidriada a partir de [referencia oficial de 2014](https://msptucuman.gov.ar/como-funcionara-el-hospital-nestor-kirchner/). No se redistribuye esa fotografía.
- [Clínica Mayo](https://clinicamayo.com.ar/contacto-reclamo/): 9 de Julio 279; punto de partida OSM way 1551315096. Frente vidriado interpretado, con un ajuste de unos 2,6 m hacia adentro para despejar la calle de ancho estimado. Envolvente y altura aproximadas.
- No se incorporó el acceso principal del Hospital Padilla: queda fuera del recorte cartográfico.

Las envolventes suplementarias siguen la alineación de calles OSM y las direcciones contrastadas, pero no son planos catastrales. Casa Nougués, comercios y centros de salud carecen de texturas frontales actuales verificadas. No se atribuye un relevamiento real a las alturas o ventanas generadas.

## Plazas en 0.5

- Plaza Independencia: perímetro 83586371, Libertad node 4881017522, fuente sur 560408497. Se usan senderos OSM (incluidos 112531354, 112531375, diagonales y anillos). Los anchos sin etiqueta son estimados.
- [Proyecto municipal 2021 y láminas del equipo de diseño](https://aycrevista.com.ar/obras/jerarquizacion-y-puesta-en-valor-de-la-plaza-independencia-y-su-entorno-san-miguel-de-tucuman/): identificación del **anfiteatro seco al norte**, explanada central, mástil y bancos. Láminas consultadas, no redistribuidas. Las dimensiones, especies individuales y posición de cada árbol no se relevaron. [Intervenciones municipales de 2024](https://comunicacionsmt.gob.ar/contenido/5086/el-municipio-concreto-una-auditoria-para-transparentar-los-gastos-de-jerarquizac).
- Plaza San Martín: perímetro 368765199, monumento 2551961312, tres fuentes 602308996–602308998. [Referencia municipal de las fuentes y monumento](https://comunicacionsmt.gob.ar/contenido/4682/la-plaza-san-martin-volvio-a-brillar-en-el-acto-de-homenaje-al-libertador-de-ame). Escultura de juego simplificada; no es un escaneo de la obra.
- Plaza Alberdi: perímetro 87317878 y monumento 3981839093; Plaza Yrigoyen: perímetro 90620241. Se conserva la forma del predio. **Falta reconstruir con precisión sus senderos y mobiliario interiores**; no hay esa información en el extracto.

## Detalles de plaza en 0.6

La foto `plaza.webp` de 2025 guía las formas de bancos de piedra, papeleros oscuros y farolas peatonales rectas. La posición y las dimensiones de cada pieza son aproximadas; se conservan senderos y espacios públicos OSM. La referencia de Libertad de 2013 se usa para el pedestal, su placa y proporciones, no para recrear su antiguo paisajismo. La escultura sigue simplificada. Las nuevas copas y el césped son geometría y textura procedurales, no un inventario de especies ni de cada árbol real.

## Fachadas alrededor de Independencia en 0.7

- `assets/teatro-2023.jpg`: «Teatro Mercedes Sosa, Tucumán», **Jmmuguerza**, 29/04/2023, 3456 × 4608 px con orientación EXIF. [Ficha y original](https://commons.wikimedia.org/wiki/File:Teatro_Mercedes_Sosa,_Tucum%C3%A1n.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Sustituye la toma de 2012 en el teatro. Vanos, ladrillos, letras PLAZA y marquesina rectificados por sectores; los vanos sin el poste se repiten. La planta baja y la cartelera superior son interpretadas, sin usar los autos, personas ni anuncios fechados de la toma. La proyección conserva pequeñas sombras y costuras.
- `assets/padilla-2010.jpg`: «Casa Padilla - Tucumán - panoramio», **bullit**, publicada en Panoramio el 07/10/2010; 2816 × 2112 px. [Ficha y original](https://commons.wikimedia.org/wiki/File:Casa_Padilla_-_Tucum%C3%A1n_-_panoramio.jpg), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Fachada completa rectificada; conserva el cartel temporal de la toma histórica y pequeñas oclusiones. Se prefirió conservar ese detalle de la fuente a taparlo con un parche artificial. [Ente Cultural: dirección, 25 de Mayo 36](https://enteculturaltucuman.gob.ar/museo-provincial-casa-padilla/). El [catálogo patrimonial provincial, p. 139](https://enteculturaltucuman.gob.ar/gestor/wp-content/uploads/2016/02/Catalogo_Patrimonio_simple_digital-1.pdf) registra 11,22 m al este; el documento se consultó mediante su texto indexado, pues la descarga devolvía 404. El [estudio de conservación de la UNMdP, p. 258](https://digifaud.mdp.edu.ar/files/original/89/download_%5B22%5D.pdf) describe la parcela estrecha, las habitaciones y cuatro patios. El modelo toma ese ancho frontal y una distribución trasera simplificada; no es el plano exacto del museo ni ofrece interiores accesibles. La ubicación se ajusta a la traza local, la altura y el resto de la envolvente son aproximados.
- `assets/fet-2006.jpg`: «Federación Económica de Tucumán 02», **Marcelo Ois Lagarde**, 23/07/2006, 1149 × 1532 px. [Ficha y original](https://commons.wikimedia.org/wiki/File:Federaci%C3%B3n_Econ%C3%B3mica_de_Tucum%C3%A1n_02.JPG), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Casa Frías Helguera / Federación Económica, [San Martín 427, dirección institucional](https://fet.com.ar/public/contacto). Frente recortado y rectificado; las partes tapadas por autos se completan con piedra y rejas simples. La foto corta los pináculos altos; no se afirma reconstruirlos completos. Altura, profundidad y envolvente aproximadas.

Los tres JPEG se conservan sin editar. Las adaptaciones visuales de las fotos BY-SA mantienen su licencia respectiva. Teatro y Padilla se reducen solo en memoria a un máximo de 2.048 px por lado; FET usa su tamaño original. Las cubiertas de Gobierno y Jockey reutilizan sectores de sus fotografías ya citadas, con repetición sobre superficies no fotografiadas; no se agregan fotos de otra arquitectura. Nougués reutiliza su reja de sótano. Las fechas de las imágenes se muestran en la galería: no se presentan como fachadas actuales verificadas.


## Plazas y monumentos — interpretación 0.8

- Plaza Independencia: [proyecto municipal de jerarquización, publicado en AyC en 2021](https://aycrevista.com.ar/obras/jerarquizacion-y-puesta-en-valor-de-la-plaza-independencia-y-su-entorno-san-miguel-de-tucuman/), láminas de trazado, parquización, canteros y mobiliario. [Mediterráneo, empresa ejecutora](https://www.mediterraneosa.com.ar/plaza-independencia-en-san-miguel-de-tucuman/), descripción de solados y bancos. Geometría interpretada; anchos y posiciones de objetos aproximados. Las láminas de proyecto no prueban cada detalle construido. Las fotos de 2025 existentes se usan para contrastar escala y mobiliario.
- Orientación oeste de Libertad: [CFI, Estudios y proyectos provinciales — Tucumán](https://biblioteca.cfi.org.ar/wp-content/uploads/sites/2/2016/05/50780.pdf), página impresa 68, texto indexado consultado (el PDF no pudo descargarse en esta sesión).
- Fuente de Leones: [LA GACETA, restauración, 29/06/2021](https://www.lagaceta.com.ar/nota/900056/actualidad/fuente-remozada-regreso-plaza-independencia.html), fotografías de José Nuno. Referencia visual para copas, pedestal hexagonal y máscaras; no se redistribuyen esas fotografías. Escultura simplificada con geometría original.
- Plaza Alberdi: [Comisión Nacional de Monumentos, Argentina.gob.ar](https://www.argentina.gob.ar/node/412527), texto y fotografía de Sergio López Martínez sobre el conjunto de Lola Mora, mármol de Carrara y ónix. [Fotografías de cubierta y reja, 2018](https://historiasconpueblos.blogspot.com/2018/06/monumento-juan-bautista-alberdi-ano.html). Referencias de estudio; imágenes no redistribuidas. La cubierta y las figuras se interpretan con dimensiones aproximadas.
- Plaza Yrigoyen: [foto de ProyectoHistoria, 21/09/2012](https://commons.wikimedia.org/wiki/File:Plaza_Irigoyen,_San_Miguel_de_Tucum%C3%A1n.JPG), CC BY-SA 3.0. Solo referencia visual para el pedestal y figura; no se aplica como textura. La ubicación del monumento no está en nuestro extracto OSM y se aproxima manualmente.
- Plaza San Martín: [Municipalidad, obra terminada, 17/08/2024](https://comunicacionsmt.gob.ar/contenido/4682/la-plaza-san-martin-volvio-a-brillar-en-el-acto-de-homenaje-al-libertador-de-ame) confirma recuperación de tres fuentes, canteros y naranjos. No confirma el trazado radial usado aquí.

Las capturas de planos y fotografías de estudio quedan fuera de la aplicación (`test-results/reference-v8`), sin convertirlas en texturas distribuibles. Los materiales del suelo y las copas se dibujan proceduralmente. Los interiores de San Martín, Alberdi e Yrigoyen toman ideas del repositorio de referencia `SMT-GTA claude` proporcionado por el usuario; su trazado manual y los anchos se mantienen identificados como aproximaciones en `park-layouts.js`. No se alteró ese repositorio ni se copiaron sus módulos de otras ciudades. Cada árbol, banco, farola y altura continúa sin relevamiento individual.
