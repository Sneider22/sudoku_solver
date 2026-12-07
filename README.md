<div align="center">

# Solucionador de Sudoku

Aplicación web para resolver sudokus de 6×6, 9×9 y 16×16. Se escriben los números del tablero y se resuelve al instante.

[![Ver sitio](https://img.shields.io/badge/Ver_sitio-sudoku--solver-5B7CFA?style=for-the-badge&logo=vercel&logoColor=white)](https://sudoku-solver-chi-six.vercel.app)

![HTML5](https://img.shields.io/badge/HTML5-0D233A?style=for-the-badge&logo=html5&logoColor=E34F26)
![CSS3](https://img.shields.io/badge/CSS3-0D233A?style=for-the-badge&logo=css3&logoColor=1572B6)
![JavaScript](https://img.shields.io/badge/JavaScript-0D233A?style=for-the-badge&logo=javascript&logoColor=F7DF1E)

</div>

## Acerca del proyecto

El solucionador permite escribir un sudoku, por ejemplo uno del periódico o de una aplicación, comprobar si los números cumplen las reglas y obtener la solución completa.

Está construido con HTML, CSS y JavaScript, sin frameworks, dependencias ni proceso de compilación.

## Funcionalidades

- Tableros de 6×6, 9×9 y 16×16, con resaltado de la fila, la columna, el cuadro y los números iguales a la casilla seleccionada.
- Validación que marca en rojo los números repetidos, y resolución que muestra en otro color los números agregados y avisa si el sudoku tiene más de una solución.
- Generador de ejemplos con solución única.
- Modo claro y oscuro, navegación con las flechas del teclado y diseño adaptado a teléfono y escritorio.

## Cómo funciona

Se utiliza backtracking que siempre prueba primero la casilla con menos opciones posibles. Los números usados en cada fila, columna y subcuadrícula se guardan como bits, por lo que incluso los sudokus diseñados para ser difíciles se resuelven en milisegundos sin bloquear la página.

## Tecnologías

| Tecnología | Uso |
|---|---|
| HTML5 | Estructura de la página, tablero y panel de controles |
| CSS3 | Temas de color, diseño adaptable y animaciones |
| JavaScript | Validación, resolución y generador de ejemplos |

## Estructura del proyecto

```
sudoku_solver/
├── index.html    Estructura de la página: tablero, panel de controles y reglas
├── style.css     Paleta de colores, temas claro y oscuro, tablero y diseño adaptable
└── main.js       Lógica del tablero, validación, resolución y generador de ejemplos
```

## Autor

Desarrollado por **Sneider Araque**.

[![GitHub](https://img.shields.io/badge/GitHub-Sneider22-0D233A?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Sneider22)
