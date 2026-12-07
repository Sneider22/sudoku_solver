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
    cell.classList.remove('solved', 'ocr');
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
    boardEl.querySelectorAll('.cell').forEach((cell) => cell.classList.remove('error', 'valid', 'solved', 'ocr'));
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
        cell.classList.remove('error', 'ocr');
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

  // ---------- Cargar el sudoku desde una foto (OCR) ----------
  // La imagen nunca sale del navegador: se recorta, se parte en 81 casillas y
  // cada número se lee con Tesseract.js, que se descarga solo la primera vez que se usa.
  const TESSERACT_SRC = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
  const CELL = 96; // píxeles por casilla al analizar la imagen

  const btnPhoto = document.getElementById('btn-photo');
  const photoInput = document.getElementById('photo-input');
  const ocrModal = document.getElementById('ocr-modal');
  const ocrImg = document.getElementById('ocr-img');
  const ocrBox = document.getElementById('ocr-box');
  const ocrStatus = document.getElementById('ocr-status');
  const btnOcrRead = document.getElementById('btn-ocr-read');
  const btnOcrCancel = document.getElementById('btn-ocr-cancel');

  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

  // Recuadro de recorte, en fracciones (0 a 1) del tamaño de la imagen
  let crop = { x: 0.05, y: 0.05, w: 0.9, h: 0.9 };
  let ocrBusy = false;
  let tesseractLoading = null;

  function loadTesseract() {
    if (window.Tesseract) return Promise.resolve();
    if (!tesseractLoading) {
      tesseractLoading = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = TESSERACT_SRC;
        s.onload = resolve;
        s.onerror = () => {
          tesseractLoading = null;
          s.remove();
          reject(new Error('no se pudo cargar el lector'));
        };
        document.head.appendChild(s);
      });
    }
    return tesseractLoading;
  }

  function drawCropBox() {
    ocrBox.style.left = crop.x * 100 + '%';
    ocrBox.style.top = crop.y * 100 + '%';
    ocrBox.style.width = crop.w * 100 + '%';
    ocrBox.style.height = crop.h * 100 + '%';
  }

  function openOcr(file) {
    if (!file || !file.type.startsWith('image/')) return;
    ocrImg.onload = () => {
      // Arranca con un cuadrado centrado que ocupa casi toda la imagen
      const ratio = ocrImg.naturalWidth / ocrImg.naturalHeight;
      const side = 0.9;
      crop = ratio > 1
        ? { w: side / ratio, h: side, x: (1 - side / ratio) / 2, y: (1 - side) / 2 }
        : { w: side, h: side * ratio, x: (1 - side) / 2, y: (1 - side * ratio) / 2 };
      drawCropBox();
    };
    ocrImg.src = URL.createObjectURL(file);
    ocrStatus.textContent = 'Ajusta el recuadro a los bordes de la cuadrícula.';
    btnOcrRead.disabled = false;
    ocrModal.hidden = false;
    loadTesseract().catch(() => {}); // se va descargando mientras el usuario ajusta el recuadro
  }

  function closeOcr() {
    if (ocrBusy) return;
    ocrModal.hidden = true;
    if (ocrImg.src) URL.revokeObjectURL(ocrImg.src);
    ocrImg.removeAttribute('src');
    photoInput.value = '';
  }

  // Mover el recuadro arrastrándolo, o cambiar su tamaño desde las esquinas
  let drag = null;
  ocrBox.addEventListener('pointerdown', (e) => {
    drag = {
      handle: e.target.dataset.handle || 'move',
      x: e.clientX,
      y: e.clientY,
      start: { ...crop },
      rect: ocrImg.getBoundingClientRect(),
    };
    ocrBox.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  ocrBox.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = (e.clientX - drag.x) / drag.rect.width;
    const dy = (e.clientY - drag.y) / drag.rect.height;
    const s = drag.start;
    const MIN = 0.1;
    let { x, y, w, h } = s;
    if (drag.handle === 'move') {
      x = clamp(s.x + dx, 0, 1 - s.w);
      y = clamp(s.y + dy, 0, 1 - s.h);
    } else {
      if (drag.handle.includes('l')) { x = clamp(s.x + dx, 0, s.x + s.w - MIN); w = s.x + s.w - x; }
      if (drag.handle.includes('r')) w = clamp(s.w + dx, MIN, 1 - s.x);
      if (drag.handle.includes('t')) { y = clamp(s.y + dy, 0, s.y + s.h - MIN); h = s.y + s.h - y; }
      if (drag.handle.includes('b')) h = clamp(s.h + dy, MIN, 1 - s.y);
    }
    crop = { x, y, w, h };
    drawCropBox();
  });
  ocrBox.addEventListener('pointerup', () => { drag = null; });
  ocrBox.addEventListener('pointercancel', () => { drag = null; });

  // Recorta la cuadrícula y la escala a 9 x CELL píxeles por lado
  function cropToImageData() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = CELL * 9;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const W = ocrImg.naturalWidth, H = ocrImg.naturalHeight;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(ocrImg, crop.x * W, crop.y * H, crop.w * W, crop.h * H, 0, 0, canvas.width, canvas.height);
    return ctx.getImageData(0, 0, canvas.width, canvas.height);
  }

  // Pasa la imagen a blanco y negro con el umbral de Otsu.
  // Marca como "tinta" lo que menos abunda, así funciona igual con capturas en modo claro u oscuro.
  function binarize(img) {
    const { data, width, height } = img;
    const total = width * height;
    const gray = new Uint8Array(total);
    const hist = new Array(256).fill(0);
    for (let i = 0; i < total; i++) {
      const g = ((data[i * 4] * 299 + data[i * 4 + 1] * 587 + data[i * 4 + 2] * 114) / 1000) | 0;
      gray[i] = g;
      hist[g]++;
    }
    let sum = 0;
    for (let t = 0; t < 256; t++) sum += t * hist[t];
    let sumB = 0, wB = 0, best = -1, threshold = 128;
    for (let t = 0; t < 256; t++) {
      wB += hist[t];
      if (!wB) continue;
      const wF = total - wB;
      if (!wF) break;
      sumB += t * hist[t];
      const between = wB * wF * (sumB / wB - (sum - sumB) / wF) ** 2;
      if (between > best) { best = between; threshold = t; }
    }
    let dark = 0;
    for (let i = 0; i < total; i++) if (gray[i] <= threshold) dark++;
    const inkIsDark = dark < total / 2;
    const ink = new Uint8Array(total);
    for (let i = 0; i < total; i++) ink[i] = (gray[i] <= threshold) === inkIsDark ? 1 : 0;
    return { ink, width };
  }

  // Busca el número de una casilla: la mancha de tinta más grande cerca del centro.
  // Devuelve un canvas con el número negro sobre blanco y centrado, o null si la casilla está vacía.
  function extractDigit(bin, r, c) {
    const margin = Math.round(CELL * 0.1); // deja fuera las líneas de la cuadrícula
    const size = CELL - 2 * margin;
    const x0 = c * CELL + margin, y0 = r * CELL + margin;
    const at = (x, y) => bin.ink[(y0 + y) * bin.width + (x0 + x)];

    const labels = new Int32Array(size * size);
    let best = null;
    let label = 0;
    for (let sy = 0; sy < size; sy++) {
      for (let sx = 0; sx < size; sx++) {
        if (!at(sx, sy) || labels[sy * size + sx]) continue;
        label++;
        const stack = [sy * size + sx];
        labels[sy * size + sx] = label;
        let count = 0, minX = sx, maxX = sx, minY = sy, maxY = sy;
        while (stack.length) {
          const p = stack.pop();
          const x = p % size, y = (p / size) | 0;
          count++;
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
          for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
            if (nx < 0 || ny < 0 || nx >= size || ny >= size) continue;
            const q = ny * size + nx;
            if (!labels[q] && at(nx, ny)) { labels[q] = label; stack.push(q); }
          }
        }
        const cx = (minX + maxX) / 2 / size, cy = (minY + maxY) / 2 / size;
        const centered = cx > 0.25 && cx < 0.75 && cy > 0.25 && cy < 0.75;
        const tallEnough = maxY - minY + 1 >= size * 0.25;
        const notALine = maxX - minX + 1 < size * 0.9 && maxY - minY + 1 < size * 0.95;
        if (centered && tallEnough && notALine && (!best || count > best.count)) {
          best = { label, count, minX, maxX, minY, maxY };
        }
      }
    }
    if (!best || best.count < size * size * 0.006) return null;

    const OUT = 96;
    const out = document.createElement('canvas');
    out.width = out.height = OUT;
    const ctx = out.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, OUT, OUT);
    const w = best.maxX - best.minX + 1, h = best.maxY - best.minY + 1;
    const scale = (OUT * 0.6) / h;
    const ox = (OUT - w * scale) / 2, oy = (OUT - h * scale) / 2;
    ctx.fillStyle = '#000';
    for (let y = best.minY; y <= best.maxY; y++) {
      for (let x = best.minX; x <= best.maxX; x++) {
        if (labels[y * size + x] === best.label) {
          ctx.fillRect(ox + (x - best.minX) * scale, oy + (y - best.minY) * scale, Math.ceil(scale), Math.ceil(scale));
        }
      }
    }
    return out;
  }

  async function readSudoku() {
    ocrBusy = true;
    btnOcrRead.disabled = true;
    btnOcrCancel.disabled = true;
    let worker = null;
    try {
      ocrStatus.textContent = 'Preparando el lector (la primera vez tarda un poco)…';
      await loadTesseract();
      worker = await window.Tesseract.createWorker('eng');
      await worker.setParameters({ tessedit_char_whitelist: '123456789' });

      const bin = binarize(cropToImageData());
      const grid = Array.from({ length: 9 }, () => Array(9).fill(''));
      let found = 0;
      // Casillas con tinta: se leen primero como un carácter suelto y, si Tesseract
      // no reconoce nada, se reintenta con otros modos de lectura.
      let pending = [];
      for (let i = 0; i < 81; i++) {
        const digit = extractDigit(bin, Math.floor(i / 9), i % 9);
        if (digit) pending.push({ i, digit });
      }
      const modes = ['10', '8', '13'];
      for (let m = 0; m < modes.length && pending.length; m++) {
        await worker.setParameters({ tessedit_pageseg_mode: modes[m] });
        const missed = [];
        for (let k = 0; k < pending.length; k++) {
          ocrStatus.textContent = m === 0
            ? `Leyendo casillas… ${Math.round((k / pending.length) * 100)}%`
            : 'Revisando las casillas dudosas…';
          const { i, digit } = pending[k];
          const { data } = await worker.recognize(digit);
          const ch = (data.text || '').replace(/[^1-9]/g, '').charAt(0);
          if (ch) { grid[Math.floor(i / 9)][i % 9] = ch; found++; }
          else missed.push(pending[k]);
        }
        pending = missed;
      }

      ocrBusy = false;
      closeOcr();
      sizeSelect.value = '9';
      renderBoard();
      writeBoard(grid);
      boardEl.querySelectorAll('.cell').forEach((cell) => {
        if (grid[cell.dataset.r][cell.dataset.c]) cell.classList.add('ocr');
      });
      if (!found) {
        setMessage('No se encontraron números. Prueba con una imagen más nítida o ajusta mejor el recuadro.', 'bad');
      } else if (!validateBoard(grid)) {
        setMessage(`Se leyeron ${found} números, pero algunos chocan entre sí (en rojo). Corrígelos antes de resolver.`, 'bad');
      } else {
        setMessage(`Se leyeron ${found} números (resaltados). Revisa que coincidan con tu imagen y pulsa Resolver.`, 'ok');
      }
    } catch (err) {
      ocrStatus.textContent = 'No se pudo leer la imagen. Revisa tu conexión a internet e inténtalo de nuevo.';
      btnOcrRead.disabled = false;
    } finally {
      ocrBusy = false;
      btnOcrCancel.disabled = false;
      if (worker) worker.terminate();
    }
  }

  btnPhoto.addEventListener('click', () => photoInput.click());
  photoInput.addEventListener('change', () => openOcr(photoInput.files[0]));
  btnOcrCancel.addEventListener('click', closeOcr);
  btnOcrRead.addEventListener('click', readSudoku);
  ocrModal.addEventListener('click', (e) => { if (e.target === ocrModal) closeOcr(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !ocrModal.hidden) closeOcr(); });
  // También se puede pegar una captura con Ctrl+V
  document.addEventListener('paste', (e) => {
    if (!ocrModal.hidden) return;
    const item = Array.from(e.clipboardData?.items || []).find((it) => it.type.startsWith('image/'));
    if (item) openOcr(item.getAsFile());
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

