import { parseKochplanTags } from './kochplanService';

describe('parseKochplanTags', () => {
  it('liest Start, Servierzeit, Dauer und Countdown-Modus', () => {
    expect(parseKochplanTags(['start:18:15', 'serve:19:00', 'modus:countdown'])).toEqual({
      startAt: '18:15',
      servedAt: '19:00',
      totalMinutes: 45,
      countdown: true,
    });
  });
});
