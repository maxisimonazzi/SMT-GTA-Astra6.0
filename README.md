# Tucumán Abierto

Prototipo de juego de conducción y exploración 3D en el navegador. Un sector aproximado de 4 km² del centro de San Miguel de Tucumán, con cartografía real de OpenStreetMap y arquitectura estilizada.

## Jugar

La versión publicada se abre en el navegador sin instalar el proyecto. Para desarrollo local se necesita Node.js 22 o posterior:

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

Casa de Gobierno, Catedral, Casa Histórica, San Francisco y Plaza Independencia tienen modelos simplificados basados en fotografías. Las fotografías reales y sus licencias se pueden consultar dentro del juego. No se verificaron las alturas de esos hitos ni las fachadas de cada cuadra. Ver [créditos](dist/CREDITS.md).

## Pendiente para una próxima iteración

- Relevar fachadas y alturas edificio por edificio; reducir el relleno procedural del centro.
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
```

Las pruebas de navegador usan el Chrome ya instalado, sin descargar otro navegador. Requieren el servidor local activo. Los seis tests unitarios comprueban proyección, rutas dirigidas, conectividad de destinos, resolución de colisiones, frenado y dirección. La suite de navegador comprueba controles, pausa, mapa, iluminación, rendimiento configurable, persistencia de ajustes, éxito y fracaso de misiones, referencias y disposición táctil.

La suite verifica las transiciones de todas las misiones con un arnés local de teletransporte; eso **no es una partida manual completa**. El arnés solo se habilita en localhost con `?qa=1`. No se activa en el sitio publicado. Las capturas y el informe quedan en `test-results/`, excluido del repositorio. La presencia nativa de WebMCP no está disponible en Chrome de prueba; su ausencia no impide jugar.

## Estructura

- `dist/`: sitio estático completo y autónomo.
- `dist/core.js`: geografía, rutas, colisiones y movimiento.
- `dist/city.js`: entorno 3D, hitos y geometría urbana.
- `dist/actors.js`: vehículos y peatones.
- `dist/locations.js`: destinos derivados de OSM.
- `dist/main.js`: juego, misiones, audio, mapas e interfaz.
- `scripts/`: servidor, preparación de datos y pruebas.

No requiere un servidor de juegos ni una API externa para funcionar.
