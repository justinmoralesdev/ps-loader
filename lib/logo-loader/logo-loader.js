/*
 * From Uiverse.io by ZacharyCrespin - https://uiverse.io/ZacharyCrespin/grumpy-stingray-26
 * MIT License, Copyright (c) ZacharyCrespin (Zachary Crespin)
 *
 * Usage:
 *   const loader = createLogoLoader(document.querySelector('[data-logo-loader]'));
 *     Plays logo -> diamond loop -> spin -> logo, and replays straight away
 *     for as long as loading continues.
 *   await loader.complete();  // loading is done: finish the current pass and stop on the logo
 *   loader.reset();           // start loading again
 *   loader.destroy();         // stop everything and empty the element (e.g. on unmount)
 */

// Logo cells, [column, row]. (0,0) and (1,1) are the empty "black" cells.
const LOGO = [
  { color: '#8dc63f', cell: [1, 0] }, // light green
  { color: '#009245', cell: [2, 0] }, // green
  { color: '#d9e021', cell: [0, 1] }, // yellow
  { color: '#006837', cell: [2, 1] }, // dark green
  { color: '#ec008c', cell: [0, 2] }, // magenta
  { color: '#0083ca', cell: [1, 2] }, // blue
  { color: '#5db4a9', cell: [2, 2] }, // teal
];

const INTRO_MS = 1200;
const LOOP_MS = 2400; // time in the diamond loop each pass
const SETTLE_MS = 1800;
const EASE_IN_OUT = 'cubic-bezier(0.65, 0, 0.35, 1)';
const INTRO_EASE = 'cubic-bezier(0.45, 0, 0.2, 1)';
const SPIN_EASE = 'cubic-bezier(0.45, 0, 0.15, 1)'; // gentle start, long soft landing
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export function createLogoLoader(root, { label = 'Loading' } = {}) {
  root.classList.add('logo-loader');
  root.setAttribute('role', 'status');
  root.setAttribute('aria-label', label);
  // Each square is two layers: the outer one runs the CSS loading loop,
  // the inner tile carries the colour and the opening offset.
  root.replaceChildren(
    ...LOGO.map(({ color, cell: [x, y] }) => {
      const square = document.createElement('span');
      square.className = 'logo-loader__square';
      square.setAttribute('aria-hidden', 'true');
      square.style.setProperty('--color', color);
      square.style.setProperty('--x', x);
      square.style.setProperty('--y', y);
      const tile = document.createElement('span');
      tile.className = 'logo-loader__tile';
      square.append(tile);
      return square;
    }),
  );

  const squares = [...root.children];
  const tiles = squares.map((square) => square.firstElementChild);
  let running = [];
  let timer = 0;
  let loading = true;
  let phase = 'intro'; // intro -> loop -> finish -> (intro again | done)
  let resolveDone = () => {};
  let done = new Promise((r) => { resolveDone = r; });

  const logoTransform = (i) => {
    const cell = squares[0].offsetWidth;
    const [x, y] = LOGO[i].cell;
    return `translate(${x * cell}px, ${y * cell}px) scale(1)`;
  };

  const matrixOf = (el) => {
    const t = getComputedStyle(el).transform;
    return new DOMMatrix(t === 'none' ? undefined : t);
  };

  // Opening move: start as the still, upright logo and blend into the loading loop.
  // The loop is already running underneath; the tiles start offset onto the logo
  // and that offset melts away, so the squares flow straight into motion with no stop.
  function intro() {
    running.forEach((a) => a.cancel());
    running = [];
    clearTimeout(timer);
    phase = 'intro';
    root.classList.remove('is-loaded');
    root.setAttribute('aria-label', label);
    squares.forEach((square) => { square.style.transform = ''; });
    tiles.forEach((tile) => { tile.style.transform = ''; });

    // Restart the CSS loop from its first frame.
    squares.forEach((square) => { square.style.animation = 'none'; });
    void root.offsetWidth;
    squares.forEach((square) => { square.style.animation = ''; });

    if (reducedMotion.matches) return;

    const cell = squares[0].offsetWidth;
    running = squares.map((square, i) => {
      // Offset that puts this tile on its logo cell while its square sits at the loop's start.
      const m = matrixOf(square);
      const s = m.a;
      const [x, y] = LOGO[i].cell;
      const dx = (x * cell - m.e) / s;
      const dy = (y * cell - m.f) / s;
      return tiles[i].animate(
        [{ transform: `translate(${dx}px, ${dy}px) scale(${1 / s})` }, { transform: 'none' }],
        { duration: INTRO_MS, delay: i * 30, easing: INTRO_EASE, fill: 'backwards' },
      );
    });
    running.push(
      root.animate([{ rotate: '0deg' }, { rotate: '45deg' }], { duration: INTRO_MS, easing: INTRO_EASE }),
    );
    timer = setTimeout(() => { phase = 'loop'; timer = setTimeout(finish, LOOP_MS); }, INTRO_MS);
  }

  // Spin and settle into the logo. Afterwards: replay if still loading, otherwise stop.
  function finish() {
    clearTimeout(timer);
    phase = 'finish';

    // Read where everything is right now (mid-loop or mid-intro) before stopping it.
    const fromRotate = getComputedStyle(root).rotate;
    const froms = squares.map((square, i) => matrixOf(square).multiply(matrixOf(tiles[i])).toString());
    running.forEach((a) => a.cancel());
    tiles.forEach((tile) => { tile.style.transform = ''; });

    running = squares.map((square, i) => {
      // Freeze each square where it is, then travel to its logo cell.
      const from = froms[i];
      square.style.animation = 'none';
      square.style.transform = from;
      // Squares glide into the logo during the spin and arrive as it comes to rest.
      return square.animate(
        [{ transform: from }, { transform: logoTransform(i) }],
        { duration: 1100, delay: 450 + i * 40, easing: EASE_IN_OUT, fill: 'forwards' },
      );
    });
    // Spin and zoom run as separate properties so each has one continuous curve:
    // the spin only ever turns one way and eases straight into upright (45° → 360°),
    // while the logo swells toward the viewer and back to normal size.
    running.push(
      root.animate([{ rotate: fromRotate }, { rotate: '360deg' }], {
        duration: SETTLE_MS,
        easing: SPIN_EASE,
        fill: 'forwards',
      }),
      root.animate(
        [
          { scale: '1', easing: EASE_IN_OUT },
          { scale: '1.75', offset: 0.4, easing: EASE_IN_OUT },
          { scale: '1' },
        ],
        { duration: SETTLE_MS, fill: 'forwards' },
      ),
    );
    const pass = running;
    Promise.all(pass.map((a) => a.finished))
      .then(() => {
        if (running !== pass) return;
        // The logo is both the end of a pass and the start of the next, so the replay is seamless.
        if (loading) intro();
        else stop();
      })
      .catch(() => {}); // cancelled by reset()
  }

  function stop() {
    phase = 'done';
    root.classList.add('is-loaded');
    root.setAttribute('aria-label', 'Loaded');
    resolveDone();
  }

  // Loading is done. Mid-intro or mid-loop: finish now. Mid-spin: let it land, then stop.
  function complete() {
    if (!loading) return done;
    loading = false;
    if (reducedMotion.matches) stop();
    else if (phase === 'intro' || phase === 'loop') finish();
    return done;
  }

  function reset() {
    if (!loading) done = new Promise((r) => { resolveDone = r; });
    loading = true;
    intro();
  }

  // Tear-down for hosts that remove the loader (a React unmount, a route change).
  function destroy() {
    running.forEach((a) => a.cancel());
    running = [];
    clearTimeout(timer);
    root.replaceChildren();
  }

  intro();

  return { complete, reset, destroy, get state() { return phase === 'done' ? 'loaded' : 'loading'; } };
}
