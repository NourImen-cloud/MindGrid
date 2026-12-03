import { Difficulty, SudokuPuzzle } from '../../types';
import { createRng, shuffleWithRng } from '../random';
import { SUDOKU_DIFFICULTY_CONFIG } from './difficulty';
import { countSolutions } from './solver';
import { cloneGrid, isValidPlacement } from './validator';

function generateCompleteGrid(rng: () => number): number[][] {
  const grid = Array.from({ length: 9 }, () => Array(9).fill(0));
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  function fill(pos: number): boolean {
    if (pos === 81) return true;
    const row = Math.floor(pos / 9);
    const col = pos % 9;
    const order = shuffleWithRng(digits, rng);

    for (const num of order) {
      if (isValidPlacement(grid, row, col, num)) {
        grid[row][col] = num;
        if (fill(pos + 1)) return true;
        grid[row][col] = 0;
      }
    }
    return false;
  }

  fill(0);
  return grid;
}

export function generateSudokuPuzzle(
  difficulty: Difficulty,
  seed: string = `sudoku-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
): SudokuPuzzle {
  const rng = createRng(seed);
  const solution = generateCompleteGrid(rng);
  const puzzle = cloneGrid(solution);
  const targetClues = SUDOKU_DIFFICULTY_CONFIG[difficulty].targetClues;

  const positions = shuffleWithRng(
    Array.from({ length: 81 }, (_, i) => i),
    rng
  );

  let cluesCount = 81;
  for (const pos of positions) {
    if (cluesCount <= targetClues) break;
    const r = Math.floor(pos / 9);
    const c = pos % 9;
    const backup = puzzle[r][c];
    if (backup === 0) continue;

    puzzle[r][c] = 0;
    if (countSolutions(puzzle, 2) !== 1) {
      puzzle[r][c] = backup;
    } else {
      cluesCount--;
    }
  }

  return {
    id: `${difficulty}-${seed}`,
    seed,
    difficulty,
    grid: puzzle,
    solution,
    cluesCount,
  };
}
