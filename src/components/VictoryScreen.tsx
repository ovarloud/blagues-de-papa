import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Copy, Check, Heart, RotateCcw, Settings, Trophy } from 'lucide-react';
import { getVictoryTitle, type MatchState } from '../utils/gameEngine';

interface VictoryScreenProps {
  match: MatchState;
  favoriteIds: string[];
  onToggleFavorite: (jokeId: string) => void;
  onRematch: () => void;
  onNewGame: () => void;
}

export function VictoryScreen({
  match,
  favoriteIds,
  onToggleFavorite,
  onRematch,
  onNewGame,
}: VictoryScreenProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const winnerIdx = match.winnerIndex ?? 0;
  const loserIdx: 0 | 1 = winnerIdx === 0 ? 1 : 0;

  const winner = match.config.players[winnerIdx];
  const loser = match.config.players[loserIdx];
  const winnerStats = match.stats[winnerIdx];
  const loserStats = match.stats[loserIdx];

  const totalRead = winnerStats.jokesRead + loserStats.jokesRead;
  const totalLaughs = winnerStats.laughsScored + loserStats.laughsScored;
  const laughRate = totalRead > 0 ? Math.round((totalLaughs / totalRead) * 100) : 0;
  const bestStreak = Math.max(winnerStats.maxStreak, loserStats.maxStreak);

  const [starIndex, setStarIndex] = useState(() => Math.max(0, match.scoredJokes.length - 1));
  const starEntry = match.scoredJokes[starIndex] ?? null;

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const colors = ['#FF5A36', '#00A896', '#FFB703', '#635BFF', '#FFF8EB'];
    confetti({
      particleCount: 85,
      spread: 75,
      origin: { y: 0.55 },
      colors,
    });
    const timer = window.setTimeout(() => {
      confetti({
        particleCount: 55,
        angle: 60,
        spread: 60,
        origin: { x: 0.1, y: 0.65 },
        colors,
      });
      confetti({
        particleCount: 55,
        angle: 120,
        spread: 60,
        origin: { x: 0.9, y: 0.65 },
        colors,
      });
    }, 320);
    return () => window.clearTimeout(timer);
  }, []);

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="min-h-[100dvh] w-full bg-board-pattern safe-pad-top safe-pad-bottom">
      <div className="mx-auto flex w-full max-w-lg flex-col gap-3 px-4 pb-6 pt-3 sm:gap-4 sm:pt-6">
        {/* Winner banner */}
        <section className="neo-card animate-pop-in relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#FFF3CC] via-white to-[#FFE8E2] p-5 text-center sm:rounded-[32px] sm:p-6">
          <div className="mx-auto mb-2.5 flex h-16 w-16 items-center justify-center rounded-3xl border-[3px] border-[#1B2432] bg-[#FFB703] text-3xl shadow-[0_5px_0_#1B2432] sm:mb-3 sm:h-20 sm:w-20 sm:text-4xl">
            {winner.avatar}
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1B2432] bg-[#FF5A36] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white shadow-[0_2px_0_#1B2432]">
            <Trophy className="h-3.5 w-3.5" />
            <span>{getVictoryTitle(winnerStats.score, loserStats.score)}</span>
          </div>

          <h1 className="font-display mt-2.5 text-3xl font-bold leading-tight text-[#1B2432] sm:mt-3 sm:text-4xl">
            {winner.name} gagne !
          </h1>

          {/* Final score pill */}
          <div className="mt-3 flex items-center justify-center gap-3 sm:mt-4">
            <div className="flex flex-col items-center rounded-2xl border-2 border-[#1B2432] bg-[#FF5A36] px-4 py-1.5 text-white shadow-[0_3px_0_#1B2432] sm:py-2">
              <span className="text-[11px] font-bold opacity-90">{winner.name}</span>
              <span className="font-display text-3xl font-bold leading-none">
                {winnerStats.score}
              </span>
            </div>
            <span className="font-display text-2xl font-bold text-[#1B2432]">–</span>
            <div className="flex flex-col items-center rounded-2xl border-2 border-[#1B2432] bg-[#00A896] px-4 py-1.5 text-white shadow-[0_3px_0_#1B2432] sm:py-2">
              <span className="text-[11px] font-bold opacity-90">{loser.name}</span>
              <span className="font-display text-3xl font-bold leading-none">
                {loserStats.score}
              </span>
            </div>
          </div>

          {/* Match stats */}
          <div className="mt-4 grid grid-cols-3 gap-2 sm:mt-5">
            <div className="rounded-xl border-2 border-[#1B2432] bg-white px-2 py-1.5 sm:py-2">
              <div className="font-display text-xl font-bold text-[#1B2432]">{totalRead}</div>
              <div className="text-[10px] font-extrabold uppercase text-[#515E73]">
                Blagues lues
              </div>
            </div>
            <div className="rounded-xl border-2 border-[#1B2432] bg-white px-2 py-1.5 sm:py-2">
              <div className="font-display text-xl font-bold text-[#FF5A36]">×{bestStreak}</div>
              <div className="text-[10px] font-extrabold uppercase text-[#515E73]">
                Meilleure série
              </div>
            </div>
            <div className="rounded-xl border-2 border-[#1B2432] bg-white px-2 py-1.5 sm:py-2">
              <div className="font-display text-xl font-bold text-[#00A896]">{laughRate}%</div>
              <div className="text-[10px] font-extrabold uppercase text-[#515E73]">
                Fous rires
              </div>
            </div>
          </div>
        </section>

        {/* Star joke of the match */}
        {starEntry && (
          <section className="neo-card rounded-3xl p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#1B2432]">
                🏆 Blague star de la partie
              </h2>
              {match.scoredJokes.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setStarIndex((prev) => (prev + 1) % match.scoredJokes.length)
                  }
                  className="text-xs font-extrabold text-[#00A896] underline underline-offset-2"
                >
                  Suivante ({starIndex + 1}/{match.scoredJokes.length})
                </button>
              )}
            </div>

            <div className="rounded-2xl border-2 border-[#1B2432] bg-[#FFF8EB] p-3.5">
              <p className="text-sm font-bold text-[#1B2432]">{starEntry.joke.setup}</p>
              <p className="font-display mt-1.5 text-lg font-bold text-[#FF5A36]">
                {starEntry.joke.punchline}
              </p>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#515E73]">
                  Point marqué par {starEntry.readerName}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        `${starEntry.joke.setup}\n${starEntry.joke.punchline}`,
                        starEntry.joke.id
                      )
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#1B2432] bg-white text-[#1B2432]"
                    aria-label="Copier cette blague"
                  >
                    {copiedId === starEntry.joke.id ? (
                      <Check className="h-4 w-4 text-[#00A896]" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(starEntry.joke.id)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#1B2432] bg-white"
                    aria-label={
                      favoriteIds.includes(starEntry.joke.id)
                        ? 'Retirer des favoris'
                        : 'Ajouter aux favoris'
                    }
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        favoriteIds.includes(starEntry.joke.id)
                          ? 'fill-[#FF5A36] text-[#FF5A36]'
                          : 'text-[#515E73]'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Actions */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={onRematch}
            className="neo-btn flex min-h-[58px] items-center justify-center gap-2 rounded-2xl bg-[#FF5A36] px-5 font-display text-lg font-bold text-white"
          >
            <RotateCcw className="h-5 w-5" />
            <span>Revanche rapide</span>
          </button>

          <button
            type="button"
            onClick={onNewGame}
            className="neo-btn flex min-h-[58px] items-center justify-center gap-2 rounded-2xl bg-white px-5 font-display text-lg font-bold text-[#1B2432]"
          >
            <Settings className="h-5 w-5" />
            <span>Nouvelle partie</span>
          </button>
        </div>
      </div>
    </div>
  );
}
