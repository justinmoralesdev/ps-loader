# PS loader

An animated loading indicator built from the PS logo. No dependencies and no build step: one CSS file and one JS file.

## What it does

1. Starts as the still logo, then turns into a rotating diamond and the squares start moving.
2. While loading, the squares slide around the diamond.
3. Spins a full turn, comes toward the viewer, and lands back on the logo.
4. If loading is still going, it plays again straight away. When loading is done, it stops on the logo.

The logo's two empty cells are transparent, so the page background shows through.

## Use it

Copy `logo-loader.css` and `logo-loader.js` into your project.

```html
<link rel="stylesheet" href="logo-loader.css">

<div data-logo-loader></div>

<script type="module">
  import { createLogoLoader } from './logo-loader.js';

  const loader = createLogoLoader(document.querySelector('[data-logo-loader]'));

  // When your content is ready:
  await loader.complete(); // finishes the current pass and stops on the logo
</script>
```

| Method | What it does |
|---|---|
| `loader.complete()` | Loading is done. Finishes on the logo. Returns a promise that resolves once it has landed. |
| `loader.reset()` | Start loading again from the logo. |
| `loader.state` | `'loading'` or `'loaded'` |

### Size

The loader is a 3×3 grid. Set the size of one cell with `--cell` (default `32px`):

```css
.logo-loader { --cell: 48px; }
```

### Timing

- Diamond loop speed: `--loop` in CSS (default `6s` per full cycle).
- Time spent in the diamond loop each pass: `LOOP_MS` at the top of `logo-loader.js`.

### Accessibility

- The element is a `role="status"` region labelled "Loading", which changes to "Loaded" when it finishes.
- With reduced motion turned on, nothing travels or spins. The logo just pulses gently until loading is done.

## Logo

`logo.svg` is the static logo on its own. It has the same colours as the loader, and its two empty cells are transparent.

## Demo

`index.html` shows the loader with a simulated 9-second load. To run it (needs Node 18 or newer, no packages to install):

```bash
npm run dev   # or: npm start
```

Then open http://localhost:8000. To use another port, run `PORT=3000 npm start`.

Opening `index.html` directly as a file won't work, because browsers block JS modules loaded that way.

## Credit

The loader motion is adapted from [grumpy-stingray-26](https://uiverse.io/ZacharyCrespin/grumpy-stingray-26) by Zachary Crespin on Uiverse.io, MIT License. See `LICENSE`.
