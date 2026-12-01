import type { Personal, Stroke } from '../../../shared/protocol.js';

type WithInk = { strokes?: Stroke[]; guide?: Stroke[] };

/**
 * Fills in the own strokes and the monster guide that the server sends only once per phase.
 * Later copies in the same phase arrive without those keys (JSON drops the undefined the server
 * leaves there), so the phone carries the first copy forward instead of wiping the pad.
 */
export function keepInk(prev: Personal | undefined, next: Personal, samePhase: boolean): Personal {
  if (!prev || !samePhase || prev.kind !== next.kind) return next;
  const had = prev as WithInk;
  const now = next as WithInk;
  if (had.strokes !== undefined && now.strokes === undefined) now.strokes = had.strokes;
  if (had.guide !== undefined && now.guide === undefined) now.guide = had.guide;
  return next;
}
