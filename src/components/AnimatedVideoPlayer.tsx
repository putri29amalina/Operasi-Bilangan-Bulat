import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  CheckCircle2,
  ArrowRight,
  Mic,
  MicOff,
} from 'lucide-react';
import { VIDEO_CHAPTERS } from '../data/stemContent';
import { VideoScene } from '../types/learning';
import { soundEngine, speakIndonesian, stopSpeaking } from '../utils/sound';

interface AnimatedVideoPlayerProps {
  initialChapterIndex: number;
  completedChapters: string[];
  onCompleteChapter: (chapterId: string, bonusXp: number) => void;
  onGoToLab: () => void;
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export const AnimatedVideoPlayer: React.FC<AnimatedVideoPlayerProps> = ({
  initialChapterIndex,
  completedChapters,
  onCompleteChapter,
  onGoToLab,
}) => {
  const [chapterIdx, setChapterIdx] = useState(initialChapterIndex);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<0.75 | 1 | 1.25>(1);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const lastSpokenSceneRef = useRef<string | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);

  const chapter = VIDEO_CHAPTERS[chapterIdx] ?? VIDEO_CHAPTERS[0];

  useEffect(() => {
    setChapterIdx(initialChapterIndex);
  }, [initialChapterIndex]);

  const activeScene: VideoScene = useMemo(() => {
    const found = chapter.scenes.find(
      (sc) => currentTime >= sc.startSec && currentTime < sc.endSec
    );
    return found ?? chapter.scenes[chapter.scenes.length - 1];
  }, [chapter, currentTime]);

  const sceneProgress = useMemo(() => {
    const span = Math.max(1, activeScene.endSec - activeScene.startSec);
    return Math.min(1, Math.max(0, (currentTime - activeScene.startSec) / span));
  }, [activeScene, currentTime]);

  // Sinkronkan narasi suara Bahasa Indonesia saat adegan berganti ketika video diputar
  useEffect(() => {
    if (!isPlaying) {
      stopSpeaking();
      lastSpokenSceneRef.current = null;
      return;
    }
    if (voiceEnabled && lastSpokenSceneRef.current !== activeScene.id) {
      lastSpokenSceneRef.current = activeScene.id;
      speakIndonesian(activeScene.narration, playbackSpeed);
    }
  }, [isPlaying, voiceEnabled, activeScene, playbackSpeed]);

  // Bersihkan speech synthesis saat unmount atau ganti bab
  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  // Animation loop 60fps
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastFrameRef.current = null;
      return;
    }

    const tick = (timestamp: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = timestamp;
      }
      const deltaSec = ((timestamp - lastFrameRef.current) / 1000) * playbackSpeed;
      lastFrameRef.current = timestamp;

      setCurrentTime((prev) => {
        const next = prev + deltaSec;
        if (next >= chapter.durationSec) {
          setIsPlaying(false);
          return chapter.durationSec;
        }
        return next;
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, playbackSpeed, chapter.durationSec]);

  const handleSelectChapter = (idx: number) => {
    soundEngine.playClick();
    stopSpeaking();
    lastSpokenSceneRef.current = null;
    setIsPlaying(false);
    setChapterIdx(idx);
    setCurrentTime(0);
    setSelectedQuizOption(null);
    setQuizSubmitted(false);
  };

  const handleTogglePlay = () => {
    soundEngine.playClick();
    if (currentTime >= chapter.durationSec) {
      setCurrentTime(0);
      lastSpokenSceneRef.current = null;
    }
    setIsPlaying((prev) => !prev);
  };

  const handleRestart = () => {
    soundEngine.playClick();
    stopSpeaking();
    lastSpokenSceneRef.current = null;
    setCurrentTime(0);
    setIsPlaying(true);
  };

  const handleToggleVoice = () => {
    soundEngine.playClick();
    if (voiceEnabled) {
      stopSpeaking();
      setVoiceEnabled(false);
    } else {
      setVoiceEnabled(true);
      if (isPlaying) {
        lastSpokenSceneRef.current = activeScene.id;
        speakIndonesian(activeScene.narration, playbackSpeed);
      }
    }
  };

  const handleToggleSfx = () => {
    const next = !sfxEnabled;
    setSfxEnabled(next);
    soundEngine.enabled = next;
    if (next) soundEngine.playClick();
  };

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    lastSpokenSceneRef.current = null;
    setCurrentTime(val);
  };

  const handleSubmitQuiz = () => {
    if (selectedQuizOption === null) return;
    setQuizSubmitted(true);
    if (selectedQuizOption === chapter.quiz.correctValue) {
      soundEngine.playCorrect(2);
      onCompleteChapter(chapter.id, 50);
    } else {
      soundEngine.playWrong();
    }
  };

  const isChapterDone = completedChapters.includes(chapter.id);

  return (
    <div className="space-y-8">
      {/* Header & Pemilih Bab */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Teater Video Animasi STEM · {chapter.number} · {chapter.stemField}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            {chapter.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-xl">
          {VIDEO_CHAPTERS.map((ch, idx) => {
            const active = idx === chapterIdx;
            const done = completedChapters.includes(ch.id);
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => handleSelectChapter(idx)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{ch.number}</span>
                {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Video Stage (Left/Top) + Transcript & Mini-Quiz (Right/Bottom) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Video Theater Container */}
        <div className="lg:col-span-8 bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-sm">
          {/* Animated SVG Stage */}
          <div className="relative aspect-video w-full bg-slate-900 overflow-hidden select-none">
            <VideoAnimationCanvas scene={activeScene} progress={sceneProgress} />

            {/* Top Scene Overlay */}
            <div className="absolute top-4 left-4 right-4 flex items-start justify-between gap-4 pointer-events-none">
              <div className="bg-slate-950/80 backdrop-blur-xs border border-slate-700/80 rounded-lg px-3.5 py-2">
                <p className="text-[11px] font-medium text-sky-300">{activeScene.title}</p>
                <p className="font-mono text-base sm:text-lg font-bold text-white tabular-nums mt-0.5">
                  {activeScene.equation}
                </p>
              </div>

              <div className="bg-slate-950/80 backdrop-blur-xs border border-slate-700/80 rounded-lg px-3.5 py-2 text-right hidden sm:block">
                <p className="text-[11px] font-medium text-amber-300">Prinsip Matematika</p>
                <p className="text-xs font-medium text-slate-100 mt-0.5">
                  {activeScene.visualState.highlightRule}
                </p>
              </div>
            </div>

            {/* Subtitle Bar at Bottom */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-transparent px-5 pt-8 pb-4">
              <p className="text-sm sm:text-base text-white font-medium leading-relaxed text-center max-w-2xl mx-auto">
                {activeScene.narration}
              </p>
            </div>
          </div>

          {/* Video Timeline & Controls */}
          <div className="bg-slate-950 px-5 py-4 space-y-3 border-t border-slate-800">
            {/* Scrubber with scene markers */}
            <div className="space-y-1.5">
              <div className="relative flex items-center">
                <input
                  type="range"
                  min={0}
                  max={chapter.durationSec}
                  step={0.1}
                  value={currentTime}
                  onChange={handleScrub}
                  aria-label="Garis waktu video animasi"
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                />
              </div>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <div className="flex items-center gap-3">
                  {chapter.scenes.map((sc, i) => {
                    const isActive = sc.id === activeScene.id;
                    return (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          lastSpokenSceneRef.current = null;
                          setCurrentTime(sc.startSec);
                        }}
                        className={`text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          isActive ? 'text-sky-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        Adegan {i + 1}
                      </button>
                    );
                  })}
                </div>
                <span className="font-mono tabular-nums text-slate-300">
                  {formatTime(currentTime)} / {formatTime(chapter.durationSec)}
                </span>
              </div>
            </div>

            {/* Playback Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectChapter(Math.max(0, chapterIdx - 1))}
                  disabled={chapterIdx === 0}
                  aria-label="Bab sebelumnya"
                  className="p-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-slate-200 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <SkipBack className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4 fill-current" />
                      <span>Jeda</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      <span>{currentTime >= chapter.durationSec ? 'Putar Ulang' : 'Putar'}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleRestart}
                  aria-label="Ulangi bab dari awal"
                  className="p-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleSelectChapter(Math.min(VIDEO_CHAPTERS.length - 1, chapterIdx + 1))
                  }
                  disabled={chapterIdx === VIDEO_CHAPTERS.length - 1}
                  aria-label="Bab berikutnya"
                  className="p-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-slate-200 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setPlaybackSpeed((s) => (s === 1 ? 1.25 : s === 1.25 ? 0.75 : 1));
                  }}
                  className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 font-mono text-xs font-semibold tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {playbackSpeed}x
                </button>

                <button
                  type="button"
                  onClick={handleToggleVoice}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    voiceEnabled
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      : 'bg-slate-900 text-slate-400 border border-slate-800'
                  }`}
                >
                  {voiceEnabled ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
                  <span>Narator</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleSfx}
                  aria-label={sfxEnabled ? 'Matikan efek suara' : 'Aktifkan efek suara'}
                  className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 transition-colors cursor-pointer"
                >
                  {sfxEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Catatan STEM & Cek Pemahaman Interaktif */}
        <div className="lg:col-span-4 space-y-6">
          {/* Ringkasan Adegan Aktif */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Catatan Konsep STEM</span>
              <span className="font-mono font-semibold text-slate-700">{chapter.topic}</span>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">{activeScene.stemNote}</p>

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <p className="text-xs font-semibold text-slate-500">Daftar Adegan Bab Ini</p>
              <div className="space-y-1.5">
                {chapter.scenes.map((sc, idx) => {
                  const active = sc.id === activeScene.id;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        lastSpokenSceneRef.current = null;
                        setCurrentTime(sc.startSec);
                        setIsPlaying(true);
                      }}
                      className={`w-full text-left px-3 py-2.5 rounded-lg text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                        active
                          ? 'bg-sky-50 text-sky-900 font-semibold border border-sky-200'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                      }`}
                    >
                      <span className="truncate">
                        0{idx + 1}. {sc.title}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                        {sc.equation}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Kuis Cek Pemahaman Bab */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Cek Pemahaman (+50 XP)
              </h2>
              {isChapterDone && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Tuntas</span>
                </span>
              )}
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">{chapter.quiz.question}</p>

            <div className="grid grid-cols-2 gap-2.5">
              {chapter.quiz.options.map((opt) => {
                const isSelected = selectedQuizOption === opt.value;
                const isCorrect = opt.value === chapter.quiz.correctValue;
                let styleClass =
                  'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800';
                if (quizSubmitted) {
                  if (isCorrect) {
                    styleClass = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold';
                  } else if (isSelected && !isCorrect) {
                    styleClass = 'bg-rose-50 border-rose-400 text-rose-900';
                  }
                } else if (isSelected) {
                  styleClass = 'bg-sky-50 border-sky-600 text-sky-900 font-semibold';
                }

                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedQuizOption(opt.value);
                      setQuizSubmitted(false);
                    }}
                    className={`px-3 py-2.5 rounded-xl border text-sm font-mono tabular-nums transition-colors cursor-pointer ${styleClass}`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleSubmitQuiz}
              disabled={selectedQuizOption === null}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              Periksa Jawaban
            </button>

            {quizSubmitted && (
              <div
                className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
                  selectedQuizOption === chapter.quiz.correctValue
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                <p className="font-semibold mb-1">
                  {selectedQuizOption === chapter.quiz.correctValue
                    ? 'Tepat sekali!'
                    : 'Belum tepat, coba perhatikan penjelasannya:'}
                </p>
                <p>{chapter.quiz.explanation}</p>
              </div>
            )}

            <button
              type="button"
              onClick={onGoToLab}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
            >
              <span>Uji Coba di Lab STEM</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// KOMPONEN KANVAS ANIMASI VIDEO SVG (60FPS INTERPOLATED STEM STORYTELLING)
// ============================================================================
interface VideoAnimationCanvasProps {
  scene: VideoScene;
  progress: number; // 0 to 1
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

const VideoAnimationCanvas: React.FC<VideoAnimationCanvasProps> = ({ scene, progress }) => {
  const { mode, startVal, opVal, endVal } = scene.visualState;
  const eased = easeOutCubic(Math.min(1, Math.max(0, progress * 1.25)));

  if (mode === 'submarine') {
    // Map integer -10..+10 to x position 80..720 on horizontal number line & submarine depth
    const mapX = (val: number) => 400 + val * 28;
    const currentVal = startVal + (endVal - startVal) * eased;
    const subX = mapX(currentVal);
    const subY = 225 - currentVal * 7; // Above or below waterline (225)
    const startX = mapX(startVal);
    const endX = mapX(endVal);
    const bobOffset = Math.sin(progress * Math.PI * 6) * 4;

    return (
      <svg viewBox="0 0 800 450" className="w-full h-full">
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#1e3a5f" />
          </linearGradient>
          <linearGradient id="oceanGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0284c7" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#082f49" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        {/* Sky & Ocean Backdrop */}
        <rect x="0" y="0" width="800" height="225" fill="url(#skyGrad)" />
        <rect x="0" y="225" width="800" height="225" fill="url(#oceanGrad)" />

        {/* Sea Level Line (0 m) */}
        <line x1="0" y1="225" x2="800" y2="225" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="6 4" />
        <text x="24" y="216" fill="#7dd3fc" fontSize="12" fontFamily="JetBrains Mono, monospace" fontWeight="700">
          PERMUKAAN LAUT (0 m)
        </text>

        {/* Number Line Track */}
        <line x1="60" y1="335" x2="740" y2="335" stroke="#94a3b8" strokeWidth="2" />
        {Array.from({ length: 21 }, (_, idx) => {
          const val = idx - 10;
          const x = mapX(val);
          const isZero = val === 0;
          const isHighlight = val === startVal || val === endVal;
          return (
            <g key={val}>
              <line
                x1={x}
                y1={isZero ? 322 : 328}
                x2={x}
                y2={isZero ? 348 : 342}
                stroke={isZero ? '#38bdf8' : isHighlight ? '#fbbf24' : '#64748b'}
                strokeWidth={isZero || isHighlight ? 2.5 : 1.5}
              />
              {val % 2 === 0 || isHighlight ? (
                <text
                  x={x}
                  y="364"
                  textAnchor="middle"
                  fill={isZero ? '#38bdf8' : isHighlight ? '#fde047' : '#cbd5e1'}
                  fontSize="12"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight={isHighlight ? '700' : '500'}
                >
                  {val > 0 ? `+${val}` : val}
                </text>
              ) : null}
            </g>
          );
        })}

        {/* Vector Jump Arc */}
        {startVal !== endVal && (
          <path
            d={`M ${startX} 330 Q ${(startX + endX) / 2} 265 ${startX + (endX - startX) * eased} 330`}
            fill="none"
            stroke={endVal > startVal ? '#34d399' : '#fb7185'}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        )}

        {/* Animated Yellow Research Submarine */}
        <g transform={`translate(${subX}, ${subY + bobOffset})`}>
          <rect x="-42" y="-16" width="84" height="32" rx="16" fill="#eab308" stroke="#fef08a" strokeWidth="2" />
          <rect x="-14" y="-28" width="24" height="14" rx="4" fill="#ca8a04" stroke="#fef08a" strokeWidth="1.5" />
          <circle cx="16" cy="0" r="7" fill="#0ea5e9" stroke="#e0f2fe" strokeWidth="2" />
          <circle cx="-4" cy="0" r="6" fill="#0ea5e9" stroke="#e0f2fe" strokeWidth="2" />
          {/* Propeller */}
          <rect x="-48" y="-8" width="6" height="16" rx="2" fill="#facc15" />
          {/* Live Coordinate Tag */}
          <rect x="-32" y="-54" width="64" height="22" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
          <text
            x="0"
            y="-39"
            textAnchor="middle"
            fill="#f8fafc"
            fontSize="12"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="700"
          >
            {Math.round(currentVal) > 0 ? `+${Math.round(currentVal)}` : Math.round(currentVal)} m
          </text>
        </g>
      </svg>
    );
  }

  if (mode === 'thermo') {
    // Thermochemistry beaker with +1 heat cubes and -1 ice cubes
    const tempNow = Math.round(startVal + (endVal - startVal) * eased);
    const mercuryHeight = Math.max(20, Math.min(180, 95 + tempNow * 8));
    const isRemovingNegative = scene.visualState.operator === '-' && opVal < 0;

    return (
      <svg viewBox="0 0 800 450" className="w-full h-full">
        <rect x="0" y="0" width="800" height="450" fill="#0f172a" />

        {/* Subtle Lab Grid */}
        <g stroke="#1e293b" strokeWidth="1">
          {Array.from({ length: 16 }, (_, i) => (
            <line key={`v-${i}`} x1={i * 50} y1="0" x2={i * 50} y2="450" />
          ))}
          {Array.from({ length: 9 }, (_, i) => (
            <line key={`h-${i}`} x1="0" y1={i * 50} x2="800" y2={i * 50} />
          ))}
        </g>

        {/* Reaction Chamber Beaker */}
        <g transform="translate(180, 120)">
          <rect x="0" y="0" width="250" height="210" rx="16" fill="#1e293b" stroke="#475569" strokeWidth="3" />
          <text x="125" y="28" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="600">
            RUANG REAKSI TERMOKIMIA
          </text>

          {/* Positive Heat Cubes (+1) */}
          {[0, 1, 2, 3, 4].map((idx) => (
            <g key={`heat-${idx}`} transform={`translate(${26 + idx * 42}, 65)`}>
              <rect width="34" height="34" rx="8" fill="#d97706" stroke="#fde68a" strokeWidth="1.5" />
              <text
                x="17"
                y="22"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="14"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                +1
              </text>
            </g>
          ))}

          {/* Negative Ice Cubes (-1) — animate sliding out if removing negative */}
          {[0, 1, 2].map((idx) => {
            const slideX = isRemovingNegative ? eased * 130 : 0;
            const opacity = isRemovingNegative ? 1 - eased * 0.7 : 1;
            return (
              <g
                key={`ice-${idx}`}
                transform={`translate(${48 + idx * 52 + slideX}, 130)`}
                opacity={opacity}
              >
                <rect width="38" height="38" rx="8" fill="#0284c7" stroke="#bae6fd" strokeWidth="1.5" />
                <text
                  x="19"
                  y="24"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="14"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  -1
                </text>
              </g>
            );
          })}

          {isRemovingNegative && (
            <text x="125" y="192" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="700">
              Es (-1) dikeluarkan → Suhu Naik!
            </text>
          )}
        </g>

        {/* Live Thermometer */}
        <g transform="translate(550, 95)">
          <rect x="0" y="0" width="90" height="245" rx="16" fill="#1e293b" stroke="#475569" strokeWidth="2.5" />
          <rect x="33" y="25" width="24" height="175" rx="12" fill="#0f172a" stroke="#64748b" strokeWidth="2" />
          <rect
            x="37"
            y={200 - mercuryHeight}
            width="16"
            height={mercuryHeight}
            rx="8"
            fill={tempNow >= 0 ? '#f59e0b' : '#38bdf8'}
          />
          <circle cx="45" cy="212" r="18" fill={tempNow >= 0 ? '#f59e0b' : '#38bdf8'} />
          <text
            x="45"
            y="217"
            textAnchor="middle"
            fill="#0f172a"
            fontSize="12"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="700"
          >
            {tempNow > 0 ? `+${tempNow}` : tempNow}°
          </text>
        </g>
      </svg>
    );
  }

  if (mode === 'ion') {
    const isPositiveResult = endVal >= 0;
    const thrustX = isPositiveResult ? 430 + eased * 140 : 370 - eased * 140;

    return (
      <svg viewBox="0 0 800 450" className="w-full h-full">
        <rect x="0" y="0" width="800" height="450" fill="#090d16" />
        {/* Starfield */}
        {[80, 160, 250, 340, 460, 580, 690, 740].map((sx, idx) => (
          <circle
            key={sx}
            cx={sx}
            cy={70 + ((idx * 53) % 240)}
            r={idx % 2 === 0 ? 1.8 : 1.2}
            fill="#94a3b8"
            opacity="0.7"
          />
        ))}

        {/* Axis Line */}
        <line x1="80" y1="265" x2="720" y2="265" stroke="#334155" strokeWidth="2" />
        <line x1="400" y1="160" x2="400" y2="290" stroke="#38bdf8" strokeWidth="2" strokeDasharray="5 4" />
        <text x="400" y="310" textAnchor="middle" fill="#7dd3fc" fontSize="12" fontFamily="JetBrains Mono, monospace">
          0 (Titik Diam)
        </text>
        <text x="670" y="290" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="600">
          ARAH MAJU (+)
        </text>
        <text x="130" y="290" textAnchor="middle" fill="#fb7185" fontSize="12" fontWeight="600">
          ARAH MUNDUR (-)
        </text>

        {/* Ion Thruster Craft */}
        <g transform={`translate(${thrustX}, 215)`}>
          {/* Thruster Plume */}
          <polygon
            points={isPositiveResult ? '-45,-12 -85,0 -45,12' : '45,-12 85,0 45,12'}
            fill={isPositiveResult ? '#38bdf8' : '#f43f5e'}
            opacity="0.85"
          />
          <polygon
            points={isPositiveResult ? '-42,-20 46,0 -42,20' : '42,-20 -46,0 42,20'}
            fill="#e2e8f0"
            stroke="#94a3b8"
            strokeWidth="2"
          />
          <circle cx="0" cy="0" r="9" fill={isPositiveResult ? '#0284c7' : '#e11d48'} />
          <text
            x="0"
            y="-34"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="14"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="700"
          >
            Gaya = {endVal > 0 ? `+${endVal}` : endVal}
          </text>
        </g>
      </svg>
    );
  }

  // Satellite Energy Distribution & KABATAKU Mode
  const packetProgress = eased;
  return (
    <svg viewBox="0 0 800 450" className="w-full h-full">
      <rect x="0" y="0" width="800" height="450" fill="#0b1120" />

      {/* Central Satellite Core */}
      <g transform="translate(400, 145)">
        <rect x="-70" y="-34" width="140" height="68" rx="12" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
        <rect x="-150" y="-22" width="70" height="44" rx="4" fill="#0369a1" stroke="#7dd3fc" strokeWidth="1.5" />
        <rect x="80" y="-22" width="70" height="44" rx="4" fill="#0369a1" stroke="#7dd3fc" strokeWidth="1.5" />
        <text x="0" y="-4" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="600">
          BUS ENERGI SATELIT
        </text>
        <text
          x="0"
          y="16"
          textAnchor="middle"
          fill="#fbbf24"
          fontSize="16"
          fontFamily="JetBrains Mono, monospace"
          fontWeight="700"
        >
          {startVal} Unit
        </text>
      </g>

      {/* Distribution Modules */}
      {[-180, -60, 60, 180].map((offsetX, idx) => {
        const targetX = 400 + offsetX;
        const pulseX = 400 + offsetX * packetProgress;
        const pulseY = 180 + 100 * packetProgress;
        return (
          <g key={idx}>
            <line x1="400" y1="180" x2={targetX} y2="280" stroke="#334155" strokeWidth="2.5" />
            <circle cx={pulseX} cy={pulseY} r="6" fill={endVal >= 0 ? '#34d399' : '#fb7185'} />
            <g transform={`translate(${targetX - 42}, 280)`}>
              <rect width="84" height="54" rx="10" fill="#1e293b" stroke="#475569" strokeWidth="2" />
              <text x="42" y="21" textAnchor="middle" fill="#94a3b8" fontSize="10">
                MODUL {idx + 1}
              </text>
              <text
                x="42"
                y="40"
                textAnchor="middle"
                fill={endVal >= 0 ? '#34d399' : '#fda4af'}
                fontSize="14"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                {endVal > 0 ? `+${endVal}` : endVal}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
};
