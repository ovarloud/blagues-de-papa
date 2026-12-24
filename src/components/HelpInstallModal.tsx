import { Download, Share, Smartphone, WifiOff, X } from 'lucide-react';

interface HelpInstallModalProps {
  canPromptInstall: boolean;
  onPromptInstall: () => void;
  onClose: () => void;
}

export function HelpInstallModal({
  canPromptInstall,
  onPromptInstall,
  onClose,
}: HelpInstallModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1B2432]/55 p-3 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Règles du jeu et installation"
      onClick={onClose}
    >
      <div
        className="neo-card animate-pop-in flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-[#FFF8EB]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-[#1B2432] bg-white px-5 py-3.5">
          <h2 className="font-display text-lg font-bold text-[#1B2432]">
            Règles & Installer sur l’écran d’accueil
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

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {/* Rules */}
          <section className="rounded-2xl border-2 border-[#1B2432] bg-white p-4">
            <h3 className="font-display mb-2.5 text-base font-bold text-[#FF5A36]">
              Comment gagner le duel ?
            </h3>
            <ol className="space-y-2 text-sm font-medium text-[#1B2432]">
              <li className="flex gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#1B2432] bg-[#FFB703] text-xs font-extrabold">
                  1
                </span>
                <span>
                  Lis l’amorce à voix haute en regardant ton adversaire droit dans les yeux.
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#1B2432] bg-[#00A896] text-xs font-extrabold text-white">
                  2
                </span>
                <span>
                  Touche la carte pour retourner et lire la chute (avec le son{' '}
                  <em>ba-dum-tss</em> !).
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#1B2432] bg-[#FF5A36] text-xs font-extrabold text-white">
                  3
                </span>
                <span>
                  Si l’adversaire rit ou sourit : <strong>+1 point</strong>. Sinon,{' '}
                  <strong>Poker face (0 point)</strong> et c’est à son tour !
                </span>
              </li>
            </ol>
            <p className="mt-3 rounded-xl bg-[#FFF8EB] px-3 py-2 text-xs font-bold text-[#515E73]">
              💡 Astuce tablette : active le mode <strong>Face-à-Face</strong> pour poser la
              tablette entre vous deux — la carte pivote automatiquement à 180° à chaque tour !
            </p>
          </section>

          {/* Install guide */}
          <section className="rounded-2xl border-2 border-[#1B2432] bg-white p-4">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <h3 className="font-display inline-flex items-center gap-1.5 text-base font-bold text-[#00A896]">
                <Smartphone className="h-4 w-4" />
                <span>Ajouter comme une vraie app</span>
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#1B2432] bg-[#DDF6F2] px-2 py-0.5 text-[10px] font-extrabold text-[#1B2432]">
                <WifiOff className="h-3 w-3" />
                Hors-ligne
              </span>
            </div>

            {canPromptInstall && (
              <button
                type="button"
                onClick={onPromptInstall}
                className="neo-btn mb-3 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#00A896] px-4 font-display text-base font-bold text-white"
              >
                <Download className="h-5 w-5" />
                <span>Installer l’application maintenant</span>
              </button>
            )}

            <div className="space-y-2.5 text-xs font-medium text-[#1B2432] sm:text-sm">
              <div className="rounded-xl border border-[#1B2432]/20 bg-[#FFF8EB] p-3">
                <div className="font-extrabold">Sur iPhone / iPad (Safari)</div>
                <p className="mt-1 text-[#515E73]">
                  1. Appuie sur le bouton{' '}
                  <Share className="inline h-3.5 w-3.5 text-[#1B2432]" />{' '}
                  <strong>Partager</strong>.<br />
                  2. Choisis <strong>« Sur l’écran d’accueil »</strong> puis{' '}
                  <strong>Ajouter</strong>.
                </p>
              </div>

              <div className="rounded-xl border border-[#1B2432]/20 bg-[#FFF8EB] p-3">
                <div className="font-extrabold">Sur Android (Chrome)</div>
                <p className="mt-1 text-[#515E73]">
                  1. Appuie sur le menu <strong>⋮</strong> en haut à droite.<br />
                  2. Choisis <strong>« Installer l’application »</strong> ou{' '}
                  <strong>« Ajouter à l’écran d’accueil »</strong>.
                </p>
              </div>
            </div>

            <p className="mt-3 text-center text-[11px] font-bold text-[#515E73]">
              Une fois ouverte, toutes les blagues et les bruitages fonctionnent même sans
              Internet !
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
