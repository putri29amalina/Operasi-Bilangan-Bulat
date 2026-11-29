import React, { useState } from 'react';
import {
  Shield,
  Flame,
  Trophy,
  HelpCircle,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Play,
  Lock,
} from 'lucide-react';
import {
  LearnerProgress,
  MissionConfig,
  MissionId,
  StemQuestion,
} from '../types/learning';
import { MISSIONS, generateMissionQuestions } from '../data/stemContent';
import { soundEngine } from '../utils/sound';

type GameState = 'MENU' | 'PLAYING' | 'ROUND_SUMMARY' | 'GAME_OVER';

interface GamifiedMissionArenaProps {
  progress: LearnerProgress;
  onFinishMission: (result: {
    missionId: MissionId;
    score: number;
    correctCount: number;
    totalCount: number;
    maxCombo: number;
    badgeUnlocked: boolean;
  }) => void;
}

export const GamifiedMissionArena: React.FC<GamifiedMissionArenaProps> = ({
  progress,
  onFinishMission,
}) => {
  const [gameState, setGameState] = useState<GameState>('MENU');
  const [activeMission, setActiveMission] = useState<MissionConfig>(MISSIONS[0]);
  const [questions, setQuestions] = useState<StemQuestion[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  const [typedInput, setTypedInput] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    message: string;
  } | null>(null);
  const [badgeErrors, setBadgeErrors] = useState<Record<string, boolean>>({});

  const startMission = (mission: MissionConfig) => {
    soundEngine.playClick();
    const qs = generateMissionQuestions(mission.id);
    setActiveMission(mission);
    setQuestions(qs);
    setQIndex(0);
    setLives(3);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setCorrectCount(0);
    setTypedInput('');
    setShowHint(false);
    setFeedback(null);
    setGameState('PLAYING');
  };

  const currentQuestion = questions[qIndex];

  const handleSubmitAnswer = (submittedValue: number) => {
    if (!currentQuestion || feedback !== null) return;

    const isCorrect = submittedValue === currentQuestion.answer;
    if (isCorrect) {
      const nextCombo = combo + 1;
      const multiplier = Math.min(3, 1 + Math.floor((nextCombo - 1) / 2));
      const gained = 25 * multiplier;
      soundEngine.playCorrect(nextCombo);
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      setScore((s) => s + gained);
      setCorrectCount((c) => c + 1);
      setFeedback({
        isCorrect: true,
        message: `Benar! +${gained} poin (${multiplier}x kombo). ${currentQuestion.explanation}`,
      });
    } else {
      soundEngine.playWrong();
      setCombo(0);
      const nextLives = lives - 1;
      setLives(nextLives);
      setFeedback({
        isCorrect: false,
        message: `Jawaban yang tepat adalah ${currentQuestion.answer}. ${currentQuestion.explanation}`,
      });
    }
  };

  const handleNextStep = () => {
    soundEngine.playClick();
    if (lives <= 0) {
      setGameState('GAME_OVER');
      return;
    }

    if (qIndex + 1 >= questions.length) {
      const accuracy = Math.round((correctCount / questions.length) * 100);
      const badgeUnlocked = accuracy >= 60;
      if (badgeUnlocked) {
        soundEngine.playVictory();
      }
      onFinishMission({
        missionId: activeMission.id,
        score,
        correctCount,
        totalCount: questions.length,
        maxCombo,
        badgeUnlocked,
      });
      setGameState('ROUND_SUMMARY');
      return;
    }

    setQIndex((i) => i + 1);
    setTypedInput('');
    setShowHint(false);
    setFeedback(null);
  };

  const handleNumericFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = typedInput.trim();
    if (!trimmed || trimmed === '-') return;
    const parsed = Number(trimmed);
    if (!Number.isInteger(parsed)) return;
    handleSubmitAnswer(parsed);
  };

  if (gameState === 'MENU') {
    return (
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Arena Gamifikasi STEM · Tantangan Operasi Bilangan Bulat
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              Pilih Misi Eksplorasi STEM
            </h1>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
            <span className="font-mono font-bold text-slate-900 tabular-nums">
              Total XP: {progress.xp}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-bold text-slate-900 tabular-nums">
              Lencana: {progress.unlockedBadges.length}/4
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {MISSIONS.map((mission) => {
            const record = progress.missionRecords[mission.id];
            const unlocked = progress.unlockedBadges.includes(mission.id);
            const imgFailed = badgeErrors[mission.id];

            return (
              <div
                key={mission.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row gap-5 justify-between"
              >
                <div className="w-24 h-24 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0 relative">
                  {!imgFailed ? (
                    <img
                      src={mission.badgeImage}
                      alt={mission.badgeTitle}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBadgeErrors((prev) => ({ ...prev, [mission.id]: true }))
                      }
                      className={`w-full h-full object-cover ${
                        unlocked ? '' : 'opacity-55 grayscale'
                      }`}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-500">
                      <Trophy className="w-8 h-8" />
                    </div>
                  )}
                  {!unlocked && (
                    <div className="absolute bottom-1 right-1 bg-white/90 rounded p-1 border border-slate-200">
                      <Lock className="w-3 h-3 text-slate-600" />
                    </div>
                  )}
                </div>

                <div className="flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-700">
                        {mission.number}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{mission.stemDomain}</span>
                      <span aria-hidden="true">·</span>
                      <span>{mission.operationFocus}</span>
                    </div>
                    <h2 className="font-display text-xl font-bold text-slate-900 mt-1">
                      {mission.title}
                    </h2>
                    <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                      {mission.subtitle}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                    <div className="text-xs text-slate-500 font-mono tabular-nums">
                      Skor Terbaik: <strong className="text-slate-900">{record?.highScore ?? 0}</strong>{' '}
                      · Akurasi: <strong className="text-slate-900">{record?.accuracy ?? 0}%</strong>
                    </div>

                    <button
                      type="button"
                      onClick={() => startMission(mission)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Mulai Misi</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (gameState === 'ROUND_SUMMARY' || gameState === 'GAME_OVER') {
    const isVictory = gameState === 'ROUND_SUMMARY';
    const accuracy = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
    const badgeEarned = isVictory && accuracy >= 60;

    return (
      <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 space-y-6 text-center">
        <div className="w-24 h-24 mx-auto rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
          <img
            src={activeMission.badgeImage}
            alt={activeMission.badgeTitle}
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover ${badgeEarned ? '' : 'opacity-45 grayscale'}`}
          />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-500">
            {activeMission.number} · {activeMission.title}
          </p>
          <h2 className="font-display text-3xl font-bold text-slate-900">
            {isVictory
              ? badgeEarned
                ? 'Misi Berhasil Dituntaskan!'
                : 'Misi Selesai — Perlu Sedikit Latihan'
              : 'Energi Perisai Habis'}
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            {isVictory
              ? badgeEarned
                ? `Selamat! Kamu meraih lencana ${activeMission.badgeTitle} dan bonus +${activeMission.xpReward} XP.`
                : 'Selesaikan minimal 60% jawaban benar untuk membuka lencana misi ini.'
              : 'Jangan menyerah! Perhatikan aturan tanda di Lab STEM lalu coba misi ini kembali.'}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 pt-2">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-500">Skor Akhir</p>
            <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-1">{score}</p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-500">Akurasi</p>
            <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-1">
              {accuracy}%
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-500">Kombo Maks</p>
            <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-1">
              {maxCombo}x
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
          <button
            type="button"
            onClick={() => startMission(activeMission)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Main Lagi</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setGameState('MENU');
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Daftar Misi</span>
          </button>
        </div>
      </div>
    );
  }

  // STATE: PLAYING
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Compact Game HUD */}
      <div className="bg-white border border-slate-200 rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">
            {activeMission.number} · {activeMission.stemDomain}
          </p>
          <p className="font-display text-base font-bold text-slate-900">{activeMission.title}</p>
        </div>

        <div className="flex items-center gap-5">
          {/* Nyawa Perisai */}
          <div className="flex items-center gap-1.5" aria-label={`Sisa nyawa ${lives} dari 3`}>
            {[0, 1, 2].map((idx) => (
              <Shield
                key={idx}
                className={`w-5 h-5 ${
                  idx < lives ? 'text-rose-600 fill-rose-600' : 'text-slate-200'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5 font-mono text-sm font-bold text-amber-700 tabular-nums">
            <Flame className="w-4 h-4" />
            <span>{combo}x</span>
          </div>

          <div className="font-mono text-sm font-bold text-slate-900 tabular-nums">
            Skor: {score}
          </div>

          <div className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
            Soal {qIndex + 1}/{questions.length}
          </div>
        </div>
      </div>

      {/* Active Question Card */}
      {currentQuestion && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-3">
            <p className="text-sm text-slate-600 leading-relaxed">
              {currentQuestion.stemContext}
            </p>
            <h2 className="font-display text-xl font-bold text-slate-900">
              {currentQuestion.prompt}
            </h2>
          </div>

          {/* Mathematical Expression Display */}
          <div className="bg-slate-900 text-white rounded-xl py-6 px-4 text-center">
            <p className="font-mono text-3xl sm:text-4xl font-bold tracking-tight tabular-nums">
              {currentQuestion.expression} = ?
            </p>
          </div>

          {/* Bantuan Garis Bilangan Mini */}
          <div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowHint((h) => !h);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-900 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              <span>{showHint ? 'Sembunyikan Bantuan Garis Bilangan' : 'Tampilkan Bantuan Garis Bilangan'}</span>
            </button>

            {showHint && (
              <div className="mt-3 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <p className="text-xs text-slate-600">
                  Titik awal di <strong className="font-mono">{currentQuestion.hintStart}</strong>,
                  pergeseran sebesar{' '}
                  <strong className="font-mono">
                    {currentQuestion.hintDelta >= 0
                      ? `+${currentQuestion.hintDelta} (ke kanan)`
                      : `${currentQuestion.hintDelta} (ke kiri)`}
                  </strong>
                  .
                </p>
                <div className="relative h-6 flex items-center">
                  <div className="w-full h-1 bg-slate-300 rounded-full relative">
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-4 bg-sky-600" />
                  </div>
                </div>
                <div className="flex justify-between font-mono text-[11px] text-slate-500 tabular-nums">
                  <span>Negatif (-) ke kiri</span>
                  <span className="text-sky-700 font-bold">0</span>
                  <span>Positif (+) ke kanan</span>
                </div>
              </div>
            )}
          </div>

          {/* Answer Input Area */}
          {currentQuestion.inputType === 'choice' ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {currentQuestion.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  disabled={feedback !== null}
                  onClick={() => handleSubmitAnswer(opt)}
                  className={`py-3.5 px-4 rounded-xl border font-mono text-lg font-bold tabular-nums transition-colors cursor-pointer disabled:cursor-default ${
                    feedback !== null && opt === currentQuestion.answer
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                      : 'bg-slate-50 hover:bg-sky-50 border-slate-200 hover:border-sky-400 text-slate-900'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          ) : (
            <form onSubmit={handleNumericFormSubmit} className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={feedback !== null}
                onClick={() => {
                  soundEngine.playClick();
                  setTypedInput((prev) =>
                    prev.startsWith('-') ? prev.slice(1) : `-${prev}`
                  );
                }}
                className="px-4 py-3 rounded-xl border border-slate-300 bg-slate-100 hover:bg-slate-200 font-mono text-base font-bold text-slate-900 cursor-pointer"
                title="Ubah tanda positif/negatif"
              >
                +/-
              </button>

              <input
                type="text"
                inputMode="numeric"
                value={typedInput}
                disabled={feedback !== null}
                onChange={(e) => {
                  const val = e.target.value;
                  if (/^-?\d*$/.test(val)) {
                    setTypedInput(val);
                  }
                }}
                placeholder="Ketik angka bulat (misal -12)"
                className="flex-1 min-w-[180px] px-4 py-3 rounded-xl border border-slate-300 font-mono text-lg font-bold text-slate-900 focus:outline-2 focus:outline-sky-600"
              />

              <button
                type="submit"
                disabled={feedback !== null || !typedInput || typedInput === '-'}
                className="px-6 py-3 rounded-xl bg-sky-700 hover:bg-sky-800 disabled:bg-slate-300 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
              >
                Kirim Jawaban
              </button>
            </form>
          )}

          {/* Conceptual Feedback Banner */}
          {feedback && (
            <div
              className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                feedback.isCorrect
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-rose-50 border-rose-200 text-rose-950'
              }`}
            >
              <div className="flex items-start gap-3">
                {feedback.isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
                )}
                <p className="text-sm leading-relaxed">{feedback.message}</p>
              </div>

              <button
                type="button"
                onClick={handleNextStep}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>
                  {lives <= 0
                    ? 'Lihat Hasil'
                    : qIndex + 1 >= questions.length
                    ? 'Selesaikan Misi'
                    : 'Soal Berikutnya'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setGameState('MENU');
              }}
              className="text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Keluar ke Daftar Misi
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
