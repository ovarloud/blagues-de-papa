import { Eye, Heart, RotateCw } from 'lucide-react';
import { CATEGORY_MAP, type Joke } from '../data/jokes';

interface JokeCardProps {
  joke: Joke;
  isRevealed: boolean;
  isFavorite: boolean;
  onToggleReveal: () => void;
  onToggleFavorite: () => void;
  accentColor: string;
  compact?: boolean;
}

export function JokeCard({
  joke,
  isRevealed,
  isFavorite,
  onToggleReveal,
  onToggleFavorite,
  accentColor,
  compact = false,
}: JokeCardProps) {
  const category = CATEGORY_MAP[joke.category];

  return (
    <div
      className={`card-perspective w-full ${
        compact ? 'h-[245px] sm:h-[290px]' : 'h-[320px] sm:h-[360px]'
      }`}
    >
      <div
        className={`card-inner cursor-pointer ${isRevealed ? 'is-flipped' : ''}`}
        onClick={onToggleReveal}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggleReveal();
          }
        }}
        aria-label={
          isRevealed
            ? `Chute : ${joke.punchline}. Touche pour revenir à la question.`
            : `Blague : ${joke.setup}. Touche pour révéler la chute.`
        }
      >
        {/* Front Face: Setup */}
        <div className="card-face flex flex-col justify-between border-[3px] border-[#1B2432] bg-white p-5 shadow-[0_7px_0_#1B2432] sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1B2432] px-3 py-1 text-xs font-extrabold text-[#1B2432]"
              style={{ backgroundColor: category.bgTint }}
            >
              <span aria-hidden="true">{category.emoji}</span>
              <span>{category.shortLabel}</span>
            </span>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite();
              }}
              className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#1B2432] bg-[#FFF8EB] transition active:scale-90"
              aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            >
              <Heart
                className={`h-5 w-5 transition ${
                  isFavorite ? 'fill-[#FF5A36] text-[#FF5A36]' : 'text-[#515E73]'
                }`}
              />
            </button>
          </div>

          <div className="my-auto flex flex-col items-center px-1 py-2 text-center">
            <p
              className={`font-display font-bold leading-snug text-[#1B2432] ${
                compact
                  ? 'text-xl sm:text-2xl'
                  : 'text-[23px] sm:text-[28px]'
              }`}
            >
              {joke.setup}
            </p>
          </div>

          <div className="flex items-center justify-center">
            <span
              className="animate-pulse-hint inline-flex items-center gap-2 rounded-full border-2 border-[#1B2432] px-4 py-1.5 text-xs font-extrabold text-white shadow-[0_2px_0_#1B2432]"
              style={{ backgroundColor: accentColor }}
            >
              <Eye className="h-4 w-4" />
              <span>Touche la carte pour voir la chute</span>
            </span>
          </div>
        </div>

        {/* Back Face: Punchline */}
        <div
          className="card-face card-back flex flex-col justify-between border-[3px] border-[#1B2432] p-5 shadow-[0_7px_0_#1B2432] sm:p-6"
          style={{ backgroundColor: '#FFF3CC' }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1B2432] bg-white px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#1B2432]">
              🎤 La chute !
            </span>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite();
              }}
              className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#1B2432] bg-white transition active:scale-90"
              aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            >
              <Heart
                className={`h-5 w-5 transition ${
                  isFavorite ? 'fill-[#FF5A36] text-[#FF5A36]' : 'text-[#515E73]'
                }`}
              />
            </button>
          </div>

          <div className="my-auto flex flex-col items-center gap-2.5 px-1 text-center">
            <p className="line-clamp-2 text-xs font-semibold text-[#515E73] sm:text-sm">
              {joke.setup}
            </p>
            <div className="h-0.5 w-12 rounded-full bg-[#1B2432]/20" />
            <p
              className={`font-display font-bold leading-tight text-[#1B2432] ${
                compact
                  ? 'text-2xl sm:text-3xl'
                  : 'text-[28px] sm:text-[34px]'
              }`}
            >
              {joke.punchline}
            </p>
          </div>

          <div className="flex items-center justify-center">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#515E73]">
              <RotateCw className="h-3.5 w-3.5" />
              <span>Touche pour revoir l’amorce</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
