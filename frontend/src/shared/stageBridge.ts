// Steuerung des Planners von der Bühne per postMessage (nur Demo, nur localhost).
// Nachrichten: {t:'scroll', y:px, dauer:ms} | {t:'scroll', tag:'24.12.'|'25.12.'|'26.12.', dauer:ms} | {t:'scroll', to:'anfang'|'ende', dauer:ms}
// Alle anderen Nachrichten werden als window-Event 'stage' (detail = Nachricht) weitergereicht.
import { useEffect } from 'react';

let laeuft = 0;
export function stageScroll(ziel: number, dauer: number) {
  const start = window.scrollY, delta = ziel - start, t0 = performance.now(), id = ++laeuft;
  if (dauer <= 0) { window.scrollTo(0, ziel); return; }
  const schritt = (jetzt: number) => {
    if (id !== laeuft) return;
    const p = Math.min(1, (jetzt - t0) / dauer);
    const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    window.scrollTo(0, start + delta * e);
    if (p < 1) requestAnimationFrame(schritt);
  };
  requestAnimationFrame(schritt);
}

export function useStageBridge() {
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(event.origin)) return;
      const d = event.data;
      if (!d || typeof d !== 'object' || typeof d.t !== 'string') return;
      if (d.t === 'scroll') {
        const dauer = Number(d.dauer ?? 0);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (typeof d.y === 'number') stageScroll(Math.max(0, Math.min(max, d.y)), dauer);
        else if (d.tag) {
          const el = document.querySelector(`[data-tag="${CSS.escape(String(d.tag))}"]`) as HTMLElement | null;
          if (el) stageScroll(Math.max(0, Math.min(max, el.getBoundingClientRect().top + window.scrollY - 8)), dauer);
        } else if (d.to === 'ende') stageScroll(max, dauer);
        else stageScroll(0, dauer);
      } else window.dispatchEvent(new CustomEvent('stage', { detail: d }));
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, []);
}
