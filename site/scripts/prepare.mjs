// Reads the content packs for the numbers, games and places on the page, and copies their pictures and the screenshots.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const root = resolve(site, '..');
const packsDir = resolve(root, 'packs');
const covers = resolve(site, 'public/covers');

// a checkout may carry the site without the game's packs, with this script's last output beside it
if (!existsSync(packsDir) && existsSync(resolve(site, 'src/generated.json'))) {
  console.log('site data: no packs here, the ready set stays');
  process.exit(0);
}

const json = (...path) => JSON.parse(readFileSync(resolve(...path), 'utf8'));

rmSync(covers, { recursive: true, force: true });
mkdirSync(covers, { recursive: true });
/** Copies a pack's picture under a flat name; the page draws a plain card where a pack has none. */
function cover(from, name) {
  if (!existsSync(from)) return undefined;
  cpSync(from, resolve(covers, `${name}.webp`));
  return name;
}

let questions = 0;
let places = 0;
const themes = [];
const gamePacks = [];
const questionPacks = [];

for (const id of readdirSync(packsDir).sort()) {
  const dir = resolve(packsDir, id);
  if (!existsSync(resolve(dir, 'pack.json'))) continue;
  const pack = json(dir, 'pack.json');
  const base = { id, title: pack.title, description: pack.description, cover: cover(resolve(dir, 'cover.webp'), id) };
  if (pack.kind === 'theme') {
    for (const placeId of pack.places) {
      const { content } = json(dir, 'places', `${placeId}.json`);
      questions += content.vote.length + content.predict.length;
    }
    places += pack.places.length;
    themes.push(base);
  } else if (pack.kind === 'games') {
    const games = pack.games.map((gameId) => {
      const { title, pitch, players } = json(dir, 'games', `${gameId}.json`);
      return { id: gameId, title, pitch, players, cover: cover(resolve(dir, 'art/games', `${gameId}.webp`), `game.${gameId}`) };
    });
    gamePacks.push({ ...base, games });
  } else {
    const set = json(dir, 'questions.json');
    const count = set.vote.length + set.predict.length;
    questions += count;
    questionPacks.push({ ...base, count });
  }
}
// the starter packs lead, the rest keep the order of their ids
gamePacks.sort((a, b) => Number(b.id === 'games.base') - Number(a.id === 'games.base'));

const shots = resolve(site, 'public/screens');
rmSync(shots, { recursive: true, force: true });
cpSync(resolve(root, 'docs/screenshots'), shots, { recursive: true });

const games = gamePacks.reduce((n, p) => n + p.games.length, 0);
writeFileSync(resolve(site, 'src/generated.json'), JSON.stringify({ questions, games, places, themes, gamePacks, questionPacks }, null, 2));
console.log(`site data: ${games} games, ${places} places, ${questions} questions, ${readdirSync(shots).length} screenshots`);
