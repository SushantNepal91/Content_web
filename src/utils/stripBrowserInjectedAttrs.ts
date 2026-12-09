// filepath: src/utils/stripBrowserInjectedAttrs.ts
// Remove known browser extension injected attributes that cause SSR/client hydration mismatch
export function stripBrowserInjectedAttrs() {
  if (typeof document === 'undefined') return;
  try {
    const attrs = ['data-new-gr-c-s-check-loaded', 'data-gr-ext-installed'];
    const html = document.documentElement;
    const body = document.body;
    attrs.forEach((a) => {
      if (html && html.removeAttribute) html.removeAttribute(a);
      if (body && body.removeAttribute) body.removeAttribute(a);
    });
  } catch (e) {
    // silent
  }
}
