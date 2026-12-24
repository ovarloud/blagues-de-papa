import type { GameConfig } from './gameEngine';
import { FAMILY_CATEGORIES } from './gameEngine';

const KEYS = {
  seenIds: 'blagues_papa_seen_v1',
  favoriteIds: 'blagues_papa_favorites_v1',
  soundEnabled: 'blagues_papa_sound_v1',
  config: 'blagues_papa_config_v1',
} as const;

export const DEFAULT_CONFIG: GameConfig = {
  playMode: 'pass-and-play',
  participantMode: '1v1',
  targetScore: 7,
  selectedCategories: [...FAMILY_CATEGORIES],
  includeSpicy: false,
  players: [
    { name: 'Joueur 1', avatar: '🧔' },
    { name: 'Joueur 2', avatar: '😎' },
  ],
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or privacy-mode errors gracefully
  }
}

export function loadSeenIds(): string[] {
  const data = safeRead<unknown>(KEYS.seenIds, []);
  return Array.isArray(data) ? data.filter((item): item is string => typeof item === 'string') : [];
}

export function saveSeenIds(ids: string[]): void {
  safeWrite(KEYS.seenIds, ids);
}

export function loadFavoriteIds(): string[] {
  const data = safeRead<unknown>(KEYS.favoriteIds, []);
  return Array.isArray(data) ? data.filter((item): item is string => typeof item === 'string') : [];
}

export function saveFavoriteIds(ids: string[]): void {
  safeWrite(KEYS.favoriteIds, ids);
}

export function loadSoundEnabled(): boolean {
  const data = safeRead<unknown>(KEYS.soundEnabled, true);
  return typeof data === 'boolean' ? data : true;
}

export function saveSoundEnabled(enabled: boolean): void {
  safeWrite(KEYS.soundEnabled, enabled);
}

export function loadConfig(): GameConfig {
  const data = safeRead<Partial<GameConfig> | null>(KEYS.config, null);
  if (!data) return DEFAULT_CONFIG;

  const playMode = data.playMode === 'tabletop' ? 'tabletop' : 'pass-and-play';
  const participantMode = data.participantMode === 'teams' ? 'teams' : '1v1';
  const targetScore = data.targetScore === 5 || data.targetScore === 10 ? data.targetScore : 7;
  const includeSpicy = data.includeSpicy === true;
  const selectedCategories =
    Array.isArray(data.selectedCategories) && data.selectedCategories.length > 0
      ? data.selectedCategories.filter((c) => FAMILY_CATEGORIES.includes(c))
      : [...FAMILY_CATEGORIES];

  const players: GameConfig['players'] =
    Array.isArray(data.players) &&
    data.players.length === 2 &&
    typeof data.players[0]?.name === 'string' &&
    typeof data.players[1]?.name === 'string'
      ? [
          {
            name: data.players[0].name.trim() || 'Joueur 1',
            avatar: typeof data.players[0].avatar === 'string' ? data.players[0].avatar : '🧔',
          },
          {
            name: data.players[1].name.trim() || 'Joueur 2',
            avatar: typeof data.players[1].avatar === 'string' ? data.players[1].avatar : '😎',
          },
        ]
      : [...DEFAULT_CONFIG.players];

  return {
    playMode,
    participantMode,
    targetScore,
    selectedCategories: selectedCategories.length > 0 ? selectedCategories : [...FAMILY_CATEGORIES],
    includeSpicy,
    players,
  };
}

export function saveConfig(config: GameConfig): void {
  safeWrite(KEYS.config, config);
}
