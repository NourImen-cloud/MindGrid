import { Coord, KakuroCell, KakuroEntryCell, KakuroHint, KakuroPuzzle } from '../../types';
import { getKakuroCandidates, getSumCombinations } from './validator';

function cloneKakuroCells(cells: KakuroCell[][]): KakuroCell[][] {
  return cells.map((row) =>
    row.map((cell) =>
      cell.type === 'block' ? { ...cell } : { ...cell, notes: [...cell.notes] }
    )
  );
}

function clonePuzzle(puzzle: KakuroPuzzle): KakuroPuzzle {
  return {
    ...puzzle,
    cells: cloneKakuroCells(puzzle.cells),
  };
}

function findBestEmptyEntry(
  puzzle: KakuroPuzzle
): { row: number; col: number; candidates: number[] } | null {
  let best: { row: number; col: number; candidates: number[] } | null = null;

  for (let r = 0; r < puzzle.rows; r++) {
    for (let c = 0; c < puzzle.cols; c++) {
      const cell = puzzle.cells[r][c];
      if (cell.type === 'entry' && cell.value === null) {
        const candidates = getKakuroCandidates(puzzle, r, c);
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

export function solveKakuro(puzzle: KakuroPuzzle): KakuroPuzzle | null {
  const work = clonePuzzle(puzzle);

  function backtrack(): boolean {
    const next = findBestEmptyEntry(work);
    if (!next) return true;
    if (next.candidates.length === 0) return false;

    const cell = work.cells[next.row][next.col] as KakuroEntryCell;
    for (const d of next.candidates) {
      cell.value = d;
      if (backtrack()) return true;
      cell.value = null;
    }
    return false;
  }

  return backtrack() ? work : null;
}

export function countKakuroSolutions(
  puzzle: KakuroPuzzle,
  limit = 2,
  maxNodes = 12000
): number {
  const work = clonePuzzle(puzzle);
  let count = 0;
  let nodes = 0;

  function backtrack(): void {
    if (count >= limit || nodes >= maxNodes) return;
    nodes++;
    const next = findBestEmptyEntry(work);
    if (!next) {
      count++;
      return;
    }
    if (next.candidates.length === 0) return;

    const cell = work.cells[next.row][next.col] as KakuroEntryCell;
    for (const d of next.candidates) {
      cell.value = d;
      backtrack();
      cell.value = null;
      if (count >= limit || nodes >= maxNodes) return;
    }
  }

  backtrack();
  return count;
}

/**
 * Learning Mode Hint Engine for Kakuro:
 * Explains human Kakuro deduction techniques instead of just giving away an answer.
 */
export function getKakuroHint(puzzle: KakuroPuzzle): KakuroHint | null {
  // 1. Last in Run: only 1 empty cell left in an across or down run
  for (const run of puzzle.runs) {
    const empties: Coord[] = [];
    let currentSum = 0;
    for (const coord of run.cells) {
      const cell = puzzle.cells[coord.row][coord.col] as KakuroEntryCell;
      if (cell.value === null) {
        empties.push(coord);
      } else {
        currentSum += cell.value;
      }
    }
    if (empties.length === 1) {
      const target = empties[0];
      const cell = puzzle.cells[target.row][target.col] as KakuroEntryCell;
      const needed = run.targetSum - currentSum;
      if (needed === cell.solution) {
        return {
          cell: target,
          value: needed,
          technique: 'last-in-run',
          title: 'Last Cell in Run',
          explanation: `This ${run.direction} run sums to ${run.targetSum}. The filled cells already add up to ${currentSum}, so the final cell must be ${run.targetSum} − ${currentSum} = ${needed}.`,
          highlightCells: [run.clueCell, ...run.cells],
        };
      }
    }
  }

  // 2. Cross-Intersection: only 1 valid candidate at the intersection of across & down runs
  for (let r = 0; r < puzzle.rows; r++) {
    for (let c = 0; c < puzzle.cols; c++) {
      const cell = puzzle.cells[r][c];
      if (cell.type === 'entry' && cell.value === null) {
        const candidates = getKakuroCandidates(puzzle, r, c);
        if (candidates.length === 1 && candidates[0] === cell.solution) {
          const across = puzzle.runs.find(
            (run) =>
              run.direction === 'across' &&
              run.cells.some((p) => p.row === r && p.col === c)
          );
          const down = puzzle.runs.find(
            (run) =>
              run.direction === 'down' &&
              run.cells.some((p) => p.row === r && p.col === c)
          );
          const highlight: Coord[] = [
            ...(across ? [across.clueCell, ...across.cells] : []),
            ...(down ? [down.clueCell, ...down.cells] : []),
          ];
          return {
            cell: { row: r, col: c },
            value: candidates[0],
            technique: 'cross-intersection',
            title: 'Cross-Sum Intersection',
            explanation: `By intersecting the across clue (${across?.targetSum ?? '?'}) and down clue (${down?.targetSum ?? '?'}), only ${candidates[0]} satisfies both sum bounds without repeating a digit.`,
            highlightCells: highlight,
          };
        }
      }
    }
  }

  // 3. Unique Sum Combination: a run with only 1 possible digit combination
  for (const run of puzzle.runs) {
    const combos = getSumCombinations(run.targetSum, run.cells.length);
    if (combos.length === 1) {
      const empty = run.cells.find(
        (p) => (puzzle.cells[p.row][p.col] as KakuroEntryCell).value === null
      );
      if (empty) {
        const entry = puzzle.cells[empty.row][empty.col] as KakuroEntryCell;
        return {
          cell: empty,
          value: entry.solution,
          technique: 'unique-sum-combination',
          title: 'Unique Sum Combination',
          explanation: `A ${run.cells.length}-cell run summing to ${run.targetSum} has only one possible digit set: {${combos[0].join(', ')}}. Cross-checking with the intersecting run places ${entry.solution} here.`,
          highlightCells: [run.clueCell, ...run.cells],
          possibleCombinations: combos,
        };
      }
    }
  }

  // 4. Fallback deduction on cell with fewest candidates
  const best = findBestEmptyEntry(puzzle);
  if (best) {
    const entry = puzzle.cells[best.row][best.col] as KakuroEntryCell;
    return {
      cell: { row: best.row, col: best.col },
      value: entry.solution,
      technique: 'deduction',
      title: 'Candidate Narrowing',
      explanation: `This cell is narrowed to [${best.candidates.join(', ')}] from its across and down sum constraints. Testing how those digits interact with neighboring cells confirms ${entry.solution}.`,
      highlightCells: [{ row: best.row, col: best.col }],
    };
  }

  return null;
}
