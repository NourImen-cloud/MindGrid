import { Coord, SudokuCell, SudokuValidationResult } from '../../types';

export function cloneGrid(grid: number[][]): number[][] {
  return grid.map((row) => [...row]);
}

export function isValidPlacement(
  grid: number[][],
  row: number,
  col: number,
  num: number
): boolean {
  for (let c = 0; c < 9; c++) {
    if (c !== col && grid[row][c] === num) return false;
  }
  for (let r = 0; r < 9; r++) {
    if (r !== row && grid[r][col] === num) return false;
  }
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;
  for (let r = boxRow; r < boxRow + 3; r++) {
    for (let c = boxCol; c < boxCol + 3; c++) {
      if ((r !== row || c !== col) && grid[r][c] === num) return false;
    }
  }
  return true;
}

export function getCandidates(grid: number[][], row: number, col: number): number[] {
  if (grid[row][col] !== 0) return [];
  const candidates: number[] = [];
  for (let num = 1; num <= 9; num++) {
    if (isValidPlacement(grid, row, col, num)) {
      candidates.push(num);
    }
  }
  return candidates;
}

export function findConflicts(grid: number[][]): Coord[] {
  const conflictSet = new Set<string>();
  const add = (r: number, c: number) => conflictSet.add(`${r},${c}`);

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const val = grid[r][c];
      if (val === 0) continue;

      // Check row
      for (let c2 = c + 1; c2 < 9; c2++) {
        if (grid[r][c2] === val) {
          add(r, c);
          add(r, c2);
        }
      }
      // Check col
      for (let r2 = r + 1; r2 < 9; r2++) {
        if (grid[r2][c] === val) {
          add(r, c);
          add(r2, c);
        }
      }
      // Check box
      const boxRow = Math.floor(r / 3) * 3;
      const boxCol = Math.floor(c / 3) * 3;
      for (let br = boxRow; br < boxRow + 3; br++) {
        for (let bc = boxCol; bc < boxCol + 3; bc++) {
          if ((br !== r || bc !== c) && grid[br][bc] === val) {
            add(r, c);
            add(br, bc);
          }
        }
      }
    }
  }

  return Array.from(conflictSet).map((key) => {
    const [row, col] = key.split(',').map(Number);
    return { row, col };
  });
}

export function validateSudokuBoard(cells: SudokuCell[][]): SudokuValidationResult {
  const grid = cells.map((row) => row.map((cell) => cell.value ?? 0));
  const conflicts = findConflicts(grid);
  const incorrectCells: Coord[] = [];
  let filledCount = 0;

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = cells[r][c];
      if (cell.value !== null && cell.value !== 0) {
        filledCount++;
        if (cell.value !== cell.solution) {
          incorrectCells.push({ row: r, col: c });
        }
      }
    }
  }

  const isValid = conflicts.length === 0;
  const isComplete = filledCount === 81 && isValid && incorrectCells.length === 0;

  return {
    isValid,
    isComplete,
    conflicts,
    incorrectCells,
  };
}
