import {
  Coord,
  KakuroCell,
  KakuroEntryCell,
  KakuroPuzzle,
  KakuroRun,
  KakuroValidationResult,
} from '../../types';

/**
 * Returns all unique sorted combinations of `length` distinct digits (1-9)
 * that sum to `targetSum`.
 */
export function getSumCombinations(targetSum: number, length: number): number[][] {
  const results: number[][] = [];

  function backtrack(start: number, remainingCount: number, remainingSum: number, current: number[]) {
    if (remainingCount === 0) {
      if (remainingSum === 0) results.push([...current]);
      return;
    }
    // Prune min/max possible sums
    const minPossible = (remainingCount * (2 * start + remainingCount - 1)) / 2;
    const maxPossible = (remainingCount * (19 - remainingCount)) / 2;
    if (remainingSum < minPossible || remainingSum > maxPossible) return;

    for (let d = start; d <= 9; d++) {
      if (d > remainingSum) break;
      current.push(d);
      backtrack(d + 1, remainingCount - 1, remainingSum - d, current);
      current.pop();
    }
  }

  backtrack(1, length, targetSum, []);
  return results;
}

export function extractRunsFromCells(cells: KakuroCell[][]): KakuroRun[] {
  const rows = cells.length;
  const cols = cells[0]?.length ?? 0;
  const runs: KakuroRun[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = cells[r][c];
      if (cell.type !== 'block') continue;

      if (cell.rightSum !== undefined) {
        const runCells: Coord[] = [];
        let cc = c + 1;
        while (cc < cols && cells[r][cc].type === 'entry') {
          runCells.push({ row: r, col: cc });
          cc++;
        }
        if (runCells.length > 0) {
          runs.push({
            id: `across-${r}-${c}`,
            direction: 'across',
            clueCell: { row: r, col: c },
            targetSum: cell.rightSum,
            cells: runCells,
          });
        }
      }

      if (cell.downSum !== undefined) {
        const runCells: Coord[] = [];
        let rr = r + 1;
        while (rr < rows && cells[rr][c].type === 'entry') {
          runCells.push({ row: rr, col: c });
          rr++;
        }
        if (runCells.length > 0) {
          runs.push({
            id: `down-${r}-${c}`,
            direction: 'down',
            clueCell: { row: r, col: c },
            targetSum: cell.downSum,
            cells: runCells,
          });
        }
      }
    }
  }

  return runs;
}

export function getKakuroCandidates(
  puzzle: KakuroPuzzle,
  row: number,
  col: number
): number[] {
  const target = puzzle.cells[row][col];
  if (target.type !== 'entry' || target.value !== null) return [];

  const cellRuns = puzzle.runs.filter((run) =>
    run.cells.some((c) => c.row === row && c.col === col)
  );

  const candidates: number[] = [];
  for (let d = 1; d <= 9; d++) {
    let ok = true;
    for (const run of cellRuns) {
      let sum = d;
      let emptyCount = 0;
      const used = new Set<number>([d]);

      for (const coord of run.cells) {
        if (coord.row === row && coord.col === col) continue;
        const entry = puzzle.cells[coord.row][coord.col] as KakuroEntryCell;
        if (entry.value === null) {
          emptyCount++;
        } else {
          if (used.has(entry.value)) {
            ok = false;
            break;
          }
          used.add(entry.value);
          sum += entry.value;
        }
      }
      if (!ok) break;
      if (sum > run.targetSum) {
        ok = false;
        break;
      }
      if (emptyCount === 0 && sum !== run.targetSum) {
        ok = false;
        break;
      }
      // Check if remaining empty cells can even reach targetSum with unused digits
      if (emptyCount > 0) {
        const remaining = run.targetSum - sum;
        const availableDigits: number[] = [];
        for (let k = 1; k <= 9; k++) {
          if (!used.has(k)) availableDigits.push(k);
        }
        if (availableDigits.length < emptyCount) {
          ok = false;
          break;
        }
        const minRem = availableDigits.slice(0, emptyCount).reduce((a, b) => a + b, 0);
        const maxRem = availableDigits.slice(-emptyCount).reduce((a, b) => a + b, 0);
        if (remaining < minRem || remaining > maxRem) {
          ok = false;
          break;
        }
      }
    }
    if (ok) candidates.push(d);
  }

  return candidates;
}

export function validateKakuroBoard(puzzle: KakuroPuzzle): KakuroValidationResult {
  const conflictSet = new Set<string>();
  const incorrectCells: Coord[] = [];
  const invalidRuns: string[] = [];
  let totalEntries = 0;
  let filledEntries = 0;

  for (let r = 0; r < puzzle.rows; r++) {
    for (let c = 0; c < puzzle.cols; c++) {
      const cell = puzzle.cells[r][c];
      if (cell.type === 'entry') {
        totalEntries++;
        if (cell.value !== null) {
          filledEntries++;
          if (cell.value !== cell.solution) {
            incorrectCells.push({ row: r, col: c });
          }
        }
      }
    }
  }

  for (const run of puzzle.runs) {
    const seen = new Map<number, Coord[]>();
    let sum = 0;
    let allFilled = true;

    for (const coord of run.cells) {
      const cell = puzzle.cells[coord.row][coord.col];
      if (cell.type !== 'entry') continue;
      if (cell.value === null) {
        allFilled = false;
      } else {
        sum += cell.value;
        const prev = seen.get(cell.value) ?? [];
        prev.push(coord);
        seen.set(cell.value, prev);
      }
    }

    let runHasIssue = false;
    for (const coords of seen.values()) {
      if (coords.length > 1) {
        runHasIssue = true;
        coords.forEach((p) => conflictSet.add(`${p.row},${p.col}`));
      }
    }

    if (sum > run.targetSum || (allFilled && sum !== run.targetSum)) {
      runHasIssue = true;
      run.cells.forEach((p) => {
        const cell = puzzle.cells[p.row][p.col];
        if (cell.type === 'entry' && cell.value !== null) {
          conflictSet.add(`${p.row},${p.col}`);
        }
      });
    }

    if (runHasIssue) {
      invalidRuns.push(run.id);
    }
  }

  const conflicts = Array.from(conflictSet).map((key) => {
    const [row, col] = key.split(',').map(Number);
    return { row, col };
  });

  const isValid = conflicts.length === 0 && invalidRuns.length === 0;
  const isComplete = filledEntries === totalEntries && isValid;

  return {
    isValid,
    isComplete,
    conflicts,
    incorrectCells,
    invalidRuns,
  };
}
