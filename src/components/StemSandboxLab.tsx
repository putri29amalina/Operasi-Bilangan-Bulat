import React, { useMemo, useState } from 'react';
import {
  RotateCcw,
  Compass,
  Thermometer,
  Plus,
  Minus,
  Sparkles,
  ArrowUp,
  ArrowDown,
  Waves,
} from 'lucide-react';
import { IntegerOperator } from '../types/learning';
import { soundEngine } from '../utils/sound';

type LabMode = 'ocean' | 'thermo';

interface PresetScenario {
  label: string;
  a: number;
  op: IntegerOperator;
  b: number;
  note: string;
}

const OCEAN_PRESETS: PresetScenario[] = [
  {
    label: 'Naik dari Kedalaman',
    a: -8,
    op: '+',
    b: 14,
    note: 'Kapal selam naik 14 m dari kedalaman -8 m melewati permukaan laut.',
  },
  {
    label: 'Kurangi Beban Negatif',
    a: -6,
    op: '-',
    b: -10,
    note: 'Mengurangi kedalaman negatif (-10) membuat kapal naik +10 m ke +4 m.',
  },
  {
    label: 'Pembalikan Ganda',
    a: -3,
    op: '×',
    b: -5,
    note: 'Dua faktor negatif saling membalik arah ke zona positif +15 m.',
  },
  {
    label: 'Pembagian Zona',
    a: -24,
    op: '÷',
    b: 4,
    note: 'Kedalaman -24 m dibagi 4 tahap penurunan menghasilkan -6 m per tahap.',
  },
];

function computeResult(a: number, op: IntegerOperator, b: number): number {
  if (op === '+') return a + b;
  if (op === '-') return a - b;
  if (op === '×') return a * b;
  if (b === 0) return a;
  return Math.trunc(a / b);
}

function fmtSigned(n: number): string {
  return n > 0 ? `+${n}` : `${n}`;
}

function fmtParen(n: number): string {
  return n < 0 ? `(${n})` : `${n}`;
}

export const StemSandboxLab: React.FC = () => {
  const [labMode, setLabMode] = useState<LabMode>('ocean');

  // State Lab 1: Oseanografi & Dirgantara
  const [valA, setValA] = useState<number>(-6);
  const [operator, setOperator] = useState<IntegerOperator>('-');
  const [valB, setValB] = useState<number>(-10);
  const [activeNote, setActiveNote] = useState<string>(
    'Ubah nilai awal, operator, dan bilangan kedua untuk mengamati pergerakan kapal selam dan drone.'
  );

  // State Lab 2: Reaktor Termokimia (Token +1 dan -1)
  const [heatTokens, setHeatTokens] = useState<number>(5);
  const [iceTokens, setIceTokens] = useState<number>(3);
  const [thermoLog, setThermoLog] = useState<string>(
    'Ruang reaksi memiliki 5 keping Kalor (+1°C) dan 3 keping Es (-1°C). Suhu bersih saat ini +2°C.'
  );

  // Untuk pembagian agar selalu menghasilkan bilangan bulat bersih, cari pembagi valid jika op === '÷'
  const validDivisors = useMemo(() => {
    const list: number[] = [];
    for (let d = -10; d <= 10; d++) {
      if (d !== 0 && valA % d === 0) list.push(d);
    }
    return list.length > 0 ? list : [1, -1];
  }, [valA]);

  const effectiveB = useMemo(() => {
    if (operator !== '÷') return valB;
    if (valB !== 0 && valA % valB === 0) return valB;
    return validDivisors[0];
  }, [operator, valA, valB, validDivisors]);

  const result = useMemo(
    () => computeResult(valA, operator, effectiveB),
    [valA, operator, effectiveB]
  );

  const clampedHeight = Math.max(-40, Math.min(40, result));
  // 0 m berada di 50% tinggi stage; +40 m di 8% atas; -40 m di 92% bawah
  const craftTopPercent = 50 - (clampedHeight / 40) * 42;
  const startTopPercent = 50 - (Math.max(-40, Math.min(40, valA)) / 40) * 42;

  const pressureAtm =
    result < 0 ? (1 + Math.abs(result) * 0.1).toFixed(2) : '1.00';

  const stepExplanation = useMemo(() => {
    if (operator === '+') {
      return `${valA} + ${fmtParen(effectiveB)} = ${result}. Bergerak ${
        effectiveB >= 0 ? `naik ${effectiveB}` : `turun ${Math.abs(effectiveB)}`
      } meter dari posisi ${valA} m.`;
    }
    if (operator === '-') {
      if (effectiveB < 0) {
        return `${valA} - (${effectiveB}) = ${valA} + ${Math.abs(
          effectiveB
        )} = ${result}. Mengurangi bilangan negatif berbalik menjadi penjumlahan.`;
      }
      return `${valA} - ${effectiveB} = ${result}. Bergerak turun ${effectiveB} meter dari posisi ${valA} m.`;
    }
    if (operator === '×') {
      const sameSign = (valA >= 0 && effectiveB >= 0) || (valA < 0 && effectiveB < 0);
      return `${fmtParen(valA)} × ${fmtParen(effectiveB)} = ${result}. ${
        sameSign
          ? 'Kedua bilangan bertanda sama, sehingga hasilnya positif.'
          : 'Kedua bilangan bertanda berbeda, sehingga hasilnya negatif.'
      }`;
    }
    return `${fmtParen(valA)} ÷ ${fmtParen(effectiveB)} = ${result}. Pembuktian: ${result} × ${fmtParen(
      effectiveB
    )} = ${valA}.`;
  }, [valA, operator, effectiveB, result]);

  const netTemp = heatTokens - iceTokens;
  const zeroPairsCount = Math.min(heatTokens, iceTokens);

  const handleApplyPreset = (p: PresetScenario) => {
    soundEngine.playClick();
    setValA(p.a);
    setOperator(p.op);
    setValB(p.b);
    setActiveNote(p.note);
  };

  const handlePairCancel = () => {
    if (zeroPairsCount === 0) return;
    soundEngine.playZeroCancel();
    setHeatTokens((h) => h - zeroPairsCount);
    setIceTokens((c) => c - zeroPairsCount);
    setThermoLog(
      `${zeroPairsCount} Pasangan Nol (+1 dan -1) saling meniadakan. Suhu bersih tetap ${fmtSigned(
        netTemp
      )}°C.`
    );
  };

  return (
    <div className="space-y-8">
      {/* Header & Pemilih Lab */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Laboratorium Eksperimen STEM · Simulasi Interaktif Real-Time
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            {labMode === 'ocean'
              ? 'Simulator Navigasi Kapal Selam & Drone'
              : 'Reaktor Termokimia & Pasangan Nol'}
          </h1>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl w-fit">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setLabMode('ocean');
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              labMode === 'ocean'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Navigasi Laut &amp; Udara</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setLabMode('thermo');
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              labMode === 'thermo'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Thermometer className="w-4 h-4" />
            <span>Reaktor Termokimia</span>
          </button>
        </div>
      </div>

      {labMode === 'ocean' ? (
        /* TWO-ZONE SANDBOX: LAB OSEANOGRAFI */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Zone (~65%): Interactive Vertical & Horizontal Stage */}
          <div className="lg:col-span-7 space-y-5">
            <div className="relative h-[430px] rounded-2xl border border-slate-200 overflow-hidden bg-slate-900 select-none">
              {/* Sky Half (+40 m to 0 m) */}
              <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-sky-100 to-sky-50" />
              {/* Ocean Half (0 m to -40 m) */}
              <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-b from-sky-700 to-slate-950" />

              {/* Sea Level Horizon */}
              <div className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-sky-500 z-10 flex items-center justify-between px-4">
                <span className="bg-sky-700 text-white font-mono text-[11px] font-bold px-2.5 py-0.5 rounded -translate-y-1/2">
                  0 m · Permukaan Laut
                </span>
                <span className="text-[11px] font-medium text-sky-900 bg-white/90 px-2 py-0.5 rounded -translate-y-1/2">
                  Zona Udara (+) / Zona Laut (-)
                </span>
              </div>

              {/* Vertical Scale Ticks */}
              {[-40, -30, -20, -10, 10, 20, 30, 40].map((tick) => {
                const topPct = 50 - (tick / 40) * 42;
                const isUnderwater = tick < 0;
                return (
                  <div
                    key={tick}
                    style={{ top: `${topPct}%` }}
                    className="absolute left-4 right-4 -translate-y-1/2 flex items-center pointer-events-none"
                  >
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums w-12 ${
                        isUnderwater ? 'text-sky-200' : 'text-slate-600'
                      }`}
                    >
                      {fmtSigned(tick)} m
                    </span>
                    <div
                      className={`flex-1 border-t ${
                        isUnderwater ? 'border-sky-400/20' : 'border-slate-300/60'
                      }`}
                    />
                  </div>
                );
              })}

              {/* Ghost Marker for Starting Value a */}
              <div
                style={{ top: `${startTopPercent}%` }}
                className="absolute left-1/3 -translate-x-1/2 -translate-y-1/2 z-10 transition-all duration-300"
              >
                <div className="px-2.5 py-1 rounded-lg bg-slate-900/75 text-white font-mono text-xs border border-white/25 whitespace-nowrap">
                  Awal: {fmtSigned(valA)} m
                </div>
              </div>

              {/* Active Vehicle (Drone above 0, Submarine below 0, Surface Boat at 0) */}
              <div
                style={{ top: `${craftTopPercent}%` }}
                className="absolute left-[62%] -translate-x-1/2 -translate-y-1/2 z-20 transition-all duration-500 ease-out"
              >
                <div
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border shadow-sm ${
                    result > 0
                      ? 'bg-white border-sky-300 text-slate-900'
                      : result < 0
                      ? 'bg-amber-400 border-amber-200 text-slate-950'
                      : 'bg-sky-600 border-sky-300 text-white'
                  }`}
                >
                  {result > 0 ? (
                    <ArrowUp className="w-5 h-5 text-sky-700 shrink-0" />
                  ) : result < 0 ? (
                    <ArrowDown className="w-5 h-5 text-slate-950 shrink-0" />
                  ) : (
                    <Waves className="w-5 h-5 text-white shrink-0" />
                  )}
                  <div>
                    <p className="text-[11px] font-semibold opacity-80">
                      {result > 0
                        ? 'Drone Udara'
                        : result < 0
                        ? 'Kapal Selam'
                        : 'Permukaan Air'}
                    </p>
                    <p className="font-mono text-base font-bold tabular-nums">
                      {fmtSigned(result)} m
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Horizontal Number Line Sync Bar */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-semibold text-slate-700">
                  Garis Bilangan Horizontal (-20 s/d +20)
                </span>
                <span className="font-mono tabular-nums">
                  Tekanan Hidrostatis: {pressureAtm} atm
                </span>
              </div>

              <div className="relative h-14 flex items-center">
                <div className="w-full h-1 bg-slate-200 rounded-full relative">
                  {/* Zero tick */}
                  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-5 bg-sky-600 rounded" />
                  {/* Start marker */}
                  <div
                    style={{
                      left: `${Math.max(2, Math.min(98, ((valA + 20) / 40) * 100))}%`,
                    }}
                    className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-slate-500 border-2 border-white transition-all duration-300"
                    title={`Nilai Awal: ${valA}`}
                  />
                  {/* End marker */}
                  <div
                    style={{
                      left: `${Math.max(2, Math.min(98, ((result + 20) / 40) * 100))}%`,
                    }}
                    className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-sky-700 border-2 border-white shadow-xs transition-all duration-500"
                    title={`Hasil: ${result}`}
                  />
                </div>
              </div>
              <div className="flex justify-between font-mono text-[11px] text-slate-500 tabular-nums">
                <span>-20</span>
                <span>-10</span>
                <span className="text-sky-700 font-bold">0</span>
                <span>+10</span>
                <span>+20</span>
              </div>
            </div>
          </div>

          {/* Right Zone (~35%): Parameter Controls & Mathematical Readout */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
            {/* Live Equation Output */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
              <p className="text-xs font-medium text-slate-500">Persamaan Operasi Aktif</p>
              <p className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                {valA} {operator} {fmtParen(effectiveB)} ={' '}
                <span className={result >= 0 ? 'text-sky-700' : 'text-rose-700'}>
                  {fmtSigned(result)}
                </span>
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">{stepExplanation}</p>
            </div>

            {/* Slider Value A */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="slider-a" className="font-semibold text-slate-800">
                  Nilai Awal (a)
                </label>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {fmtSigned(valA)} meter
                </span>
              </div>
              <input
                id="slider-a"
                type="range"
                min={-20}
                max={20}
                step={1}
                value={valA}
                onChange={(e) => setValA(Number(e.target.value))}
                className="w-full accent-sky-700 cursor-pointer"
              />
            </div>

            {/* Operator Selector */}
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-800">Pilih Operator Hitung</p>
              <div className="grid grid-cols-4 gap-2">
                {(['+', '-', '×', '÷'] as IntegerOperator[]).map((op) => (
                  <button
                    key={op}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setOperator(op);
                    }}
                    className={`py-2.5 rounded-xl font-mono text-lg font-bold border transition-colors cursor-pointer ${
                      operator === op
                        ? 'bg-sky-700 border-sky-700 text-white'
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800'
                    }`}
                  >
                    {op}
                  </button>
                ))}
              </div>
            </div>

            {/* Operand B Control */}
            {operator === '÷' ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-800">Pembagi Bulat Valid (b)</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    {fmtSigned(effectiveB)}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {validDivisors.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setValB(d);
                      }}
                      className={`px-3 py-1.5 rounded-lg font-mono text-xs font-semibold border transition-colors cursor-pointer ${
                        effectiveB === d
                          ? 'bg-slate-900 border-slate-900 text-white'
                          : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                      }`}
                    >
                      {fmtSigned(d)}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <label htmlFor="slider-b" className="font-semibold text-slate-800">
                    Nilai Kedua (b)
                  </label>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    {fmtSigned(valB)} {operator === '×' ? 'faktor' : 'meter'}
                  </span>
                </div>
                <input
                  id="slider-b"
                  type="range"
                  min={operator === '×' ? -6 : -20}
                  max={operator === '×' ? 6 : 20}
                  step={1}
                  value={Math.max(operator === '×' ? -6 : -20, Math.min(operator === '×' ? 6 : 20, valB))}
                  onChange={(e) => setValB(Number(e.target.value))}
                  className="w-full accent-sky-700 cursor-pointer"
                />
              </div>
            )}

            {/* Skenario Preset STEM */}
            <div className="pt-4 border-t border-slate-100 space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-500">Skenario Eksperimen Cepat</p>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setValA(0);
                    setOperator('+');
                    setValB(0);
                    setActiveNote('Simulator direset ke permukaan laut (0 m).');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {OCEAN_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => handleApplyPreset(preset)}
                    className="text-left px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-medium text-slate-800 transition-colors cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">{activeNote}</p>
            </div>
          </div>
        </div>
      ) : (
        /* TWO-ZONE SANDBOX: LAB REAKTOR TERMOKIMIA */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Zone: Token Reaction Chamber */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Bejana Keping Muatan Suhu
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Setiap keping Kalor (+1°C) berpasangan dengan keping Es (-1°C) membentuk Pasangan Nol.
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Suhu Bersih Reaktor</p>
                <p
                  className={`font-mono text-3xl font-bold tabular-nums ${
                    netTemp > 0
                      ? 'text-amber-600'
                      : netTemp < 0
                      ? 'text-sky-700'
                      : 'text-slate-900'
                  }`}
                >
                  {fmtSigned(netTemp)} °C
                </p>
              </div>
            </div>

            {/* Visual Tokens Grid */}
            <div className="min-h-[240px] bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-semibold text-amber-800 mb-2">
                    Keping Kalor (+1°C): {heatTokens} buah
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {heatTokens === 0 ? (
                      <span className="text-xs text-slate-400">Tidak ada keping kalor</span>
                    ) : (
                      Array.from({ length: heatTokens }, (_, i) => (
                        <div
                          key={`h-${i}`}
                          className="w-10 h-10 rounded-lg bg-amber-500 border border-amber-600 text-white font-mono text-sm font-bold flex items-center justify-center shadow-xs"
                        >
                          +1
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-sky-800 mb-2">
                    Keping Es Kriogenik (-1°C): {iceTokens} buah
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {iceTokens === 0 ? (
                      <span className="text-xs text-slate-400">Tidak ada keping es</span>
                    ) : (
                      Array.from({ length: iceTokens }, (_, i) => (
                        <div
                          key={`c-${i}`}
                          className="w-10 h-10 rounded-lg bg-sky-600 border border-sky-700 text-white font-mono text-sm font-bold flex items-center justify-center shadow-xs"
                        >
                          -1
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
                <span className="text-xs font-medium text-slate-600">
                  Pasangan Nol tersedia:{' '}
                  <strong className="font-mono text-slate-900">{zeroPairsCount} pasang</strong>
                </span>
                <button
                  type="button"
                  onClick={handlePairCancel}
                  disabled={zeroPairsCount === 0}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Gabungkan Pasangan Nol</span>
                </button>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-semibold text-slate-500">Catatan Reaksi</p>
              <p className="text-sm text-slate-800 mt-1">{thermoLog}</p>
            </div>
          </div>

          {/* Right Zone: Manipulator Controls */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Kontrol Penambahan &amp; Pengambilan Muatan
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                Uji langsung perbedaan antara menambah es (+(-1)) dan mengambil es (-(-1)).
              </p>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-500">Operasi Muatan Positif (+1°C)</p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (heatTokens >= 15) return;
                    soundEngine.playClick();
                    setHeatTokens((h) => h + 1);
                    setThermoLog(
                      `Menambah Kalor: ${fmtSigned(netTemp)} + (+1) = ${fmtSigned(netTemp + 1)}°C.`
                    );
                  }}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Kalor (+1)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (heatTokens <= 0) return;
                    soundEngine.playClick();
                    setHeatTokens((h) => h - 1);
                    setThermoLog(
                      `Mengambil Kalor: ${fmtSigned(netTemp)} - (+1) = ${fmtSigned(netTemp - 1)}°C.`
                    );
                  }}
                  disabled={heatTokens <= 0}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 disabled:opacity-45 border border-slate-200 text-slate-800 text-xs font-semibold cursor-pointer disabled:cursor-not-allowed"
                >
                  <Minus className="w-4 h-4" />
                  <span>Ambil Kalor (-(+1))</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-500">Operasi Muatan Negatif (-1°C)</p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (iceTokens >= 15) return;
                    soundEngine.playClick();
                    setIceTokens((c) => c + 1);
                    setThermoLog(
                      `Menambah Es: ${fmtSigned(netTemp)} + (-1) = ${fmtSigned(netTemp - 1)}°C.`
                    );
                  }}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-300 text-sky-900 text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Es (+(-1))</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (iceTokens <= 0) return;
                    soundEngine.playCorrect(1);
                    setIceTokens((c) => c - 1);
                    setThermoLog(
                      `Mengambil Es (mengurangi negatif): ${fmtSigned(netTemp)} - (-1) = ${fmtSigned(
                        netTemp + 1
                      )}°C. Suhu naik!`
                    );
                  }}
                  disabled={iceTokens <= 0}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 disabled:opacity-45 border border-emerald-300 text-emerald-900 text-xs font-semibold cursor-pointer disabled:cursor-not-allowed"
                >
                  <Minus className="w-4 h-4" />
                  <span>Ambil Es (-(-1))</span>
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="font-mono text-xs text-slate-600 tabular-nums">
                Persamaan: (+{heatTokens}) + (-{iceTokens}) = {fmtSigned(netTemp)}
              </span>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setHeatTokens(5);
                  setIceTokens(3);
                  setThermoLog('Reaktor direset ke 5 keping Kalor dan 3 keping Es (+2°C).');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Reaktor</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
