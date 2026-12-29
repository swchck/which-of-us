import { FEATURES, mediaUrl } from '../content';
import { Picture } from '../lib/Picture';

export function HostSection() {
  return (
    <section className="host" aria-labelledby="host-title">
      <div className="wrap">
        <h2 id="host-title">Ведёт Бублик</h2>
        <p className="lead">Читает вопросы вслух, объясняет правила, подначивает и раздаёт награды. Под каждое место переодевается.</p>
        <Picture src={mediaUrl('troupe.webp')} alt="Бублик в пяти нарядах: космонавт, пират, ведущий в цилиндре, король и шеф-повар" width={2000} height={925} />
        <ul>
          {FEATURES.map((f) => (
            <li key={f.title}>
              <img src={mediaUrl(`${f.icon}.webp`)} alt="" loading="lazy" width={256} height={256} />
              <h3>{f.title}</h3>
              <p>{f.text.split('*').map((part, i) => (i % 2 ? <b key={part}>{part}</b> : part))}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
