'use client';

import { useEffect, useRef } from 'react';
import type { LogoLoader } from '@/lib/logo-loader/logo-loader';

const DEMO_LOAD_MS = 9000;

/** The loader with a simulated 9-second load. */
export default function LogoLoaderDemo() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    let loader: LogoLoader | undefined;
    let timer = 0;

    // The loader reads window at import time, so it loads on the client only.
    import('@/lib/logo-loader/logo-loader.js').then(({ createLogoLoader }) => {
      if (cancelled || !rootRef.current) return;
      loader = createLogoLoader(rootRef.current);
      // Demo only: pretend loading takes 9 seconds. In real use, call loader.complete()
      // when your content is ready.
      timer = window.setTimeout(() => loader?.complete(), DEMO_LOAD_MS);
    });

    return () => {
      cancelled = true;
      clearTimeout(timer);
      loader?.destroy();
    };
  }, []);

  return <div ref={rootRef} data-logo-loader="" />;
}
