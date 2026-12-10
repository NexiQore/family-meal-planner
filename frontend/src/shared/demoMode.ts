// Demo-Modus (Keynote): wird beim Einstieg über /demo/<szenario>/<ansicht> gesetzt und gilt für die ganze Sitzung.
const KEY = 'fmp-demo';
const SCENARIO_KEY = 'fmp-demo-scenario';
export const setDemoMode = () => { try { sessionStorage.setItem(KEY, '1'); } catch { /* ignorieren */ } };
export const setDemoScenario = (scenario: string) => { try { sessionStorage.setItem(SCENARIO_KEY, scenario); } catch { /* ignorieren */ } };
export const getDemoScenario = () => { try { return sessionStorage.getItem(SCENARIO_KEY) || 'basis'; } catch { return 'basis'; } };
export const isDemoMode = () => {
  try {
    // Normale Anmeldung (Login-Seite, z. B. nach Logout) beendet den Demo-Modus
    if (window.location.pathname.startsWith('/login')) { sessionStorage.removeItem(KEY); return false; }
    return sessionStorage.getItem(KEY) === '1' || window.location.pathname.startsWith('/demo/'); } catch { return false; }
};
