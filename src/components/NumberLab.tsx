import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw, Scale } from 'lucide-react';
import { FractionShape } from '../types/game';
import { FractionVisual } from './FractionVisual';
import { NumberLineRoad } from './NumberLineRoad';
import { soundFX } from '../utils/sound';

export const NumberLab: React.FC = () => {
  const [labMode, setLabMode] = useState<'integer' | 'fraction'>('integer');

  // Integer Sandbox state
  const [startNum, setStartNum] = useState<number>(2);
  const [stepNum, setStepNum] = useState<number>(-5);
  const [animatedPos, setAnimatedPos] = useState<number>(2);
  const [isStepping, setIsStepping] = useState(false);

  // Fraction Sandbox state
  const [leftNum, setLeftNum] = useState(1);
  const [leftDen, setLeftDen] = useState(2);
  const [rightNum, setRightNum] = useState(2);
  const [rightDen, setRightDen] = useState(4);
  const [shape, setShape] = useState<FractionShape>('circle');

  const targetResult = Math.max(-8, Math.min(10, startNum + stepNum));

  const runJumpAnimation = () => {
    if (isStepping) return;
    soundFX.playClick();
    setIsStepping(true);
    setAnimatedPos(startNum);
    const total = startNum + stepNum;
    const clampedEnd = Math.max(-8, Math.min(10, total));
    const dir = clampedEnd >= startNum ? 1 : -1;
    let current = startNum;

    const timer = window.setInterval(() => {
      if (current === clampedEnd) {
        window.clearInterval(timer);
        setIsStepping(false);
        soundFX.playCorrect();
        return;
      }
      current += dir;
      setAnimatedPos(current);
      soundFX.playStep();
    }, 240);
  };

  const resetIntegerLab = () => {
    soundFX.playClick();
    setStartNum(0);
    setStepNum(3);
    setAnimatedPos(0);
  };

  const leftVal = leftNum / leftDen;
  const rightVal = rightNum / rightDen;
  const compareSymbol =
    Math.abs(leftVal - rightVal) < 0.0001 ? '=' : leftVal > rightVal ? '>' : '<';
  const compareText =
    compareSymbol === '='
      ? 'Pecahan Senilai (Sama Besar)'
      : compareSymbol === '>'
      ? 'Pecahan Kiri Lebih Besar'
      : 'Pecahan Kanan Lebih Besar';

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-sm font-medium text-sky-700 mb-1">
            Lab Bilangan · Eksplorasi Bebas Sebelum Bertanding
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Dapur Eksperimen Bilangan Bulat & Pecahan
          </h1>
        </div>

        <div className="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200 self-start">
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              setLabMode('integer');
            }}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              labMode === 'integer'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Garis Bilangan Bulat
          </button>
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              setLabMode('fraction');
            }}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              labMode === 'fraction'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Dapur Pecahan Warung
          </button>
        </div>
      </div>

      {labMode === 'integer' ? (
        <div className="space-y-6">
          <NumberLineRoad
            minTick={-8}
            maxTick={10}
            heroPos={animatedPos}
            targetPos={10}
            highlightTick={targetResult}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
              <h2 className="text-lg font-bold text-slate-900">Atur Langkah Bilangan Bulat</h2>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <label htmlFor="start-slider" className="font-semibold text-slate-700">
                    Posisi Awal (Bilangan Pertama)
                  </label>
                  <span className="font-mono font-bold tabular-nums text-slate-900">
                    {startNum > 0 ? `+${startNum}` : startNum}
                  </span>
                </div>
                <input
                  id="start-slider"
                  type="range"
                  min={-6}
                  max={6}
                  value={startNum}
                  disabled={isStepping}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setStartNum(v);
                    setAnimatedPos(v);
                  }}
                  className="w-full accent-orange-600 cursor-pointer"
                />
                <div className="flex justify-between text-xs text-slate-500 font-mono mt-1">
                  <span>-6 (Kiri)</span>
                  <span>0 (Rumah)</span>
                  <span>+6 (Kanan)</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <label htmlFor="step-slider" className="font-semibold text-slate-700">
                    Langkah Maju (+) atau Mundur (-)
                  </label>
                  <span
                    className={`font-mono font-bold tabular-nums ${
                      stepNum >= 0 ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {stepNum >= 0 ? `+${stepNum} (Maju ke Kanan)` : `${stepNum} (Mundur ke Kiri)`}
                  </span>
                </div>
                <input
                  id="step-slider"
                  type="range"
                  min={-6}
                  max={6}
                  value={stepNum}
                  disabled={isStepping}
                  onChange={(e) => {
                    setStepNum(Number(e.target.value));
                    setAnimatedPos(startNum);
                  }}
                  className="w-full accent-sky-600 cursor-pointer"
                />
                <div className="flex justify-between text-xs text-slate-500 font-mono mt-1">
                  <span>-6 Mundur</span>
                  <span>0 Diam</span>
                  <span>+6 Maju</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={runJumpAnimation}
                  disabled={isStepping}
                  className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  {isStepping ? 'Sedang Melangkah...' : 'Jalankan Lompatan'}
                </button>
                <button
                  type="button"
                  onClick={resetIntegerLab}
                  disabled={isStepping}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset ke 0
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 mb-2">Kalimat Matematika</p>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 font-mono text-2xl sm:text-3xl font-bold tabular-nums text-slate-900 flex items-center justify-center gap-2">
                  <span>{startNum >= 0 ? `+${startNum}` : startNum}</span>
                  <span>+</span>
                  <span className={stepNum >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
                    ({stepNum >= 0 ? `+${stepNum}` : stepNum})
                  </span>
                  <span>=</span>
                  <span className="text-sky-700">
                    {startNum + stepNum > 0 ? `+${startNum + stepNum}` : startNum + stepNum}
                  </span>
                </div>
              </div>

              <div className="mt-5 space-y-2.5 text-sm text-slate-700 leading-relaxed">
                <div className="flex items-start gap-2">
                  <ArrowRight className="w-4 h-4 text-emerald-600 mt-1 shrink-0" />
                  <span>
                    <strong>Bilangan Positif (+):</strong> melangkah maju ke kanan atau suhu naik.
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <ArrowLeft className="w-4 h-4 text-rose-600 mt-1 shrink-0" />
                  <span>
                    <strong>Bilangan Negatif (-):</strong> melangkah mundur ke kiri atau suhu turun.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <Scale className="w-4 h-4 text-emerald-600" />
              <span>Bentuk Visual Jajanan Warung:</span>
            </div>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  ['circle', 'Kue Bolu'],
                  ['bar', 'Batang Tempe'],
                  ['bottle', 'Botol Sirup'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    setShape(key);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    shape === key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-11 gap-5 items-stretch">
            {/* Left Fraction */}
            <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 flex flex-col items-center justify-between">
              <div className="w-full flex items-center justify-between mb-3">
                <span className="text-sm font-bold text-slate-800">Pecahan Pertama</span>
                <span className="font-mono text-2xl font-bold text-emerald-700 tabular-nums">
                  {leftNum}/{leftDen}
                </span>
              </div>

              <div className="my-4 min-h-[168px] flex items-center justify-center">
                <FractionVisual
                  numerator={leftNum}
                  denominator={leftDen}
                  shape={shape}
                  color="#059669"
                  size={156}
                />
              </div>

              <div className="w-full space-y-3 mt-2">
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                    <span>Pembilang (Bagian Diambil)</span>
                    <span className="font-mono tabular-nums">{leftNum}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={leftDen}
                    value={leftNum}
                    onChange={(e) => setLeftNum(Number(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                    <span>Penyebut (Total Potongan)</span>
                    <span className="font-mono tabular-nums">{leftDen}</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={8}
                    value={leftDen}
                    onChange={(e) => {
                      const nextDen = Number(e.target.value);
                      setLeftDen(nextDen);
                      if (leftNum > nextDen) setLeftNum(nextDen);
                    }}
                    className="w-full accent-slate-700 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Center comparison indicator */}
            <div className="lg:col-span-1 flex flex-col items-center justify-center py-2">
              <div className="w-16 h-16 rounded-2xl bg-slate-900 text-white font-mono text-3xl font-bold flex items-center justify-center shadow-sm">
                {compareSymbol}
              </div>
              <p className="text-xs font-semibold text-slate-600 text-center mt-2">
                {compareText}
              </p>
            </div>

            {/* Right Fraction */}
            <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 flex flex-col items-center justify-between">
              <div className="w-full flex items-center justify-between mb-3">
                <span className="text-sm font-bold text-slate-800">Pecahan Kedua</span>
                <span className="font-mono text-2xl font-bold text-sky-700 tabular-nums">
                  {rightNum}/{rightDen}
                </span>
              </div>

              <div className="my-4 min-h-[168px] flex items-center justify-center">
                <FractionVisual
                  numerator={rightNum}
                  denominator={rightDen}
                  shape={shape}
                  color="#0284C7"
                  size={156}
                />
              </div>

              <div className="w-full space-y-3 mt-2">
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                    <span>Pembilang (Bagian Diambil)</span>
                    <span className="font-mono tabular-nums">{rightNum}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={rightDen}
                    value={rightNum}
                    onChange={(e) => setRightNum(Number(e.target.value))}
                    className="w-full accent-sky-600 cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                    <span>Penyebut (Total Potongan)</span>
                    <span className="font-mono tabular-nums">{rightDen}</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={8}
                    value={rightDen}
                    onChange={(e) => {
                      const nextDen = Number(e.target.value);
                      setRightDen(nextDen);
                      if (rightNum > nextDen) setRightNum(nextDen);
                    }}
                    className="w-full accent-slate-700 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
