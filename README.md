# PS loader

An animated loading indicator built from the PS logo. The loader itself has no dependencies and no build step: one CSS file and one JS file, in `lib/logo-loader/`. The demo page runs on Next.js.

## What it does

1. Starts as the still logo, then turns into a rotating diamond and the squares start moving.
2. While loading, the squares slide around the diamond.
3. Spins a full turn, comes toward the viewer, and lands back on the logo.
4. If loading is still going, it plays again straight away. When loading is done, it stops on the logo.

The logo's two empty cells are transparent, so the page background shows through.

## Use it

Copy `lib/logo-loader/logo-loader.css` and `lib/logo-loader/logo-loader.js` into your project (plus `logo-loader.d.ts` for TypeScript).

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
| `loader.destroy()` | Stop everything and empty the element, e.g. when a React component unmounts. |
| `loader.state` | `'loading'` or `'loaded'` |

### In React or Next.js

The module reads `window` when it loads, so import it on the client inside an effect and
destroy it on unmount. `components/LogoLoaderDemo.tsx` is a working example.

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

`public/logo.svg` is the static logo on its own. It has the same colours as the loader, and its two empty cells are transparent.

## Demo

`app/page.tsx` shows the loader with a simulated 9-second load (Next.js 16, static export).
Needs Node 20.9 or newer:

```bash
npm install
npm run dev -- --port 5175
```

Then open http://localhost:5175. `npm run build` writes the static demo to `out/`, which any
static host can serve.

## Credit

The loader motion is adapted from [grumpy-stingray-26](https://uiverse.io/ZacharyCrespin/grumpy-stingray-26) by Zachary Crespin on Uiverse.io.
