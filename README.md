<div align="center">

# Solucionador de Sudoku

Aplicación web para resolver sudokus de 6×6, 9×9 y 16×16. Los números se escriben a mano o se cargan desde una foto o captura, y el tablero se resuelve al instante.

[![Ver sitio](https://img.shields.io/badge/Ver_sitio-sudoku--solver-5B7CFA?style=for-the-badge&logo=vercel&logoColor=white)](https://sudoku-solver-chi-six.vercel.app)

![HTML5](https://img.shields.io/badge/HTML5-0D233A?style=for-the-badge&logo=html5&logoColor=E34F26)
![CSS3](https://img.shields.io/badge/CSS3-0D233A?style=for-the-badge&logo=css3&logoColor=1572B6)
![JavaScript](https://img.shields.io/badge/JavaScript-0D233A?style=for-the-badge&logo=javascript&logoColor=F7DF1E)
![Tesseract.js](https://img.shields.io/badge/Tesseract.js-0D233A?style=for-the-badge&logo=googlelens&logoColor=white)

</div>

## Acerca del proyecto

El solucionador permite escribir un sudoku, por ejemplo uno del periódico o de una aplicación, comprobar si los números cumplen las reglas y obtener la solución completa. También puede leer el tablero a partir de una imagen, de modo que no es necesario copiar los números uno por uno.

Está construido con HTML, CSS y JavaScript, sin frameworks ni proceso de compilación. La única librería externa es Tesseract.js, que se descarga solo la primera vez que se usa la lectura desde foto.

## Funcionalidades

- Tableros de 6×6, 9×9 y 16×16, con resaltado de la fila, la columna, el cuadro y los números iguales a la casilla seleccionada.
- Validación que marca en rojo los números repetidos, y resolución que muestra en otro color los números agregados y avisa si el sudoku tiene más de una solución.
- Carga desde una foto o captura de un sudoku de 9×9: se ajusta un recuadro a la cuadrícula y los números se colocan en el tablero para revisarlos antes de resolver. También se puede pegar la imagen con Ctrl+V.
- Generador de ejemplos con solución única.
- Modo claro y oscuro, navegación con las flechas del teclado y diseño adaptado a teléfono y escritorio.

## Cómo funciona

**Resolución.** Se utiliza backtracking que siempre prueba primero la casilla con menos opciones posibles. Los números usados en cada fila, columna y subcuadrícula se guardan como bits, por lo que incluso los sudokus diseñados para ser difíciles se resuelven en milisegundos sin bloquear la página.

**Lectura desde foto.** La imagen nunca sale del navegador. El recorte se divide en 81 casillas y se pasa a blanco y negro con el umbral de Otsu, lo que permite leer capturas tanto en modo claro como oscuro. En cada casilla se toma la mancha de tinta principal cerca del centro, descartando las líneas de la cuadrícula, y el número se reconoce con Tesseract.js limitado a los dígitos del 1 al 9.

## Tecnologías

| Tecnología | Uso |
|---|---|
| HTML5 | Estructura de la página, tablero y ventana de recorte |
| CSS3 | Temas de color, diseño adaptable y animaciones |
| JavaScript | Validación, resolución, generador de ejemplos y procesamiento de la imagen |
| Tesseract.js | Reconocimiento de los números en la lectura desde foto |

## Estructura del proyecto

```
sudoku_solver/
├── index.html    Estructura de la página: tablero, panel de controles,
│                 reglas y ventana para cargar desde una foto
├── style.css     Paleta de colores, temas claro y oscuro, tablero y diseño adaptable
└── main.js       Lógica del tablero, validación, resolución, ejemplos
                  y lectura de números desde una imagen
```

## Autor

Desarrollado por **Sneider Araque**.

[![GitHub](https://img.shields.io/badge/GitHub-Sneider22-0D233A?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Sneider22)
