export function LogoBadge({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex flex-col items-center text-center select-none">
      <div
        className={`relative flex items-center justify-center rounded-3xl border-[2.5px] border-[#1B2432] bg-gradient-to-br from-[#FF5A36] via-[#FF8C24] to-[#FFB703] shadow-[0_5px_0_#1B2432] ${
          compact ? 'w-14 h-14' : 'w-20 h-20 animate-floaty'
        }`}
      >
        <svg
          viewBox="0 0 120 120"
          className={compact ? 'w-10 h-10' : 'w-14 h-14'}
          aria-hidden="true"
        >
          {/* Card backdrop */}
          <rect
            x="22"
            y="18"
            width="76"
            height="84"
            rx="16"
            fill="#FFF8EB"
            stroke="#1B2432"
            strokeWidth="6"
          />
          {/* Eyes */}
          <circle cx="46" cy="48" r="6" fill="#1B2432" />
          <circle cx="48" cy="46" r="2" fill="#FFF8EB" />
          <circle cx="74" cy="48" r="6" fill="#1B2432" />
          <circle cx="76" cy="46" r="2" fill="#FFF8EB" />
          {/* Mustache */}
          <path
            d="M60 63 C55 55 42 54 38 64 C35 70 29 71 27 68 C27 75 35 80 44 77 C51 75 56 71 60 68 C64 71 69 75 76 77 C85 80 93 75 93 68 C91 71 85 70 82 64 C78 54 65 55 60 63 Z"
            fill="#1B2432"
          />
          {/* Grin */}
          <path
            d="M49 84 Q60 93 71 84"
            fill="none"
            stroke="#FF5A36"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>
        <span
          className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#1B2432] bg-[#00A896] text-xs font-extrabold text-white shadow-[0_2px_0_#1B2432]"
          aria-hidden="true"
        >
          VS
        </span>
      </div>

      {!compact && (
        <div className="mt-3">
          <h1 className="font-display text-4xl font-bold leading-none tracking-tight text-[#1B2432] sm:text-5xl">
            Les Blagues de Papa
          </h1>
          <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border-2 border-[#1B2432] bg-[#FFB703] px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-[#1B2432] shadow-[0_2px_0_#1B2432]">
            Le duel anti-fou rire
          </p>
        </div>
      )}
    </div>
  );
}
