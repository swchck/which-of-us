import { useEffect, type RefObject } from 'react';

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const smooth = (k: number) => k * k * (3 - 2 * k);
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A part of a pinned scene and how it stands at a given share of the scene's scroll, 0 to 1. */
export interface Actor {
  el: HTMLElement;
  at(p: number): { transform?: string; opacity?: number };
}

/** Keyframes per scene: the ways are curved, and the browser goes straight from one keyframe to the next. */
const FRAMES = 80;

declare global {
  /** Not in TypeScript's DOM library yet. */
  var ViewTimeline: (new (options: { subject: Element; axis?: 'block' }) => AnimationTimeline) | undefined;
}

/**
 * Plays a scene pinned to the window as a tall section scrolls by. Where the browser can tie an animation to the scroll,
 * the parts move on its compositor thread, in step with the scroll itself whatever the page is busy with; elsewhere they
 * are moved once per frame.
 *
 * `cast` sets the sizes for a window of the given size and names the moving parts; it is called again when the size
 * changes. `watch` hears the share of the scroll at most once per frame, for things that switch rather than move.
 */
export function useScene(
  ref: RefObject<HTMLElement | null>,
  cast: (vw: number, vh: number, section: HTMLElement) => Actor[],
  watch: (p: number, section: HTMLElement) => void,
): void {
  useEffect(() => {
    const section = ref.current;
    const pin = section?.querySelector<HTMLElement>('.pin');
    if (!section || !pin) return;
    const Timeline = globalThis.ViewTimeline;
    let actors: Actor[] = [];
    let playing: Animation[] = [];
    let frame = 0;
    const run = () => {
      frame = 0;
      const box = section.getBoundingClientRect();
      const p = clamp(-box.top / Math.max(1, box.height - innerHeight));
      if (!Timeline) {
        for (const { el, at } of actors) {
          const { transform, opacity } = at(p);
          if (transform !== undefined) el.style.transform = transform;
          if (opacity !== undefined) el.style.opacity = String(opacity);
        }
      }
      watch(p, section);
    };
    const ask = () => (frame ||= requestAnimationFrame(run));
    const build = () => {
      for (const a of playing) a.cancel();
      actors = cast(pin.clientWidth, pin.clientHeight, section);
      if (Timeline) {
        const timeline = new Timeline({ subject: section, axis: 'block' });
        playing = actors.map(({ el, at }) => {
          const frames = Array.from({ length: FRAMES + 1 }, (_, i) => at(i / FRAMES)) as Keyframe[];
          // for a section taller than the window «contain» is the stretch where it covers the whole window
          const options = { timeline, fill: 'both', rangeStart: 'contain 0%', rangeEnd: 'contain 100%' };
          return el.animate(frames, options as KeyframeAnimationOptions);
        });
      }
      run();
    };
    const resized = new ResizeObserver(build);
    resized.observe(pin);
    addEventListener('scroll', ask, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', ask);
      resized.disconnect();
      for (const a of playing) a.cancel();
    };
    // both callbacks are expected to be stable: they read refs and set styles
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref]);
}
