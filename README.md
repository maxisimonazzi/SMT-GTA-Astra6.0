# Tucumán Abierto

Prototipo de conducción y exploración en el navegador, inspirado en GTA y ambientado en San Miguel de Tucumán. GPT-6 Astra hizo toda la implementación en Codex.

[CLICK PARA IR AL DEMO](https://maxisimonazzi.github.io/SMT-GTA-Astra6.0/)

El objetivo de esta prueba de concepto era ver cómo Astra 6.0 y Opus 5.5 resolvían un prompt simple y unas pocas indicaciones de ajuste. En cada caso se usaron solo cinco prompts. El primero planteó la idea y los cuatro siguientes sirvieron para mejorar las fachadas, agregar árboles y mejorar las colisiones. Este repo es la versión de Astra 6.0. [Versión de Claude Opus 5.5](https://github.com/maxisimonazzi/SMT-GTA-Claude5.5).

![Pantalla de bienvenida de Tucumán Abierto](images/bienvenida.png)

![Partida en taxi por el centro de San Miguel de Tucumán](images/partida.png)

<details>
<summary>Prompt inicial</summary>

Tu tarea será crear un juego estilo GTA, realista y basado en la ciudad de San Miguel de Tucumán. Buscamos calidad gráfica, usabilidad y fidelidad en el entorno y el mapa, con un resultado digno. No finalices hasta que obtengas un resultado acorde. Lo corremos en el navegador para no instalar nada extraño.

Busca assets de Tucumán, fotografías y lo necesario para que armes lo que corresponde. El juego debe dejarme elegir en las opciones si es de día, de noche o al atardecer. En lo posible, incluye un apartado para seleccionar la resolución o la calidad, por si la compu anda lenta.

Incluye cartografía. Usa Leaflet y Google Maps para recolectar los datos si lo crees necesario. Busca edificios, alturas, etc.

Diagrama cuatro misiones. En una de ellas, harás de taxista. Tendrás que recoger a una persona en un lugar y llevarla a otro, o quizás trasladar a varias personas para completar la misión. Ten en cuenta el tráfico de la ciudad. En otra misión, ganarás puntos al atropellar personas. Te dejo a vos que elijas dos misiones más.

Se acepta que entregues primero un prototipo para ir iterando. Sé honesto cuando me respondas. Dime qué queda pendiente y qué falta. No inventes cosas que no correspondan a la ciudad. Ten en cuenta pulir los controles, el manejo y las colisiones. No hace falta un nivel gráfico fotorrealista.

</details>

[Créditos del mapa y las imágenes](dist/CREDITS.md)
