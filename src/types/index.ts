export type GameType = 'sudoku' | 'kakuro';

export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

export interface Coord {
  row: number;
  col: number;
}

// ─── Sudoku Types ────────────────────────────────────────────────────────────

export interface SudokuCell {
  row: number;
  col: number;
  value: number | null; // 1-9 or null
  solution: number;     // 1-9
  given: boolean;
  notes: number[];      // candidate numbers 1-9
}

export interface SudokuPuzzle {
  id: string;
  seed: string;
  difficulty: Difficulty;
  grid: number[][];     // 9x9, 0 = empty
  solution: number[][]; // 9x9 solved
  cluesCount: number;
}

export type SudokuTechnique =
  | 'naked-single'
  | 'hidden-single-row'
  | 'hidden-single-col'
  | 'hidden-single-box'
  | 'naked-pair'
  | 'pointing-pair'
  | 'deduction';

export interface SudokuHint {
  cell: Coord;
  value: number;
  technique: SudokuTechnique;
  title: string;
  explanation: string;
  highlightCells: Coord[];
  relatedUnit?: 'row' | 'col' | 'box';
}

export interface SudokuValidationResult {
  isValid: boolean;
  isComplete: boolean;
  conflicts: Coord[];
  incorrectCells: Coord[];
}

// ─── Kakuro Types ────────────────────────────────────────────────────────────

export type KakuroCellType = 'block' | 'entry';

export interface KakuroBlockCell {
  type: 'block';
  row: number;
  col: number;
  downSum?: number;  // sum of vertical run below this cell
  rightSum?: number; // sum of horizontal run to the right of this cell
}

export interface KakuroEntryCell {
  type: 'entry';
  row: number;
  col: number;
  value: number | null; // 1-9 or null
  solution: number;     // 1-9
  notes: number[];
}

export type KakuroCell = KakuroBlockCell | KakuroEntryCell;

export interface KakuroRun {
  id: string;
  direction: 'across' | 'down';
  clueCell: Coord;
  targetSum: number;
  cells: Coord[];
}

export interface KakuroPuzzle {
  id: string;
  seed: string;
  difficulty: Difficulty;
  rows: number;
  cols: number;
  cells: KakuroCell[][];
  runs: KakuroRun[];
}

export type KakuroTechnique =
  | 'last-in-run'
  | 'unique-sum-combination'
  | 'cross-intersection'
  | 'min-max-bound'
  | 'deduction';

export interface KakuroHint {
  cell: Coord;
  value: number;
  technique: KakuroTechnique;
  title: string;
  explanation: string;
  highlightCells: Coord[];
  possibleCombinations?: number[][];
}

export interface KakuroValidationResult {
  isValid: boolean;
  isComplete: boolean;
  conflicts: Coord[];       // duplicate digits in a run or sum exceeded
  incorrectCells: Coord[];  // cells not matching solution
  invalidRuns: string[];    // run IDs with duplicate or wrong sum
}

// ─── Progression, Challenges & Personalization ───────────────────────────────

export type ThemeId = 'cozy-sage' | 'warm-oat' | 'lavender-mist' | 'midnight-slate';
export type ColorMode = 'light' | 'dark';

export interface UserSettings {
  themeId: ThemeId;
  colorMode: ColorMode;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  highlightSameNumbers: boolean;
  highlightPeerCells: boolean;
  autoCheckMistakes: boolean;
  autoRemoveNotes: boolean;
  learningModeDefault: boolean;
  largeText: boolean;
  highContrast: boolean;
}

export interface PuzzleHistoryEntry {
  id: string;
  gameType: GameType;
  difficulty: Difficulty;
  completedAt: string; // ISO string
  elapsedSeconds: number;
  mistakes: number;
  hintsUsed: number;
  xpEarned: number;
  isDaily?: boolean;
  dailyDate?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  unlockedAt?: string;
}

export interface PlayerStats {
  xp: number;
  level: number;
  totalSolved: number;
  sudokuSolved: number;
  kakuroSolved: number;
  currentStreak: number;
  longestStreak: number;
  lastPlayedDate: string | null; // YYYY-MM-DD
  bestTimes: Record<string, number>; // e.g. 'sudoku-easy': 142
  totalTimeSeconds: number;
  perfectSolves: number; // 0 mistakes, 0 hints
}

export interface DailyChallengeItem {
  date: string; // YYYY-MM-DD
  gameType: GameType;
  difficulty: Difficulty;
  seed: string;
  completed: boolean;
  elapsedSeconds?: number;
  xpBonus: number;
}

export interface WeeklyChallenge {
  weekKey: string; // e.g. 2026-W49
  title: string;
  description: string;
  targetCount: number;
  currentCount: number;
  xpReward: number;
  completed: boolean;
}

export interface UserProfile {
  id: string;
  displayName: string;
  isGuest: boolean;
  email?: string;
  avatarEmoji: string;
}

export interface CustomAudioTrack {
  id: string;
  title: string;
  uri: string;
}
