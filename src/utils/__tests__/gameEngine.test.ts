import { describe, expect, it } from 'vitest';
import { JOKES } from '../../data/jokes';
import {
  FAMILY_CATEGORIES,
  applyTurnResult,
  createInitialMatchState,
  drawNextJoke,
  filterJokes,
  getVictoryTitle,
  skipCurrentJoke,
  type GameConfig,
} from '../gameEngine';

const baseConfig = (targetScore: 5 | 7 | 10 = 5): GameConfig => ({
  playMode: 'pass-and-play',
  participantMode: '1v1',
  targetScore,
  selectedCategories: [...FAMILY_CATEGORIES],
  includeSpicy: false,
  players: [
    { name: 'Alice', avatar: '👩' },
    { name: 'Bob', avatar: '🧔' },
  ],
});

describe('filterJokes', () => {
  it('exclut strictement les blagues spicy lorsque includeSpicy est false', () => {
    const filtered = filterJokes(JOKES, [...FAMILY_CATEGORIES, 'entre-amis'], false);
    expect(filtered.length).toBeGreaterThan(100);
    expect(filtered.some((j) => j.spicy)).toBe(false);
    expect(filtered.some((j) => j.category === 'entre-amis')).toBe(false);
  });

  it('inclut les blagues entre-amis lorsque includeSpicy est true', () => {
    const filtered = filterJokes(JOKES, [...FAMILY_CATEGORIES], true);
    expect(filtered.some((j) => j.spicy && j.category === 'entre-amis')).toBe(true);
    expect(filtered.length).toBe(JOKES.length);
  });

  it('filtre correctement une seule catégorie familiale', () => {
    const filtered = filterJokes(JOKES, ['animaux'], false);
    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.every((j) => j.category === 'animaux' && !j.spicy)).toBe(true);
  });
});

describe('drawNextJoke', () => {
  it('ne répète aucune blague avant épuisement du pool puis réinitialise proprement', () => {
    const miniPool = JOKES.slice(0, 4);
    let seen: string[] = [];
    const pickedIds: string[] = [];

    for (let i = 0; i < 4; i += 1) {
      const res = drawNextJoke(miniPool, seen, undefined, () => 0);
      expect(res.resetSeen).toBe(false);
      pickedIds.push(res.joke.id);
      seen = res.updatedSeenIds;
    }

    expect(new Set(pickedIds).size).toBe(4);

    // 5th draw should reset the seen list cleanly
    const fifth = drawNextJoke(miniPool, seen, pickedIds[3], () => 0);
    expect(fifth.resetSeen).toBe(true);
    expect(fifth.joke.id).not.toBe(pickedIds[3]);
    expect(fifth.updatedSeenIds).toEqual([fifth.joke.id]);
  });
});

describe('Déroulement du duel et scores', () => {
  it('incrémente score et série sur rire, remet série à 0 sur poker face et alterne les tours', () => {
    const pool = JOKES.slice(0, 20);
    const init = createInitialMatchState(baseConfig(5), pool, [], () => 0);
    let state = init.matchState;
    let seen = init.seenIds;

    expect(state.activePlayerIndex).toBe(0);

    // Player 0 scores +1
    let step = applyTurnResult(state, true, pool, seen, () => 0);
    state = step.matchState;
    seen = step.seenIds;
    expect(state.stats[0].score).toBe(1);
    expect(state.stats[0].streak).toBe(1);
    expect(state.activePlayerIndex).toBe(1);
    expect(state.scoredJokes.length).toBe(1);

    // Player 1 gets poker face (0)
    step = applyTurnResult(state, false, pool, seen, () => 0);
    state = step.matchState;
    seen = step.seenIds;
    expect(state.stats[1].score).toBe(0);
    expect(state.stats[1].streak).toBe(0);
    expect(state.activePlayerIndex).toBe(0);

    // Player 0 scores again -> streak 2
    step = applyTurnResult(state, true, pool, seen, () => 0);
    state = step.matchState;
    seen = step.seenIds;
    expect(state.stats[0].score).toBe(2);
    expect(state.stats[0].streak).toBe(2);
    expect(state.stats[0].maxStreak).toBe(2);
  });

  it('déclenche la victoire exactement au score cible (5, 7, 10)', () => {
    const pool = JOKES.slice(0, 30);
    for (const target of [5, 7, 10] as const) {
      let { matchState: state, seenIds: seen } = createInitialMatchState(
        baseConfig(target),
        pool,
        [],
        () => 0
      );

      while (state.winnerIndex === null) {
        const activeIsP0 = state.activePlayerIndex === 0;
        const step = applyTurnResult(state, activeIsP0, pool, seen, () => 0);
        state = step.matchState;
        seen = step.seenIds;
      }

      expect(state.winnerIndex).toBe(0);
      expect(state.stats[0].score).toBe(target);
      expect(state.stats[1].score).toBe(0);
    }
  });

  it('permet de passer une blague sans changer de joueur ni de score', () => {
    const pool = JOKES.slice(0, 10);
    const { matchState: state, seenIds: seen } = createInitialMatchState(
      baseConfig(5),
      pool,
      [],
      () => 0
    );
    const firstId = state.currentJoke?.id;
    const skipped = skipCurrentJoke(state, pool, seen, () => 0);
    expect(skipped.matchState.activePlayerIndex).toBe(0);
    expect(skipped.matchState.stats[0].score).toBe(0);
    expect(skipped.matchState.currentJoke?.id).not.toBe(firstId);
  });

  it('renvoie des titres de victoire adaptés au score', () => {
    expect(getVictoryTitle(7, 0)).toContain('Légende');
    expect(getVictoryTitle(7, 6)).toContain('Arraché');
  });
});
