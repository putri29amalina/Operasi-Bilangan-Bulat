export type AppSection = 'beranda' | 'video' | 'lab' | 'misi';

export type IntegerOperator = '+' | '-' | '×' | '÷';

export interface VideoScene {
  id: string;
  startSec: number;
  endSec: number;
  title: string;
  narration: string;
  equation: string;
  stemNote: string;
  visualState: {
    mode: 'submarine' | 'thermo' | 'ion' | 'satellite';
    startVal: number;
    opVal: number;
    endVal: number;
    operator: IntegerOperator;
    highlightRule: string;
  };
}

export interface ChapterQuiz {
  question: string;
  options: { label: string; value: number }[];
  correctValue: number;
  explanation: string;
}

export interface VideoChapter {
  id: string;
  number: string;
  title: string;
  topic: string;
  stemField: string;
  durationSec: number;
  summary: string;
  scenes: VideoScene[];
  quiz: ChapterQuiz;
}

export type MissionId = 'misi-laut' | 'misi-termo' | 'misi-ion' | 'misi-komando';

export interface StemQuestion {
  id: string;
  stemContext: string;
  prompt: string;
  expression: string;
  answer: number;
  options: number[];
  inputType: 'choice' | 'input';
  hintStart: number;
  hintDelta: number;
  explanation: string;
}

export interface MissionConfig {
  id: MissionId;
  number: string;
  title: string;
  subtitle: string;
  stemDomain: string;
  operationFocus: string;
  badgeTitle: string;
  badgeImage: string;
  badgeDescription: string;
  xpReward: number;
}

export interface MissionBestRecord {
  highScore: number;
  accuracy: number;
  completed: boolean;
}

export interface LearnerProgress {
  xp: number;
  completedChapters: string[];
  unlockedBadges: MissionId[];
  missionRecords: Record<MissionId, MissionBestRecord>;
  totalQuestionsSolved: number;
  bestStreak: number;
}
