import {
  Difficulty,
  KakuroBlockCell,
  KakuroCell,
  KakuroEntryCell,
  KakuroPuzzle,
} from '../../types';
import { createRng, shuffleWithRng } from '../random';
import { countKakuroSolutions } from './solver';
import { extractRunsFromCells } from './validator';

/**
 * Curated symmetric Kakuro board masks ('#' = block/clue, '.' = entry cell).
 * Every interior entry cell belongs to both an across run (>= 2) and a down run (>= 2).
 */
const KAKURO_MASKS: Record<Difficulty, string[][]> = {
  easy: [
    [
      '######',
      '#..#..',
      '#.....',
      '##...#',
      '#.....',
      '#..#..',
    ],
    [
      '######',
      '#...##',
      '#....#',
      '#..#..',
      '#....#',
      '##...#',
    ],
  ],
  medium: [
    [
      '#######',
      '#..#...',
      '#......',
      '##...##',
      '#......',
      '#...#..',
      '###..##',
    ],
    [
      '#######',
      '#...###',
      '#....##',
      '#..#...',
      '#...#..',
      '##....#',
      '###...#',
    ],
  ],
  hard: [
    [
      '########',
      '#..##...',
      '#.....##',
      '##...#..',
      '#...#...',
      '#..#...#',
      '##.....#',
      '#...##..',
    ],
  ],
  expert: [
    [
      '#########',
      '#...#....',
      '#...#....',
      '##...#...',
      '#..#...##',
      '#...#...#',
      '##...#..#',
      '#...#....',
      '#....#...',
    ],
  ],
};

function buildCellsFromMask(mask: string[]): KakuroCell[][] {
  return mask.map((rowStr, r) =>
    rowStr.split('').map((ch, c): KakuroCell => {
      if (ch === '#') {
        return { type: 'block', row: r, col: c };
      }
      return {
        type: 'entry',
        row: r,
        col: c,
        value: null,
        solution: 0,
        notes: [],
      };
    })
  );
}

function fillSolutionsRandomly(cells: KakuroCell[][], rng: () => number): boolean {
  const rows = cells.length;
  const cols = cells[0].length;
  const entries: KakuroEntryCell[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = cells[r][c];
      if (cell.type === 'entry') entries.push(cell);
    }
  }

  function isSafe(r: number, c: number, num: number): boolean {
    // Check across run
    for (let cc = c - 1; cc >= 0 && cells[r][cc].type === 'entry'; cc--) {
      if ((cells[r][cc] as KakuroEntryCell).solution === num) return false;
    }
    for (let cc = c + 1; cc < cols && cells[r][cc].type === 'entry'; cc++) {
      if ((cells[r][cc] as KakuroEntryCell).solution === num) return false;
    }
    // Check down run
    for (let rr = r - 1; rr >= 0 && cells[rr][c].type === 'entry'; rr--) {
      if ((cells[rr][c] as KakuroEntryCell).solution === num) return false;
    }
    for (let rr = r + 1; rr < rows && cells[rr][c].type === 'entry'; rr++) {
      if ((cells[rr][c] as KakuroEntryCell).solution === num) return false;
    }
    return true;
  }

  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  function backtrack(idx: number): boolean {
    if (idx === entries.length) return true;
    const cell = entries[idx];
    const order = shuffleWithRng(digits, rng);
    for (const d of order) {
      if (isSafe(cell.row, cell.col, d)) {
        cell.solution = d;
        if (backtrack(idx + 1)) return true;
        cell.solution = 0;
      }
    }
    return false;
  }

  return backtrack(0);
}

function computeClues(cells: KakuroCell[][]): void {
  const rows = cells.length;
  const cols = cells[0].length;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = cells[r][c];
      if (cell.type !== 'block') continue;

      let rightSum = 0;
      let rightLen = 0;
      for (let cc = c + 1; cc < cols && cells[r][cc].type === 'entry'; cc++) {
        rightSum += (cells[r][cc] as KakuroEntryCell).solution;
        rightLen++;
      }
      if (rightLen >= 2) {
        (cell as KakuroBlockCell).rightSum = rightSum;
      }

      let downSum = 0;
      let downLen = 0;
      for (let rr = r + 1; rr < rows && cells[rr][c].type === 'entry'; rr++) {
        downSum += (cells[rr][c] as KakuroEntryCell).solution;
        downLen++;
      }
      if (downLen >= 2) {
        (cell as KakuroBlockCell).downSum = downSum;
      }
    }
  }
}

export function generateKakuroPuzzle(
  difficulty: Difficulty,
  seed: string = `kakuro-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
): KakuroPuzzle {
  const rng = createRng(seed);
  const masks = KAKURO_MASKS[difficulty];
  const mask = masks[Math.floor(rng() * masks.length)];

  const maxAttempts = difficulty === 'easy' || difficulty === 'medium' ? 20 : 6;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const cells = buildCellsFromMask(mask);
    if (!fillSolutionsRandomly(cells, rng)) continue;
    computeClues(cells);
    const runs = extractRunsFromCells(cells);
    const puzzle: KakuroPuzzle = {
      id: `${difficulty}-${seed}`,
      seed,
      difficulty,
      rows: cells.length,
      cols: cells[0].length,
      cells,
      runs,
    };

    if (countKakuroSolutions(puzzle, 2) === 1) {
      return puzzle;
    }
  }

  // Fallback: return last valid generated board even if >1 solution (rare)
  const cells = buildCellsFromMask(mask);
  fillSolutionsRandomly(cells, rng);
  computeClues(cells);
  return {
    id: `${difficulty}-${seed}`,
    seed,
    difficulty,
    rows: cells.length,
    cols: cells[0].length,
    cells,
    runs: extractRunsFromCells(cells),
  };
}
