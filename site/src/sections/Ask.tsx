import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { mediaUrl, PEOPLE, QUESTIONS, sceneUrl } from '../content';
import { Picture } from '../lib/Picture';
import { calm, clamp, isLow, lerp, measured, smooth, useScene } from '../lib/scroll';
import { Logo } from './Hero';

/** The see-through screen of hands.webp, in fractions of the picture. */
const HOLE = { x: 0.3119, y: 0.1402, w: 0.3756, h: 0.6289 };
/** Width over height of hands.webp. */
const HANDS = 0.87;
/** Width of the game's screen the sizes in the stylesheet are meant for, px. */
const DESIGN = 390;
/** The least height it needs at that width, px. */
const DESIGN_H = 600;
/** The least the same screen needs on its side, px. */
const LOW_DESIGN = { w: 780, h: 340 };
/** Shares of the scroll: the phone is in the hands by UP, and where the window is small it has filled it by FULL. */
const UP = 0.42;
const FULL = 0.62;
/** Room for the bar above the phone and a little below it, px. */
const ABOVE = 96;
const BELOW = 26;

type Person = (typeof PEOPLE)[number];
/** The others answer one after another, this many ms apart. */
const ANSWER_MS = 550;
const JOKERS = 3;

function Face({ person, size }: { person: Person; size: number }) {
  return (
    <span className="face" style={{ '--c': person.color, '--s': `${size}px` } as CSSProperties}>
      <img src={mediaUrl(person.face)} alt="" width={256} height={256} />
      {'bot' in person && <img className="face-bot" src={mediaUrl('1f916.webp')} alt="" width={256} height={256} />}
    </span>
  );
}

/**
 * The visitor picks a phone up: hands raise it from below as the page scrolls. On a computer it stops as tall as the
 * window; on a phone it comes on until its screen is the visitor's own, and on a phone held sideways it turns as
 * well, and halfway through the turn the game on it changes to its sideways layout. What it shows repeats the game's vote screens.
 */
export function Ask() {
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState<Person>();
  const [joker, setJoker] = useState(false);
  const [answered, setAnswered] = useState(0);
  const item = QUESTIONS[n % QUESTIONS.length]!;
  const others = PEOPLE.length - 1;
  const done = picked !== undefined && answered === others;

  useEffect(() => {
    if (!picked || answered === others) return;
    const timer = setTimeout(() => setAnswered(answered + 1), ANSWER_MS);
    return () => clearTimeout(timer);
  }, [picked, answered, others]);

  const section = useRef<HTMLElement>(null);
  const grip = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [turned, setTurned] = useState(false);
  const hands = useRef<HTMLElement>(null);
  useScene(
    section,
    ({ vw, vh }, el) => {
      const low = isLow();
      const full = low || vw < 900;
      el.classList.toggle('full', full);
      // laid out at the final size, so the text on it is sharp when it stops
      const natural = (HOLE.w / HOLE.h) * HANDS;
      // sideways the phone keeps its shape and covers the window with room to spare; the game takes only the part in sight
      const holeH = low ? Math.max(vw, vh / natural) * 1.02 : full ? vh : vh - ABOVE - BELOW;
      const holeW = low ? holeH * natural : full ? vw : holeH * natural;
      const w = holeW / HOLE.w;
      const h = holeH / HOLE.h;
      const mid = { x: HOLE.x + HOLE.w / 2, y: HOLE.y + HOLE.h / 2 };
      const style = grip.current!.style;
      style.width = `${w}px`;
      style.height = `${h}px`;
      style.transformOrigin = `${mid.x * 100}% ${mid.y * 100}%`;
      const game = screen.current!.style;
      game.setProperty('--zoom', String(Math.min(holeW / DESIGN, holeH / DESIGN_H)));
      game.setProperty('--zoom-turned', String(clamp(Math.min(vh / LOW_DESIGN.h, (vw - 2 * measured('var(--safe)')) / LOW_DESIGN.w), 0.72, 1.2)));
      game.setProperty('--view-w', `${vw}px`);
      game.setProperty('--view-h', `${vh}px`);
      // held in the hands on a phone it is still small enough to see the hands
      const held = low ? (vh * 0.9) / holeH : full ? 0.7 : 1;
      const x = full ? vw / 2 : vw / 2 + Math.min(vw * 0.22, 340);
      const heldX = low ? vw * 0.74 : x;
      const come = (p: number) => {
        const at = calm() ? 1 : p;
        return { up: smooth(clamp(at / UP)), close: full ? smooth(clamp((at - UP) / (FULL - UP))) : 1 };
      };
      return [
        {
          el: grip.current!,
          at: (p) => {
            const { up, close } = come(p);
            const y = (full ? vh / 2 : ABOVE + holeH / 2) + (1 - up) * vh * 1.05;
            const scale = lerp(0.6, 1, up) * lerp(held, 1, close);
            return {
              transform: `translate(${lerp(heldX, x, close) - mid.x * w}px, ${y - mid.y * h}px) perspective(1600px) rotateX(${(1 - up) * 38}deg) rotate(${(1 - up) * -13 - (low ? close * 90 : 0)}deg) scale(${scale})`,
            };
          },
        },
        // the bezel is past the window's edges by then, but the thumbs would stay over the names
        { el: hands.current!, at: (p) => ({ opacity: full ? 1 - clamp((come(p).close - 0.75) / 0.25) : 1 }) },
      ];
    },
    (p, el) => {
      const at = calm() ? 1 : p;
      const full = el.classList.contains('full');
      el.classList.toggle('there', at >= (full ? FULL : UP));
      // the bar is off the visitor's own screen for as long as the game has it
      document.documentElement.classList.toggle('playing', full && at > (UP + FULL) / 2 && el.getBoundingClientRect().bottom > innerHeight * 0.4);
      // sideways it goes while the phone is still coming up: a quick swipe has it turned in a third of a second
      if (at > UP * (isLow() ? 0.4 : 0.8)) setOpen(true);
      // it turns back later than it turned, or a finger resting at the halfway point would flip it to and fro
      setTurned((was) => isLow() && at > UP + (FULL - UP) * (was ? 0.3 : 0.5));
    },
  );

  const reset = () => {
    setPicked(undefined);
    setAnswered(0);
  };
  const next = () => {
    reset();
    setJoker(false);
    setN(n + 1);
  };
  return (
    <section className="ask" ref={section} aria-labelledby="ask-title">
      <span id="ask" className="mark" style={{ top: 'calc((100% - 100svh) * 0.72)' }} />
      <div className="pin">
        <Picture className="ask-scene" src={sceneUrl('dino-valley')} />
        <div className="ask-text">
          <h2 id="ask-title">Ну и кто из них?</h2>
          <p className="lead">Это экран телефона из игры и настоящий вопрос. Голосуйте.</p>
          <div className="verdict" aria-live="polite">
            {done && (
              <>
                <p className="verdict-title">
                  {picked.name}: {item.title.toLowerCase()}
                </p>
                <p>{item.after}</p>
                <div>
                  <button type="button" className="other" onClick={next}>
                    Другой вопрос
                  </button>
                  <a href="#games" className="other ask-on">
                    Дальше
                  </a>
                </div>
              </>
            )}
          </div>
        </div>
        <div className="grip" ref={grip}>
          <div
            className="phone-screen"
            ref={screen}
            style={{ left: `${HOLE.x * 100}%`, top: `${HOLE.y * 100}%`, width: `${HOLE.w * 100}%`, height: `${HOLE.h * 100}%` }}
          >
            <div className={`p-splash ${open ? 'gone' : ''} ${turned ? 'over' : ''}`} aria-hidden="true">
              <Picture src={mediaUrl('mascot.webp')} width={1420} height={1261} />
              <Logo />
            </div>
            <div className={`p-view ${turned ? 'turned' : ''}`}>
              <div className="p-head" aria-hidden="true">
                <span className="p-tile p-me">
                  <Face person={PEOPLE[0]} size={32} />0
                </span>
                <span className="p-tile p-jokers">
                  <i>J</i>
                  {JOKERS - Number(joker)}
                </span>
                <span className="p-ring">19</span>
                <span className="p-tile p-remote">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
                    <rect x="7" y="2.5" width="10" height="19" rx="3" fill="#cfc6e6" />
                    <circle cx="12" cy="7.5" r="2" fill="#ff3b5c" />
                    <path d="M10 12.5h4M10 16h4" />
                  </svg>
                </span>
              </div>
              {picked ? (
                <div className="p-wait">
                  <div className="p-card">
                    <Face person={picked} size={84} />
                    <span>Голос принят</span>
                    <b>{picked.name}</b>
                    {!done && (
                      <button type="button" onClick={reset}>
                        Передумать
                      </button>
                    )}
                  </div>
                  <Joker on={joker} toggle={() => setJoker(!joker)} fixed={done} />
                  <div className="p-crew">
                    {PEOPLE.map((p, i) => (
                      <span key={p.name} className={i <= answered ? 'in' : ''}>
                        <Face person={p} size={42} />
                        <small>{i === 0 ? 'вы' : p.name}</small>
                      </span>
                    ))}
                  </div>
                  <p>{done ? 'Смотрите на телевизор' : `Ждём ещё ${others - answered}`}</p>
                </div>
              ) : (
                <>
                  <p className="p-ask">{item.q}</p>
                  <div className="p-pad">
                    <div className="p-people">
                      {PEOPLE.map((p, i) => (
                        <button key={p.name} type="button" onClick={() => setPicked(p)}>
                          <Face person={p} size={59} />
                          {i === 0 ? `${p.name} (я)` : p.name}
                        </button>
                      ))}
                    </div>
                    <Joker on={joker} toggle={() => setJoker(!joker)} />
                  </div>
                </>
              )}
            </div>
          </div>
          <Picture ref={hands} className="hands" src={mediaUrl('hands.webp')} />
        </div>
      </div>
    </section>
  );
}

function Joker({ on, toggle, fixed }: { on: boolean; toggle(): void; fixed?: boolean }) {
  return (
    <button type="button" className="p-joker" aria-pressed={on} disabled={fixed} onClick={toggle}>
      <i aria-hidden="true">J</i>
      <span>
        {on ? 'Очки за этот ответ ×2' : 'Уверены? Ставьте джокер'}
        <small>{on ? (fixed ? 'все ответили, джокер закреплён' : 'нажмите, чтобы забрать') : `осталось ${JOKERS}`}</small>
      </span>
      <b>×2</b>
    </button>
  );
}
