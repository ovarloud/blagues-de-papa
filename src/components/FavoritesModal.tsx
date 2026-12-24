import { useState } from 'react';
import { Check, Copy, Heart, Trash2, X } from 'lucide-react';
import { CATEGORY_MAP, type Joke } from '../data/jokes';

interface FavoritesModalProps {
  favorites: Joke[];
  onRemove: (id: string) => void;
  onClose: () => void;
}

export function FavoritesModal({ favorites, onRemove, onClose }: FavoritesModalProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (joke: Joke) => {
    try {
      await navigator.clipboard.writeText(`${joke.setup}\n${joke.punchline}`);
      setCopiedId(joke.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1B2432]/55 p-3 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Mes blagues favorites"
      onClick={onClose}
    >
      <div
        className="neo-card animate-pop-in flex max-h-[85dvh] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-[#FFF8EB]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-[#1B2432] bg-white px-5 py-3.5">
          <h2 className="font-display inline-flex items-center gap-2 text-lg font-bold text-[#1B2432]">
            <Heart className="h-5 w-5 fill-[#FF5A36] text-[#FF5A36]" />
            <span>Mes blagues favorites ({favorites.length})</span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#1B2432] bg-[#FFF8EB]"
            aria-label="Fermer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {favorites.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-[#1B2432]/30 bg-white p-8 text-center">
              <p className="text-3xl" aria-hidden="true">
                💛
              </p>
              <p className="font-display mt-2 text-base font-bold text-[#1B2432]">
                Aucun favori pour l’instant
              </p>
              <p className="mt-1 text-xs font-medium text-[#515E73]">
                Appuie sur le cœur d’une carte pendant la partie pour la garder sous la main !
              </p>
            </div>
          ) : (
            favorites.map((joke) => {
              const cat = CATEGORY_MAP[joke.category];
              return (
                <div
                  key={joke.id}
                  className="rounded-2xl border-2 border-[#1B2432] bg-white p-3.5 shadow-[0_3px_0_#1B2432]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className="inline-flex items-center gap-1 rounded-full border border-[#1B2432] px-2.5 py-0.5 text-[10px] font-extrabold text-[#1B2432]"
                      style={{ backgroundColor: cat.bgTint }}
                    >
                      <span>{cat.emoji}</span>
                      <span>{cat.shortLabel}</span>
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleCopy(joke)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[#1B2432] bg-[#FFF8EB]"
                        aria-label="Copier cette blague"
                      >
                        {copiedId === joke.id ? (
                          <Check className="h-4 w-4 text-[#00A896]" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemove(joke.id)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[#1B2432] bg-[#FFE8E2] text-[#D93F1F]"
                        aria-label="Supprimer des favoris"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-sm font-bold text-[#1B2432]">{joke.setup}</p>
                  <p className="font-display mt-1 text-base font-bold text-[#FF5A36]">
                    {joke.punchline}
                  </p>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
