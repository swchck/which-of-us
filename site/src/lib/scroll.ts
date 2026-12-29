import { useEffect, type RefObject } from 'react';

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const smooth = (k: number) => k * k * (3 - 2 * k);
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A phone on its side: matches the last block of index.css. */
export const isLow = () => matchMedia('(max-height: 500px) and (orientation: landscape)').matches;

/**
 * Keeps the visitor at the same point of the same section when the window turns. The sections are measured in window
 * heights, so the browser's own scroll offset would land them somewhere else on the page.
 */
export function keepPlace(): () => void {
  let place: { el: HTMLElement; share: number } | undefined;
  let width = innerWidth;
  let frame = 0;
  const note = () => {
    // the browser moves the page by itself while it turns, and that is not the visitor
    if (innerWidth !== width) return;
    for (const el of document.querySelectorAll<HTMLElement>('main > section, .foot')) {
      const box = el.getBoundingClientRect();
      if (box.bottom > 1) {
        place = { el, share: Math.max(0, -box.top) / box.height };
        return;
      }
    }
  };
  const turned = () => {
    if (innerWidth === width) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      width = innerWidth;
      if (!place) return;
      const box = place.el.getBoundingClientRect();
      scrollTo({ top: scrollY + box.top + place.share * box.height, behavior: 'instant' });
    });
  };
  addEventListener('scroll', note, { passive: true });
  addEventListener('resize', turned);
  return () => {
    cancelAnimationFrame(frame);
    removeEventListener('scroll', note);
    removeEventListener('resize', turned);
  };
}

/** A part of a pinned scene and how it stands at a given share of the scene's scroll, 0 to 1. */
export interface Actor {
  el: HTMLElement;
  at(p: number): { transform?: string; opacity?: number };
}

/** The window a scene is laid out for, px. A phone's browser hides its bars on the way down and shows them on the way up. */
export interface View {
  vw: number;
  /** Height right now. */
  vh: number;
  /** Height with the bars out: a scene laid out for it does not jump when they go. */
  least: number;
  /** Height with the bars hidden. */
  most: number;
}

/** Returns a CSS length in px, for the units scripts cannot read. */
export function measured(length: string): number {
  const probe = document.createElement('div');
  probe.style.cssText = `position:absolute;visibility:hidden;height:${length}`;
  document.body.append(probe);
  const { height } = probe.getBoundingClientRect();
  probe.remove();
  return height;
}

/** Keyframes per scene: the ways are curved, and the browser goes straight from one keyframe to the next. */
const FRAMES = 80;

declare global {
  /** Not in TypeScript's DOM library yet. */
  var ViewTimeline: (new (options: { subject: Element; axis?: 'block' }) => AnimationTimeline) | undefined;
}

/**
 * Plays a scene pinned to the window as a tall section scrolls by. Where the browser can tie an animation to the scroll,
 * the parts move on its compositor thread, in step with the scroll itself whatever the page is busy with; elsewhere, and
 * in Safari, they are moved once per frame.
 *
 * `cast` sets the sizes for a window and names the moving parts; it is called again when the size changes. `watch` hears the share of the scroll at most once per frame, for things that switch rather than move.
 */
export function useScene(
  ref: RefObject<HTMLElement | null>,
  cast: (view: View, section: HTMLElement) => Actor[],
  watch: (p: number, section: HTMLElement) => void,
): void {
  useEffect(() => {
    const section = ref.current;
    const pin = section?.querySelector<HTMLElement>('.pin');
    if (!section || !pin) return;
    // Safari 27 has it too, but its two threads disagree about the place, and the scene flickers between two positions
    const Timeline = navigator.vendor.startsWith('Apple') ? undefined : globalThis.ViewTimeline;
    let least = innerHeight;
    let actors: Actor[] = [];
    let playing: Animation[] = [];
    let frame = 0;
    const run = () => {
      frame = 0;
      const box = section.getBoundingClientRect();
      const p = clamp(-box.top / Math.max(1, box.height - least));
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
      least = measured('100svh');
      actors = cast({ vw: pin.clientWidth, vh: pin.clientHeight, least, most: measured('100lvh') }, section);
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
