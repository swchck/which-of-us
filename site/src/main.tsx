import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { coverUrl, GAMES } from './content';
import './index.css';
import { painted, stock } from './lib/pictures';

/** How long the curtain of the loading screen takes to open, ms; matches `.loader` in index.html. */
const OPENING_MS = 1100;
/** The last of the glaze runs down before the curtain goes, ms. */
const GLAZED_MS = 500;

/** The page starts without Бублик on the loading screen after this long, ms. */
const ENTRANCE_MS = 1500;

// he goes first: the page's own sixty pictures would otherwise push him to the end of the line
const bublik = [...document.querySelectorAll<HTMLImageElement>('#loader img')].map((img) => img.decode().catch(() => undefined));
void Promise.race([Promise.all(bublik), new Promise((late) => setTimeout(late, ENTRANCE_MS))]).then(() =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App onReady={open} />
    </StrictMode>,
  ),
);

async function open(): Promise<void> {
  const page = document.documentElement;
  const show = (share: number) => {
    page.style.setProperty('--loaded', share.toFixed(3));
    document.getElementById('loaded')!.textContent = `${Math.round(share * 100)}%`;
  };
  // the fonts too: text that changes its letters in the middle of a scroll is drawn twice
  await Promise.all([painted(show), document.fonts.load('400 20px "Dela Gothic One"', 'Кто'), document.fonts.load('400 20px "Rubik Variable"', 'Кто')]).catch(() => undefined);
  show(1);
  await new Promise((done) => setTimeout(done, GLAZED_MS));
  page.classList.replace('loading', 'opening');
  // the sections did not exist when the browser looked for the one in the address
  if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  setTimeout(() => {
    page.classList.remove('opening');
    document.getElementById('loader')?.remove();
    void stock(GAMES.flatMap((g) => (g.cover ? [coverUrl(g.cover)] : [])));
  }, OPENING_MS);
}
