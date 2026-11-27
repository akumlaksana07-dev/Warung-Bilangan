import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Heart,
  HelpCircle,
  RotateCcw,
  ShoppingBasket,
  Star,
  Store,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import {
  DifficultyLevel,
  GamePhase,
  RoadChallenge,
  ShoppingItem,
  WarungCheckoutChallenge,
} from '../types/game';
import {
  LEVEL_INFO,
  WARUNG_CATALOG,
  generateCheckoutChallenge,
  generateRoadChallenges,
  generateShoppingList,
} from '../data/gameContent';
import { FractionVisual } from './FractionVisual';
import { NumberLineRoad } from './NumberLineRoad';
import { soundFX } from '../utils/sound';

interface GameArenaProps {
  onGoToLeaderboard: (highlightId?: string | null) => void;
  onGoToLab: () => void;
  triggerStartSignal: number;
}

export const GameArena: React.FC<GameArenaProps> = ({
  onGoToLeaderboard,
  onGoToLab,
  triggerStartSignal,
}) => {
  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [playerName, setPlayerName] = useState('');
  const [playerKelas, setPlayerKelas] = useState('5A');
  const [level, setLevel] = useState<DifficultyLevel>(1);
  const [muted, setMuted] = useState(false);

  // Active Mission State
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);
  const [roadChallenges, setRoadChallenges] = useState<RoadChallenge[]>([]);
  const [checkoutChallenge, setCheckoutChallenge] = useState<WarungCheckoutChallenge | null>(null);

  // Memo Timer
  const [memoSecondsLeft, setMemoSecondsLeft] = useState(15);

  // Road Progress
  const [roadIdx, setRoadIdx] = useState(0);
  const [heroPos, setHeroPos] = useState(0);
  const [roadFeedback, setRoadFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  // Warung Counter Progress
  const [warungStep, setWarungStep] = useState<'pick_item' | 'build_fraction' | 'checkout'>('pick_item');
  const [warungItemIdx, setWarungItemIdx] = useState(0);
  const [selectedDen, setSelectedDen] = useState(2);
  const [activeSlices, setActiveSlices] = useState<boolean[]>([false, false]);
  const [peekOpen, setPeekOpen] = useState(false);
  const [warungFeedback, setWarungFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  // Scoring & Telemetry
  const [hearts, setHearts] = useState(4);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [intCorrect, setIntCorrect] = useState(0);
  const [intTotal, setIntTotal] = useState(0);
  const [fracCorrect, setFracCorrect] = useState(0);
  const [fracTotal, setFracTotal] = useState(0);
  const [savedEntryId, setSavedEntryId] = useState<string | null>(null);
  const [savedRank, setSavedRank] = useState<number | null>(null);
  const [savingScore, setSavingScore] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);

  // Hero & character image fallback flags
  const [heroImgErr, setHeroImgErr] = useState(false);
  const [emakImgErr, setEmakImgErr] = useState(false);
  const [catImgErr, setCatImgErr] = useState(false);

  useEffect(() => {
    if (triggerStartSignal > 0 && phase !== 'TITLE_MENU') {
      setPhase('TITLE_MENU');
    }
  }, [triggerStartSignal]);

  // Countdown during Memo Emak
  useEffect(() => {
    if (phase !== 'MEMO_EMAK') return;
    if (memoSecondsLeft <= 0) {
      soundFX.playStep();
      setPhase('PERJALANAN_KAMPUNG');
      return;
    }
    const timer = window.setTimeout(() => {
      setMemoSecondsLeft((s) => s - 1);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [phase, memoSecondsLeft]);

  const toggleSound = () => {
    const next = !muted;
    soundFX.muted = next;
    setMuted(next);
    if (!next) soundFX.playClick();
  };

  const startMission = () => {
    const trimmed = playerName.trim();
    if (!trimmed) {
      setNameError('Isi dulu nama panggilanmu sebelum berangkat ya!');
      soundFX.playWrong();
      return;
    }
    setNameError(null);
    soundFX.playClick();

    const list = generateShoppingList(level);
    const roads = generateRoadChallenges(level);
    const checkout = generateCheckoutChallenge(level);

    setShoppingList(list);
    setRoadChallenges(roads);
    setCheckoutChallenge(checkout);

    setMemoSecondsLeft(LEVEL_INFO[level].memoSeconds);
    setRoadIdx(0);
    setHeroPos(0);
    setRoadFeedback(null);

    setWarungStep('pick_item');
    setWarungItemIdx(0);
    setSelectedDen(2);
    setActiveSlices([false, false]);
    setPeekOpen(false);
    setWarungFeedback(null);

    setHearts(level === 3 ? 3 : 4);
    setScore(100);
    setStreak(0);
    setBestStreak(0);
    setIntCorrect(0);
    setIntTotal(0);
    setFracCorrect(0);
    setFracTotal(0);
    setSavedEntryId(null);
    setSavedRank(null);

    setPhase('MEMO_EMAK');
  };

  const currentRoad = roadChallenges[roadIdx] ?? null;
  const currentShoppingItem = shoppingList[warungItemIdx] ?? null;

  // Distractor shelf items for pick_item step
  const shelfOptions = useMemo(() => {
    if (!currentShoppingItem) return [];
    const others = WARUNG_CATALOG.filter((item) => item.id !== currentShoppingItem.id).slice(0, 5);
    const combined = [currentShoppingItem, ...others];
    return [...combined].sort((a, b) => a.name.localeCompare(b.name));
  }, [currentShoppingItem]);

  const handleRoadAnswer = (isCorrect: boolean) => {
    if (!currentRoad || roadFeedback) return;

    if (currentRoad.topic === 'integer') {
      setIntTotal((t) => t + 1);
      if (isCorrect) setIntCorrect((c) => c + 1);
    } else {
      setFracTotal((t) => t + 1);
      if (isCorrect) setFracCorrect((c) => c + 1);
    }

    if (isCorrect) {
      soundFX.playCorrect();
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setScore((s) => s + 110 + nextStreak * 15);
      setHeroPos((p) => Math.min(LEVEL_INFO[level].roadTarget, p + currentRoad.advanceSteps));
      setRoadFeedback({
        correct: true,
        message: `Tepat sekali! ${currentRoad.explanation}`,
      });
    } else {
      if (currentRoad.kind === 'kucing') {
        soundFX.playObstacle();
      } else {
        soundFX.playWrong();
      }
      setStreak(0);
      setHearts((h) => Math.max(1, h - 1));
      setScore((s) => Math.max(0, s - 25));
      setRoadFeedback({
        correct: false,
        message: `Belum tepat, yuk perhatikan: ${currentRoad.explanation}`,
      });
    }
  };

  const nextRoadOrWarung = () => {
    soundFX.playStep();
    setRoadFeedback(null);
    if (roadIdx + 1 < roadChallenges.length) {
      setRoadIdx((i) => i + 1);
    } else {
      setHeroPos(LEVEL_INFO[level].roadTarget);
      setPhase('BELANJA_WARUNG');
    }
  };

  const handlePickShelfItem = (item: ShoppingItem) => {
    if (!currentShoppingItem || warungFeedback) return;
    if (item.id === currentShoppingItem.id) {
      soundFX.playCorrect();
      setScore((s) => s + 60);
      setWarungFeedback({
        correct: true,
        message: `Benar! Emak memang pesan ${currentShoppingItem.name}. Sekarang atur takaran pecahannya!`,
      });
      setTimeout(() => {
        setWarungFeedback(null);
        setSelectedDen(2);
        setActiveSlices([false, false]);
        setWarungStep('build_fraction');
      }, 850);
    } else {
      soundFX.playWrong();
      setScore((s) => Math.max(0, s - 15));
      setWarungFeedback({
        correct: false,
        message: `Bukan ${item.name} ya! Coba ingat lagi catatan Emak atau klik Intip Catatan.`,
      });
    }
  };

  const handleDenominatorChange = (den: number) => {
    soundFX.playClick();
    setSelectedDen(den);
    setActiveSlices(Array(den).fill(false));
    setWarungFeedback(null);
  };

  const toggleFractionSlice = (idx: number) => {
    soundFX.playClick();
    setActiveSlices((prev) => prev.map((v, i) => (i === idx ? !v : v)));
    setWarungFeedback(null);
  };

  const submitBuiltFraction = () => {
    if (!currentShoppingItem || warungFeedback) return;
    const filledCount = activeSlices.filter(Boolean).length;
    setFracTotal((t) => t + 1);

    // Accept exact fraction OR equivalent fraction (e.g. 2/4 == 1/2)
    const targetVal = currentShoppingItem.numerator / currentShoppingItem.denominator;
    const builtVal = filledCount / selectedDen;
    const isEquivalent = filledCount > 0 && Math.abs(targetVal - builtVal) < 0.0001;

    if (isEquivalent) {
      soundFX.playCorrect();
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setFracCorrect((c) => c + 1);
      setScore((s) => s + 130 + nextStreak * 15);
      const exactMatch =
        filledCount === currentShoppingItem.numerator &&
        selectedDen === currentShoppingItem.denominator;
      setWarungFeedback({
        correct: true,
        message: exactMatch
          ? `Mantap! Takaran ${filledCount}/${selectedDen} ${currentShoppingItem.unit} ${currentShoppingItem.name} pas!`
          : `Hebat! ${filledCount}/${selectedDen} senilai dengan ${currentShoppingItem.numerator}/${currentShoppingItem.denominator}!`,
      });

      setTimeout(() => {
        setWarungFeedback(null);
        if (warungItemIdx + 1 < shoppingList.length) {
          setWarungItemIdx((i) => i + 1);
          setWarungStep('pick_item');
        } else {
          setWarungStep('checkout');
        }
      }, 1100);
    } else {
      soundFX.playWrong();
      setStreak(0);
      setHearts((h) => Math.max(1, h - 1));
      setScore((s) => Math.max(0, s - 20));
      setWarungFeedback({
        correct: false,
        message: `Sekarang takaranmu ${filledCount}/${selectedDen}. Emak minta ${currentShoppingItem.numerator}/${currentShoppingItem.denominator}: bagi menjadi ${currentShoppingItem.denominator} bagian lalu pilih ${currentShoppingItem.numerator} bagian!`,
      });
    }
  };

  const handleCheckoutAnswer = (isCorrect: boolean) => {
    if (!checkoutChallenge || warungFeedback) return;
    setFracTotal((t) => t + 1);

    let finalScore = score;
    let finalFracCorrect = fracCorrect;
    let finalBestStreak = bestStreak;

    if (isCorrect) {
      soundFX.playVictory();
      const nextStreak = streak + 1;
      finalBestStreak = Math.max(bestStreak, nextStreak);
      finalFracCorrect += 1;
      finalScore += 150 + hearts * 25;
      setFracCorrect(finalFracCorrect);
      setBestStreak(finalBestStreak);
      setScore(finalScore);
      setWarungFeedback({
        correct: true,
        message: `Luar biasa! ${checkoutChallenge.explanation}`,
      });
    } else {
      soundFX.playWrong();
      finalScore = Math.max(50, score - 20);
      setScore(finalScore);
      setWarungFeedback({
        correct: false,
        message: `Hampir benar! ${checkoutChallenge.explanation}`,
      });
    }

    const accInt = intTotal > 0 ? Math.round((intCorrect / intTotal) * 100) : 100;
    const accFrac = Math.round((finalFracCorrect / (fracTotal + 1)) * 100);
    const stars = finalScore >= 800 ? 3 : finalScore >= 520 ? 2 : 1;

    setTimeout(() => {
      setPhase('RINGKASAN_MISI');
      persistToLeaderboard({
        name: playerName.trim() || 'Jagoan SD',
        kelas: playerKelas.trim() || 'SD',
        level,
        score: finalScore,
        stars,
        accuracyInt: accInt,
        accuracyFrac: accFrac,
        bestStreak: finalBestStreak,
      });
    }, 1200);
  };

  const persistToLeaderboard = async (payload: {
    name: string;
    kelas: string;
    level: DifficultyLevel;
    score: number;
    stars: number;
    accuracyInt: number;
    accuracyFrac: number;
    bestStreak: number;
  }) => {
    setSavingScore(true);
    try {
      const res = await fetch('/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        setSavedEntryId(data.entry?.id ?? null);
        setSavedRank(data.rank ?? null);
      }
    } catch {
      // ignore offline error
    } finally {
      setSavingScore(false);
    }
  };

  const handlePeekNote = () => {
    soundFX.playClick();
    if (!peekOpen) {
      setScore((s) => Math.max(0, s - 5));
    }
    setPeekOpen((p) => !p);
  };

  // ==================== RENDER PHASES ====================
  if (phase === 'TITLE_MENU') {
    return (
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Hero Split */}
        <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between space-y-6">
              <div>
                <p className="text-sm font-medium text-orange-700 mb-2">
                  Matematika SD · Bilangan Bulat & Pecahan
                </p>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.12] text-balance mb-4">
                  Disuruh Emak ke Warung Bu RT!
                </h1>
                <p className="text-slate-600 text-base leading-relaxed max-w-xl">
                  Hafalkan daftar belanja pecahan dari Emak, lewati rintangan Kucing Oren di garis bilangan bulat,
                  lalu potong kue dan timbang bahan dengan tepat di warung!
                </p>
              </div>

              {/* Player Info & Level Form */}
              <div className="space-y-4 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label htmlFor="player-name" className="block text-xs font-semibold text-slate-700 mb-1">
                      Nama Jagoan
                    </label>
                    <input
                      id="player-name"
                      type="text"
                      maxLength={30}
                      value={playerName}
                      onChange={(e) => {
                        setPlayerName(e.target.value);
                        if (nameError) setNameError(null);
                      }}
                      placeholder="Tulis namamu, misal: Aisyah"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="player-kelas" className="block text-xs font-semibold text-slate-700 mb-1">
                      Kelas
                    </label>
                    <input
                      id="player-kelas"
                      type="text"
                      maxLength={12}
                      value={playerKelas}
                      onChange={(e) => setPlayerKelas(e.target.value)}
                      placeholder="5A"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>

                {nameError && (
                  <p className="text-xs font-semibold text-rose-700">{nameError}</p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={startMission}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm sm:text-base transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Berangkat ke Warung
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick();
                      onGoToLab();
                    }}
                    className="px-4 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Latihan di Lab Bilangan
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 min-h-[260px] bg-amber-50">
              {!heroImgErr ? (
                <img
                  src="/src/assets/images/hero_warung_emak_1795765337904.jpg"
                  alt="Ilustrasi jalan kampung menuju Warung Bu RT"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgErr(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                  <Store className="w-16 h-16 text-emerald-700 mb-3" />
                  <p className="font-bold text-lg text-slate-900">Warung Bu RT</p>
                  <p className="text-sm text-slate-600">Petualangan Bilangan Bulat & Pecahan</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Difficulty Selector Row */}
        <div>
          <h2 className="text-lg font-bold text-slate-900 mb-3">Pilih Tingkat Tantangan</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            {([1, 2, 3] as DifficultyLevel[]).map((lvl) => {
              const info = LEVEL_INFO[lvl];
              const active = level === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    setLevel(lvl);
                  }}
                  className={`text-left rounded-2xl border p-5 transition-all duration-150 cursor-pointer flex flex-col justify-between ${
                    active
                      ? 'border-orange-500 bg-orange-50/50 ring-2 ring-orange-500/20'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-500 mb-1">
                      {info.badge} · {info.itemCount} Belanjaan · {info.roadCount} Rintangan
                    </p>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">{info.name}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{info.subtitle}</p>
                  </div>
                  <span
                    className={`mt-4 text-xs font-bold ${
                      active ? 'text-orange-700' : 'text-slate-500'
                    }`}
                  >
                    {active ? 'Dipilih untuk Misi Ini' : 'Pilih Level Ini'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  // ==================== IN-GAME HUD ====================
  const renderHud = (stageTitle: string) => (
    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 mb-6 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3 text-sm">
        <span className="font-bold text-slate-900">{playerName}</span>
        <span aria-hidden="true" className="text-slate-300">·</span>
        <span className="text-slate-600 font-medium">{stageTitle}</span>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1" aria-label={`Nyawa tersisa ${hearts}`}>
          {Array.from({ length: level === 3 ? 3 : 4 }, (_, i) => (
            <Heart
              key={i}
              className={`w-4 h-4 ${
                i < hearts ? 'text-rose-500 fill-rose-500' : 'text-slate-200 fill-slate-200'
              }`}
            />
          ))}
        </div>

        <div className="text-sm font-mono font-bold tabular-nums text-slate-900">
          Skor: {score}
        </div>

        <button
          type="button"
          onClick={toggleSound}
          aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
          className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 cursor-pointer"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={() => {
            soundFX.playClick();
            setPhase('TITLE_MENU');
          }}
          className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap shrink-0"
        >
          Keluar Misi
        </button>
      </div>
    </div>
  );

  // ==================== PHASE 1: MEMO EMAK ====================
  if (phase === 'MEMO_EMAK') {
    return (
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {renderHud('Tahap 1 · Catatan Belanja Emak')}

        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-4 flex flex-col items-center text-center">
              {!emakImgErr ? (
                <img
                  src="/src/assets/images/char_emak_ibu_1795765338427.jpg"
                  alt="Emak memberi daftar belanja"
                  referrerPolicy="no-referrer"
                  onError={() => setEmakImgErr(true)}
                  className="w-44 h-44 rounded-2xl object-cover border border-slate-200 mb-3"
                />
              ) : (
                <div className="w-44 h-44 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center mb-3">
                  <ShoppingBasket className="w-12 h-12 text-amber-700" />
                </div>
              )}
              <p className="text-sm font-bold text-slate-900">Pesan dari Emak</p>
              <p className="text-xs text-slate-600 mt-1">
                Hafalkan barang dan ukuran pecahannya sebelum waktu habis!
              </p>
              <div className="mt-4 px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 font-mono text-lg font-bold tabular-nums text-amber-900">
                Waktu Hafal: {memoSecondsLeft} detik
              </div>
            </div>

            <div className="md:col-span-8 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900">
                  Daftar Belanjaan ({shoppingList.length} Barang)
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {shoppingList.map((item, idx) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-4 flex items-center gap-4"
                  >
                    <FractionVisual
                      numerator={item.numerator}
                      denominator={item.denominator}
                      shape={item.shape}
                      color={item.color}
                      size={64}
                    />
                    <div>
                      <p className="text-xs font-medium text-slate-500">Barang #{idx + 1}</p>
                      <p className="text-base font-bold text-slate-900">{item.name}</p>
                      <p className="font-mono text-sm font-bold text-orange-700 tabular-nums">
                        {item.numerator}/{item.denominator} {item.unit}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                  Tip: Kalau nanti lupa di warung, kamu tetap bisa mengintip catatan dengan biaya 5 poin.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playStep();
                    setScore((s) => s + memoSecondsLeft * 3);
                    setPhase('PERJALANAN_KAMPUNG');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm cursor-pointer whitespace-nowrap shrink-0"
                >
                  Aku Sudah Hafal! Berangkat
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ==================== PHASE 2: PERJALANAN KAMPUNG (BILANGAN BULAT) ====================
  if (phase === 'PERJALANAN_KAMPUNG' && currentRoad) {
    return (
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {renderHud(
          `Tahap 2 · Perjalanan Kampung (${roadIdx + 1}/${roadChallenges.length})`
        )}

        <NumberLineRoad
          minTick={-6}
          maxTick={LEVEL_INFO[level].roadTarget}
          heroPos={heroPos}
          targetPos={LEVEL_INFO[level].roadTarget}
          showCatAt={currentRoad.kind === 'kucing' ? Math.max(-5, heroPos - 2) : null}
        />

        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-4 flex flex-col items-center text-center bg-slate-50 rounded-2xl border border-slate-200 p-5">
              {currentRoad.kind === 'kucing' ? (
                !catImgErr ? (
                  <img
                    src="/src/assets/images/char_kucing_kampung_1795765339498.jpg"
                    alt="Kucing Oren Kampung"
                    referrerPolicy="no-referrer"
                    onError={() => setCatImgErr(true)}
                    className="w-32 h-32 rounded-2xl object-cover border border-amber-300 mb-3"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-2xl bg-amber-100 flex items-center justify-center font-bold text-amber-800 mb-3">
                    Kucing Oren
                  </div>
                )
              ) : currentRoad.fractionCompare ? (
                <div className="flex items-center gap-4 py-3">
                  <div className="flex flex-col items-center gap-1">
                    <FractionVisual
                      numerator={currentRoad.fractionCompare.leftNum}
                      denominator={currentRoad.fractionCompare.leftDen}
                      shape="bar"
                      color="#059669"
                      size={90}
                    />
                    <span className="font-mono font-bold text-sm text-slate-800">
                      {currentRoad.fractionCompare.leftNum}/{currentRoad.fractionCompare.leftDen}
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <FractionVisual
                      numerator={currentRoad.fractionCompare.rightNum}
                      denominator={currentRoad.fractionCompare.rightDen}
                      shape="bar"
                      color="#0284C7"
                      size={90}
                    />
                    <span className="font-mono font-bold text-sm text-slate-800">
                      {currentRoad.fractionCompare.rightNum}/{currentRoad.fractionCompare.rightDen}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-32 h-32 rounded-2xl bg-sky-50 border border-sky-200 flex flex-col items-center justify-center p-4 mb-3">
                  <span className="font-mono text-2xl font-bold text-sky-800 tabular-nums">
                    {currentRoad.startPos !== undefined && currentRoad.startPos > 0
                      ? `+${currentRoad.startPos}`
                      : currentRoad.startPos}
                  </span>
                  <span className="text-xs font-semibold text-sky-700 mt-1">
                    Titik Tantangan
                  </span>
                </div>
              )}

              <p className="text-xs font-semibold text-slate-600">{currentRoad.visualBadge}</p>
            </div>

            <div className="lg:col-span-8 space-y-5">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2">
                  {currentRoad.title}
                </h2>
                <p className="text-base text-slate-700 leading-relaxed">{currentRoad.story}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {currentRoad.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={Boolean(roadFeedback)}
                    onClick={() => handleRoadAnswer(opt.isCorrect)}
                    className={`px-4 py-3.5 rounded-xl border text-base font-bold font-mono tabular-nums transition-colors cursor-pointer disabled:cursor-default ${
                      roadFeedback
                        ? opt.isCorrect
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                          : 'bg-slate-50 border-slate-200 text-slate-400'
                        : 'bg-white border-slate-300 text-slate-900 hover:bg-orange-50 hover:border-orange-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {roadFeedback && (
                <div
                  className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    roadFeedback.correct
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  <div className="flex items-start gap-2.5 text-sm font-medium">
                    {roadFeedback.correct ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    )}
                    <span>{roadFeedback.message}</span>
                  </div>
                  <button
                    type="button"
                    onClick={nextRoadOrWarung}
                    className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold cursor-pointer whitespace-nowrap shrink-0 self-end sm:self-center"
                  >
                    {roadIdx + 1 < roadChallenges.length
                      ? 'Lanjut Jalan'
                      : 'Masuk Warung Bu RT'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ==================== PHASE 3: BELANJA DI WARUNG (PECAHAN) ====================
  if (phase === 'BELANJA_WARUNG') {
    const filledNow = activeSlices.filter(Boolean).length;

    return (
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {renderHud(
          warungStep === 'checkout'
            ? 'Tahap 3 · Kasir Warung Bu RT'
            : `Tahap 3 · Belanja Barang ${warungItemIdx + 1}/${shoppingList.length}`
        )}

        {/* Peek Emak Note Helper */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-slate-700">
            <Store className="w-4 h-4 text-emerald-600" />
            <span>
              <strong>Warung Bu RT:</strong> Ambil pesanan Emak dan atur takaran pecahannya dengan tepat!
            </span>
          </div>
          <button
            type="button"
            onClick={handlePeekNote}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Eye className="w-3.5 h-3.5" />
            {peekOpen ? 'Tutup Catatan Emak' : 'Intip Catatan (-5 Poin)'}
          </button>
        </div>

        {peekOpen && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
            <p className="text-xs font-bold text-amber-900 mb-2">Catatan Belanja dari Emak:</p>
            <div className="flex flex-wrap gap-3 text-sm">
              {shoppingList.map((item, idx) => (
                <span
                  key={item.id}
                  className={`font-medium ${
                    idx < warungItemIdx ? 'line-through text-slate-400' : 'text-slate-900'
                  }`}
                >
                  {idx + 1}. {item.name} ({item.numerator}/{item.denominator} {item.unit})
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Step A: Pick the right item from Warung Shelf */}
        {warungStep === 'pick_item' && currentShoppingItem && (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
            <div>
              <p className="text-xs font-semibold text-emerald-700 mb-1">
                Langkah 1 · Ingat Pesanan Emak
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                Barang ke-{warungItemIdx + 1} apa yang dipesan Emak?
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Petunjuk Emak: "{currentShoppingItem.hint}"
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {shelfOptions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handlePickShelfItem(item)}
                  className="rounded-2xl border border-slate-200 bg-slate-50 hover:bg-orange-50 hover:border-orange-300 p-4 text-left transition-colors cursor-pointer flex items-center gap-3"
                >
                  <div
                    className="w-10 h-10 rounded-xl shrink-0 flex items-center justify-center text-white font-bold text-sm"
                    style={{ backgroundColor: item.color }}
                  >
                    {item.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{item.name}</p>
                    <p className="text-xs text-slate-500">Satuan: {item.unit}</p>
                  </div>
                </button>
              ))}
            </div>

            {warungFeedback && (
              <div
                className={`rounded-2xl border p-4 text-sm font-medium flex items-center gap-2.5 ${
                  warungFeedback.correct
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                {warungFeedback.correct ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                )}
                <span>{warungFeedback.message}</span>
              </div>
            )}
          </div>
        )}

        {/* Step B: Build the target fraction interactively */}
        {warungStep === 'build_fraction' && currentShoppingItem && (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-5">
                <div>
                  <p className="text-xs font-semibold text-orange-700 mb-1">
                    Langkah 2 · Takar Pecahan di Warung
                  </p>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                    Siapkan{' '}
                    <span className="font-mono text-orange-700">
                      {currentShoppingItem.numerator}/{currentShoppingItem.denominator}
                    </span>{' '}
                    {currentShoppingItem.unit} {currentShoppingItem.name}
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    1) Pilih jumlah seluruh potongan (penyebut), lalu 2) Klik gambar di sebelah kanan untuk mewarnai bagian yang dibeli (pembilang).
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-700 mb-2">
                    1. Bagi Menjadi Berapa Bagian Sama Besar? (Penyebut)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[2, 3, 4, 5, 6, 8].map((den) => (
                      <button
                        key={den}
                        type="button"
                        onClick={() => handleDenominatorChange(den)}
                        className={`w-11 h-11 rounded-xl font-mono font-bold text-sm border transition-colors cursor-pointer ${
                          selectedDen === den
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-slate-50 text-slate-800 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {den}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500">Takaran yang kamu buat:</p>
                    <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                      {filledNow} / {selectedDen}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={submitBuiltFraction}
                    disabled={Boolean(warungFeedback?.correct)}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    Timbang & Masukkan Keranjang
                  </button>
                </div>

                {warungFeedback && (
                  <div
                    className={`rounded-2xl border p-4 text-sm font-medium flex items-start gap-2.5 ${
                      warungFeedback.correct
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-rose-50 border-rose-200 text-rose-900'
                    }`}
                  >
                    {warungFeedback.correct ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <HelpCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    )}
                    <span>{warungFeedback.message}</span>
                  </div>
                )}
              </div>

              <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-slate-50 p-6 flex flex-col items-center justify-center min-h-[280px]">
                <p className="text-xs font-semibold text-slate-600 mb-4">
                  Klik bagian {currentShoppingItem.name} untuk mewarnai ({filledNow} dipilih)
                </p>
                <FractionVisual
                  numerator={filledNow}
                  denominator={selectedDen}
                  shape={currentShoppingItem.shape}
                  color={currentShoppingItem.color}
                  size={200}
                  interactive
                  activeSlices={activeSlices}
                  onToggleSlice={toggleFractionSlice}
                />
              </div>
            </div>
          </div>
        )}

        {/* Step C: Final Checkout Puzzle */}
        {warungStep === 'checkout' && checkoutChallenge && (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
            <div>
              <p className="text-xs font-semibold text-emerald-700 mb-1">
                Langkah Terakhir · Meja Kasir Bu RT
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2">
                {checkoutChallenge.prompt}
              </h2>
              <p className="text-base text-slate-700">{checkoutChallenge.story}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {checkoutChallenge.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={Boolean(warungFeedback)}
                  onClick={() => handleCheckoutAnswer(opt.isCorrect)}
                  className={`px-5 py-4 rounded-xl border text-left font-bold text-base transition-colors cursor-pointer disabled:cursor-default ${
                    warungFeedback
                      ? opt.isCorrect
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                        : 'bg-slate-50 border-slate-200 text-slate-400'
                      : 'bg-white border-slate-300 text-slate-900 hover:bg-orange-50 hover:border-orange-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {warungFeedback && (
              <div
                className={`rounded-2xl border p-4 text-sm font-medium flex items-start gap-2.5 ${
                  warungFeedback.correct
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                {warungFeedback.correct ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                )}
                <span>{warungFeedback.message}</span>
              </div>
            )}
          </div>
        )}
      </section>
    );
  }

  // ==================== PHASE 4: RINGKASAN MISI ====================
  const accInt = intTotal > 0 ? Math.round((intCorrect / intTotal) * 100) : 100;
  const accFrac = fracTotal > 0 ? Math.round((fracCorrect / fracTotal) * 100) : 100;
  const stars = score >= 800 ? 3 : score >= 520 ? 2 : 1;

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 text-center space-y-6">
        <div className="inline-flex items-center justify-center gap-2">
          {Array.from({ length: 3 }, (_, i) => (
            <Star
              key={i}
              className={`w-10 h-10 ${
                i < stars ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'
              }`}
            />
          ))}
        </div>

        <div>
          <p className="text-sm font-semibold text-emerald-700 mb-1">
            Misi Belanja Selesai · {LEVEL_INFO[level].name}
          </p>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900">
            Hebat, {playerName}! Belanjaan Emak Lengkap!
          </h1>
          <p className="text-sm text-slate-600 mt-2">
            {savingScore
              ? 'Menyimpan skormu ke Papan Peringkat...'
              : savedRank
              ? `Skormu resmi masuk di Peringkat #${savedRank} Papan Peringkat!`
              : 'Skor kamu berhasil dicatat.'}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Skor Akhir</p>
            <p className="font-mono text-2xl font-bold tabular-nums text-slate-900 mt-1">
              {score}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Bilangan Bulat</p>
            <p className="font-mono text-2xl font-bold tabular-nums text-sky-700 mt-1">
              {accInt}%
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Pecahan</p>
            <p className="font-mono text-2xl font-bold tabular-nums text-emerald-700 mt-1">
              {accFrac}%
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Kombo Benar</p>
            <p className="font-mono text-2xl font-bold tabular-nums text-orange-700 mt-1">
              {bestStreak}x
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              setPhase('TITLE_MENU');
            }}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            Main Lagi
          </button>
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onGoToLeaderboard(savedEntryId);
            }}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 font-bold text-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            <Trophy className="w-4 h-4 text-amber-600" />
            Lihat Papan Peringkat
          </button>
        </div>
      </div>
    </section>
  );
};
