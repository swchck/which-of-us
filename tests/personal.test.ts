import { describe, expect, it } from 'vitest';
import { keepInk } from '../client/src/phone/personal.js';
import type { Personal, Stroke } from '../shared/protocol.js';

const line = (x: number): Stroke => ({ c: '#000', w: 4, p: [x, 0, x + 1, 1] });
// what reaches the phone: the server's object after a JSON round trip, where undefined keys vanish
const wire = (p: Personal): Personal => JSON.parse(JSON.stringify(p)) as Personal;

describe('keepInk', () => {
  const first: Personal = { kind: 'draw', done: false, section: 'Ноги', guide: [line(1)], strokes: [line(2)] };

  it('keeps the guide and own strokes when a later copy in the phase arrives without them', () => {
    const later = wire({ kind: 'draw', done: false, section: 'Ноги', guide: undefined, strokes: undefined });
    expect('guide' in later).toBe(false);
    const merged = keepInk(wire(first), later, true) as Extract<Personal, { kind: 'draw' }>;
    expect(merged.guide).toEqual([line(1)]);
    expect(merged.strokes).toEqual([line(2)]);
  });

  it('drops the old ink once the phase changes', () => {
    const next = wire({ kind: 'draw', done: false, section: 'Голова' });
    const merged = keepInk(wire(first), next, false) as Extract<Personal, { kind: 'draw' }>;
    expect(merged.guide).toBeUndefined();
    expect(merged.strokes).toBeUndefined();
  });

  it('leaves a personal view of another kind alone', () => {
    const next = wire({ kind: 'photo', done: false });
    expect(keepInk(wire(first), next, true)).toEqual({ kind: 'photo', done: false });
  });
});
