import { computed, shallowRef, watchEffect } from 'vue';
import { GAME_INFO, LOCATION_INFO } from '../../../shared/catalog';
import { PLACE_SCENES } from '../../../shared/scenes';
import type { GameId, LocationId, Phase, PublicPlayer } from '../../../shared/protocol';
import { serverView, staged } from './store';

/**
 * Full-screen preview of a place from the setup catalog: the TV swaps the real room for a made-up one
 * and draws the place's backdrop under the usual game screens (a question, its answer, the scores…),
 * so the host sees what a round there will look like without starting one. The lobby comes back on close.
 */

export type ShowState = 'bare' | 'intro' | 'scene' | 'rules' | 'question' | 'answer' | 'scores';

export const SHOW_STATES: { id: ShowState; title: string }[] = [
  { id: 'bare', title: 'Только фон' },
  { id: 'intro', title: 'Начало раунда' },
  { id: 'scene', title: 'Смена сцены' },
  { id: 'rules', title: 'Правила игры' },
  { id: 'question', title: 'Вопрос' },
  { id: 'answer', title: 'Ответ' },
  { id: 'scores', title: 'Очки' },
];

export interface Show {
  location: LocationId;
  /** A scene of the place (shared/scenes.ts); undefined is the place itself. */
  scene?: string;
  state: ShowState;
}

export const show = shallowRef<Show | null>(null);
/** Where the catalog reopens once the preview closes; consumed by the lobby, the setup panel and the catalog. */
export const resumeCatalog = shallowRef<{ location: LocationId; scene?: string } | null>(null);

export const showStates = computed(() => SHOW_STATES.filter((s) => s.id !== 'scene' || !!show.value?.scene));

export function openShow(location: LocationId, scene?: string): void {
  show.value = { location, scene, state: 'bare' };
}

export function setShowState(state: ShowState): void {
  if (show.value) show.value = { ...show.value, state };
}

export function stepShow(by: number): void {
  const list = showStates.value;
  const i = list.findIndex((s) => s.id === show.value?.state);
  setShowState(list[(i + by + list.length) % list.length]!.id);
}

export function closeShow(): void {
  const s = show.value;
  if (!s) return;
  resumeCatalog.value = { location: s.location, scene: s.scene };
  show.value = null;
}

const DEMO_NAMES = ['Аня', 'Миша', 'Катя', 'Дима', 'Лена'];
const QUESTION = 'Кто из нас первым уснёт на вечеринке?';

/** The room's own players, topped up with stand-ins so a vote has someone to pick. */
function cast(real: PublicPlayer[]): PublicPlayer[] {
  const used = new Set(real.map((p) => p.color));
  const extra = DEMO_NAMES.slice(0, Math.max(0, 5 - real.length)).map((name, i): PublicPlayer => {
    let color = 0;
    while (used.has(color)) color++;
    used.add(color);
    return { id: `demo${i}`, name, color, connected: true, score: 0, jokers: 1, vip: false, bot: true };
  });
  return [...real, ...extra].map((p, i) => ({ ...p, score: [1200, 950, 700, 500, 300, 250, 150, 100][i] ?? 0 }));
}

function phaseFor(s: Show, players: PublicPlayer[], games: readonly GameId[]): { phase: Phase; say?: string } {
  const ids = players.map((p) => p.id);
  const title = LOCATION_INFO[s.location].title;
  // far enough out that the timer ring sits still while the host looks
  const deadline = Date.now() + 45_000;
  switch (s.state) {
    case 'bare':
    case 'intro':
      return { phase: { kind: 'intro', episode: 0, episodes: 3, location: s.location, title } };
    case 'scene':
      return { phase: { kind: 'scene', location: s.location, scene: s.scene ?? '', title: PLACE_SCENES[s.location]?.[s.scene ?? ''] ?? title } };
    case 'rules': {
      const game = games[0] ?? 'quiz';
      return { phase: { kind: 'rules', game, deadline, ready: ids.slice(0, 2) }, say: `${GAME_INFO[game].title}! ${GAME_INFO[game].rules.join('. ')}.` };
    }
    case 'question':
      return {
        phase: { kind: 'vote', question: QUESTION, options: ids, allowSelf: true, scoring: 'majority', deadline, answered: ids.slice(0, 2), bonus: false },
        say: QUESTION,
      };
    case 'answer': {
      const votes = ids.map((from, i) => ({ from, to: ids[i % 3 === 2 ? 1 : 0]! }));
      return {
        phase: { kind: 'voteReveal', question: QUESTION, votes, leaders: [ids[0]!], gains: Object.fromEntries(votes.filter((v) => v.to === ids[0]).map((v) => [v.from, 100])) },
        say: `Большинство считает, что это ${players[0]!.name}!`,
      };
    }
    case 'scores':
      return { phase: { kind: 'scores', rows: players.map((p, i) => ({ player: p.id, score: p.score, delta: 100 * (players.length - i), place: i + 1 })) } };
  }
}

// a new phaseId per state, so screens remount and replay their entrance like in a real round
let phaseId = 1_000_000;
let shown: Show | null = null;

watchEffect(() => {
  const s = show.value;
  const real = serverView.value;
  if (!s || !real) {
    staged.value = null;
    return;
  }
  // lobby updates keep arriving underneath; only a new state is a new phase
  if (s !== shown) phaseId++;
  shown = s;
  const players = cast(real.players);
  const { phase, say } = phaseFor(s, players, real.settings.games);
  staged.value = { ...real, phaseId, phase, say, players, paused: false, location: s.location, scene: s.scene };
});
