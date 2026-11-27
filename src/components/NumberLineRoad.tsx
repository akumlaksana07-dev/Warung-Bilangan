import React, { useState } from 'react';
import { Home, Store } from 'lucide-react';

interface NumberLineRoadProps {
  minTick: number;
  maxTick: number;
  heroPos: number;
  targetPos: number;
  highlightTick?: number | null;
  onSelectTick?: (tick: number) => void;
  selectable?: boolean;
  showCatAt?: number | null;
}

export const NumberLineRoad: React.FC<NumberLineRoadProps> = ({
  minTick,
  maxTick,
  heroPos,
  targetPos,
  highlightTick = null,
  onSelectTick,
  selectable = false,
  showCatAt = null,
}) => {
  const [avatarError, setAvatarError] = useState(false);
  const [catError, setCatError] = useState(false);

  const ticks: number[] = [];
  for (let i = minTick; i <= maxTick; i++) {
    ticks.push(i);
  }

  return (
    <div className="w-full rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 text-xs text-slate-600">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
            <Home className="w-3.5 h-3.5 text-amber-600" />
            Rumah Emak (0)
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
            <Store className="w-3.5 h-3.5 text-emerald-600" />
            Warung Bu RT (+{targetPos})
          </span>
        </div>
        <span className="font-mono tabular-nums text-slate-700 font-semibold">
          Posisi sekarang: {heroPos > 0 ? `+${heroPos}` : heroPos}
        </span>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="min-w-[680px] relative pt-14 pb-4 px-2">
          {/* Road base line */}
          <div className="absolute left-4 right-4 top-[78px] h-2 bg-slate-200 rounded-full" />
          {/* Positive segment tint */}
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${ticks.length}, minmax(0, 1fr))` }}>
            {ticks.map((tick) => {
              const isHero = tick === heroPos;
              const isZero = tick === 0;
              const isWarung = tick === targetPos;
              const isHighlighted = highlightTick === tick;
              const isCat = showCatAt === tick;
              const isNegative = tick < 0;

              return (
                <div key={tick} className="relative flex flex-col items-center">
                  {/* Character or landmark above tick */}
                  <div className="h-12 flex items-end justify-center mb-1.5">
                    {isHero ? (
                      <div className="relative flex flex-col items-center transition-transform duration-200">
                        {!avatarError ? (
                          <img
                            src="/src/assets/images/char_player_kid_1795765339040.jpg"
                            alt="Karakter Pemain"
                            referrerPolicy="no-referrer"
                            onError={() => setAvatarError(true)}
                            className="w-11 h-11 rounded-full object-cover border-2 border-orange-500 shadow-sm bg-white"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-full border-2 border-orange-500 bg-orange-100 text-orange-800 flex items-center justify-center font-bold text-xs">
                            Kamu
                          </div>
                        )}
                      </div>
                    ) : isCat ? (
                      !catError ? (
                        <img
                          src="/src/assets/images/char_kucing_kampung_1795765339498.jpg"
                          alt="Kucing Oren"
                          referrerPolicy="no-referrer"
                          onError={() => setCatError(true)}
                          className="w-10 h-10 rounded-full object-cover border-2 border-amber-500 bg-white"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-amber-100 border border-amber-400 text-amber-800 text-[10px] font-bold flex items-center justify-center">
                          Meong
                        </div>
                      )
                    ) : isWarung ? (
                      <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-700 flex items-center justify-center">
                        <Store className="w-5 h-5" />
                      </div>
                    ) : isZero ? (
                      <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-300 text-amber-700 flex items-center justify-center">
                        <Home className="w-4 h-4" />
                      </div>
                    ) : null}
                  </div>

                  {/* Stepping stone button */}
                  <button
                    type="button"
                    disabled={!selectable}
                    onClick={() => selectable && onSelectTick?.(tick)}
                    className={`relative z-10 w-10 h-10 rounded-xl font-mono text-xs sm:text-sm font-bold tabular-nums border transition-transform duration-150 flex items-center justify-center ${
                      isHero
                        ? 'bg-orange-600 text-white border-orange-700 scale-110 shadow-sm'
                        : isHighlighted
                        ? 'bg-sky-600 text-white border-sky-700 scale-105'
                        : isWarung
                        ? 'bg-emerald-600 text-white border-emerald-700'
                        : isZero
                        ? 'bg-amber-100 text-amber-900 border-amber-300'
                        : isNegative
                        ? 'bg-rose-50 text-rose-800 border-rose-200'
                        : 'bg-slate-50 text-slate-800 border-slate-300'
                    } ${selectable ? 'cursor-pointer hover:scale-110 focus-visible:outline-2 focus-visible:outline-orange-500' : 'cursor-default'}`}
                  >
                    {tick > 0 ? `+${tick}` : tick}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
