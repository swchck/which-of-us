import { useCallback, useEffect, useRef } from 'react';
import { boxUrl, THEMES } from '../content';
import { Picture } from '../lib/Picture';
import { calm } from '../lib/scroll';

const COUNT = THEMES.length;
/** Sizes of a box and of the step to the next one, in shares of the box. */
const STEP = 1.08;
/** How fast the ring closes in on its place, ms: a flick runs on like a native scroll, a tap goes straight there. */
const FLICK_MS = 325;
const TAP_MS = 170;
/** The wheel says nothing when it stops, so the ring settles after this long without it, ms. */
const WHEEL_REST_MS = 130;

const ring = (i: number) => ((i % COUNT) + COUNT) % COUNT;
/** The nearest turn of the ring that has box `i` in the middle. */
const nearest = (i: number, from: number) => i + Math.round((from - i) / COUNT) * COUNT;

interface Props {
  at: number;
  onPick(i: number): void;
}

/**
 * The boxes as a closed ring laid out flat: it turns either way without an end, and a box that leaves on one side comes
 * back on the other. The one in the middle is the chosen one.
 */
export function Shelf({ at, onPick }: Props) {
  const row = useRef<HTMLDivElement>(null);
  /** Where the ring stands and where it is going, in boxes; both grow and fall without bounds. */
  const pos = useRef(at);
  const goal = useRef(at);
  const step = useRef(1);
  const frame = useRef(0);
  const hold = useRef<{ id: number; x: number; from: number; trail: { x: number; t: number }[] } | null>(null);
  const moved = useRef(false);

  const draw = useCallback(() => {
    const boxes = row.current?.children;
    if (!boxes) return;
    for (let i = 0; i < COUNT; i++) {
      const off = i - pos.current;
      const x = (off - Math.round(off / COUNT) * COUNT) * step.current;
      (boxes[i] as HTMLElement).style.translate = `${x.toFixed(2)}px 0`;
    }
  }, []);

  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
  }, []);

  const go = useCallback(
    (to: number, ms: number) => {
      stop();
      goal.current = to;
      onPick(ring(to));
      let last = performance.now();
      const tick = (now: number) => {
        const left = to - pos.current;
        const done = calm() || Math.abs(left) < 0.002;
        pos.current = done ? to : pos.current + left * (1 - Math.exp(-Math.max(0, now - last) / ms));
        last = now;
        draw();
        frame.current = done ? 0 : requestAnimationFrame(tick);
      };
      frame.current = requestAnimationFrame(tick);
    },
    [draw, onPick, stop],
  );

  useEffect(() => {
    const el = row.current!;
    const measure = () => {
      const box = (el.firstElementChild as HTMLElement).offsetWidth;
      // on a very wide window the boxes stand further apart, or the ring would show its seam
      step.current = Math.max(box * STEP, (el.clientWidth + box * 1.3) / COUNT);
      draw();
    };
    const sized = new ResizeObserver(measure);
    sized.observe(el);
    let rest: ReturnType<typeof setTimeout> | undefined;
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      stop();
      pos.current += e.deltaX / step.current;
      draw();
      clearTimeout(rest);
      rest = setTimeout(() => go(Math.round(pos.current), TAP_MS), WHEEL_REST_MS);
    };
    // React listens for the wheel passively, and then a sideways swipe would also turn the browser's page back
    el.addEventListener('wheel', wheel, { passive: false });
    return () => {
      sized.disconnect();
      el.removeEventListener('wheel', wheel);
      clearTimeout(rest);
      stop();
    };
  }, [draw, go, stop]);

  const release = (e: React.PointerEvent) => {
    const h = hold.current;
    if (!h || h.id !== e.pointerId) return;
    hold.current = null;
    if (!moved.current) {
      // a touch that only stopped a turning ring still leaves it between two boxes
      if (pos.current !== goal.current) go(Math.round(pos.current), TAP_MS);
      return;
    }
    const first = h.trail[0]!;
    const speed = (first.x - e.clientX) / Math.max(16, e.timeStamp - first.t) / step.current;
    go(Math.round(pos.current + speed * FLICK_MS), FLICK_MS);
  };

  return (
    <div
      className="shelf"
      ref={row}
      role="group"
      aria-label="Тематики"
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        stop();
        moved.current = false;
        hold.current = { id: e.pointerId, x: e.clientX, from: pos.current, trail: [{ x: e.clientX, t: e.timeStamp }] };
      }}
      onPointerMove={(e) => {
        const h = hold.current;
        if (!h || h.id !== e.pointerId) return;
        if (!moved.current && Math.abs(e.clientX - h.x) > 6) {
          moved.current = true;
          // captured only now: a capture from the start would send a plain click to the shelf and not to the box
          e.currentTarget.setPointerCapture(e.pointerId);
        }
        if (!moved.current) return;
        h.trail = [...h.trail.filter((p) => e.timeStamp - p.t < 90), { x: e.clientX, t: e.timeStamp }];
        pos.current = h.from + (h.x - e.clientX) / step.current;
        draw();
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={(e) => !moved.current && release(e)}
      onKeyDown={(e) => {
        const by = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
        if (!by) return;
        e.preventDefault();
        const to = goal.current + by;
        go(to, TAP_MS);
        (row.current?.children[ring(to)] as HTMLElement).focus({ preventScroll: true });
      }}
    >
      {THEMES.map((t, i) => (
        <button
          key={t.id}
          type="button"
          aria-label={t.title}
          aria-pressed={i === at}
          tabIndex={i === at ? 0 : -1}
          onClick={(e) => {
            // the click after a drag; a key press has no pointer behind it and always counts
            if (moved.current && e.detail > 0) return;
            go(nearest(i, pos.current), TAP_MS);
          }}
        >
          <Picture small src={boxUrl(t.id)} width={420} height={420} />
        </button>
      ))}
    </div>
  );
}
