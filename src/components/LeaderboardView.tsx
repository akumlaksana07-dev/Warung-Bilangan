import React, { useEffect, useState } from 'react';
import { Award, Medal, Search, Star, Trophy } from 'lucide-react';
import { LeaderboardEntry } from '../types/game';
import { soundFX } from '../utils/sound';

interface LeaderboardViewProps {
  highlightEntryId?: string | null;
  onStartGame: () => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  highlightEntryId = null,
  onStartGame,
}) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [levelFilter, setLevelFilter] = useState<'all' | 1 | 2 | 3>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLeaderboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = levelFilter === 'all' ? '' : `?level=${levelFilter}`;
      const res = await fetch(`/api/leaderboard${qs}`);
      if (!res.ok) throw new Error('Gagal memuat papan peringkat');
      const data = (await res.json()) as { entries: LeaderboardEntry[] };
      setEntries(data.entries ?? []);
    } catch {
      setError('Papan peringkat belum bisa dimuat. Coba muat ulang sebentar lagi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaderboard();
  }, [levelFilter]);

  const filtered = entries.filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.trim().toLowerCase();
    return (
      item.name.toLowerCase().includes(q) ||
      item.kelas.toLowerCase().includes(q)
    );
  });

  const topThree = filtered.slice(0, 3);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-amber-700 mb-1">
            Papan Peringkat · Jagoan Belanja Warung Bilangan
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Daftar Juara Matematika SD
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            soundFX.playClick();
            onStartGame();
          }}
          className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          Kejar Peringkat Pertama
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl p-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
          {(
            [
              ['all', 'Semua Level'],
              [1, 'Level 1'],
              [2, 'Level 2'],
              [3, 'Level 3'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={String(val)}
              type="button"
              onClick={() => {
                soundFX.playClick();
                setLevelFilter(val);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                levelFilter === val
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama atau kelas..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
      </div>

      {/* Top 3 Podium */}
      {!loading && !error && topThree.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {topThree.map((entry, idx) => {
            const rank = idx + 1;
            const ringStyle =
              rank === 1
                ? 'border-amber-300 bg-amber-50/60'
                : rank === 2
                ? 'border-slate-300 bg-slate-50/80'
                : 'border-orange-200 bg-orange-50/40';
            const Icon = rank === 1 ? Trophy : rank === 2 ? Medal : Award;
            const iconColor =
              rank === 1 ? 'text-amber-600' : rank === 2 ? 'text-slate-600' : 'text-orange-600';

            return (
              <div
                key={entry.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between ${ringStyle} ${
                  highlightEntryId === entry.id ? 'ring-2 ring-orange-500' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-600 mb-1">
                      Juara {rank} · Kelas {entry.kelas}
                    </p>
                    <h2 className="text-lg font-bold text-slate-900 truncate max-w-[200px]">
                      {entry.name}
                    </h2>
                  </div>
                  <div className={`w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center ${iconColor}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/80 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-500 block">Skor Total</span>
                    <span className="font-mono text-2xl font-bold tabular-nums text-slate-900">
                      {entry.score}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-500 block">Level {entry.level}</span>
                    <div className="inline-flex items-center gap-0.5 text-amber-500">
                      {Array.from({ length: entry.stars }, (_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400" />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Leaderboard Table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Memuat papan peringkat...</div>
        ) : error ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-sm text-rose-700">{error}</p>
            <button
              type="button"
              onClick={loadLeaderboard}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
            >
              Muat Ulang
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Belum ada skor yang cocok dengan pencarianmu. Ayo mainkan misi pertamamu!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Peringkat</th>
                  <th className="py-3 px-4">Nama Jagoan</th>
                  <th className="py-3 px-4">Kelas</th>
                  <th className="py-3 px-4">Level</th>
                  <th className="py-3 px-4 text-right">Akurasi Bulat</th>
                  <th className="py-3 px-4 text-right">Akurasi Pecahan</th>
                  <th className="py-3 px-4 text-right">Skor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((entry, idx) => {
                  const isMine = highlightEntryId === entry.id;
                  return (
                    <tr
                      key={entry.id}
                      className={isMine ? 'bg-orange-50/70 font-semibold' : 'hover:bg-slate-50/70'}
                    >
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-700">
                        #{idx + 1}
                      </td>
                      <td className="py-3 px-4 text-slate-900">
                        {entry.name}
                        {isMine && (
                          <span className="ml-2 text-xs font-semibold text-orange-700">
                            (Skormu!)
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-600">{entry.kelas}</td>
                      <td className="py-3 px-4 text-slate-600">Level {entry.level}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                        {entry.accuracyInt}%
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                        {entry.accuracyFrac}%
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold tabular-nums text-slate-900">
                        {entry.score}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
