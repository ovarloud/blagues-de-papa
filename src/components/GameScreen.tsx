import {
  ArrowLeft,
  Eye,
  Flame,
  Laugh,
  Meh,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { MatchState } from '../utils/gameEngine';
import { JokeCard } from './JokeCard';

interface GameScreenProps {
  match: MatchState;
  isFavorite: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onToggleReveal: () => void;
  onToggleFavorite: () => void;
  onSkip: () => void;
  onAnswer: (laughed: boolean) => void;
  onQuit: () => void;
}

function ScorePips({
  score,
  target,
  color,
}: {
  score: number;
  target: number;
  color: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1" aria-label={`${score} sur ${target}`}>
      {Array.from({ length: target }).map((_, i) => (
        <span
          key={i}
          className="h-2.5 w-2.5 rounded-full border border-[#1B2432] transition-all sm:h-3 sm:w-3"
          style={{
            backgroundColor: i < score ? color : '#FFFFFF',
            transform: i < score ? 'scale(1.1)' : 'scale(1)',
          }}
        />
      ))}
    </div>
  );
}

function ActionButtons({
  isRevealed,
  accentColor,
  onToggleReveal,
  onSkip,
  onAnswer,
}: {
  isRevealed: boolean;
  accentColor: string;
  onToggleReveal: () => void;
  onSkip: () => void;
  onAnswer: (laughed: boolean) => void;
}) {
  if (!isRevealed) {
    return (
      <div className="grid w-full grid-cols-[auto_1fr] gap-3">
        <button
          type="button"
          onClick={onSkip}
          className="neo-btn flex min-h-[56px] items-center justify-center gap-1.5 rounded-2xl bg-white px-4 text-sm font-extrabold text-[#1B2432]"
          aria-label="Passer cette blague"
        >
          <SkipForward className="h-5 w-5" />
          <span>Passer</span>
        </button>

        <button
          type="button"
          onClick={onToggleReveal}
          className="neo-btn flex min-h-[56px] items-center justify-center gap-2 whitespace-nowrap rounded-2xl px-4 font-display text-base font-bold text-white sm:px-5 sm:text-lg"
          style={{ backgroundColor: accentColor }}
        >
          <Eye className="h-5 w-5 shrink-0" />
          <span>Révéler la chute</span>
        </button>
      </div>
    );
  }

  return (
    <div className="grid w-full grid-cols-2 gap-3 animate-pop-in">
      <button
        type="button"
        onClick={() => onAnswer(false)}
        className="neo-btn flex min-h-[60px] flex-col items-center justify-center gap-0.5 rounded-2xl bg-[#EEF1F5] px-3 text-[#1B2432]"
      >
        <span className="inline-flex items-center gap-1.5 font-display text-base font-bold sm:text-lg">
          <Meh className="h-5 w-5 text-[#515E73]" />
          <span>Poker face</span>
        </span>
        <span className="text-[11px] font-extrabold text-[#515E73]">0 point</span>
      </button>

      <button
        type="button"
        onClick={() => onAnswer(true)}
        className="neo-btn flex min-h-[60px] flex-col items-center justify-center gap-0.5 rounded-2xl bg-[#00A896] px-3 text-white"
      >
        <span className="inline-flex items-center gap-1.5 font-display text-base font-bold sm:text-lg">
          <Laugh className="h-5 w-5" />
          <span>A craqué !</span>
        </span>
        <span className="text-[11px] font-extrabold text-white/95">+1 point</span>
      </button>
    </div>
  );
}

export function GameScreen({
  match,
  isFavorite,
  soundEnabled,
  onToggleSound,
  onToggleReveal,
  onToggleFavorite,
  onSkip,
  onAnswer,
  onQuit,
}: GameScreenProps) {
  const { config, activePlayerIndex, stats, currentJoke, isRevealed, resetHappened } = match;
  if (!currentJoke) return null;

  const reader = config.players[activePlayerIndex];
  const listener = config.players[activePlayerIndex === 0 ? 1 : 0];
  const accentColor = activePlayerIndex === 0 ? '#FF5A36' : '#00A896';

  const confirmQuit = () => {
    if (stats[0].jokesRead + stats[1].jokesRead === 0) {
      onQuit();
      return;
    }
    if (window.confirm('Quitter la partie en cours et revenir à l’accueil ?')) {
      onQuit();
    }
  };

  // ═══════════════════════════════════════════
  // TABLETOP HEAD-TO-HEAD MODE (180° rotated)
  // ═══════════════════════════════════════════
  if (config.playMode === 'tabletop') {
    const p1 = config.players[0];
    const p2 = config.players[1];
    const s1 = stats[0];
    const s2 = stats[1];

    return (
      <div className="flex h-[100dvh] w-full flex-col justify-between overflow-hidden bg-board-pattern px-3 py-2 sm:px-5 sm:py-3">
        {/* Top zone: Player 2 (rotated 180° for opponent facing the tablet) */}
        <div
          className={`flex shrink-0 items-center justify-between gap-3 rounded-2xl border-[2.5px] border-[#1B2432] px-3.5 py-2.5 shadow-[0_4px_0_#1B2432] transition-colors rotate-180 ${
            activePlayerIndex === 1 ? 'bg-[#DDF6F2]' : 'bg-white'
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#1B2432] bg-white text-2xl">
              {p2.avatar}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate font-display text-base font-bold text-[#1B2432]">
                  {p2.name}
                </span>
                {s2.streak >= 2 && (
                  <span className="inline-flex items-center gap-0.5 rounded-full border border-[#1B2432] bg-[#FFB703] px-1.5 py-0.5 text-[10px] font-extrabold text-[#1B2432]">
                    <Flame className="h-3 w-3" />×{s2.streak}
                  </span>
                )}
              </div>
              <ScorePips score={s2.score} target={config.targetScore} color="#00A896" />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {activePlayerIndex === 1 && (
              <span className="hidden rounded-full border-2 border-[#1B2432] bg-[#00A896] px-2.5 py-0.5 text-[11px] font-extrabold text-white sm:inline-block">
                À toi de lire !
              </span>
            )}
            <span className="flex h-11 min-w-[46px] items-center justify-center rounded-xl border-2 border-[#1B2432] bg-[#00A896] px-2 font-display text-2xl font-bold text-white">
              {s2.score}
            </span>
          </div>
        </div>

        {/* Center rotating arena */}
        <main className="relative flex min-h-0 flex-1 items-center justify-center py-2">
          <div
            className={`tabletop-rotator flex w-full max-w-lg flex-col items-center gap-2.5 ${
              activePlayerIndex === 1 ? 'rotate-180' : 'rotate-0'
            }`}
          >
            {/* Turn pill */}
            <div
              className="inline-flex max-w-full items-center gap-2 rounded-full border-2 border-[#1B2432] px-4 py-1 text-xs font-extrabold text-white shadow-[0_2px_0_#1B2432] sm:text-sm"
              style={{ backgroundColor: accentColor }}
            >
              <span aria-hidden="true">{reader.avatar}</span>
              <span className="truncate">
                {reader.name} lit à {listener.name}
              </span>
            </div>

            {resetHappened && (
              <p className="rounded-full border border-[#1B2432] bg-[#FFF2C6] px-3 py-0.5 text-[11px] font-bold text-[#1B2432]">
                Paquet terminé ! Nouveau mélange 🔄
              </p>
            )}

            <JokeCard
              key={`${match.turnNumber}-${currentJoke.id}`}
              joke={currentJoke}
              isRevealed={isRevealed}
              isFavorite={isFavorite}
              onToggleReveal={onToggleReveal}
              onToggleFavorite={onToggleFavorite}
              accentColor={accentColor}
              compact
            />

            <ActionButtons
              isRevealed={isRevealed}
              accentColor={accentColor}
              onToggleReveal={onToggleReveal}
              onSkip={onSkip}
              onAnswer={onAnswer}
            />
          </div>
        </main>

        {/* Bottom zone: Player 1 + utility controls */}
        <div
          className={`flex shrink-0 items-center justify-between gap-2 rounded-2xl border-[2.5px] border-[#1B2432] px-3 py-2.5 shadow-[0_4px_0_#1B2432] transition-colors ${
            activePlayerIndex === 0 ? 'bg-[#FFE8E2]' : 'bg-white'
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#1B2432] bg-white text-2xl">
              {p1.avatar}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate font-display text-base font-bold text-[#1B2432]">
                  {p1.name}
                </span>
                {s1.streak >= 2 && (
                  <span className="inline-flex items-center gap-0.5 rounded-full border border-[#1B2432] bg-[#FFB703] px-1.5 py-0.5 text-[10px] font-extrabold text-[#1B2432]">
                    <Flame className="h-3 w-3" />×{s1.streak}
                  </span>
                )}
              </div>
              <ScorePips score={s1.score} target={config.targetScore} color="#FF5A36" />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleSound}
              className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#1B2432] bg-white text-[#1B2432]"
              aria-label={soundEnabled ? 'Couper le son' : 'Activer le son'}
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-[#00A896]" />
              ) : (
                <VolumeX className="h-4 w-4 text-[#515E73]" />
              )}
            </button>
            <button
              type="button"
              onClick={confirmQuit}
              className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#1B2432] bg-white text-[#1B2432]"
              aria-label="Quitter la partie"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <span className="flex h-11 min-w-[46px] items-center justify-center rounded-xl border-2 border-[#1B2432] bg-[#FF5A36] px-2 font-display text-2xl font-bold text-white">
              {s1.score}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════
  // PASS & PLAY MODE (portrait phone friendly)
  // ═══════════════════════════════════════════
  return (
    <div className="flex min-h-[100dvh] w-full flex-col bg-board-pattern safe-pad-top safe-pad-bottom">
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-3 px-4 pb-5 pt-2">
        {/* Header bar */}
        <header className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={confirmQuit}
            className="neo-btn inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-white px-3 text-sm font-bold text-[#1B2432]"
            aria-label="Retour à l'accueil"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Menu</span>
          </button>

          <span className="rounded-full border-2 border-[#1B2432] bg-[#FFB703] px-3 py-1 text-xs font-extrabold text-[#1B2432] shadow-[0_2px_0_#1B2432]">
            Objectif : {config.targetScore} pts
          </span>

          <button
            type="button"
            onClick={onToggleSound}
            className="neo-btn inline-flex h-[44px] w-[44px] items-center justify-center rounded-2xl bg-white text-[#1B2432]"
            aria-label={soundEnabled ? 'Couper le son' : 'Activer le son'}
          >
            {soundEnabled ? (
              <Volume2 className="h-5 w-5 text-[#00A896]" />
            ) : (
              <VolumeX className="h-5 w-5 text-[#515E73]" />
            )}
          </button>
        </header>

        {/* Scoreboard */}
        <div className="grid grid-cols-2 gap-2.5">
          {([0, 1] as const).map((idx) => {
            const player = config.players[idx];
            const s = stats[idx];
            const isActive = idx === activePlayerIndex;
            const color = idx === 0 ? '#FF5A36' : '#00A896';
            const tint = idx === 0 ? '#FFE8E2' : '#DDF6F2';
            return (
              <div
                key={idx}
                className={`relative rounded-2xl border-[2.5px] border-[#1B2432] p-2.5 transition-all ${
                  isActive ? 'shadow-[0_4px_0_#1B2432]' : 'opacity-80'
                }`}
                style={{ backgroundColor: isActive ? tint : '#FFFFFF' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="text-xl" aria-hidden="true">
                      {player.avatar}
                    </span>
                    <span className="truncate font-display text-sm font-bold text-[#1B2432]">
                      {player.name}
                    </span>
                  </div>
                  <span
                    className="flex h-8 min-w-[34px] shrink-0 items-center justify-center rounded-lg border-2 border-[#1B2432] px-1.5 font-display text-lg font-bold text-white"
                    style={{ backgroundColor: color }}
                  >
                    {s.score}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-1">
                  <ScorePips score={s.score} target={config.targetScore} color={color} />
                  {s.streak >= 2 && (
                    <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-[#1B2432] bg-[#FFB703] px-1.5 py-0.5 text-[10px] font-extrabold text-[#1B2432]">
                      <Flame className="h-2.5 w-2.5" />×{s.streak}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Turn indicator banner */}
        <div
          className="flex items-center justify-center gap-2 rounded-2xl border-2 border-[#1B2432] px-4 py-2 text-center text-sm font-extrabold text-white shadow-[0_3px_0_#1B2432]"
          style={{ backgroundColor: accentColor }}
        >
          <span aria-hidden="true">{reader.avatar}</span>
          <span>
            À <strong>{reader.name}</strong> de faire rire {listener.name} !
          </span>
        </div>

        {resetHappened && (
          <p className="mx-auto rounded-full border border-[#1B2432] bg-[#FFF2C6] px-3 py-1 text-center text-xs font-bold text-[#1B2432]">
            Toutes les blagues ont été vues ! Le paquet a été remélangé 🔄
          </p>
        )}

        {/* Main Joke Card */}
        <main className="my-auto flex flex-col justify-center py-1">
          <JokeCard
            key={`${match.turnNumber}-${currentJoke.id}`}
            joke={currentJoke}
            isRevealed={isRevealed}
            isFavorite={isFavorite}
            onToggleReveal={onToggleReveal}
            onToggleFavorite={onToggleFavorite}
            accentColor={accentColor}
          />
        </main>

        {/* Bottom action bar */}
        <footer className="mt-auto pt-1">
          <ActionButtons
            isRevealed={isRevealed}
            accentColor={accentColor}
            onToggleReveal={onToggleReveal}
            onSkip={onSkip}
            onAnswer={onAnswer}
          />
        </footer>
      </div>
    </div>
  );
}
