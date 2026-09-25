# Jugar con Docker Desktop

El juego está preparado como un sitio estático. Docker sirve los archivos; el navegador de tu computadora dibuja el mundo 3D con WebGL 2. No hay un servidor de juegos ni una API de pago.

Desde PowerShell:

```powershell
cd C:\Users\ZeK005\Desktop\repos\SMT-GTA\game
docker compose up -d --build
```

Abrir **http://localhost:4173** en Chrome, Edge o Firefox con aceleración gráfica. La primera ejecución descarga la imagen oficial de Nginx. Después, los mapas, bibliotecas y fotografías del juego se sirven localmente.

El contenedor se llama `tucuman-abierto-game-1`. El puerto está vinculado únicamente a esta computadora. La carpeta `dist` se monta en modo lectura: para ver un cambio del juego alcanza con recargar el navegador. Al reiniciar Docker Desktop, el contenedor vuelve a levantarse.

```powershell
docker compose ps
docker compose logs --tail 40
docker compose down
```

El último comando detiene y retira el contenedor del juego. No borra los archivos del proyecto. Para volver a jugar, ejecutar `docker compose up -d`.

Si preferís una imagen autónoma sin montar la carpeta `dist`, el `Dockerfile` también incluye una copia completa del juego. Se puede construir con `docker build -t tucuman-abierto .` y ejecutar con `docker run --rm --read-only --tmpfs /tmp -p 127.0.0.1:4174:8080 tucuman-abierto`.

## Rendimiento

- **Media**: recomendada para empezar; sombras de 2048, reflejos de entorno y suavizado de bordes con hasta cuatro muestras.
- **Alta**: sombras de 4096 y oclusión ambiental. Consume bastante más GPU.
- **Baja**: sin sombras ni posprocesado, menor resolución y menos tráfico.

Podés limitar también la resolución a 720p o 1080p. Docker no acelera ni reemplaza la GPU del navegador. Para detener el movimiento de la intro y la vibración al conducir, desactivar **Movimiento y vibración de cámara** en Ajustes. Se respeta también la preferencia de movimiento reducido del sistema al crear los ajustes por primera vez.

La configuración se guarda por dirección: los ajustes de localhost y los de Sites son independientes.

## Sites y costos

Sites es el alojamiento de OpenAI que permite abrir y compartir una versión del juego mediante una URL, con versiones del código y control de acceso. Esta publicación conserva acceso privado.

Según la documentación oficial consultada el **25 de septiembre de 2026**, Sites está incluido en los planes elegibles de ChatGPT durante la beta pública. Tiene límites según el plan, compartidos entre sus Sites; no es una promesa de alojamiento gratuito e ilimitado. No se publicó allí una tarifa futura específica para este juego. Crear y modificar el proyecto con Codex sigue consumiendo el uso de tu plan.

Fuentes: [precios de ChatGPT, apartado Sites](https://learn.chatgpt.com/docs/pricing), [documentación de Sites y límites](https://learn.chatgpt.com/docs/sites).

La ejecución local de este juego no llama a OpenAI, Google Maps ni servicios de mapas: no genera consumo de API por jugar. Usa los recursos de tu computadora y tu instalación existente de Docker Desktop.
