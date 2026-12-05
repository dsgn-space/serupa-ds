import { expect, test } from 'vitest';

// The browser script (serupa.iife.js) loaded from a data: or blob: URL: it has no folder to find serupa-icons.iife.js
// in. It threw "Invalid URL" as it ran, so window.Serupa was never set.
test('loaded from a data: URL, the browser script still puts the components on window.Serupa', async () => {
  const script = document.createElement('script');
  script.src = 'data:text/javascript,void 0';
  Object.defineProperty(document, 'currentScript', { configurable: true, get: () => script });
  try {
    await import('./browser');
    expect(typeof (window as unknown as { Serupa?: Record<string, unknown> }).Serupa?.Button).not.toBe('undefined');
  } finally {
    delete (document as unknown as { currentScript?: unknown }).currentScript;
  }
});
