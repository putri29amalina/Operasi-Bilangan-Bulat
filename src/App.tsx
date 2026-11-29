import { useEffect, useState } from 'react';
import { AppSection, LearnerProgress, MissionId } from './types/learning';
import { INITIAL_PROGRESS, MISSIONS } from './data/stemContent';
import { HomeOverview } from './components/HomeOverview';
import { AnimatedVideoPlayer } from './components/AnimatedVideoPlayer';
import { StemSandboxLab } from './components/StemSandboxLab';
import { GamifiedMissionArena } from './components/GamifiedMissionArena';
import { soundEngine, stopSpeaking } from './utils/sound';

const STORAGE_KEY = 'stem_bilangan_bulat_progress_v1';

function loadProgress(): LearnerProgress {
  if (typeof window === 'undefined') return INITIAL_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<LearnerProgress>;
    return {
      xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
      completedChapters: Array.isArray(parsed.completedChapters) ? parsed.completedChapters : [],
      unlockedBadges: Array.isArray(parsed.unlockedBadges) ? parsed.unlockedBadges : [],
      missionRecords: {
        ...INITIAL_PROGRESS.missionRecords,
        ...(parsed.missionRecords ?? {}),
      },
      totalQuestionsSolved:
        typeof parsed.totalQuestionsSolved === 'number' ? parsed.totalQuestionsSolved : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
    };
  } catch {
    return INITIAL_PROGRESS;
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('beranda');
  const [activeChapterIndex, setActiveChapterIndex] = useState<number>(0);
  const [progress, setProgress] = useState<LearnerProgress>(() => loadProgress());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Abaikan jika storage penuh
    }
  }, [progress]);

  const handleNavigate = (section: AppSection, chapterIndex?: number) => {
    soundEngine.playClick();
    if (section !== 'video') {
      stopSpeaking();
    }
    if (typeof chapterIndex === 'number') {
      setActiveChapterIndex(chapterIndex);
    }
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteChapter = (chapterId: string, bonusXp: number) => {
    setProgress((prev) => {
      if (prev.completedChapters.includes(chapterId)) {
        return prev;
      }
      return {
        ...prev,
        xp: prev.xp + bonusXp,
        completedChapters: [...prev.completedChapters, chapterId],
      };
    });
  };

  const handleFinishMission = (result: {
    missionId: MissionId;
    score: number;
    correctCount: number;
    totalCount: number;
    maxCombo: number;
    badgeUnlocked: boolean;
  }) => {
    const missionCfg = MISSIONS.find((m) => m.id === result.missionId);
    const accuracy =
      result.totalCount > 0 ? Math.round((result.correctCount / result.totalCount) * 100) : 0;

    setProgress((prev) => {
      const prevRecord = prev.missionRecords[result.missionId];
      const isNewCompletion = result.badgeUnlocked && !prev.unlockedBadges.includes(result.missionId);
      const earnedXp = result.score + (isNewCompletion && missionCfg ? missionCfg.xpReward : 0);

      return {
        ...prev,
        xp: prev.xp + earnedXp,
        totalQuestionsSolved: prev.totalQuestionsSolved + result.correctCount,
        bestStreak: Math.max(prev.bestStreak, result.maxCombo),
        unlockedBadges:
          result.badgeUnlocked && !prev.unlockedBadges.includes(result.missionId)
            ? [...prev.unlockedBadges, result.missionId]
            : prev.unlockedBadges,
        missionRecords: {
          ...prev.missionRecords,
          [result.missionId]: {
            highScore: Math.max(prevRecord?.highScore ?? 0, result.score),
            accuracy: Math.max(prevRecord?.accuracy ?? 0, accuracy),
            completed: Boolean(prevRecord?.completed || result.badgeUnlocked),
          },
        },
      };
    });
  };

  const handleResetProgress = () => {
    soundEngine.playClick();
    setProgress(INITIAL_PROGRESS);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Abaikan
    }
  };

  const navItems: { id: AppSection; label: string }[] = [
    { id: 'beranda', label: 'Beranda' },
    { id: 'video', label: 'Video Animasi' },
    { id: 'lab', label: 'Lab STEM' },
    { id: 'misi', label: 'Misi Gamifikasi' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate('beranda')}
            className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer text-left"
          >
            Operasi Hitung Bilangan Bulat
          </button>

          {/* Zone 2: 4 clean single-line navigation links */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-sky-700 text-slate-900 font-semibold'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => handleNavigate('misi')}
              className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Mulai Misi
            </button>
          </div>
        </div>

        {/* Mobile navigation row */}
        <nav
          aria-label="Navigasi Seluler"
          className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium"
        >
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`py-1.5 border-b-2 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'border-sky-700 text-slate-900 font-semibold'
                    : 'border-transparent text-slate-600'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {activeSection === 'beranda' && (
          <HomeOverview progress={progress} onNavigate={handleNavigate} />
        )}

        {activeSection === 'video' && (
          <AnimatedVideoPlayer
            initialChapterIndex={activeChapterIndex}
            completedChapters={progress.completedChapters}
            onCompleteChapter={handleCompleteChapter}
            onGoToLab={() => handleNavigate('lab')}
          />
        )}

        {activeSection === 'lab' && <StemSandboxLab />}

        {activeSection === 'misi' && (
          <GamifiedMissionArena
            progress={progress}
            onFinishMission={handleFinishMission}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            Media Pembelajaran STEM Interaktif · Operasi Hitung Bilangan Bulat
          </p>
          <div className="flex items-center gap-4">
            <span className="font-mono tabular-nums">Kemajuan Tersimpan Lokal</span>
            <button
              type="button"
              onClick={handleResetProgress}
              className="text-slate-600 hover:text-rose-700 underline underline-offset-2 cursor-pointer"
            >
              Atur Ulang Kemajuan
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
