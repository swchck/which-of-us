import { memo, useEffect, useRef, useState } from 'react';
import { boxUrl, coverUrl, mediaUrl, PLACES_COUNT, THEMES } from '../content';
import { plural } from '../lib/format';
import { Picture } from '../lib/Picture';

const FIRST_THEME = Math.max(0, THEMES.findIndex((t) => t.id === 'theme.camp'));

interface Props {
  /** The camera is inside the TV, so the curtain falls and the boxes come out in front of it. */
  active: boolean;
}

export const Places = memo(function Places({ active }: Props) {
  const [at, setAt] = useState(FIRST_THEME);
  const shelf = useRef<HTMLDivElement>(null);
  const theme = THEMES[at]!;

  useEffect(() => {
    const row = shelf.current;
    const box = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (row && box) row.scrollTo({ left: box.offsetLeft - (row.clientWidth - box.clientWidth) / 2, behavior: active ? 'smooth' : 'instant' });
  }, [active, at]);

  const curtain = { backgroundImage: `url(${mediaUrl('curtain.webp')})` };
  return (
    <div className={`world ${active ? 'on' : ''}`} inert={!active}>
      <div className="curtain" aria-hidden="true">
        <i style={curtain} />
        <i style={curtain} />
      </div>
      <div className="world-body">
        <div className="world-text">
          <h2>
            {THEMES.length} {plural(THEMES.length, ['тематика', 'тематики', 'тематик'])}, {PLACES_COUNT} {plural(PLACES_COUNT, ['место', 'места', 'мест'])}
          </h2>
          <p>Каждый раунд декорации меняются. У каждого места свои шутки, музыка и больше полутора сотен своих вопросов.</p>
          <div className="world-now" aria-live="polite">
            <h3 key={theme.id}>{theme.title}</h3>
            <p>{theme.description}</p>
          </div>
        </div>
        {/* all of them from the start: one that came only when chosen left the frame empty while it was on its way */}
        <div className="world-cover">
          {THEMES.map((t, i) => (
            <Picture key={t.id} className={i === at ? 'on' : ''} src={coverUrl(t.cover!)} width={1040} height={586} />
          ))}
        </div>
      </div>
      <div className="shelf" ref={shelf} role="group" aria-label="Тематики">
        {THEMES.map((t, i) => (
          <button key={t.id} type="button" aria-label={t.title} aria-pressed={i === at} onClick={() => setAt(i)}>
            <Picture small src={boxUrl(t.id)} width={420} height={420} />
          </button>
        ))}
      </div>
    </div>
  );
});
