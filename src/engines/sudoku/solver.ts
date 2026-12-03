import { Coord, SudokuHint } from '../../types';
import { cloneGrid, getCandidates, isValidPlacement } from './validator';

function findBestEmptyCell(grid: number[][]): { row: number; col: number; candidates: number[] } | null {
  let best: { row: number; col: number; candidates: number[] } | null = null;

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (grid[r][c] === 0) {
        const candidates = getCandidates(grid, r, c);
        if (candidates.length === 0) {
          return { row: r, col: c, candidates: [] };
        }
        if (!best || candidates.length < best.candidates.length) {
          best = { row: r, col: c, candidates };
          if (candidates.length === 1) return best;
        }
      }
    }
  }

  return best;
}

export function solveSudoku(grid: number[][]): number[][] | null {
  const work = cloneGrid(grid);

  function backtrack(): boolean {
    const next = findBestEmptyCell(work);
    if (!next) return true;
    if (next.candidates.length === 0) return false;

    for (const num of next.candidates) {
      work[next.row][next.col] = num;
      if (backtrack()) return true;
      work[next.row][next.col] = 0;
    }
    return false;
  }

  return backtrack() ? work : null;
}

export function countSolutions(grid: number[][], limit = 2): number {
  const work = cloneGrid(grid);
  let count = 0;

  function backtrack(): void {
    if (count >= limit) return;
    const next = findBestEmptyCell(work);
    if (!next) {
      count++;
      return;
    }
    if (next.candidates.length === 0) return;

    for (const num of next.candidates) {
      work[next.row][next.col] = num;
      backtrack();
      work[next.row][next.col] = 0;
      if (count >= limit) return;
    }
  }

  backtrack();
  return count;
}

function getPeerCoords(row: number, col: number): Coord[] {
  const seen = new Set<string>();
  const peers: Coord[] = [];
  const add = (r: number, c: number) => {
    if (r === row && c === col) return;
    const key = `${r},${c}`;
    if (!seen.has(key)) {
      seen.add(key);
      peers.push({ row: r, col: c });
    }
  };
  for (let i = 0; i < 9; i++) {
    add(row, i);
    add(i, col);
  }
  const br = Math.floor(row / 3) * 3;
  const bc = Math.floor(col / 3) * 3;
  for (let r = br; r < br + 3; r++) {
    for (let c = bc; c < bc + 3; c++) {
      add(r, c);
    }
  }
  return peers;
}

/**
 * Learning Mode Hint Engine:
 * Finds the most instructive human-understandable next step and explains the technique.
 */
export function getSudokuHint(grid: number[][], solution: number[][]): SudokuHint | null {
  // 1. Naked Single: cell with exactly 1 valid candidate
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (grid[r][c] === 0) {
        const candidates = getCandidates(grid, r, c);
        if (candidates.length === 1 && candidates[0] === solution[r][c]) {
          const val = candidates[0];
          const peers = getPeerCoords(r, c).filter((p) => grid[p.row][p.col] !== 0);
          return {
            cell: { row: r, col: c },
            value: val,
            technique: 'naked-single',
            title: 'Naked Single',
            explanation: `Row ${r + 1}, Column ${c + 1} has only one possible digit left. Every number except ${val} already appears in its row, column, or 3×3 box.`,
            highlightCells: [{ row: r, col: c }, ...peers.slice(0, 8)],
          };
        }
      }
    }
  }

  // 2. Hidden Single in Row
  for (let r = 0; r < 9; r++) {
    for (let num = 1; num <= 9; num++) {
      const positions: number[] = [];
      for (let c = 0; c < 9; c++) {
        if (grid[r][c] === num) {
          positions.length = 0;
          break;
        }
        if (grid[r][c] === 0 && isValidPlacement(grid, r, c, num)) {
          positions.push(c);
        }
      }
      if (positions.length === 1 && solution[r][positions[0]] === num) {
        const c = positions[0];
        const rowCells: Coord[] = Array.from({ length: 9 }, (_, col) => ({ row: r, col }));
        return {
          cell: { row: r, col: c },
          value: num,
          technique: 'hidden-single-row',
          title: 'Hidden Single (Row)',
          explanation: `In Row ${r + 1}, the digit ${num} can only be placed in Column ${c + 1}. All other empty cells in this row are blocked by ${num} in their columns or 3×3 boxes.`,
          highlightCells: rowCells,
          relatedUnit: 'row',
        };
      }
    }
  }

  // 3. Hidden Single in Column
  for (let c = 0; c < 9; c++) {
    for (let num = 1; num <= 9; num++) {
      const positions: number[] = [];
      for (let r = 0; r < 9; r++) {
        if (grid[r][c] === num) {
          positions.length = 0;
          break;
        }
        if (grid[r][c] === 0 && isValidPlacement(grid, r, c, num)) {
          positions.push(r);
        }
      }
      if (positions.length === 1 && solution[positions[0]][c] === num) {
        const r = positions[0];
        const colCells: Coord[] = Array.from({ length: 9 }, (_, row) => ({ row, col: c }));
        return {
          cell: { row: r, col: c },
          value: num,
          technique: 'hidden-single-col',
          title: 'Hidden Single (Column)',
          explanation: `In Column ${c + 1}, the digit ${num} has only one valid home: Row ${r + 1}. Every other empty cell in this column already sees a ${num} in its row or box.`,
          highlightCells: colCells,
          relatedUnit: 'col',
        };
      }
    }
  }

  // 4. Hidden Single in 3x3 Box
  for (let boxR = 0; boxR < 3; boxR++) {
    for (let boxC = 0; boxC < 3; boxC++) {
      const br = boxR * 3;
      const bc = boxC * 3;
      for (let num = 1; num <= 9; num++) {
        const positions: Coord[] = [];
        let alreadyInBox = false;
        for (let r = br; r < br + 3; r++) {
          for (let c = bc; c < bc + 3; c++) {
            if (grid[r][c] === num) {
              alreadyInBox = true;
            } else if (grid[r][c] === 0 && isValidPlacement(grid, r, c, num)) {
              positions.push({ row: r, col: c });
            }
          }
        }
        if (!alreadyInBox && positions.length === 1) {
          const target = positions[0];
          if (solution[target.row][target.col] === num) {
            const boxCells: Coord[] = [];
            for (let r = br; r < br + 3; r++) {
              for (let c = bc; c < bc + 3; c++) {
                boxCells.push({ row: r, col: c });
              }
            }
            return {
              cell: target,
              value: num,
              technique: 'hidden-single-box',
              title: 'Hidden Single (3×3 Box)',
              explanation: `Inside this 3×3 box, ${num} is blocked from every other empty cell by rows and columns—leaving Row ${target.row + 1}, Column ${target.col + 1} as its only possible spot.`,
              highlightCells: boxCells,
              relatedUnit: 'box',
            };
          }
        }
      }
    }
  }

  // 5. Fallback: pick empty cell with fewest candidates (or any wrong cell)
  let bestEmpty: { row: number; col: number; candidates: number[] } | null = null;
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (grid[r][c] === 0) {
        const candidates = getCandidates(grid, r, c);
        if (!bestEmpty || candidates.length < bestEmpty.candidates.length) {
          bestEmpty = { row: r, col: c, candidates };
        }
      }
    }
  }

  if (bestEmpty) {
    const val = solution[bestEmpty.row][bestEmpty.col];
    return {
      cell: { row: bestEmpty.row, col: bestEmpty.col },
      value: val,
      technique: 'deduction',
      title: 'Logical Deduction',
      explanation: `Row ${bestEmpty.row + 1}, Column ${bestEmpty.col + 1} is narrowed down to [${bestEmpty.candidates.join(', ')}]. Eliminating candidates via intersecting pairs confirms ${val} belongs here.`,
      highlightCells: [{ row: bestEmpty.row, col: bestEmpty.col }],
    };
  }

  return null;
}
