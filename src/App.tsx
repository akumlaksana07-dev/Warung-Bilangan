import { useState } from 'react';
import { AppTab } from './types/game';
import { GameArena } from './components/GameArena';
import { NumberLab } from './components/NumberLab';
import { LeaderboardView } from './components/LeaderboardView';
import { CreatorProfileView } from './components/CreatorProfileView';
import { soundFX } from './utils/sound';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('beranda');
  const [highlightScoreId, setHighlightScoreId] = useState<string | null>(null);
  const [startSignal, setStartSignal] = useState(0);

  const navigateTo = (tab: AppTab) => {
    soundFX.playClick();
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Title */}
          <button
            type="button"
            onClick={() => navigateTo('beranda')}
            className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Warung Bilangan
          </button>

          {/* Zone 2: Clean single-line text nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold">
            {(
              [
                ['beranda', 'Beranda'],
                ['lab', 'Lab Bilangan'],
                ['peringkat', 'Papan Peringkat'],
                ['kreator', 'Profil Kreator'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => navigateTo(key)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === key
                    ? 'border-orange-600 text-slate-900'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setActiveTab('beranda');
                setStartSignal((s) => s + 1);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Mulai Bermain
            </button>
          </div>
        </div>

        {/* Mobile Nav Strip */}
        <nav className="flex md:hidden items-center justify-around border-t border-slate-100 px-2 py-2 bg-white text-xs font-semibold">
          {(
            [
              ['beranda', 'Beranda'],
              ['lab', 'Lab'],
              ['peringkat', 'Peringkat'],
              ['kreator', 'Kreator'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => navigateTo(key)}
              className={`px-2 py-1 rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === key ? 'text-orange-700 bg-orange-50' : 'text-slate-600'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>

      <main className="flex-1">
        {activeTab === 'beranda' && (
          <GameArena
            triggerStartSignal={startSignal}
            onGoToLab={() => navigateTo('lab')}
            onGoToLeaderboard={(entryId) => {
              setHighlightScoreId(entryId ?? null);
              navigateTo('peringkat');
            }}
          />
        )}
        {activeTab === 'lab' && <NumberLab />}
        {activeTab === 'peringkat' && (
          <LeaderboardView
            highlightEntryId={highlightScoreId}
            onStartGame={() => {
              setActiveTab('beranda');
              setStartSignal((s) => s + 1);
            }}
          />
        )}
        {activeTab === 'kreator' && <CreatorProfileView />}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            Warung Bilangan · Dikembangkan oleh Akum Laksana, M.Pd · Media Belajar Interaktif SD
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigateTo('lab')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Lab Bilangan
            </button>
            <button
              type="button"
              onClick={() => navigateTo('peringkat')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Papan Peringkat
            </button>
            <button
              type="button"
              onClick={() => navigateTo('kreator')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Profil Kreator
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
