import type { Joke, JokeCategoryId } from '../data/jokes';

export type PlayMode = 'pass-and-play' | 'tabletop';
export type ParticipantMode = '1v1' | 'teams';
export type TargetScore = 5 | 7 | 10;

export interface PlayerProfile {
  name: string;
  avatar: string;
}

export interface GameConfig {
  playMode: PlayMode;
  participantMode: ParticipantMode;
  targetScore: TargetScore;
  selectedCategories: JokeCategoryId[];
  includeSpicy: boolean;
  players: [PlayerProfile, PlayerProfile];
}

export interface PlayerMatchStats {
  score: number;
  streak: number;
  maxStreak: number;
  jokesRead: number;
  laughsScored: number;
}

export interface ScoredJokeEntry {
  joke: Joke;
  readerIndex: 0 | 1;
  readerName: string;
}

export interface MatchState {
  config: GameConfig;
  activePlayerIndex: 0 | 1;
  stats: [PlayerMatchStats, PlayerMatchStats];
  currentJoke: Joke | null;
  deckQueue: string[];
  isRevealed: boolean;
  turnNumber: number;
  winnerIndex: 0 | 1 | null;
  scoredJokes: ScoredJokeEntry[];
  resetHappened: boolean;
}

export const FAMILY_CATEGORIES: JokeCategoryId[] = [
  'classiques',
  'jeux-de-mots',
  'animaux',
  'absurde',
];

export const PLAYER_AVATARS = ['🧔', '😎', '🤓', '🥳', '🤠', '🧑‍🦱', '👩', '👨', '🦊', '🐸', '🥸', '🤩'];
export const TEAM_AVATARS = ['🔥', '⚡', '🏆', '🎭', '🚀', '🦄', '🍕', '🦈', '🎺', '🌶️'];

export const FUN_NAMES_1V1 = [
  'Papa Cool',
  'Tonton Vanne',
  'Roi du Calembour',
  'Reine de la Chute',
  'Maître Blagueur',
  'Capitaine Moustache',
  'Poker Face',
  'Zéro Sourire',
  'Boss du Jeu de Mots',
  'Professeur Rigolo',
];

export const FUN_NAMES_TEAMS = [
  'Les Papas',
  'Les Zinzins',
  'Team Ba-Dum-Tss',
  'Les Moustachus',
  'Les Blagueurs',
  'La Brigade du Rire',
  'Les Vannes Lourdes',
  'Team Poker Face',
  'Les Calembours',
  'Les Irréductibles',
];

export function filterJokes(
  jokes: Joke[],
  selectedCategories: JokeCategoryId[],
  includeSpicy: boolean
): Joke[] {
  const allowedSet = new Set(selectedCategories);
  return jokes.filter((joke) => {
    // Strict safeguard: never include spicy jokes unless explicitly enabled
    if (joke.spicy && !includeSpicy) {
      return false;
    }
    if (joke.category === 'entre-amis') {
      return includeSpicy;
    }
    return allowedSet.has(joke.category);
  });
}

export function shuffleDeck<T>(items: T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export interface DrawResult {
  joke: Joke;
  updatedSeenIds: string[];
  resetSeen: boolean;
}

export function drawNextJoke(
  pool: Joke[],
  seenIds: string[],
  excludeJokeId?: string,
  rng: () => number = Math.random
): DrawResult {
  if (pool.length === 0) {
    throw new Error('Le paquet de blagues est vide.');
  }

  const seenSet = new Set(seenIds);
  let available = pool.filter((j) => !seenSet.has(j.id) && j.id !== excludeJokeId);
  let resetSeen = false;
  let baseSeen = seenIds;

  if (available.length === 0) {
    // Try allowing excludeJokeId if it's the only unseen joke left
    const onlyExcluded = pool.filter((j) => !seenSet.has(j.id));
    if (onlyExcluded.length > 0 && pool.length === 1) {
      available = onlyExcluded;
    } else {
      resetSeen = true;
      baseSeen = [];
      available = pool.filter((j) => j.id !== excludeJokeId);
      if (available.length === 0) {
        available = [...pool];
      }
    }
  }

  const shuffled = shuffleDeck(available, rng);
  const picked = shuffled[0];
  const updatedSeenIds = baseSeen.includes(picked.id) ? baseSeen : [...baseSeen, picked.id];

  return {
    joke: picked,
    updatedSeenIds,
    resetSeen,
  };
}

export function createInitialMatchState(
  config: GameConfig,
  pool: Joke[],
  seenIds: string[],
  rng: () => number = Math.random
): { matchState: MatchState; seenIds: string[] } {
  const draw = drawNextJoke(pool, seenIds, undefined, rng);
  const emptyStats = (): PlayerMatchStats => ({
    score: 0,
    streak: 0,
    maxStreak: 0,
    jokesRead: 0,
    laughsScored: 0,
  });

  return {
    matchState: {
      config,
      activePlayerIndex: 0,
      stats: [emptyStats(), emptyStats()],
      currentJoke: draw.joke,
      deckQueue: pool.map((j) => j.id),
      isRevealed: false,
      turnNumber: 1,
      winnerIndex: null,
      scoredJokes: [],
      resetHappened: draw.resetSeen,
    },
    seenIds: draw.updatedSeenIds,
  };
}

export function applyTurnResult(
  state: MatchState,
  laughed: boolean,
  pool: Joke[],
  seenIds: string[],
  rng: () => number = Math.random
): { matchState: MatchState; seenIds: string[] } {
  if (state.winnerIndex !== null || !state.currentJoke) {
    return { matchState: state, seenIds };
  }

  const idx = state.activePlayerIndex;
  const nextStats: [PlayerMatchStats, PlayerMatchStats] = [
    { ...state.stats[0] },
    { ...state.stats[1] },
  ];

  const activeStats = nextStats[idx];
  activeStats.jokesRead += 1;

  const nextScoredJokes = [...state.scoredJokes];

  if (laughed) {
    activeStats.score += 1;
    activeStats.laughsScored += 1;
    activeStats.streak += 1;
    if (activeStats.streak > activeStats.maxStreak) {
      activeStats.maxStreak = activeStats.streak;
    }
    nextScoredJokes.push({
      joke: state.currentJoke,
      readerIndex: idx,
      readerName: state.config.players[idx].name,
    });
  } else {
    activeStats.streak = 0;
  }

  if (activeStats.score >= state.config.targetScore) {
    return {
      matchState: {
        ...state,
        stats: nextStats,
        scoredJokes: nextScoredJokes,
        winnerIndex: idx,
      },
      seenIds,
    };
  }

  const nextPlayerIndex: 0 | 1 = idx === 0 ? 1 : 0;
  const draw = drawNextJoke(pool, seenIds, state.currentJoke.id, rng);

  return {
    matchState: {
      ...state,
      activePlayerIndex: nextPlayerIndex,
      stats: nextStats,
      currentJoke: draw.joke,
      isRevealed: false,
      turnNumber: state.turnNumber + 1,
      scoredJokes: nextScoredJokes,
      resetHappened: draw.resetSeen,
    },
    seenIds: draw.updatedSeenIds,
  };
}

export function skipCurrentJoke(
  state: MatchState,
  pool: Joke[],
  seenIds: string[],
  rng: () => number = Math.random
): { matchState: MatchState; seenIds: string[] } {
  if (state.winnerIndex !== null) {
    return { matchState: state, seenIds };
  }
  const draw = drawNextJoke(pool, seenIds, state.currentJoke?.id, rng);
  return {
    matchState: {
      ...state,
      currentJoke: draw.joke,
      isRevealed: false,
      resetHappened: draw.resetSeen,
    },
    seenIds: draw.updatedSeenIds,
  };
}

export function getVictoryTitle(winnerScore: number, loserScore: number): string {
  const diff = winnerScore - loserScore;
  if (loserScore === 0) return 'Légende Absolue du Fou Rire';
  if (diff >= 5) return 'Roi / Reine du Calembour';
  if (diff >= 3) return 'Maître de la Chute';
  if (diff === 2) return 'Champion des Jeux de Mots';
  return 'Victoire à l’Arraché !';
}

export function getRandomName(pool: string[], currentName: string, otherName: string): string {
  const candidates = pool.filter((n) => n !== currentName && n !== otherName);
  const source = candidates.length > 0 ? candidates : pool;
  return source[Math.floor(Math.random() * source.length)];
}

export function cycleAvatar(current: string, list: string[]): string {
  const idx = list.indexOf(current);
  return list[(idx + 1) % list.length];
}
