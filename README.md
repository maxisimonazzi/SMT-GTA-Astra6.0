# Tucumán Abierto

Prototipo de juego de conducción y exploración 3D en el navegador. Un sector aproximado de 4,4 km² del centro de San Miguel de Tucumán, con cartografía real de OpenStreetMap y arquitectura estilizada. Iteración local **0.8.0**, con hitos alrededor de Plaza Independencia, postes rompibles, peatones articulados y plazas basadas en su cartografía. Conserva las correcciones de titileo de 0.3.

## Jugar

La versión publicada de Sites sigue en **0.3**: https://tucuman-abierto.tc-ia1.chatgpt.site (acceso privado). **0.8.0 todavía no se publicó ni se subió a un remoto.** Con Docker Desktop ya instalado:

```powershell
docker compose up -d --build
```

Ejecutar desde esta carpeta (`game`) y abrir **http://localhost:4173**. No hace falta instalar Node para jugar con Docker. Ver [guía local, rendimiento y costos](LOCAL.md).

Como alternativa para desarrollo, con Node.js 22 o posterior:

```sh
npm start
```

Abrir http://127.0.0.1:4173. No abrir index.html directamente con file://: los módulos y los datos requieren HTTP.

El juego no solicita cuentas adicionales, claves de Google, plugins de navegador ni ejecutables. Three.js, Leaflet, cartografía, fotografías y texturas se sirven desde la propia aplicación. Después de cargar los recursos no hay consultas externas de tráfico o mapas. No hay telemetría. Solo los ajustes se guardan en localStorage.

## Controles

- WASD o flechas: conducir / caminar. A pie, las direcciones siguen la cámara y esta no gira al caminar de costado. Al conducir, S frena antes de retroceder.
- Espacio: freno de mano. Shift: correr a pie.
- E: subir o bajar del taxi, estando detenido y cerca.
- C: seguimiento, cámara alta y capó. A pie alterna entre seguimiento y alta.
- M: mapa. H: bocina. R: reubicar y reparar parcialmente.
- Escape: pausa. Botones táctiles disponibles en pantallas táctiles.

## Misiones

1. **El último pasajero**: recoger y trasladar a tres pasajeros; 10 minutos. Detenerse 1,5 segundos dentro del círculo. Golpes y atropellos descuentan puntos.
2. **Caos en el centro**: obtener 1.000 puntos atropellando peatones virtuales en 90 segundos. Combos de hasta ×5; sin sangre ni representación gráfica de lesiones.
3. **Pedido al paso**: retirar y entregar tres pedidos en 5:30. Los choques deterioran la carga.
4. **La vuelta al centro**: pasar ocho controles en orden en 6:30.

Los destinos se obtienen de cruces y edificios reales de OSM. Los personajes, encargos y tráfico son ficticios. Las rutas usan un grafo dirigido que respeta los sentidos disponibles en el extracto OSM. La ruta es orientativa; no equivale a un navegador vial homologado ni a un mapa actualizado en vivo.

## Ajustes

Día, atardecer y noche; calidad baja/media/alta; resolución automática o límites de 720p, 1080p y 1440p; densidad de tránsito; volumen de motor; movimiento de cámara y pantalla completa. Se conserva la relación de aspecto y se limita la densidad de píxeles según calidad. Requiere WebGL 2 y aceleración gráfica.

## Qué es real y qué está aproximado

La fuente tiene 524 vías, 387 edificios y 129 edificios con altura o cantidad de pisos. Se usan la traza, nombres, huellas y sentidos disponibles. Las alturas calculadas a partir de pisos usan 3,15 m por piso, una aproximación. El mundo rellena zonas sin edificios cartografiados con volúmenes procedurales reproducibles.

Casa de Gobierno, Catedral, Casa Histórica y San Francisco incorporan paneles fotográficos rectificados mediante coordenadas UV sobre geometría simple. Hay secciones repetidas, simetrías y laterales aproximados para cubrir sectores ocultos en las fotos. Las fotografías conservan sombras de la toma original: no son materiales PBR ni fotogrametría. San Francisco utiliza sectores sin el farol de una foto de Horacio Cambeiro de abril de 2025, con la fachada celeste restaurada. La Casa Histórica añade alas con una foto amplia de Ezarate de 2023; la Catedral incorpora un detalle de su relieve de Marcelo Ois Lagarde de 2006. Se mantienen repeticiones y proporciones aproximadas. Los senderos de Plaza Independencia siguen OSM; la estatua Libertad y la fuente se ubican con coordenadas cartográficas. Se representa el anfiteatro seco al norte conforme al proyecto municipal publicado en 2021. La vegetación y los monumentos siguen simplificados. Las fotografías reales y sus licencias se pueden consultar dentro del juego. No se verificaron las alturas de esos hitos ni las fachadas de cada cuadra. Ver [créditos](dist/CREDITS.md).

## Mejoras en 0.8.0

- Plaza Independencia: senderos OSM ajustados proporcionalmente a las láminas del proyecto municipal de 2021; paseo perimetral ancho, explanada central, pórfido y guardas de granito, plataforma del mástil y anfiteatro seco. Las medidas finas son aproximadas; los planos de proyecto no acreditan cada detalle construido.
- Alineaciones perimetrales de naranjos y fila sur de copas más amplias, con alturas interpretadas de fotos. Se conservan verdes los árboles: no se representa una fecha de floración concreta. Bancos de tablillas de madera, bordes de canteros, 25 farolas peatonales y copas volumétricas que caen junto con el tronco.
- Fuente de Leones con fuste, dos copas y máscaras; Libertad orientada al oeste. Alberdi reemplaza la figura genérica por una interpretación del conjunto de mármol de Lola Mora, con cubierta octogonal y reja. Yrigoyen incorpora figura de pie, escalinata y explanada. Esculturas y dimensiones simplificadas.
- San Martín, Alberdi e Yrigoyen tienen composiciones interiores diferenciadas. Sus contornos y los monumentos presentes en OSM conservan su posición; los caminos manuales se declaran aproximados. La Municipalidad confirma tres fuentes en San Martín, pero no se le atribuye el trazado radial del prototipo.
- Copas y troncos instanciados, monumentos agrupados en 2–4 mallas, canteros agrupados espacialmente y materiales del suelo recortados sin superposición. Luz ambiental moderada para que las fachadas y los volúmenes conserven contraste, sin añadir luces ni bajar el perfil gráfico alto.

Comparación con `SMT-GTA claude`: su ventaja visual viene de módulos fotográficos de planta baja/pisos, materiales diferenciados y vegetación más variada. El propio proyecto declara que solo 4 de 32 módulos genéricos provienen de Tucumán; los demás son de otras ciudades. Sus senderos manuales tampoco equivalen a un relevamiento. Se tomaron ideas de composición y batching, con geometría propia y referencias locales; no se copiaron sus fotografías genéricas como si fueran frentes reales de Tucumán. Sigue pendiente ampliar nuestro atlas de fachadas comunes con módulos locales verificados.

Verificación local de 0.8: intro en calidad alta, Chrome headless a 1440 × 900 y DPR 1, tránsito normal, ocho segundos por horario. Día/atardecer/noche: **58,3 / 52,4 / 59,0 FPS**, frente a **59,6 / 54,0 / 59,0 FPS** de 0.7 medidos en esta misma sesión. El p95 siguió en 26,7 ms y no hubo cuadros mayores de 50 ms en la muestra final. La escena cuesta más geometría: alrededor de 1,50 / 1,58 / 1,48 millones de triángulos por cuadro sumando pasadas. Esta muestra corta no acredita toda una partida ni otros equipos; no se afirma una mejora de FPS. Se conservaron sombras de 4096, MSAA y oclusión ambiental. Pasaron las pruebas de superficies disjuntas, relleno, anclajes de plazas y guardas; las regresiones gráficas de edificios/Hacienda; bancos, farolas, controles a pie y rotura/caída de árboles. La nueva prueba de plazas comprueba los monumentos agrupados y la caída completa de las copas volumétricas. El indicador de titileo dio 16/1.328 muestras, comparable a 15 en 0.7; incluye bordes y sombras normales, y no prueba ausencia absoluta de titileo. No se repitió la suite completa de misiones porque no se modificó su lógica.

## Mejoras en 0.7.0

- Teatro Mercedes Sosa: ventanales, ladrillos, letras PLAZA y marquesina de la foto de 2023. Los vanos sin obstáculos se repiten; la planta baja y la cartelera son interpretadas para evitar proyectar automóviles, peatones y anuncios antiguos.
- Museo Casa Padilla: tres arcos y ornamentación de una fotografía publicada en 2010. Frente de 11,22 m según el catálogo patrimonial; ubicación ajustada a la calle del mapa, altura, volumen y patios simplificados. El museo aparece en el selector del mapa.
- Casa Frías Helguera / Federación Económica, San Martín 427: fachada y portal de una toma de 2006. Coronamiento recortado con respaldo; parte inferior oculta completada de forma aproximada. Nuevo punto de referencia en el mapa.
- Cubiertas de Casa de Gobierno y Jockey Club alineadas con sus recortes fotográficos y con superficies texturadas. Los sótanos de Nougués usan rejas de su foto en lugar de ventanas genéricas azules.
- Texturas nuevas limitadas a 2.048 px por lado o menos; las piezas se agrupan por material. Se mantienen las prestaciones gráficas de alta. El relleno se regenera alrededor de los museos, con 5.775 lotes genéricos.
- El mapa del panel cambia de zoom sin transición CSS: evita que Leaflet 1.9.4 termine una animación sobre un mapa ya cerrado. La prueba de selección rápida y cierre reprodujo el error `_leaflet_pos` antes del cambio; después pasaron doce ciclos consecutivos y la suite original de fachadas/mapa.

Verificación local de 0.7: la intro en alta, con tránsito normal, Chrome headless a 1440 × 900 y DPR 1, midió **61,7 / 60,9 / 63,5 FPS** en día/atardecer/noche. Fueron ocho segundos por horario tras calentamiento, p95 de 26,7 ms y cero cuadros superiores a 50 ms. La referencia tomada antes de esta iteración fue 57,0 / 58,5 / 61,6 FPS; no se observa una regresión en estas muestras, pero no acreditan el rendimiento de una partida completa ni de otros equipos. Se conservan sombras de 4096, MSAA y oclusión ambiental. Pasaron cinco pruebas unitarias de envolventes y relleno, seis regresiones de plazas/Hacienda y siete comprobaciones nuevas de fachadas, texturas y referencias del mapa. Las fachadas nuevas se agrupan en cinco o seis mallas por edificio. La prueba de titileo en alta registró 15 de 1.328 muestras, frente a 19 en 0.6; el indicador también cuenta bordes y sombras normales. Las suites completas de misiones y conducción no se repitieron porque esta iteración no modifica su lógica.

## Mejoras en 0.6.0

- Casa Nougués reconstruida con ingreso retirado, cuerpo curvo y ala principal. Fotografía de Marcelo Ois Lagarde de 2006, CC BY-SA 3.0, aplicada por sectores a fachada, rejas y cubierta. Conserva repeticiones, sombras de la foto y proporciones aproximadas; no es un relevamiento actual.
- Plaza Independencia: 22 bancos de piedra con colisión, cuatro papeleros y 20 luminarias peatonales rectas en lugar de luminarias viales curvas. Formas contrastadas con la foto de 2025; posiciones y dimensiones aproximadas.
- Pedestal de Libertad con proporciones revisadas, piedra y placa fotográficas; vestido con pliegues y pequeños eslabones. La figura continúa simplificada.
- Copas con capas inclinadas que cubren la vista superior, dentro de los mismos grupos de dibujo y de la animación de caída. Césped con textura de variación suave.
- Las farolas peatonales conservan rebote, rotura a alta velocidad, caída y apagado. Se preservan la cartografía y las protecciones de plazas de 0.5.1.

## Correcciones en 0.5.1

- Protección del perímetro completo de las plazas, incluidas esquinas pavimentadas que quedaban fuera del contorno verde OSM. El relleno regenerado tiene 5.779 lotes; el edificio inventado en la esquina noreste de Independencia ya no aparece.
- Hacienda ocupa ahora la huella OSM 109353323, incluida su ochava. Se retira su representación genérica duplicada. Portal, frontón y reloj salen de la fotografía rectificada, con espesor detrás del recorte; fachadas laterales y alturas siguen aproximadas.
- Materiales compartidos mediante atlas que mantienen las ocho variantes de fachadas, agrupación completa de piezas rígidas y semáforos instanciados.
- Árboles, postes y detalles divididos espacialmente; se descartan sectores fuera de cámara y sombras. Los detalles pequeños lejanos tienen distancia de dibujo, mientras el volumen de edificios conserva el alcance seleccionado.
- Transformaciones estáticas calculadas una vez; la pasada de oclusión ambiental reutiliza las transformaciones y sombras del mismo cuadro. Se mantienen MSAA, sombras de 4096 y oclusión ambiental en alta.
- Prueba de regresión contra las mallas realmente dibujadas en siete plazas y contra las obstrucciones del portal de Hacienda. Las pruebas anteriores de huellas no cubrían las esquinas pavimentadas ni el modelo duplicado.

## Cambios en 0.5

- Hacienda y Jockey Club con paneles de fotos de 2023; Caja Popular y Teatro Mercedes Sosa con sectores de una vista de 2012. Las proyecciones rectifican perspectiva y repiten algunos vanos; las fotos no prueban el aspecto actual de todos los sectores.
- Ex Hotel Corona / Información Turística separado de Casa Nougués. Corona, Casa Nougués, Blue Bell, La Pizzada, Hospital de Día Néstor Kirchner y Clínica Mayo se recrean con geometría interpretada. Direcciones verificadas; volúmenes, alturas y detalles aproximados. Las fotos de prensa y las referencias oficiales sin licencia libre no se redistribuyen como texturas.
- Plaza Independencia: eliminados los radios inventados desde cada vértice; senderos cartográficos, plaza central, fuente al sur, anfiteatro seco al norte, bancos, palmeras aisladas y naranjos perimetrales aproximados.
- Plaza San Martín: tres fuentes y silueta del monumento ecuestre en las posiciones OSM. Alberdi conserva la posición de su monumento; los límites jugables incluyen enteros los perímetros de Alberdi, San Martín, Independencia e Yrigoyen. **El interior de Alberdi e Yrigoyen no está reconstruido por completo.**
- Personas con anatomía redondeada, rostro, pelo, rodillas y codos articulados; geometría compartida. Siguen siendo personajes estilizados, sin animaciones de captura ni ragdoll.
- Los postes de alumbrado rebotan el auto con respuesta frontal o lateral; el acelerador tarda 0,42 s en volver a vencer el rebote. Se derriban desde 85 km/h de impacto normal, por encima de los 60 km/h de las palmeras. La luminaria se apaga al romperse. Farolas caídas permanecen como elementos visuales, sin colisión de escombros.
- La velocidad se pierde gradualmente al entrar en césped. Se preservan los controles a pie y la rotura de árboles de 0.4.
- Selector de puntos de referencia dentro del mapa. 5.791 edificios de relleno recortados alrededor de calles, predios y nuevas envolventes; son aproximaciones, no inmuebles relevados.
- Un ajuste de unos 2,6 m al plano frontal de Clínica Mayo despeja la calle de ancho estimado; la envolvente se declara aproximada, aunque parte de una huella OSM.

## Cambios en 0.4

- Movimiento a pie relativo a una cámara estable: flechas laterales correctas, diagonales normalizadas, frenado al soltar, giro del personaje suavizado y ayudas del HUD que cambian al caminar.
- Salida del taxi por un espacio libre y colisión a pie con el vehículo estacionado.
- Árboles derribables por un impacto frontal normal de 12,5 m/s (45 km/h); palmeras a 16,67 m/s (60 km/h). Son umbrales de juego, no una simulación botánica. Se consideran el ángulo y el barrido de la carrocería: rozar o empujar despacio no acumula daño.
- Caída animada de tronco y copa, tocón visible, daño al auto y retirada de la colisión del árbol roto. La caída se pausa con el juego; los restos permanecen hasta recargar, sin simulación física independiente ni persistencia.
- 5.309 lotes de relleno reproducibles, recortados contra calles, veredas, huellas OSM y plazas, patios y predios conocidos. Los retiros frente a edificios existentes se conservan. **Son lotes genéricos, no parcelas catastrales reales.**
- 16.201 módulos de fachada a nivel de calle, con puertas, vidrieras, persianas, marquesinas y colores variados. No representan negocios identificados.
- San Francisco celeste con fotografía de 2025, alas de Casa Histórica con foto de 2023, relieve fotográfico y columnas con volumen en la Catedral y detalles en Casa de Gobierno.
- Piezas estáticas de los hitos agrupadas por material y fotografías limitadas a 3.072 px por lado al subirlas a GPU. Los archivos fotográficos originales se conservan.

## Cambios en 0.3

- Cruces, veredas, senderos y césped unidos y recortados por sectores, en lugar de tiras superpuestas. Texturas continuas en coordenadas del mundo y marcas viales con prioridad de profundidad.
- Techos sin la segunda tapa que competía con la extrusión; retirada de superficies duplicadas del capó y ajuste de paneles fotográficos y patentes.
- Suavizado MSAA de hasta cuatro muestras en media/alta, bordes del follaje suavizados y sombras alineadas a una grilla estable.
- Oclusión ambiental sincronizada con el campo visual y los planos de cámara; las tarjetas transparentes de follaje dejan de producir oclusiones rectangulares.
- Fondo montañoso occidental integrado al cielo, sin triángulos cortados por la distancia de visión; sigue siendo una silueta escénica aproximada.
- Intro más cercana a Plaza Independencia. Espera de fotografías y preparación de materiales antes de mostrar la escena. La opción de movimiento reducido también detiene la intro y el cambio de campo visual por velocidad.
- Carrocerías agrupadas por material y geometría base reutilizada; ruedas y luces de freno conservan su animación.
- Cámara de seguimiento sin acercamientos bruscos por postes estrechos; los edificios siguen limitando la cámara.

## Cambios en 0.2

- Semáforos, luminarias y carteles comprobados contra todas las calles que cruzan una esquina; 135 semáforos en la escena inspeccionada, sin postes sobre las calzadas.
- Paneles de fotografías reales para cuatro edificios emblemáticos, ajustados a los frentes OSM. Los originales y las licencias están incluidos.
- Materiales genéricos con más resolución, cornisas y zócalos; follaje con transparencia, carrocería con pasos de rueda y reflejos.
- Sombras más definidas y oclusión ambiental en calidad alta; baja conserva una ruta de renderizado más liviana.
- Tránsito concentrado en parte alrededor del centro y frenado antes de la senda en intersecciones con semáforos visibles.
- Docker Compose con Nginx oficial, comprobación de salud y puerto local 4173.

## Pendiente para una próxima iteración

- Relevar fachadas y alturas edificio por edificio; reducir el relleno procedural del centro. Conseguir fotografías actuales sin oclusiones y materiales de iluminación neutra, La nueva toma de San Francisco es nocturna y oblicua: sigue haciendo falta una fachada diurna completa sin obstáculos.
- Modelos más detallados de vehículos, personas, iglesias y monumentos; mejorar animaciones y comportamiento peatonal.
- Física más completa entre vehículos y mobiliario, daños visuales, conducción con pendientes y suspensión física.
- Mejorar colas y giros del tráfico, autobuses con recorridos locales y ubicación relevada de semáforos.
- Ampliar la ciudad, añadir interiores y persistencia de progreso. No están implementados policía, armas ni multijugador.
- Pruebas con más dispositivos físicos y recorridos manuales completos de las misiones. Los tiempos y puntuaciones son un balance inicial.

## Desarrollo y verificación

```sh
npm ci
npm test
npm run check
node scripts/qa.mjs
node scripts/visual-qa.mjs
node scripts/qa-taxi-drive.mjs
npm run test:graphics
npm run test:controls
npm run test:city
npm run test:city-detail
npm run test:facades
npm run test:map-close
npm run test:regressions
npm run test:performance
node scripts/qa-flicker.mjs after
```

Las pruebas de navegador usan el Chrome ya instalado, sin descargar otro navegador. Requieren el servidor local activo. Los veinte tests unitarios comprueban proyección, rutas dirigidas, conectividad de destinos, resolución de colisiones, frenado, dirección y despeje del mobiliario en cruces reales, cobertura vial y ausencia de solapamientos de suelo por encima del redondeo geométrico submilimétrico. También comprueban movimiento relativo a cámara, impactos contra árboles y postes, rebote con acelerador sostenido y que los lotes e hitos no invadan calles, espacios protegidos ni otros edificios. La suite de navegador comprueba controles, pausa, mapa, iluminación, rendimiento configurable, persistencia de ajustes, éxito y fracaso de misiones, referencias y disposición táctil.

La suite verifica las transiciones de todas las misiones con un arnés local de teletransporte; eso **no es una partida manual completa**. Además se verificó la primera recogida de taxi con pulsaciones reales de teclado, sin teletransporte. El arnés solo se habilita en localhost con `?qa=1`. No se activa en el sitio publicado. Las capturas y el informe quedan en `test-results/`, excluido del repositorio. La presencia nativa de WebMCP no está disponible en Chrome de prueba; su ausencia no impide jugar.

La prueba de estabilidad mantiene inmóviles los actores y compara muestras de los mismos puntos de calzada mientras desplaza unos centímetros la cámara aérea original. La primera comparación de 0.3 pasó de 564 a 14 muestras con saltos grandes de color, sobre 1.328 puntos. En 0.4, con el mapa más denso, la comprobación dejó 20 de 1.328. La versión 0.5 registró 19 de 1.328. En 0.5.1 se mantuvo en 19 de 1.328 tanto en media como en alta. También cuenta cambios normales de bordes y oclusiones: es un indicador de regresión, no una garantía de cero titileo en cualquier GPU. Las pruebas gráficas recorren las nueve combinaciones de calidad y horario. En la prueba local de la intro de 0.5 se observaron 72–75 FPS en baja, 52–60 en media y 29–31 en alta; estas cifras de Chrome en esta máquina no garantizan rendimiento en otros equipos. Pasaron 19 tests unitarios, 24 verificaciones generales de navegador, 13 de caminar/árboles y 7 de hitos/postes/mapa.

En 0.5.1, la comparación sostenida de la misma intro en alta (Chrome headless, ventana 1440 × 900, DPR 1, tránsito normal, 8 segundos por horario tras calentamiento) pasó de **27–30 a 48–60 FPS**. El percentil 95 del tiempo entre cuadros bajó de unos 40 a 27 ms; las llamadas de dibujo bajaron aproximadamente 60% y los triángulos 79–80%. Se conservaron sombras de 4096, MSAA y oclusión ambiental; se agruparon materiales y se limitaron detalles pequeños lejanos. No se registraron cuadros de más de 50 ms en esas tres muestras finales. Son mediciones de esta máquina, no una garantía de 60 FPS en otros equipos o durante toda una partida. La suite gráfica corta posterior observó 58–60 FPS en alta y 75 en media/baja. La primera recogida de taxi con teclado en alta promedió 61 FPS durante 14 segundos, con p95 de 26,7 ms y sin cuadros mayores a 50 ms; no representa una misión completa. Pasaron los 20 tests unitarios y las suites de controles, hitos, seis regresiones espaciales, gráficos, titileo y las 24 comprobaciones generales del navegador.

En 0.6.0, la misma prueba sostenida de intro en alta midió **63,5 FPS de día, 62,9 al atardecer y 60,9 de noche**, con p95 de 26,7 ms y sin cuadros mayores a 50 ms. La medición de referencia antes de esta iteración, realizada en la misma sesión, fue de 62,5 / 62,8 / 62,0 FPS; la variación no permite afirmar una mejora general de FPS. El mobiliario nuevo se agrupa con los materiales existentes y las capas superiores de follaje reutilizan los grupos de dibujo de las copas. Se conservaron sombras de 4096, MSAA y oclusión ambiental. Estos resultados describen muestras de ocho segundos por horario en Chrome headless a 1440 × 900, DPR 1 y tránsito normal; no una partida completa. Pasaron los 20 tests unitarios, las suites de controles, hitos, regresiones espaciales y gráficos, y seis comprobaciones nuevas de mobiliario, fotografías y rotura de farolas peatonales. La prueba de titileo en alta se mantuvo en 19 de 1.328 muestras. Las pruebas generales de misiones no se repitieron en esta iteración, que no modifica su lógica.

Para modificar la cartografía, regenerar las superficies después de actualizar `dist/data/osm.json`:

```sh
npm run build:ground
npm run build:infill
npm test
```

La generación utiliza Clipper únicamente durante desarrollo. El jugador recibe `dist/data/ground.json` y `dist/data/infill.json` y no necesita esa dependencia.

## Estructura

- `dist/`: sitio estático completo y autónomo.
- `dist/core.js`: geografía, rutas, colisiones y movimiento.
- `dist/city.js`: entorno 3D, hitos y geometría urbana.
- `dist/actors.js` y `dist/vehicle-detail.js`: vehículos.
- `dist/people.js`: geometría y animación articulada de personas.
- `dist/street-lamps.js` y `dist/pole-physics.js`: postes, rebote y caída.
- `dist/city-places.js` y `dist/place-models.js`: direcciones y edificios adicionales.
- `dist/parks.js`: fuentes, vegetación y monumentos de plazas.
- `dist/landmarks.js`: proyección fotográfica de los edificios emblemáticos.
- `dist/surfaces.js`: materiales de relleno y follaje.
- `dist/walking.js`, `dist/tree-physics.js` y `dist/trees.js`: caminar y destrucción de árboles.
- `dist/frontages.js` y `dist/data/infill.json`: fachadas y lotes de relleno.
- `dist/ground.js` y `dist/data/ground.json`: superficies viales sin capas duplicadas.
- `dist/render-stability.js`: sombras estables y oclusión ambiental.
- `dist/mesh-batching.js`: agrupación de partes rígidas de vehículos e hitos.
- `dist/static-world.js` y `dist/facade-atlas.js`: visibilidad por sectores y materiales compartidos.
- `dist/public-spaces.js`: protección del espacio público frente al relleno inventado.
- `dist/street-furniture.js`: colocación segura de postes en las esquinas.
- `compose.yaml`, `Dockerfile`, `docker/nginx.conf`: ejecución local.
- `dist/locations.js`: destinos derivados de OSM.
- `dist/main.js`: juego, misiones, audio, mapas e interfaz.
- `scripts/`: servidor, preparación de datos y pruebas.

No requiere un servidor de juegos ni una API externa para funcionar.
