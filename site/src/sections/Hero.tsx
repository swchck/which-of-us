import { useEffect, useRef } from 'react';
import { MAC_URL, mediaUrl, NARROW, REPO, WIN_URL } from '../content';
import { Picture } from '../lib/Picture';
import { calm, clamp, useScene } from '../lib/scroll';

const LINKS = [
  ['#how', 'Как играть'],
  ['#places', 'Места'],
  ['#games', 'Мини-игры'],
  ['#screens', 'Скриншоты'],
  ['#faq', 'Вопросы'],
] as const;

const agent = typeof navigator === 'undefined' ? '' : navigator.userAgent;
const onPhone = /iPhone|iPad|Android/i.test(agent);
const MINE = /Windows/i.test(agent) ? { label: 'Скачать для Windows', href: WIN_URL } : { label: 'Скачать для macOS', href: MAC_URL };

export function Logo() {
  return (
    <span className="logo">
      <span className="logo-1">Кто</span> <span className="logo-2">из нас?</span>
    </span>
  );
}

/** One loud button for the visitor's own system; the others wait behind a quiet one. */
export function Get({ id }: { id: string }) {
  return (
    <div className="get">
      {onPhone ? (
        // the game goes on a computer, so a phone gets the page's address rather than an installer it cannot open
        <a className="btn" href={`${REPO}/releases/latest`}>
          Скачать для компьютера
        </a>
      ) : (
        <a className="btn" href={MINE.href} download>
          {MINE.label}
        </a>
      )}
      <button type="button" className="other" popoverTarget={id}>
        Другие платформы
      </button>
      <div id={id} popover="auto" className="platforms">
        <a href={MAC_URL} download>
          macOS <span>Apple Silicon, M1 и новее</span>
        </a>
        <a href={WIN_URL} download>
          Windows <span>64-битная</span>
        </a>
        <a href={REPO}>
          Исходный код <span>Node.js 22.12 и новее</span>
        </a>
      </div>
    </div>
  );
}

/** On a phone there is nothing to install, so the loud button opens the game's own screen further down the page. */
function Try() {
  return (
    <div className="get">
      <a
        className="btn"
        href="#ask"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('ask')?.scrollIntoView({ behavior: 'instant' });
        }}
      >
        Попробовать сейчас
      </a>
      <a className="other" href="#download">
        Скачать на компьютер
      </a>
    </div>
  );
}

export function Header() {
  return (
    <header className="bar">
      <a href="#top" className="bar-logo" aria-label="Кто из нас? К началу страницы">
        <Logo />
      </a>
      <nav aria-label="Разделы">
        {LINKS.map(([href, label]) => (
          <a key={href} href={href}>
            {label}
          </a>
        ))}
      </nav>
      <a href="#download" className="bar-get">
        Скачать
      </a>
    </header>
  );
}

/** The stage in layers, which part as the pointer and the page move; Бублик stands in for the logo's «о». */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const back = useRef<HTMLElement>(null);
  const logo = useRef<HTMLHeadingElement>(null);
  const left = useRef<HTMLElement>(null);
  const right = useRef<HTMLElement>(null);
  const text = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || calm() || !matchMedia('(hover: hover)').matches) return;
    let frame = 0;
    const move = (e: PointerEvent) => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        el.style.setProperty('--mx', ((e.clientX / innerWidth) * 2 - 1).toFixed(3));
        el.style.setProperty('--my', ((e.clientY / innerHeight) * 2 - 1).toFixed(3));
      });
    };
    el.addEventListener('pointermove', move);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('pointermove', move);
    };
  }, []);
  useScene(
    ref,
    ({ vw, least: vh }) => {
      const go = calm() ? 0 : 1;
      return [
        { el: back.current!, at: (p) => ({ transform: `scale(${1 + p * 0.16 * go})` }) },
        { el: logo.current!, at: (p) => ({ transform: `translate(-50%, ${p * -0.16 * vh * go}px) rotate(-2.5deg)` }) },
        { el: left.current!, at: (p) => ({ transform: `translate(${p * -0.22 * vw * go}px, ${p * 0.1 * vh * go}px)` }) },
        { el: right.current!, at: (p) => ({ transform: `translate(${p * 0.22 * vw * go}px, ${p * 0.1 * vh * go}px)` }) },
        { el: text.current!, at: (p) => ({ opacity: clamp(1 - p * 1.8 * go) }) },
      ];
    },
    (p, el) => el.classList.toggle('offstage', p === 1),
  );
  return (
    <section id="top" className="hero" ref={ref} aria-labelledby="hero-title">
      <div className="pin hero-pin">
        <Picture ref={back} className="hero-back" src={mediaUrl(NARROW ? 'stage-small.webp' : 'stage.webp')} />
        <h1 ref={logo} id="hero-title" className="hero-logo" aria-label="Кто из нас?">
          <span className="hero-line hero-line-1" aria-hidden="true">
            Кт
            <span className="hero-o">
              <Picture src={mediaUrl('mascot.webp')} width={1420} height={1261} />
            </span>
          </span>
          <span className="hero-line hero-line-2" aria-hidden="true">
            из нас?
          </span>
        </h1>
        <Picture ref={left} className="guests guests-left" src={mediaUrl('guests-left.webp')} width={952} height={723} />
        <Picture ref={right} className="guests guests-right" src={mediaUrl('guests-right.webp')} width={952} height={725} />
        <div className="hero-text" ref={text}>
          <p className="hero-hook">Думаете, вы знаете своих друзей?</p>
          {onPhone ? <Try /> : <Get id="get-top" />}
          <p className="hero-small">Бесплатно. От 2 до 8 игроков.</p>
        </div>
      </div>
    </section>
  );
}
