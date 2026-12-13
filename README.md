# Página de Onda

Página de descarga de Onda 2.93. Publicada en https://alexisjr2004.github.io/onda/. Está hecha con HTML, CSS y JavaScript, sin nada que compilar. Usa la fuente Inter de Google Fonts, con tamaño óptico: los títulos grandes usan su versión Display.

Sigue la estructura de la página anterior («Próximamente», 2.27):
- portada con el teléfono anotado;
- producto;
- pantallas, ahora en carrusel, con su ventana de detalle;
- privacidad.

El estilo es el de la app 2.93:
- **Fondo:** gris de iOS.
- **Tarjetas:** blancas.
- **Liquid Glass:** desenfoque, tinte al 42 % y borde de luz.
- **Color:** azul de iOS.
- **Temas:** claro y oscuro (automático, o el que elijas con el botón de arriba).


## Ver la página

Abre `index.html` con el navegador. Para verla tal como se publica, sírvela desde la carpeta, por ejemplo con `npx serve`.

## Secciones

1. **Apertura:** la animación de la app (detalles abajo).
2. **Portada:**
   - encabezado con menú de cristal y botón de tema;
   - aviso «Nuevo» que lleva a Lo nuevo, «Tu música. Tu lugar.» y dos botones (Descargar gratis y Ver lo nuevo);
   - datos clave en cuatro tarjetas de cristal: Android 8+, Hi-Res, 0 anuncios y 80 MB;
   - el teléfono sobre un halo de color, con cuatro puntos anotados (Replay, Ruleta musical, Tu estación y Escuchadas hace poco);
   - tarjeta de letras y privacidad, ecualizador con el principio de Onda, y sello que lleva a la descarga.
3. **01 · Lo nuevo:** lo más importante de 2.93:
   - las escenas y el Nivel de Liquid Glass, interactivos;
   - Replay;
   - sonido Lossless y Hi-Res, ecualizador y AutoMix;
   - la ruleta, tu estación y las pilas de widgets;
   - Iluminación Edge;
   - letras;
   - fluidez y batería.
4. **Personalización:**
   - los 20 iconos de la app; al tocar uno se ve en una pantalla de inicio y cambia el icono de la pestaña;
   - las 9 tipografías, con muestra;
   - el color de la app;
   - el tema, que cambia la página;
   - los cuatro estilos de Ahora suena;
   - el resto de opciones de Apariencia.
5. **Todas las novedades:** las de Configuración → Novedades (217), agrupadas por tema, con buscador y filtros. Al principio se ven tres por grupo, con la descripción en dos líneas; «Ver N más» abre el grupo completo. Las del reloj Wear OS no se incluyen.
6. **02 · Producto:** funciones y especificaciones.
7. **03 · Diseño:** carrusel de capturas en su marco de teléfono. La del centro se ve recta; al tocarla se abre una ventana con sus puntos explicados.
   - No tiene fin: lleva copias a cada lado y, al detenerse en una, salta sin que se note a la original.
   - Se desliza solo y sin parar, a una pantalla cada 5 segundos aproximadamente.
   - Se detiene con el ratón encima, al tocarlo o usarlo con teclado, con la ventana abierta o fuera de pantalla; al detenerse, la pantalla más cercana queda centrada. El botón de pausa lo para del todo; con «reducir movimiento» empieza en pausa.
8. **04 · Privacidad.**
9. **Descargar:** botón, pasos y pie.

Al bajar aparece un minirreproductor de cristal con la descarga.

## Archivos

| Archivo o carpeta | Contenido |
|---|---|
| `index.html` | Las secciones. |
| `css/onda.css` | Los colores de la app, el cristal, las animaciones y la adaptación a móviles. |
| `js/onda.js` | La apertura y todas las interacciones. |
| `js/novedades.js` | Las novedades, generadas desde `Extras.kt`, sin las del reloj. Las referencias internas a otros proyectos se quitaron del texto. |
| `img/onda.svg` | El icono Océano, el predeterminado de la app. |
| `img/pantallas/` | Capturas de Onda 2.93 en la escena Cristal, sin la barra de estado. Miden 720 × 1547. |

Los iconos se dibujan en SVG con los colores de `AppIcons.kt` y la nota de Onda. Para las tipografías se descargan de Google Fonts solo las letras de la muestra. Las que no son de Google Fonts se aproximan:
- Condensada, con Roboto Condensed;
- One UI, con la letra del sistema.

## La apertura

Es la animación con la que abre la app:
1. El icono empieza grande y se asienta.
2. Da un pequeño latido y una luz lo cruza.
3. Sube, y «O N D A» se cierra debajo.
4. Todo se funde y aparece la página.

La primera visita dura 2,3 s y muestra «Tu música. Tu lugar.». Las siguientes visitas duran 1,7 s. Un clic o una tecla la salta. Si el sistema pide reducir el movimiento, no se muestra.

Mientras suena, la página no se pinta debajo, para que la apertura vaya fluida. Las secciones de abajo se pintan cuando se acercan a la pantalla.

Para revisar un instante concreto, abre `index.html?apertura=900`: la apertura se queda quieta en ese milisegundo.

## Al publicar una versión nueva

1. Sube la APK nueva como `Onda.apk` en una nueva versión (release) del repositorio. El botón apunta a `releases/latest/download/Onda.apk`, así que no hace falta cambiarlo.
2. En `index.html`, cambia el número de versión y el tamaño. Aparecen en:
   - la portada;
   - el minirreproductor;
   - el sello;
   - la sección Descargar.
3. Regenera `js/novedades.js` desde `Extras.kt` si hay novedades nuevas.
4. Si cambian pantallas, sustituye las capturas de `img/pantallas/` y conserva los nombres. Miden 720 × 1547 y no llevan barra de estado.
