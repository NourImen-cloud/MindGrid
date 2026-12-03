import { Difficulty } from '../../types';

export interface SudokuDifficultyConfig {
  targetClues: number;
  xpReward: number;
  label: string;
}

export const SUDOKU_DIFFICULTY_CONFIG: Record<Difficulty, SudokuDifficultyConfig> = {
  easy: { targetClues: 42, xpReward: 50, label: 'Easy' },
  medium: { targetClues: 35, xpReward: 90, label: 'Medium' },
  hard: { targetClues: 29, xpReward: 140, label: 'Hard' },
  expert: { targetClues: 24, xpReward: 210, label: 'Expert' },
};

export function classifySudokuDifficulty(grid: number[][]): Difficulty {
  let clues = 0;
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (grid[r][c] !== 0) clues++;
    }
  }
  if (clues >= 39) return 'easy';
  if (clues >= 32) return 'medium';
  if (clues >= 26) return 'hard';
  return 'expert';
}
