// Solucionador de Sudoku - soporte 6x6, 9x9, 16x16
// UI mínima: tabs, selector de tamaño, tablero editable, Validar/Resolver/Limpiar

(function () {
  // DOM refs
  const boardEl = document.getElementById('board');
  const sizeSelect = document.getElementById('size-select');
  const btnValidate = document.getElementById('btn-validate');
  const btnSolve = document.getElementById('btn-solve');
  const btnClear = document.getElementById('btn-clear');
  const btnExample = document.getElementById('btn-example');
  const messageEl = document.getElementById('message');
  const tabButtons = Array.from(document.querySelectorAll('.tab-button'));
  const tabResolver = document.getElementById('tab-resolver');
  const tabReglas = document.getElementById('tab-reglas');
  const themeToggleBtn = document.getElementById('theme-toggle');
  const sizeButtons = Array.from(document.querySelectorAll('.segmented [data-size]'));
  const sizeHint = document.getElementById('size-hint');
  const SIZE_HINTS = {
    6: 'Números del 1 al 6, cuadros de 2×3.',
    9: 'Números del 1 al 9, cuadros de 3×3.',
    16: 'Símbolos 0–9 y A–F, cuadros de 4×4.',
  };

  /** Config por tamaño */
  const CONFIGS = {
    6: { n: 6, subR: 2, subC: 3, symbols: ['1','2','3','4','5','6'] },
    9: { n: 9, subR: 3, subC: 3, symbols: ['1','2','3','4','5','6','7','8','9'] },
    16: { n: 16, subR: 4, subC: 4, symbols: ['0','1','2','3','4','5','6','7','8','9','A','B','C','D','E','F'] },
  };

  function getConfig() {
    const n = parseInt(sizeSelect.value, 10);
    return CONFIGS[n];
  }

  // Tema claro/oscuro
  function applyTheme(theme) {
    const root = document.documentElement;
    // Los iconos de sol y luna se muestran desde el CSS según data-theme
    root.setAttribute('data-theme', theme === 'light' ? 'light' : 'dark');
    if (themeToggleBtn) {
      const label = theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro';
      themeToggleBtn.title = label;
      themeToggleBtn.setAttribute('aria-label', label);
    }
  }

  function getInitialTheme() {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
    // por defecto, sigue la preferencia del sistema
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches
      ? 'light'
      : 'dark';
  }

  function initTheme() {
    const theme = getInitialTheme();
    applyTheme(theme);
  }

  function toggleTheme() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const next = isLight ? 'dark' : 'light';
    applyTheme(next);
    localStorage.setItem('theme', next);
  }

  // Renderizar tablero
  function renderBoard() {
    clearMessage();
    const { n, subR, subC } = getConfig();
    boardEl.innerHTML = '';

    // Ajustar estilos CSS variables y clase
    boardEl.style.setProperty('--n', n);
    boardEl.style.setProperty('--sub-r', subR);
    boardEl.style.setProperty('--sub-c', subC);
    boardEl.classList.toggle('size-16', n === 16);
    boardEl.classList.toggle('size-6', n === 6);
    sizeButtons.forEach((b) => {
      const on = b.dataset.size === String(n);
      b.classList.toggle('active', on);
      b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    if (sizeHint) sizeHint.textContent = SIZE_HINTS[n];

    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.row = r % getConfig().subR === 0 ? '0' : '';
        cell.dataset.col = c % getConfig().subC === 0 ? '0' : '';
        if (c % getConfig().subC === 0 && c !== 0) cell.dataset.colMulti = 'true';
        if (r % getConfig().subR === 0 && r !== 0) cell.dataset.rowMulti = 'true';

        const input = document.createElement('input');
        // Para 6x6 y 9x9 acepta solo numérico; para 16x16 permite texto (letras A-F)
        input.setAttribute('inputmode', getConfig().n === 16 ? 'text' : 'numeric');
        input.setAttribute('maxlength', '1');
        input.autocomplete = 'off';
        input.spellcheck = false;
        input.addEventListener('input', onCellInput);

        cell.appendChild(input);
        cell.dataset.r = String(r);
        cell.dataset.c = String(c);
        if (c === n - 1) cell.style.borderRight = '0';
        if (r === n - 1) cell.style.borderBottom = '0';
        boardEl.appendChild(cell);
      }
    }
  }

  function onCellInput(e) {
    const { symbols } = getConfig();
    const input = e.target;
    const cell = input.closest('.cell');
    cell.classList.remove('solved');
    let v = input.value.toUpperCase();
    // Aceptar solo símbolos válidos
    if (!symbols.includes(v)) {
      // Permitir borrar
      if (v.length === 0) return;
      // Si el usuario pegó más de 1 caracter, intenta tomar el primero válido
      const first = v.split('').find((ch) => symbols.includes(ch));
      input.value = first || '';
    } else {
      input.value = v;
    }
    // Al escribir un número salta sola a la siguiente celda
    if (input.value) {
      const { n } = getConfig();
      const i = Number(cell.dataset.r) * n + Number(cell.dataset.c) + 1;
      if (i < n * n) focusCell(Math.floor(i / n), i % n);
    }
  }

  // Leer tablero a matriz
  function readBoard() {
    const { n } = getConfig();
    const grid = Array.from({ length: n }, () => Array(n).fill(''));
    const cells = boardEl.querySelectorAll('.cell');
    cells.forEach((cell) => {
      const r = parseInt(cell.dataset.r, 10);
      const c = parseInt(cell.dataset.c, 10);
      const v = cell.querySelector('input').value.trim().toUpperCase();
      grid[r][c] = v || '';
    });
    return grid;
  }

  // Escribir matriz al tablero
  function writeBoard(grid) {
    const cells = boardEl.querySelectorAll('.cell');
    cells.forEach((cell) => {
      const r = parseInt(cell.dataset.r, 10);
      const c = parseInt(cell.dataset.c, 10);
      const input = cell.querySelector('input');
      input.value = grid[r][c] || '';
    });
  }

  // Validación
  function validateBoard(grid) {
    const { n, subR, subC, symbols } = getConfig();
    // Reset estados
    boardEl.querySelectorAll('.cell').forEach((cell) => cell.classList.remove('error', 'valid'));

    let ok = true;

    // helpers
    const markError = (r, c) => {
      const selector = `.cell[data-r="${r}"][data-c="${c}"]`;
      const cell = boardEl.querySelector(selector);
      if (cell) cell.classList.add('error');
    };

    // filas
    for (let r = 0; r < n; r++) {
      const seen = new Set();
      for (let c = 0; c < n; c++) {
        const v = grid[r][c];
        if (v === '') continue;
        if (!symbols.includes(v) || seen.has(v)) {
          ok = false; markError(r, c);
        } else seen.add(v);
      }
    }

    // columnas
    for (let c = 0; c < n; c++) {
      const seen = new Set();
      for (let r = 0; r < n; r++) {
        const v = grid[r][c];
        if (v === '') continue;
        if (!symbols.includes(v) || seen.has(v)) {
          ok = false; markError(r, c);
        } else seen.add(v);
      }
    }

    // subcuadrículas
    for (let br = 0; br < n; br += subR) {
      for (let bc = 0; bc < n; bc += subC) {
        const seen = new Set();
        for (let r = 0; r < subR; r++) {
          for (let c = 0; c < subC; c++) {
            const rr = br + r, cc = bc + c;
            const v = grid[rr][cc];
            if (v === '') continue;
            if (!symbols.includes(v) || seen.has(v)) {
              ok = false; markError(rr, cc);
            } else seen.add(v);
          }
        }
      }
    }

    return ok;
  }

  // Solver (backtracking que siempre prueba primero la celda con menos opciones,
  // así resuelve hasta los sudokus más difíciles en milisegundos sin trabar la página).
  // Cada fila, columna y subcuadrícula guarda sus números usados como bits para ir rápido.
  // Devuelve cuántas soluciones encontró (hasta `limit`) y la primera de ellas.
  const MAX_STEPS = 300000; // tope de seguridad para que la página nunca se congele

  function solve(grid, limit = 1, shuffle = false) {
    const { n, subR, subC, symbols } = getConfig();
    const full = (1 << n) - 1;
    const boxOf = (r, c) => Math.floor(r / subR) * (n / subC) + Math.floor(c / subC);
    const rows = Array(n).fill(0), cols = Array(n).fill(0), boxes = Array(n).fill(0);
    const cells = Array(n * n).fill(-1);

    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (grid[r][c] === '') continue;
        const s = symbols.indexOf(grid[r][c]);
        rows[r] |= 1 << s;
        cols[c] |= 1 << s;
        boxes[boxOf(r, c)] |= 1 << s;
        cells[r * n + c] = s;
      }
    }

    let count = 0;
    let solution = null;
    let steps = 0;

    const popcount = (m) => { let k = 0; while (m) { m &= m - 1; k++; } return k; };
    const options = (mask) => {
      const out = [];
      for (let s = 0; s < n; s++) if (mask & (1 << s)) out.push(s);
      return shuffle ? out.sort(() => Math.random() - 0.5) : out;
    };

    function backtrack() {
      if (++steps > MAX_STEPS) throw new Error('demasiado difícil');
      let best = -1, bestMask = 0, bestCount = n + 1;
      for (let i = 0; i < n * n; i++) {
        if (cells[i] !== -1) continue;
        const r = (i / n) | 0, c = i % n;
        const mask = full & ~(rows[r] | cols[c] | boxes[boxOf(r, c)]);
        const k = popcount(mask);
        if (k < bestCount) {
          best = i; bestMask = mask; bestCount = k;
          if (k <= 1) break;
        }
      }
      if (best === -1) {
        count++;
        solution = Array.from({ length: n }, (_, r) => cells.slice(r * n, r * n + n).map((s) => symbols[s]));
        return count >= limit;
      }
      const r = (best / n) | 0, c = best % n, b = boxOf(r, c);
      for (const s of options(bestMask)) {
        const bit = 1 << s;
        cells[best] = s; rows[r] |= bit; cols[c] |= bit; boxes[b] |= bit;
        if (backtrack()) return true;
        rows[r] ^= bit; cols[c] ^= bit; boxes[b] ^= bit;
      }
      cells[best] = -1;
      return false;
    }

    let tooHard = false;
    try {
      backtrack();
    } catch (e) {
      tooHard = true;
    }
    return { count, solution, tooHard };
  }

  // Ejemplo: arma un tablero lleno al azar y le quita números mientras siga teniendo una sola solución
  function makeExample() {
    const { n } = getConfig();
    const empty = Array.from({ length: n }, () => Array(n).fill(''));
    const puzzle = solve(empty, 1, true).solution;
    const blanksWanted = Math.round(n * n * (n === 16 ? 0.5 : 0.6));
    const cells = Array.from({ length: n * n }, (_, i) => i).sort(() => Math.random() - 0.5);
    let blanks = 0;
    for (const i of cells) {
      if (blanks >= blanksWanted) break;
      const r = Math.floor(i / n), c = i % n;
      const keep = puzzle[r][c];
      puzzle[r][c] = '';
      const check = solve(puzzle.map((row) => row.slice()), 2);
      if (check.count === 1 && !check.tooHard) blanks++;
      else puzzle[r][c] = keep;
    }
    return puzzle;
  }

  // Mensajes
  function setMessage(text, type = '') {
    messageEl.className = 'message';
    if (type) messageEl.classList.add(type);
    messageEl.textContent = text;
  }
  function clearMessage() { setMessage(''); }

  // Eventos UI
  sizeSelect.addEventListener('change', renderBoard);
  btnClear.addEventListener('click', () => {
    boardEl.querySelectorAll('input').forEach((i) => (i.value = ''));
    boardEl.querySelectorAll('.cell').forEach((cell) => cell.classList.remove('error', 'valid', 'solved'));
    clearMessage();
  });

  btnValidate.addEventListener('click', () => {
    const grid = readBoard();
    const ok = validateBoard(grid);
    setMessage(ok ? 'Tablero válido.' : 'Hay conflictos en el tablero.', ok ? 'ok' : 'bad');
  });

  btnSolve.addEventListener('click', () => {
    const grid = readBoard();
    // Primero validar entradas actuales
    if (!validateBoard(grid)) {
      setMessage('Corrige los conflictos antes de resolver.', 'bad');
      return;
    }
    const { count, solution, tooHard } = solve(grid.map((row) => row.slice()), 2);
    if (count > 0) {
      writeBoard(solution);
      // Los números que puso el programa se ven en otro color
      boardEl.querySelectorAll('.cell').forEach((cell) => {
        cell.classList.remove('error');
        if (grid[cell.dataset.r][cell.dataset.c] === '') {
          // Cada número aparece un poco después que el anterior, en diagonal
          cell.style.setProperty('--d', (Number(cell.dataset.r) + Number(cell.dataset.c)) * 25 + 'ms');
          cell.classList.add('solved');
        }
      });
      if (count > 1) {
        setMessage('Solución encontrada, pero este sudoku tiene más de una. Revisa que lo hayas copiado bien.', 'ok');
      } else {
        setMessage('Solución encontrada.', 'ok');
      }
    } else if (tooHard) {
      setMessage('Este sudoku es demasiado enredado: probablemente le falta o le sobra algún número.', 'bad');
    } else {
      setMessage('No se encontró solución para esta configuración.', 'bad');
    }
  });

  btnExample.addEventListener('click', () => {
    btnClear.click();
    writeBoard(makeExample());
    setMessage('Ejemplo cargado. Pulsa Resolver para verlo resuelto.');
  });

  // Moverse entre celdas con las flechas
  boardEl.addEventListener('keydown', (e) => {
    const moves = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    const move = moves[e.key];
    if (!move) return;
    const cell = e.target.closest('.cell');
    const { n } = getConfig();
    const r = (Number(cell.dataset.r) + move[0] + n) % n;
    const c = (Number(cell.dataset.c) + move[1] + n) % n;
    focusCell(r, c);
    e.preventDefault();
  });

  function focusCell(r, c) {
    const input = boardEl.querySelector(`.cell[data-r="${r}"][data-c="${c}"] input`);
    if (input) {
      input.focus();
      input.select();
    }
  }

  // Selector de tamaño: los botones cambian el <select> oculto, que es el que lee la lógica
  sizeButtons.forEach((b) => {
    b.addEventListener('click', () => {
      if (sizeSelect.value === b.dataset.size) return;
      sizeSelect.value = b.dataset.size;
      sizeSelect.dispatchEvent(new Event('change'));
    });
  });

  // Al enfocar una casilla se iluminan su fila, su columna, su cuadro y los números iguales
  function highlightFrom(cell) {
    const { subR, subC } = getConfig();
    const r = Number(cell.dataset.r), c = Number(cell.dataset.c);
    const value = cell.querySelector('input').value;
    const br = Math.floor(r / subR), bc = Math.floor(c / subC);
    boardEl.querySelectorAll('.cell').forEach((other) => {
      const rr = Number(other.dataset.r), cc = Number(other.dataset.c);
      const peer = rr === r || cc === c || (Math.floor(rr / subR) === br && Math.floor(cc / subC) === bc);
      const same = value !== '' && other !== cell && other.querySelector('input').value === value;
      other.classList.toggle('focus', other === cell);
      other.classList.toggle('peer', peer && other !== cell);
      other.classList.toggle('same', same);
    });
  }
  function clearHighlight() {
    boardEl.querySelectorAll('.cell').forEach((cell) => cell.classList.remove('focus', 'peer', 'same'));
  }
  boardEl.addEventListener('focusin', (e) => {
    const cell = e.target.closest('.cell');
    if (cell) highlightFrom(cell);
  });
  boardEl.addEventListener('input', (e) => {
    // Tras escribir, el foco salta a la siguiente casilla; si no, actualiza los iguales aquí
    const active = document.activeElement && document.activeElement.closest('.cell');
    if (active) highlightFrom(active);
  });
  boardEl.addEventListener('focusout', (e) => {
    if (!boardEl.contains(e.relatedTarget)) clearHighlight();
  });

  // Tabs
  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const tab = btn.dataset.tab;
      if (tab === 'resolver') {
        tabResolver.classList.add('active');
        tabReglas.classList.remove('active');
      } else {
        tabReglas.classList.add('active');
        tabResolver.classList.remove('active');
      }
    });
  });

  // Init
  initTheme();
  if (themeToggleBtn) themeToggleBtn.addEventListener('click', toggleTheme);
  renderBoard();
})();

