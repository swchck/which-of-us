import { useRef, useState } from 'react';
import { screenUrl, SHOTS } from '../content';
import { Picture } from '../lib/Picture';

export function Shots() {
  const dialog = useRef<HTMLDialogElement>(null);
  const row = useRef<HTMLUListElement>(null);
  const [shown, setShown] = useState<(typeof SHOTS)[number]>(SHOTS[0]);
  const open = (shot: (typeof SHOTS)[number]) => {
    setShown(shot);
    dialog.current?.showModal();
  };
  const slide = (dir: number) => row.current?.scrollBy({ left: dir * row.current.clientWidth * 0.8, behavior: 'smooth' });
  return (
    <section id="screens" className="shots" aria-labelledby="shots-title">
      <div className="wrap shots-head">
        <h2 id="shots-title">Прямо из игры</h2>
        <div className="arrows">
          <button type="button" className="round" aria-label="Назад" onClick={() => slide(-1)}>
            ←
          </button>
          <button type="button" className="round" aria-label="Вперёд" onClick={() => slide(1)}>
            →
          </button>
        </div>
      </div>
      <ul className="shots-row" ref={row}>
        {SHOTS.map((s) => (
          <li key={s.name} className={s.name.startsWith('phone') ? 'is-phone' : 'is-tv'}>
            <button type="button" onClick={() => open(s)} aria-label={`Увеличить: ${s.caption}`}>
              <Picture src={screenUrl(s.name)} later {...(s.name.startsWith('phone') ? { width: 640, height: 1386 } : { width: 1600, height: 900 })} />
            </button>
            <p>{s.caption}</p>
          </li>
        ))}
      </ul>
      <dialog ref={dialog} aria-label={shown.caption} onClick={() => dialog.current?.close()}>
        <img src={screenUrl(shown.name)} alt={shown.caption} />
        <button type="button" className="other">
          Закрыть
        </button>
      </dialog>
    </section>
  );
}
