# Página de Onda

Página de descarga de Onda 2.93, con el mismo diseño que la app. Publicada en https://alexisjr2004.github.io/onda/. Está hecha con HTML, CSS y JavaScript, sin nada que compilar. Usa la fuente Inter de Google Fonts.

El diseño es el de la app:
- **Fondo:** gris de iOS.
- **Tarjetas:** blancas.
- **Liquid Glass:** desenfoque, tinte blanco al 42 % y borde de luz.
- **Color:** azul de iOS.
- **Temas:** claro y oscuro (automático, o el que elijas con el botón de arriba).

## Ver la página

Abre `index.html` con el navegador. Para verla tal como se publica, sírvela desde la carpeta, por ejemplo con `npx serve`.

## Qué contiene

| Archivo o carpeta | Contenido |
|---|---|
| `index.html` | Las secciones, la barra de navegación flotante y la hoja de cada pantalla. Secciones: apertura, Inicio, Escenas (demostración interactiva), Funciones, Pantallas, Privacidad y Descargar. |
| `css/onda.css` | Los colores de la app, el cristal, las animaciones y la adaptación a móviles. |
| `js/onda.js` | Varias animaciones e interacciones (detalle abajo). |
| `img/onda.svg` | El icono Océano, el predeterminado de la app. |
| `img/pantallas/` | Capturas de Onda 2.93 en la escena Cristal, sin la barra de estado. |

### Qué hace `js/onda.js`

- **Apertura:** la misma de la app (`Intro.kt`), cuadro a cuadro. Los detalles están en la sección siguiente.
- **Barra flotante:**
  - Marca la sección en la que estás.
  - Se pliega al bajar con el minirreproductor de descarga en la misma fila.
  - Su pastilla se vuelve cristal al arrastrarla.
- **Control segmentado de escenas:** con el Nivel de Liquid Glass.
- **Galería:** una hoja que sube desde abajo y se cierra deslizándola hacia abajo.
- **Detalles:**
  - El teléfono se inclina con el puntero.
  - El degradado de la portada cambia de color.
  - Las secciones aparecen al desplazarte.
  - Un botón copia el SHA-256.

## La apertura

Es la animación con la que abre la app:
1. El icono empieza grande y se asienta.
2. Da un pequeño latido y una luz lo cruza.
3. Sube, y «O N D A» se cierra debajo.
4. Todo se funde y aparece la página.

La primera visita dura 2,3 s y muestra «Tu música. Tu lugar.». Las siguientes visitas duran 1,7 s. Un clic o una tecla la salta. Si el sistema pide reducir el movimiento, no se muestra.

Para revisar un instante concreto, abre `index.html?apertura=900`: la apertura se queda quieta en ese milisegundo.

## Al publicar una versión nueva

1. Sube la APK nueva como `Onda.apk` en una nueva versión (release) del repositorio. El botón apunta a `releases/latest/download/Onda.apk`, así que no hace falta cambiarlo.
2. En `index.html`, cambia el número de versión, el tamaño y el SHA-256. Aparecen en el héroe, el minirreproductor y la sección Descargar.
3. Si cambian pantallas, sustituye las capturas de `img/pantallas/` y conserva los nombres. Miden 720 × 1547 y no llevan barra de estado.
