import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { NumberPad } from '../../src/components/sudoku/NumberPad';
import { SudokuBoard } from '../../src/components/sudoku/SudokuBoard';
import { CozyCornerPanel } from '../../src/components/ui/CozyCornerPanel';
import { CozyTopBar } from '../../src/components/ui/CozyTopBar';
import { GraphPaperBackground } from '../../src/components/ui/GraphPaperBackground';
import { LearningHintModal } from '../../src/components/ui/LearningHintModal';
import { VictoryModal } from '../../src/components/ui/VictoryModal';
import { generateSudokuPuzzle } from '../../src/engines/sudoku/generator';
import { getSudokuHint } from '../../src/engines/sudoku/solver';
import { validateSudokuBoard } from '../../src/engines/sudoku/validator';
import { useFeedback } from '../../src/hooks/useFeedback';
import { useTheme } from '../../src/hooks/useTheme';
import { useGameTimer } from '../../src/hooks/useTimer';
import { useMindGridStore } from '../../src/store/useMindGridStore';
import { Achievement, Coord, Difficulty, SudokuCell, SudokuHint } from '../../src/types';

function cloneCells(cells: SudokuCell[][]): SudokuCell[][] {
  return cells.map((r) => r.map((c) => ({ ...c, notes: [...c.notes] })));
}

export default function SudokuScreen() {
  const palette = useTheme();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= 820;

  const params = useLocalSearchParams<{
    id?: string;
    difficulty?: Difficulty;
    daily?: string;
    date?: string;
  }>();

  const difficulty: Difficulty =
    params.difficulty && ['easy', 'medium', 'hard', 'expert'].includes(params.difficulty)
      ? params.difficulty
      : 'easy';
  const isDaily = params.daily === '1';
  const seed = params.id ?? `cozy-${new Date().toISOString().slice(0, 10)}`;

  const settings = useMindGridStore((s) => s.settings);
  const recordPuzzleCompletion = useMindGridStore((s) => s.recordPuzzleCompletion);
  const { tapLight, tapSuccess, tapError } = useFeedback();

  const [puzzleSeed, setPuzzleSeed] = useState(seed);
  const [cells, setCells] = useState<SudokuCell[][]>([]);
  const [undoStack, setUndoStack] = useState<SudokuCell[][][]>([]);
  const [redoStack, setRedoStack] = useState<SudokuCell[][][]>([]);
  const [selected, setSelected] = useState<Coord | null>(null);
  const [notesMode, setNotesMode] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [activeHint, setActiveHint] = useState<SudokuHint | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [completedInfo, setCompletedInfo] = useState<{
    xpEarned: number;
    leveledUp: boolean;
    newLevel: number;
    newAchievements: Achievement[];
  } | null>(null);

  const timer = useGameTimer(cells.length > 0 && completedInfo === null);

  const initPuzzle = useCallback(
    (nextSeed: string) => {
      const generated = generateSudokuPuzzle(difficulty, nextSeed);
      const initial: SudokuCell[][] = generated.grid.map((row, r) =>
        row.map((val, c) => ({
          row: r,
          col: c,
          value: val === 0 ? null : val,
          solution: generated.solution[r][c],
          given: val !== 0,
          notes: [],
        }))
      );
      setCells(initial);
      setUndoStack([]);
      setRedoStack([]);
      setSelected(null);
      setMistakes(0);
      setHintsUsed(0);
      setActiveHint(null);
      setStatusMessage(null);
      setCompletedInfo(null);
      timer.reset();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [difficulty]
  );

  useEffect(() => {
    initPuzzle(puzzleSeed);
  }, [puzzleSeed, initPuzzle]);

  const validation = useMemo(() => {
    if (cells.length === 0) {
      return { isValid: true, isComplete: false, conflicts: [], incorrectCells: [] };
    }
    return validateSudokuBoard(cells);
  }, [cells]);

  const remainingCounts = useMemo(() => {
    const counts: Record<number, number> = {
      1: 9, 2: 9, 3: 9, 4: 9, 5: 9, 6: 9, 7: 9, 8: 9, 9: 9,
    };
    for (const row of cells) {
      for (const cell of row) {
        if (cell.value !== null && cell.value >= 1 && cell.value <= 9) {
          counts[cell.value] = Math.max(0, counts[cell.value] - 1);
        }
      }
    }
    return counts;
  }, [cells]);

  const commitCells = (nextCells: SudokuCell[][]) => {
    setUndoStack((prev) => [...prev.slice(-39), cloneCells(cells)]);
    setRedoStack([]);
    setCells(nextCells);
    setStatusMessage(null);

    const res = validateSudokuBoard(nextCells);
    if (res.isComplete) {
      tapSuccess();
      const result = recordPuzzleCompletion({
        gameType: 'sudoku',
        difficulty,
        elapsedSeconds: timer.seconds,
        mistakes,
        hintsUsed,
        isDaily,
        dailyDate: params.date,
      });
      setCompletedInfo(result);
    }
  };

  const handleNumberPress = (num: number) => {
    if (!selected || completedInfo) return;
    const target = cells[selected.row][selected.col];
    if (target.given) return;

    const next = cloneCells(cells);
    const cell = next[selected.row][selected.col];

    if (notesMode) {
      tapLight();
      if (cell.value !== null) cell.value = null;
      if (cell.notes.includes(num)) {
        cell.notes = cell.notes.filter((n) => n !== num);
      } else {
        cell.notes = [...cell.notes, num].sort((a, b) => a - b);
      }
      commitCells(next);
      return;
    }

    cell.value = cell.value === num ? null : num;
    cell.notes = [];

    if (cell.value !== null && cell.value !== cell.solution) {
      setMistakes((m) => m + 1);
      tapError();
    } else {
      tapLight();
      if (cell.value !== null && settings.autoRemoveNotes) {
        for (let i = 0; i < 9; i++) {
          next[selected.row][i].notes = next[selected.row][i].notes.filter((n) => n !== num);
          next[i][selected.col].notes = next[i][selected.col].notes.filter((n) => n !== num);
        }
        const br = Math.floor(selected.row / 3) * 3;
        const bc = Math.floor(selected.col / 3) * 3;
        for (let r = br; r < br + 3; r++) {
          for (let c = bc; c < bc + 3; c++) {
            next[r][c].notes = next[r][c].notes.filter((n) => n !== num);
          }
        }
      }
    }

    commitCells(next);
  };

  const handleErase = () => {
    if (!selected || completedInfo) return;
    const target = cells[selected.row][selected.col];
    if (target.given || (target.value === null && target.notes.length === 0)) return;
    tapLight();
    const next = cloneCells(cells);
    next[selected.row][selected.col].value = null;
    next[selected.row][selected.col].notes = [];
    commitCells(next);
  };

  const handleUndo = () => {
    if (undoStack.length === 0 || completedInfo) return;
    tapLight();
    const prev = undoStack[undoStack.length - 1];
    setRedoStack((r) => [...r, cloneCells(cells)]);
    setUndoStack((u) => u.slice(0, -1));
    setCells(prev);
  };

  const handleRedo = () => {
    if (redoStack.length === 0 || completedInfo) return;
    tapLight();
    const next = redoStack[redoStack.length - 1];
    setUndoStack((u) => [...u, cloneCells(cells)]);
    setRedoStack((r) => r.slice(0, -1));
    setCells(next);
  };

  const handleHint = () => {
    if (cells.length === 0 || completedInfo) return;
    const grid = cells.map((r) => r.map((c) => c.value ?? 0));
    const solution = cells.map((r) => r.map((c) => c.solution));
    const hint = getSudokuHint(grid, solution);
    if (hint) {
      setHintsUsed((h) => h + 1);
      setSelected(hint.cell);
      setActiveHint(hint);
    }
  };

  const handleApplyHint = () => {
    if (!activeHint) return;
    const next = cloneCells(cells);
    const cell = next[activeHint.cell.row][activeHint.cell.col];
    if (!cell.given) {
      cell.value = activeHint.value;
      cell.notes = [];
      commitCells(next);
    }
    setActiveHint(null);
  };

  const handleCheck = () => {
    if (validation.incorrectCells.length === 0 && validation.conflicts.length === 0) {
      setStatusMessage('Everything looks great so far!');
      tapSuccess();
    } else {
      setStatusMessage(
        `Found ${validation.incorrectCells.length} cell(s) to double-check.`
      );
      tapError();
    }
  };

  const diffLabel = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
  const puzzleTag = `${isDaily ? 'Daily ' : ''}${diffLabel} #0212`;

  return (
    <GraphPaperBackground>
      <CozyTopBar
        title="New Game"
        onNewGame={() => setPuzzleSeed(`sudoku-${Date.now()}`)}
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        {!isWide && <CozyCornerPanel compact />}

        {statusMessage && (
          <View style={[styles.statusBanner, { backgroundColor: palette.accentSoft }]}>
            <Text style={[styles.statusText, { color: palette.text }]}>
              {statusMessage}
            </Text>
          </View>
        )}

        <View style={[styles.stage, isWide ? styles.stageWide : styles.stageNarrow]}>
          {isWide && <CozyCornerPanel />}

          <View style={styles.boardAndPad}>
            {cells.length > 0 && (
              <SudokuBoard
                cells={cells}
                selected={selected}
                conflicts={validation.conflicts}
                incorrectCells={validation.incorrectCells}
                hintHighlightCells={activeHint?.highlightCells ?? []}
                headerLabel={puzzleTag}
                onSelectCell={(coord) => {
                  tapLight();
                  setSelected(coord);
                }}
              />
            )}

            <NumberPad
              notesMode={notesMode}
              canUndo={undoStack.length > 0}
              canRedo={redoStack.length > 0}
              remainingCounts={remainingCounts}
              onNumberPress={handleNumberPress}
              onToggleNotes={() => setNotesMode((v) => !v)}
              onErase={handleErase}
              onUndo={handleUndo}
              onRedo={handleRedo}
              onHint={handleHint}
              onCheck={handleCheck}
            />
          </View>
        </View>
      </ScrollView>

      <LearningHintModal
        visible={activeHint !== null}
        title={activeHint?.title ?? ''}
        explanation={activeHint?.explanation ?? ''}
        suggestedValue={activeHint?.value}
        onApply={handleApplyHint}
        onClose={() => setActiveHint(null)}
      />

      <VictoryModal
        visible={completedInfo !== null}
        gameTitle={`Sudoku • ${diffLabel}`}
        elapsedSeconds={timer.seconds}
        mistakes={mistakes}
        xpEarned={completedInfo?.xpEarned ?? 0}
        leveledUp={completedInfo?.leveledUp ?? false}
        newLevel={completedInfo?.newLevel ?? 1}
        newAchievements={completedInfo?.newAchievements ?? []}
        onPlayAgain={() => setPuzzleSeed(`sudoku-${Date.now()}`)}
        onGoHome={() => router.replace('/(tabs)')}
      />
    </GraphPaperBackground>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  stage: {
    width: '100%',
    maxWidth: 980,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageWide: {
    flexDirection: 'row',
    gap: 28,
  },
  stageNarrow: {
    flexDirection: 'column',
    gap: 12,
  },
  boardAndPad: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statusBanner: {
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
