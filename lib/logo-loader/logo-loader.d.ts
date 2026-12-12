// Types for the drop-in loader in logo-loader.js.

export interface LogoLoader {
  /** Loading is done: finish the current pass and stop on the logo. Resolves once it has landed. */
  complete(): Promise<void>;
  /** Start loading again from the logo. */
  reset(): void;
  /** Stop everything and empty the element (e.g. on unmount). */
  destroy(): void;
  readonly state: 'loading' | 'loaded';
}

export function createLogoLoader(root: HTMLElement, options?: { label?: string }): LogoLoader;
