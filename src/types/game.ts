export type AppTab = 'beranda' | 'lab' | 'peringkat' | 'kreator';

export type GamePhase =
  | 'TITLE_MENU'
  | 'MEMO_EMAK'
  | 'PERJALANAN_KAMPUNG'
  | 'BELANJA_WARUNG'
  | 'RINGKASAN_MISI';

export type DifficultyLevel = 1 | 2 | 3;

export type FractionShape = 'circle' | 'bar' | 'bottle';

export interface ShoppingItem {
  id: string;
  name: string;
  unit: string;
  numerator: number;
  denominator: number;
  shape: FractionShape;
  color: string;
  hint: string;
}

export interface RoadChallenge {
  id: string;
  kind: 'kucing' | 'kelereng' | 'suhu' | 'jembatan';
  title: string;
  story: string;
  visualBadge: string;
  startPos?: number;
  delta?: number;
  options: {
    label: string;
    value: string;
    isCorrect: boolean;
  }[];
  explanation: string;
  advanceSteps: number;
  topic: 'integer' | 'fraction';
  /** Optional visual fraction comparison for jembatan obstacle */
  fractionCompare?: {
    leftNum: number;
    leftDen: number;
    rightNum: number;
    rightDen: number;
  };
}

export interface WarungCheckoutChallenge {
  prompt: string;
  story: string;
  options: {
    label: string;
    isCorrect: boolean;
  }[];
  explanation: string;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  kelas: string;
  level: DifficultyLevel;
  score: number;
  stars: number;
  accuracyInt: number;
  accuracyFrac: number;
  bestStreak: number;
  createdAt: string;
}

export interface StudentIdea {
  id: string;
  studentName: string;
  kelas: string;
  idea: string;
  createdAt: string;
}

export interface CreatorReactions {
  jempol: number;
  seru: number;
  kucing: number;
  bintang: number;
}
