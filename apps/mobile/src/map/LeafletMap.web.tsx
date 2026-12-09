import { createElement, useEffect } from 'react';

/** Web (Expo web preview): same Leaflet page in an iframe; messages arrive via window.postMessage. */
export function LeafletMap({ html, onOpen }: { html: string; onOpen: (slug: string) => void }) {
  useEffect(() => {
    const handler = (e: MessageEvent) => {
      try {
        const msg = JSON.parse(String(e.data)) as { type?: string; slug?: string };
        if (msg.type === 'open' && msg.slug) onOpen(msg.slug);
      } catch {
        /* not ours */
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [onOpen]);
  return createElement('iframe', {
    srcDoc: html,
    title: 'Map of destinations',
    style: { border: 0, position: 'absolute', inset: 0, width: '100%', height: '100%' },
  });
}
