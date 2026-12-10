// Demo-Modus (Keynote): wird beim Einstieg über /demo/<szenario>/<ansicht> gesetzt und gilt für die ganze Sitzung.
const KEY = 'fmp-demo';
export const setDemoMode = () => { try { sessionStorage.setItem(KEY, '1'); } catch { /* ignorieren */ } };
export const isDemoMode = () => {
  try { return sessionStorage.getItem(KEY) === '1' || window.location.pathname.startsWith('/demo/'); } catch { return false; }
};
