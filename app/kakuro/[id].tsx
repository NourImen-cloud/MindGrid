import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { KakuroBoard } from '../../src/components/kakuro/KakuroBoard';
import { NumberPad } from '../../src/components/sudoku/NumberPad';
import { CozyCornerPanel } from '../../src/components/ui/CozyCornerPanel';
import { CozyTopBar } from '../../src/components/ui/CozyTopBar';
import { GraphPaperBackground } from '../../src/components/ui/GraphPaperBackground';
import { LearningHintModal } from '../../src/components/ui/LearningHintModal';
import { VictoryModal } from '../../src/components/ui/VictoryModal';
import { generateKakuroPuzzle } from '../../src/engines/kakuro/generator';
import { getKakuroHint } from '../../src/engines/kakuro/solver';
import { validateKakuroBoard } from '../../src/engines/kakuro/validator';
import { useFeedback } from '../../src/hooks/useFeedback';
import { useTheme } from '../../src/hooks/useTheme';
import { useGameTimer } from '../../src/hooks/useTimer';
import { useMindGridStore } from '../../src/store/useMindGridStore';
import {
  Achievement,
  Coord,
  Difficulty,
  KakuroCell,
  KakuroEntryCell,
  KakuroHint,
  KakuroPuzzle,
} from '../../src/types';

function cloneKakuroPuzzle(puzzle: KakuroPuzzle): KakuroPuzzle {
  return {
    ...puzzle,
    cells: puzzle.cells.map((row) =>
      row.map((cell): KakuroCell =>
        cell.type === 'block' ? { ...cell } : { ...cell, notes: [...cell.notes] }
      )
    ),
  };
}

export default function KakuroScreen() {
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
  const seed = params.id ?? `kakuro-${Date.now()}`;

  const recordPuzzleCompletion = useMindGridStore((s) => s.recordPuzzleCompletion);
  const { tapLight, tapSuccess, tapError } = useFeedback();

  const [puzzleSeed, setPuzzleSeed] = useState(seed);
  const [puzzle, setPuzzle] = useState<KakuroPuzzle | null>(null);
  const [undoStack, setUndoStack] = useState<KakuroPuzzle[]>([]);
  const [redoStack, setRedoStack] = useState<KakuroPuzzle[]>([]);
  const [selected, setSelected] = useState<Coord | null>(null);
  const [notesMode, setNotesMode] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [activeHint, setActiveHint] = useState<KakuroHint | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [completedInfo, setCompletedInfo] = useState<{
    xpEarned: number;
    leveledUp: boolean;
    newLevel: number;
    newAchievements: Achievement[];
  } | null>(null);

  const timer = useGameTimer(puzzle !== null && completedInfo === null);

  const initPuzzle = useCallback(
    (nextSeed: string) => {
      const generated = generateKakuroPuzzle(difficulty, nextSeed);
      setPuzzle(generated);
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
    if (!puzzle) {
      return {
        isValid: true,
        isComplete: false,
        conflicts: [],
        incorrectCells: [],
        invalidRuns: [],
      };
    }
    return validateKakuroBoard(puzzle);
  }, [puzzle]);

  const commitPuzzle = (next: KakuroPuzzle) => {
    if (!puzzle) return;
    setUndoStack((prev) => [...prev.slice(-39), cloneKakuroPuzzle(puzzle)]);
    setRedoStack([]);
    setPuzzle(next);
    setStatusMessage(null);

    const res = validateKakuroBoard(next);
    if (res.isComplete) {
      tapSuccess();
      const result = recordPuzzleCompletion({
        gameType: 'kakuro',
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
    if (!puzzle || !selected || completedInfo) return;
    const cell = puzzle.cells[selected.row][selected.col];
    if (cell.type !== 'entry') return;

    const next = cloneKakuroPuzzle(puzzle);
    const entry = next.cells[selected.row][selected.col] as KakuroEntryCell;

    if (notesMode) {
      tapLight();
      if (entry.value !== null) entry.value = null;
      if (entry.notes.includes(num)) {
        entry.notes = entry.notes.filter((n) => n !== num);
      } else {
        entry.notes = [...entry.notes, num].sort((a, b) => a - b);
      }
      commitPuzzle(next);
      return;
    }

    entry.value = entry.value === num ? null : num;
    entry.notes = [];

    if (entry.value !== null && entry.value !== entry.solution) {
      setMistakes((m) => m + 1);
      tapError();
    } else {
      tapLight();
    }

    commitPuzzle(next);
  };

  const handleErase = () => {
    if (!puzzle || !selected || completedInfo) return;
    const cell = puzzle.cells[selected.row][selected.col];
    if (cell.type !== 'entry' || (cell.value === null && cell.notes.length === 0)) {
      return;
    }
    tapLight();
    const next = cloneKakuroPuzzle(puzzle);
    const entry = next.cells[selected.row][selected.col] as KakuroEntryCell;
    entry.value = null;
    entry.notes = [];
    commitPuzzle(next);
  };

  const handleUndo = () => {
    if (!puzzle || undoStack.length === 0 || completedInfo) return;
    tapLight();
    const prev = undoStack[undoStack.length - 1];
    setRedoStack((r) => [...r, cloneKakuroPuzzle(puzzle)]);
    setUndoStack((u) => u.slice(0, -1));
    setPuzzle(prev);
  };

  const handleRedo = () => {
    if (!puzzle || redoStack.length === 0 || completedInfo) return;
    tapLight();
    const next = redoStack[redoStack.length - 1];
    setUndoStack((u) => [...u, cloneKakuroPuzzle(puzzle)]);
    setRedoStack((r) => r.slice(0, -1));
    setPuzzle(next);
  };

  const handleHint = () => {
    if (!puzzle || completedInfo) return;
    const hint = getKakuroHint(puzzle);
    if (hint) {
      setHintsUsed((h) => h + 1);
      setSelected(hint.cell);
      setActiveHint(hint);
    }
  };

  const handleApplyHint = () => {
    if (!puzzle || !activeHint) return;
    const next = cloneKakuroPuzzle(puzzle);
    const cell = next.cells[activeHint.cell.row][activeHint.cell.col];
    if (cell.type === 'entry') {
      cell.value = activeHint.value;
      cell.notes = [];
      commitPuzzle(next);
    }
    setActiveHint(null);
  };

  const handleCheck = () => {
    if (validation.incorrectCells.length === 0 && validation.conflicts.length === 0) {
      setStatusMessage('No sum conflicts or mistakes detected!');
      tapSuccess();
    } else {
      setStatusMessage(
        `Check highlighted cells: ${validation.conflicts.length} conflict(s), ${validation.incorrectCells.length} incorrect.`
      );
      tapError();
    }
  };

  const diffLabel = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
  const puzzleTag = `${isDaily ? 'Daily ' : ''}Kakuro • ${diffLabel}`;

  return (
    <GraphPaperBackground>
      <CozyTopBar
        title="New Game"
        onNewGame={() => setPuzzleSeed(`kakuro-${Date.now()}`)}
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
            {puzzle && (
              <KakuroBoard
                puzzle={puzzle}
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
        combinations={activeHint?.possibleCombinations}
        onApply={handleApplyHint}
        onClose={() => setActiveHint(null)}
      />

      <VictoryModal
        visible={completedInfo !== null}
        gameTitle={`Kakuro • ${diffLabel}`}
        elapsedSeconds={timer.seconds}
        mistakes={mistakes}
        xpEarned={completedInfo?.xpEarned ?? 0}
        leveledUp={completedInfo?.leveledUp ?? false}
        newLevel={completedInfo?.newLevel ?? 1}
        newAchievements={completedInfo?.newAchievements ?? []}
        onPlayAgain={() => setPuzzleSeed(`kakuro-${Date.now()}`)}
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
