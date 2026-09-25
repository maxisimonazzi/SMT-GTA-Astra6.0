# Tucumán Abierto

Prototipo de juego de conducción y exploración 3D en el navegador. Un sector aproximado de 4 km² del centro de San Miguel de Tucumán, con cartografía real de OpenStreetMap y arquitectura estilizada. Iteración **0.3**, con corrección del titileo, fachadas fotográficas y ejecución local mediante Docker Desktop.

## Jugar

La versión de Sites está en https://tucuman-abierto.tc-ia1.chatgpt.site (acceso privado). Con Docker Desktop ya instalado:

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

- WASD o flechas: conducir / caminar. S frena antes de retroceder.
- Espacio: freno de mano. Shift: correr a pie.
- E: subir o bajar del taxi, estando detenido y cerca.
- C: seguimiento, cámara alta y capó.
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

Casa de Gobierno, Catedral, Casa Histórica y San Francisco incorporan paneles fotográficos rectificados mediante coordenadas UV sobre geometría simple. Hay secciones repetidas, simetrías y laterales aproximados para cubrir sectores ocultos en las fotos. Las fotografías conservan sombras de la toma original: no son materiales PBR ni fotogrametría. San Francisco usa la fachada ocre fotografiada por José Porras en 2007, anterior a la restauración celeste. Plaza Independencia y su monumento conservan geometría simplificada. Las fotografías reales y sus licencias se pueden consultar dentro del juego. No se verificaron las alturas de esos hitos ni las fachadas de cada cuadra. Ver [créditos](dist/CREDITS.md).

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

- Relevar fachadas y alturas edificio por edificio; reducir el relleno procedural del centro. Conseguir fotografías actuales sin oclusiones y materiales de iluminación neutra, especialmente para San Francisco.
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
node scripts/qa-flicker.mjs after
```

Las pruebas de navegador usan el Chrome ya instalado, sin descargar otro navegador. Requieren el servidor local activo. Los diez tests unitarios comprueban proyección, rutas dirigidas, conectividad de destinos, resolución de colisiones, frenado, dirección y despeje del mobiliario en cruces reales, cobertura vial y ausencia de solapamientos de suelo por encima del redondeo geométrico submilimétrico. La suite de navegador comprueba controles, pausa, mapa, iluminación, rendimiento configurable, persistencia de ajustes, éxito y fracaso de misiones, referencias y disposición táctil.

La suite verifica las transiciones de todas las misiones con un arnés local de teletransporte; eso **no es una partida manual completa**. Además se verificó la primera recogida de taxi con pulsaciones reales de teclado, sin teletransporte. El arnés solo se habilita en localhost con `?qa=1`. No se activa en el sitio publicado. Las capturas y el informe quedan en `test-results/`, excluido del repositorio. La presencia nativa de WebMCP no está disponible en Chrome de prueba; su ausencia no impide jugar.

La prueba de estabilidad mantiene inmóviles los actores y compara muestras de los mismos puntos de calzada mientras desplaza unos centímetros la cámara aérea original. La primera comparación pasó de 564 a 14 muestras con saltos grandes de color, sobre 1.328 puntos. También cuenta cambios normales de bordes y oclusiones: es un indicador de regresión, no una garantía de cero titileo en cualquier GPU. Las pruebas gráficas recorren las nueve combinaciones de calidad y horario.

Para modificar la cartografía, regenerar las superficies después de actualizar `dist/data/osm.json`:

```sh
npm run build:ground
npm test
```

La generación utiliza Clipper únicamente durante desarrollo. El jugador recibe `dist/data/ground.json` y no necesita esa dependencia.

## Estructura

- `dist/`: sitio estático completo y autónomo.
- `dist/core.js`: geografía, rutas, colisiones y movimiento.
- `dist/city.js`: entorno 3D, hitos y geometría urbana.
- `dist/actors.js` y `dist/vehicle-detail.js`: vehículos y peatones.
- `dist/landmarks.js`: proyección fotográfica de los edificios emblemáticos.
- `dist/surfaces.js`: materiales de relleno y follaje.
- `dist/ground.js` y `dist/data/ground.json`: superficies viales sin capas duplicadas.
- `dist/render-stability.js`: sombras estables y oclusión ambiental.
- `dist/mesh-batching.js`: agrupación de partes rígidas de los vehículos.
- `dist/street-furniture.js`: colocación segura de postes en las esquinas.
- `compose.yaml`, `Dockerfile`, `docker/nginx.conf`: ejecución local.
- `dist/locations.js`: destinos derivados de OSM.
- `dist/main.js`: juego, misiones, audio, mapas e interfaz.
- `scripts/`: servidor, preparación de datos y pruebas.

No requiere un servidor de juegos ni una API externa para funcionar.
