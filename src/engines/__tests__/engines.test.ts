import { describe, expect, it } from 'vitest';
import { generateSudokuPuzzle } from '../sudoku/generator';
import { countSolutions, getSudokuHint, solveSudoku } from '../sudoku/solver';
import { findConflicts, validateSudokuBoard } from '../sudoku/validator';
import { generateKakuroPuzzle } from '../kakuro/generator';
import { countKakuroSolutions, getKakuroHint, solveKakuro } from '../kakuro/solver';
import { getSumCombinations, validateKakuroBoard } from '../kakuro/validator';
import { Difficulty, KakuroEntryCell, SudokuCell } from '../../types';

describe('Sudoku Engine', () => {
  const difficulties: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];

  it.each(difficulties)('generates a valid %s puzzle with a unique solution', (diff) => {
    const puzzle = generateSudokuPuzzle(diff, `test-seed-${diff}`);
    expect(puzzle.grid).toHaveLength(9);
    expect(puzzle.solution).toHaveLength(9);
    expect(findConflicts(puzzle.grid)).toHaveLength(0);
    expect(findConflicts(puzzle.solution)).toHaveLength(0);
    expect(countSolutions(puzzle.grid, 2)).toBe(1);

    const solved = solveSudoku(puzzle.grid);
    expect(solved).toEqual(puzzle.solution);
  });

  it('produces identical puzzles for the same seed (daily challenge reproducibility)', () => {
    const p1 = generateSudokuPuzzle('medium', '2026-12-03-daily');
    const p2 = generateSudokuPuzzle('medium', '2026-12-03-daily');
    expect(p1.grid).toEqual(p2.grid);
    expect(p1.solution).toEqual(p2.solution);
  });

  it('provides an instructive Learning Mode hint with technique explanation', () => {
    const puzzle = generateSudokuPuzzle('easy', 'hint-test');
    const hint = getSudokuHint(puzzle.grid, puzzle.solution);
    expect(hint).not.toBeNull();
    if (hint) {
      expect(hint.value).toBe(puzzle.solution[hint.cell.row][hint.cell.col]);
      expect(hint.explanation.length).toBeGreaterThan(15);
      expect(hint.title.length).toBeGreaterThan(3);
    }
  });

  it('validates board completion and detects conflicts', () => {
    const puzzle = generateSudokuPuzzle('easy', 'validate-test');
    const cells: SudokuCell[][] = puzzle.grid.map((row, r) =>
      row.map((val, c) => ({
        row: r,
        col: c,
        value: puzzle.solution[r][c],
        solution: puzzle.solution[r][c],
        given: val !== 0,
        notes: [],
      }))
    );

    const validRes = validateSudokuBoard(cells);
    expect(validRes.isValid).toBe(true);
    expect(validRes.isComplete).toBe(true);
    expect(validRes.conflicts).toHaveLength(0);

    // Introduce a conflict
    cells[0][0].value = cells[0][1].value;
    const conflictRes = validateSudokuBoard(cells);
    expect(conflictRes.isValid).toBe(false);
    expect(conflictRes.isComplete).toBe(false);
    expect(conflictRes.conflicts.length).toBeGreaterThanOrEqual(2);
  });
});

describe('Kakuro Engine', () => {
  it('computes exact unique sum combinations', () => {
    expect(getSumCombinations(3, 2)).toEqual([[1, 2]]);
    expect(getSumCombinations(4, 2)).toEqual([[1, 3]]);
    expect(getSumCombinations(17, 2)).toEqual([[8, 9]]);
    expect(getSumCombinations(6, 3)).toEqual([[1, 2, 3]]);
  });

  const difficulties: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];

  it.each(difficulties)('generates a solvable %s Kakuro puzzle with valid clues', (diff) => {
    const puzzle = generateKakuroPuzzle(diff, `kakuro-seed-${diff}`);
    expect(puzzle.runs.length).toBeGreaterThan(4);

    // Check unique or valid solution
    const solved = solveKakuro(puzzle);
    expect(solved).not.toBeNull();
    if (solved) {
      const validation = validateKakuroBoard(solved);
      expect(validation.isValid).toBe(true);
      expect(validation.isComplete).toBe(true);
    }
    expect(countKakuroSolutions(puzzle, 2)).toBeGreaterThanOrEqual(1);
  });

  it('provides Learning Mode hints for Kakuro', () => {
    const puzzle = generateKakuroPuzzle('easy', 'kakuro-hint-test');
    const hint = getKakuroHint(puzzle);
    expect(hint).not.toBeNull();
    if (hint) {
      const target = puzzle.cells[hint.cell.row][hint.cell.col] as KakuroEntryCell;
      expect(hint.value).toBe(target.solution);
      expect(hint.explanation.length).toBeGreaterThan(15);
    }
  });
});
