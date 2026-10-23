# Solucionador de Sudoku

Escribe tu sudoku y resuélvelo al instante. HTML, CSS y JavaScript puro, sin dependencias.

**[sudoku-solver-chi-six.vercel.app](https://sudoku-solver-chi-six.vercel.app)**

## Qué hace

- Tableros de **6x6**, **9x9** y **16x16**.
- **Validar** marca los números repetidos en filas, columnas o subcuadrículas.
- **Resolver** completa el tablero en milisegundos, con los números agregados en otro color, y avisa si el sudoku tiene más de una solución.
- **Ejemplo** genera un sudoku nuevo, con solución única.
- Navegación con flechas y tema claro/oscuro.

## Cómo funciona

Backtracking que siempre prueba primero la celda con menos opciones posibles. Los números usados en cada fila, columna y subcuadrícula se guardan como bits, así que hasta los sudokus diseñados para ser difíciles se resuelven sin trabar la página.

## Uso

Abre `index.html` en el navegador. No necesita instalación.

---

Sneider22 · 2025
