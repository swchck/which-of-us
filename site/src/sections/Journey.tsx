import { useRef, useState } from 'react';
import { mediaUrl, sceneUrl, screenUrl, STEPS } from '../content';
import { Picture } from '../lib/Picture';
import { clamp, isLow, lerp, smooth, useScene } from '../lib/scroll';
import { Places } from './Places';

/** The living room picture, 16:9, and where its see-through TV screen is, in fractions of the picture. */
const ROOM = 1344 / 756;
const TV = { x: 0.4996, y: 0.3267, w: 0.3148, h: 0.3135 };
/** Shares of the scroll: the steps play until ZOOM, the camera is inside the TV by INSIDE. What is left is the
 * stop at the boxes, about one swipe: a shorter one is over before the curtain falls, a longer one feels stuck. */
const ZOOM = 0.54;
const INSIDE = 0.79;

/** What the TV shows at each step; the first one is already on under the title. */
const SCREENS = ['tv-home', 'tv-lobby', 'tv-question'];

/**
 * One long shot: the living room, the three steps on its TV, then the camera flies into the screen and the
 * curtain falls there, with the boxes of all the themes in front of it.
 */
export function Journey() {
  const ref = useRef<HTMLElement>(null);
  const room = useRef<HTMLElement>(null);
  const tv = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [inside, setInside] = useState(false);

  useScene(
    ref,
    ({ vw, least: vh, most }) => {
      // a tall window would show a sliver of the room, so there the room is wider than the window and hangs from its top
      const tall = vw / vh < 0.9;
      const low = isLow();
      // on its side a phone has no height for words under the TV: the TV fills the right half and the words go to the left
      const lowW = Math.max(1.46 * vw, (vh / 2 / TV.y) * ROOM, Math.min(vh * 0.8 * (TV.w / TV.h) * ROOM, vw * 0.5) / TV.w);
      const w = low ? lowW : tall ? vw * 2.5 : Math.max(vw, vh * ROOM);
      const h = w / ROOM;
      const from = low ? { x: vw * 0.72, y: vh / 2 } : { x: vw / 2, y: (tall ? 0 : (vh - h) / 2) + TV.y * h };
      const cover = Math.max(vw / (TV.w * w), most / (TV.h * h)) * 1.03;
      // the screen is laid out at its final size and scaled down, so it is sharp when it fills the window
      const tw = TV.w * w * cover;
      const th = TV.h * h * cover;
      room.current!.style.width = `${w}px`;
      tv.current!.style.width = `${tw}px`;
      tv.current!.style.height = `${th}px`;
      const camera = (p: number) => {
        const k = smooth(clamp((p - ZOOM) / (INSIDE - ZOOM)));
        // growing by an even factor per step of the scroll reads as an even speed; a linear scale slams in at the end
        return { s: cover ** k, x: lerp(from.x, vw / 2, k), y: lerp(from.y, most / 2, k) };
      };
      return [
        {
          el: room.current!,
          at: (p) => {
            const { s, x, y } = camera(p);
            return { transform: `translate(${x - TV.x * w * s}px, ${y - TV.y * h * s}px) scale(${s})` };
          },
        },
        {
          el: tv.current!,
          at: (p) => {
            const { s, x, y } = camera(p);
            return { transform: `translate(${x - (tw * s) / cover / 2}px, ${y - (th * s) / cover / 2}px) scale(${s / cover})` };
          },
        },
      ];
    },
    (p) => {
      setStep(p > ZOOM - 0.03 ? 4 : Math.min(3, Math.floor((p / ZOOM) * 4.2)));
      setInside(p >= INSIDE - 0.005);
    },
  );

  return (
    <section className={`journey ${inside ? 'inside' : ''}`} ref={ref} aria-label="Как играть и где">
      <span id="how" className="mark" style={{ top: '6svh' }} />
      <span id="places" className="mark" style={{ top: 'calc((100% - 100svh) * 0.86)' }} />
      <div className="pin">
        <div className="room-tv" ref={tv}>
          {SCREENS.map((name, i) => (
            <Picture key={name} src={screenUrl(name)} className={Math.max(step, 1) === i + 1 ? 'on' : ''} />
          ))}
          <Picture src={sceneUrl('camp-canoe')} className={step === 4 ? 'on' : ''} />
        </div>
        <Picture ref={room} className="room" src={mediaUrl('room.webp')} width={2400} height={1350} alt="Компания с телефонами на диване перед большим телевизором" />
        <div className={`captions ${step === 4 ? 'gone' : ''}`}>
          <div className={step === 0 ? 'on' : ''}>
            <h2>
              Телевизор показывает. <em>Телефоны отвечают.</em>
            </h2>
          </div>
          {STEPS.map((s, i) => (
            <div key={s.title} className={step === i + 1 ? 'on' : ''}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
        <Places active={inside} />
      </div>
    </section>
  );
}
