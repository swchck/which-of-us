import { type CSSProperties, useRef, useState } from 'react';
import { boxUrl, coverUrl, GAMES, GAMES_COUNT, QUESTION_PACKS, QUESTIONS_COUNT, screenUrl } from '../content';
import { num, plural } from '../lib/format';
import { Picture } from '../lib/Picture';

/** Cards to each side of the middle one that are in the page; the outermost pair is faded out, so cards never pop. */
const SIDE = 5;
/** Distance between neighbours, px; matches `.card` in index.css. */
const STEP = 150;
const wrapped = (i: number) => ((i % GAMES.length) + GAMES.length) % GAMES.length;

/** All the mini-games as one deck with no first or last card: the place in it is a whole number that only grows or falls. */
export function Games() {
  const [at, setAt] = useState(0);
  const fan = useRef<HTMLDivElement>(null);
  const from = useRef<number | null>(null);
  const moved = useRef(false);

  const pull = (cards: number) => fan.current?.style.setProperty('--pull', String(cards));
  const release = (x?: number) => {
    if (from.current === null) return;
    const by = x === undefined ? 0 : (x - from.current) / STEP;
    from.current = null;
    fan.current?.classList.remove('held');
    pull(0);
    // a short flick still turns one card
    setAt((i) => i - (Math.abs(by) > 0.2 && Math.abs(by) < 1 ? Math.sign(by) : Math.round(by)));
  };
  return (
    <section id="games" className="games" aria-labelledby="games-title">
      <h2 id="games-title">
        {GAMES_COUNT} {plural(GAMES_COUNT, ['мини-игра', 'мини-игры', 'мини-игр'])}
      </h2>
      <p className="lead">Между вопросами рисуете, врёте, ищете волков и сталкиваете друг друга с льдины. Правила Бублик объяснит сам.</p>
      <div
        ref={fan}
        className="fan"
        role="group"
        aria-label="Колода мини-игр"
        onPointerDown={(e) => {
          from.current = e.clientX;
          moved.current = false;
        }}
        onPointerMove={(e) => {
          if (from.current === null) return;
          const by = e.clientX - from.current;
          if (!moved.current && Math.abs(by) > 6) {
            moved.current = true;
            // captured only now: a capture from the start would send a plain click to the fan and not to the card
            e.currentTarget.setPointerCapture(e.pointerId);
            e.currentTarget.classList.add('held');
          }
          if (moved.current) pull(by / STEP);
        }}
        onPointerUp={(e) => release(e.clientX)}
        onPointerCancel={() => release()}
        onPointerLeave={() => !moved.current && release()}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') setAt(at - 1);
          if (e.key === 'ArrowRight') setAt(at + 1);
        }}
      >
        {Array.from({ length: SIDE * 2 + 1 }, (_, k) => {
          const i = at - SIDE + k;
          const d = i - at;
          const g = GAMES[wrapped(i)]!;
          return (
            <button
              key={i}
              type="button"
              className="card"
              tabIndex={d === 0 ? 0 : -1}
              aria-hidden={d !== 0}
              style={{ '--i': d, zIndex: 20 - Math.abs(d), opacity: Math.abs(d) === SIDE ? 0 : undefined } as CSSProperties}
              onClick={() => !moved.current && setAt(i)}
            >
              {g.cover && <Picture small src={coverUrl(g.cover)} later width={900} height={440} />}
              <strong>{g.title}</strong>
              <span>{g.pitch}</span>
              {(g.players ?? 0) > 2 && <small>от {g.players} игроков</small>}
            </button>
          );
        })}
      </div>
      <div className="fan-nav">
        <button type="button" className="round" aria-label="Предыдущая игра" onClick={() => setAt(at - 1)}>
          ←
        </button>
        <button type="button" className="round" aria-label="Следующая игра" onClick={() => setAt(at + 1)}>
          →
        </button>
      </div>
    </section>
  );
}

export function Evening() {
  return (
    <section className="evening" aria-labelledby="evening-title">
      <div className="wrap">
        <div className="evening-top">
          <div>
            <h2 id="evening-title">Вечер под вашу компанию</h2>
            <p className="lead">
              Скажите, кто играет, какой повод и сколько есть времени. С детьми не будет острых вопросов, с коллегами ничего личного, а на Новый год
              подберутся свои места.
            </p>
          </div>
          <Picture src={screenUrl('tv-evening')} alt="Настройка вечера: кто играет, какой повод, сколько времени" width={1600} height={900} />
        </div>
        <h3>Больше {num(QUESTIONS_COUNT)} вопросов, и к любой теме можно добавить наборы</h3>
        <ul className="sets">
          {QUESTION_PACKS.map((p) => (
            <li key={p.id}>
              <Picture small src={boxUrl(p.id)} alt={p.title} width={420} height={420} />
              <span>
                {num(p.count)} {plural(p.count, ['вопрос', 'вопроса', 'вопросов'])}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
