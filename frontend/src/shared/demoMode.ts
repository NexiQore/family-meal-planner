// Demo-Modus (Keynote): wird beim Einstieg über /demo/<szenario>/<ansicht> gesetzt und gilt für die ganze Sitzung.
const KEY = 'fmp-demo';
export const setDemoMode = () => { try { sessionStorage.setItem(KEY, '1'); } catch { /* ignorieren */ } };
export const isDemoMode = () => {
  try {
    // Normale Anmeldung (Login-Seite, z. B. nach Logout) beendet den Demo-Modus
    if (window.location.pathname.startsWith('/login')) { sessionStorage.removeItem(KEY); return false; }
    return sessionStorage.getItem(KEY) === '1' || window.location.pathname.startsWith('/demo/'); } catch { return false; }
};
