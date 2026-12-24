import {
  Dices,
  Flame,
  Heart,
  HelpCircle,
  Play,
  RotateCcw,
  Smartphone,
  Tablet,
  Trophy,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CATEGORIES, type JokeCategoryId } from '../data/jokes';
import {
  FAMILY_CATEGORIES,
  FUN_NAMES_1V1,
  FUN_NAMES_TEAMS,
  PLAYER_AVATARS,
  TEAM_AVATARS,
  cycleAvatar,
  getRandomName,
  type GameConfig,
  type ParticipantMode,
  type PlayMode,
  type TargetScore,
} from '../utils/gameEngine';
import { LogoBadge } from './LogoBadge';

interface SetupScreenProps {
  config: GameConfig;
  onChangeConfig: (next: GameConfig) => void;
  totalMatchingJokes: number;
  unseenMatchingJokes: number;
  favoriteCount: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenFavorites: () => void;
  onOpenHelp: () => void;
  onResetSeen: () => void;
  onStartGame: () => void;
}

const TARGET_SCORES: TargetScore[] = [5, 7, 10];

export function SetupScreen({
  config,
  onChangeConfig,
  totalMatchingJokes,
  unseenMatchingJokes,
  favoriteCount,
  soundEnabled,
  onToggleSound,
  onOpenFavorites,
  onOpenHelp,
  onResetSeen,
  onStartGame,
}: SetupScreenProps) {
  const avatarPool = config.participantMode === 'teams' ? TEAM_AVATARS : PLAYER_AVATARS;
  const namePool = config.participantMode === 'teams' ? FUN_NAMES_TEAMS : FUN_NAMES_1V1;
  const seenCount = Math.max(0, totalMatchingJokes - unseenMatchingJokes);

  const setPlayMode = (playMode: PlayMode) => {
    onChangeConfig({ ...config, playMode });
  };

  const setParticipantMode = (participantMode: ParticipantMode) => {
    if (participantMode === config.participantMode) return;
    const isTeams = participantMode === 'teams';
    onChangeConfig({
      ...config,
      participantMode,
      players: [
        {
          name: isTeams ? 'Les Papas' : 'Joueur 1',
          avatar: isTeams ? '🔥' : '🧔',
        },
        {
          name: isTeams ? 'Les Zinzins' : 'Joueur 2',
          avatar: isTeams ? '⚡' : '😎',
        },
      ],
    });
  };

  const updatePlayer = (index: 0 | 1, patch: Partial<{ name: string; avatar: string }>) => {
    const nextPlayers: GameConfig['players'] = [
      { ...config.players[0] },
      { ...config.players[1] },
    ];
    nextPlayers[index] = { ...nextPlayers[index], ...patch };
    onChangeConfig({ ...config, players: nextPlayers });
  };

  const toggleCategory = (catId: JokeCategoryId) => {
    if (catId === 'entre-amis') return;
    const exists = config.selectedCategories.includes(catId);
    if (exists && config.selectedCategories.length <= 1) {
      return; // Always keep at least one family category active
    }
    const next = exists
      ? config.selectedCategories.filter((id) => id !== catId)
      : [...config.selectedCategories, catId];
    onChangeConfig({ ...config, selectedCategories: next });
  };

  const toggleSpicy = () => {
    onChangeConfig({ ...config, includeSpicy: !config.includeSpicy });
  };

  const familyCategories = CATEGORIES.filter((c) => !c.spicy);
  const spicyCategory = CATEGORIES.find((c) => c.spicy);

  const allFamilySelected = FAMILY_CATEGORIES.every((id) => config.selectedCategories.includes(id));

  return (
    <div className="min-h-[100dvh] w-full bg-board-pattern safe-pad-top safe-pad-bottom">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 pb-8 pt-2">
        {/* Top utility bar */}
        <header className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onOpenHelp}
            className="neo-btn inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-white px-3.5 text-sm font-bold text-[#1B2432]"
            aria-label="Règles du jeu et installation"
          >
            <HelpCircle className="h-4 w-4 text-[#FF5A36]" />
            <span>Règles & App</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenFavorites}
              className="neo-btn inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-white px-3 text-sm font-bold text-[#1B2432]"
              aria-label={`Favoris (${favoriteCount})`}
            >
              <Heart className="h-4 w-4 fill-[#FF5A36] text-[#FF5A36]" />
              <span>{favoriteCount}</span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              className="neo-btn inline-flex h-[44px] w-[44px] items-center justify-center rounded-2xl bg-white text-[#1B2432]"
              aria-label={soundEnabled ? 'Couper le son' : 'Activer le son'}
              title={soundEnabled ? 'Son activé' : 'Son coupé'}
            >
              {soundEnabled ? (
                <Volume2 className="h-5 w-5 text-[#00A896]" />
              ) : (
                <VolumeX className="h-5 w-5 text-[#515E73]" />
              )}
            </button>
          </div>
        </header>

        {/* Brand hero */}
        <div className="py-1">
          <LogoBadge />
          <p className="mx-auto mt-2.5 max-w-md text-center text-sm font-medium text-[#515E73]">
            Lis une blague à ton adversaire. S’il rit ou sourit, tu marques{' '}
            <strong className="font-extrabold text-[#1B2432]">+1 point</strong> !
          </p>
        </div>

        {/* Mode selector */}
        <section className="neo-card rounded-3xl p-4" aria-label="Mode de jeu">
          <h2 className="font-display mb-3 text-base font-bold text-[#1B2432]">
            1. Comment jouez-vous ?
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPlayMode('pass-and-play')}
              className={`neo-btn flex flex-col items-center gap-1 rounded-2xl px-3 py-3 text-center ${
                config.playMode === 'pass-and-play'
                  ? 'bg-[#FF5A36] text-white'
                  : 'bg-[#FFF8EB] text-[#1B2432]'
              }`}
              aria-pressed={config.playMode === 'pass-and-play'}
            >
              <Smartphone className="h-6 w-6" />
              <span className="font-display text-sm font-bold leading-tight">Pass & Play</span>
              <span
                className={`text-[11px] font-semibold leading-tight ${
                  config.playMode === 'pass-and-play' ? 'text-white/90' : 'text-[#515E73]'
                }`}
              >
                On se passe l’appareil
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPlayMode('tabletop')}
              className={`neo-btn flex flex-col items-center gap-1 rounded-2xl px-3 py-3 text-center ${
                config.playMode === 'tabletop'
                  ? 'bg-[#00A896] text-white'
                  : 'bg-[#FFF8EB] text-[#1B2432]'
              }`}
              aria-pressed={config.playMode === 'tabletop'}
            >
              <Tablet className="h-6 w-6" />
              <span className="font-display text-sm font-bold leading-tight">
                Face-à-Face
              </span>
              <span
                className={`text-[11px] font-semibold leading-tight ${
                  config.playMode === 'tabletop' ? 'text-white/90' : 'text-[#515E73]'
                }`}
              >
                Tablette tête-bêche
              </span>
            </button>
          </div>
        </section>

        {/* Players / Teams */}
        <section className="neo-card rounded-3xl p-4" aria-label="Joueurs ou équipes">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-[#1B2432]">
              2. Les adversaires
            </h2>
            <div className="inline-flex rounded-xl border-2 border-[#1B2432] bg-[#FFF8EB] p-0.5">
              <button
                type="button"
                onClick={() => setParticipantMode('1v1')}
                className={`min-h-[34px] rounded-lg px-3 text-xs font-extrabold transition ${
                  config.participantMode === '1v1'
                    ? 'bg-[#1B2432] text-white'
                    : 'text-[#1B2432]'
                }`}
              >
                1 vs 1
              </button>
              <button
                type="button"
                onClick={() => setParticipantMode('teams')}
                className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg px-3 text-xs font-extrabold transition ${
                  config.participantMode === 'teams'
                    ? 'bg-[#1B2432] text-white'
                    : 'text-[#1B2432]'
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                Équipes
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {([0, 1] as const).map((idx) => {
              const player = config.players[idx];
              const accent = idx === 0 ? '#FF5A36' : '#00A896';
              const tint = idx === 0 ? '#FFF0EC' : '#E8F8F6';
              return (
                <div
                  key={idx}
                  className="flex items-center gap-2.5 rounded-2xl border-2 border-[#1B2432] p-2.5"
                  style={{ backgroundColor: tint }}
                >
                  <button
                    type="button"
                    onClick={() =>
                      updatePlayer(idx, { avatar: cycleAvatar(player.avatar, avatarPool) })
                    }
                    className="neo-btn flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-2xl"
                    title="Changer d'avatar"
                    aria-label={`Changer l'avatar de ${player.name}`}
                  >
                    {player.avatar}
                  </button>
                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor={`player-name-${idx}`}
                      className="block text-[10px] font-extrabold uppercase tracking-wider"
                      style={{ color: accent }}
                    >
                      {config.participantMode === 'teams'
                        ? `Équipe ${idx + 1}`
                        : `Joueur ${idx + 1}`}
                    </label>
                    <input
                      id={`player-name-${idx}`}
                      type="text"
                      maxLength={22}
                      value={player.name}
                      onChange={(e) => updatePlayer(idx, { name: e.target.value })}
                      onBlur={() => {
                        if (!player.name.trim()) {
                          updatePlayer(idx, {
                            name:
                              config.participantMode === 'teams'
                                ? `Équipe ${idx + 1}`
                                : `Joueur ${idx + 1}`,
                          });
                        }
                      }}
                      className="w-full bg-transparent text-sm font-extrabold text-[#1B2432] outline-none placeholder:text-[#515E73]/60"
                      placeholder={
                        config.participantMode === 'teams'
                          ? `Équipe ${idx + 1}`
                          : `Joueur ${idx + 1}`
                      }
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updatePlayer(idx, {
                        name: getRandomName(
                          namePool,
                          player.name,
                          config.players[idx === 0 ? 1 : 0].name
                        ),
                      })
                    }
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#1B2432] bg-white text-[#1B2432] active:translate-y-0.5"
                    title="Nom rigolo au hasard"
                    aria-label={`Générer un nom aléatoire pour ${player.name}`}
                  >
                    <Dices className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Score target */}
        <section className="neo-card rounded-3xl p-4" aria-label="Objectif de points">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display inline-flex items-center gap-1.5 text-base font-bold text-[#1B2432]">
              <Trophy className="h-4 w-4 text-[#E09100]" />
              <span>3. Premier arrivé à…</span>
            </h2>
            <div className="flex items-center gap-2">
              {TARGET_SCORES.map((pts) => (
                <button
                  key={pts}
                  type="button"
                  onClick={() => onChangeConfig({ ...config, targetScore: pts })}
                  className={`neo-btn min-h-[44px] min-w-[64px] rounded-xl px-3 font-display text-base font-bold ${
                    config.targetScore === pts
                      ? 'bg-[#FFB703] text-[#1B2432]'
                      : 'bg-[#FFF8EB] text-[#1B2432]'
                  }`}
                  aria-pressed={config.targetScore === pts}
                >
                  {pts} pts
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="neo-card rounded-3xl p-4" aria-label="Catégories de blagues">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-[#1B2432]">
              4. Paquet de blagues
            </h2>
            {!allFamilySelected && (
              <button
                type="button"
                onClick={() =>
                  onChangeConfig({ ...config, selectedCategories: [...FAMILY_CATEGORIES] })
                }
                className="text-xs font-bold text-[#00A896] underline underline-offset-2"
              >
                Tout activer
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {familyCategories.map((cat) => {
              const active = config.selectedCategories.includes(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  className={`neo-btn flex min-h-[54px] items-center gap-2 rounded-2xl px-3 py-2 text-left transition ${
                    active ? 'text-[#1B2432]' : 'bg-gray-100 text-[#515E73] opacity-75'
                  }`}
                  style={active ? { backgroundColor: cat.bgTint } : undefined}
                  aria-pressed={active}
                >
                  <span className="text-xl" aria-hidden="true">
                    {cat.emoji}
                  </span>
                  <span className="min-w-0 flex-1 text-xs font-extrabold leading-tight sm:text-sm">
                    {cat.shortLabel}
                  </span>
                  <span
                    className={`h-3 w-3 shrink-0 rounded-full border-2 border-[#1B2432] ${
                      active ? '' : 'bg-white'
                    }`}
                    style={active ? { backgroundColor: cat.color } : undefined}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Spicy opt-in toggle */}
          {spicyCategory && (
            <button
              type="button"
              role="switch"
              aria-checked={config.includeSpicy}
              onClick={toggleSpicy}
              className={`mt-3 flex min-h-[58px] w-full items-center justify-between gap-3 rounded-2xl border-2 border-[#1B2432] px-3.5 py-2.5 text-left transition ${
                config.includeSpicy ? 'bg-[#FFE0EA]' : 'bg-[#FFF8EB]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#1B2432] ${
                    config.includeSpicy ? 'bg-[#D6285A] text-white' : 'bg-white text-[#D6285A]'
                  }`}
                >
                  <Flame className="h-5 w-5" />
                </span>
                <div>
                  <div className="text-xs font-extrabold text-[#1B2432] sm:text-sm">
                    {spicyCategory.label}
                  </div>
                  <div className="text-[11px] font-medium text-[#515E73]">
                    {config.includeSpicy
                      ? 'Activé — humour apéro & taquin inclus'
                      : 'Désactivé par défaut (100 % tout public)'}
                  </div>
                </div>
              </div>
              <span
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border-2 border-[#1B2432] transition-colors ${
                  config.includeSpicy ? 'bg-[#D6285A]' : 'bg-white'
                }`}
                aria-hidden="true"
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full border border-[#1B2432] bg-white transition-transform ${
                    config.includeSpicy ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </span>
            </button>
          )}

          {/* Live count + reset seen */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#515E73]">
            <span>
              <strong className="text-[#1B2432]">{totalMatchingJokes}</strong> blagues prêtes •{' '}
              <strong className="text-[#00A896]">{unseenMatchingJokes}</strong> inédites
            </span>
            {seenCount > 0 && (
              <button
                type="button"
                onClick={onResetSeen}
                className="inline-flex items-center gap-1 text-[#FF5A36] underline underline-offset-2"
              >
                <RotateCcw className="h-3 w-3" />
                Réinitialiser ({seenCount})
              </button>
            )}
          </div>
        </section>

        {/* Big Launch CTA */}
        <button
          type="button"
          onClick={onStartGame}
          disabled={totalMatchingJokes === 0}
          className="neo-btn flex min-h-[60px] w-full items-center justify-center gap-2.5 rounded-3xl bg-[#FF5A36] px-6 font-display text-xl font-bold tracking-wide text-white"
        >
          <Play className="h-6 w-6 fill-white" />
          <span>LANCER LE DUEL !</span>
        </button>
      </div>
    </div>
  );
}
