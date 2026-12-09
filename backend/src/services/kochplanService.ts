export interface KochplanTiming {
  startAt: string;
  servedAt: string;
  totalMinutes: number;
  countdown: boolean;
}

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function timeToMinutes(value: string): number {
  const match = TIME_PATTERN.exec(value);
  if (!match) throw new Error(`Ungültige Uhrzeit: ${value}`);
  return Number(match[1]) * 60 + Number(match[2]);
}

export function minutesToTime(minutes: number): string {
  const normalized = ((minutes % 1440) + 1440) % 1440;
  return `${String(Math.floor(normalized / 60)).padStart(2, '0')}:${String(normalized % 60).padStart(2, '0')}`;
}

export function parseKochplanTags(tags: string[]): KochplanTiming {
  const startAt = tags.find((tag) => tag.startsWith('start:'))?.slice(6);
  const servedAt = tags.find((tag) => tag.startsWith('serve:'))?.slice(6);
  if (!startAt || !servedAt) throw new Error('Start- oder Servierzeit fehlt');

  const startMinutes = timeToMinutes(startAt);
  let serveMinutes = timeToMinutes(servedAt);
  if (serveMinutes < startMinutes) serveMinutes += 1440;

  return {
    startAt,
    servedAt,
    totalMinutes: serveMinutes - startMinutes,
    countdown: tags.includes('modus:countdown'),
  };
}
