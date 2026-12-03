import { Difficulty, KakuroPuzzle } from '../../types';

export interface KakuroDifficultyConfig {
  size: number;
  xpReward: number;
  label: string;
}

export const KAKURO_DIFFICULTY_CONFIG: Record<Difficulty, KakuroDifficultyConfig> = {
  easy: { size: 6, xpReward: 65, label: 'Easy' },
  medium: { size: 7, xpReward: 110, label: 'Medium' },
  hard: { size: 8, xpReward: 170, label: 'Hard' },
  expert: { size: 9, xpReward: 250, label: 'Expert' },
};

export function classifyKakuroDifficulty(puzzle: KakuroPuzzle): Difficulty {
  const maxDim = Math.max(puzzle.rows, puzzle.cols);
  if (maxDim <= 6) return 'easy';
  if (maxDim === 7) return 'medium';
  if (maxDim === 8) return 'hard';
  return 'expert';
}
