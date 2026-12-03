import React from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { Coord, KakuroPuzzle } from '../../types';
import { useTheme } from '../../hooks/useTheme';
import { useMindGridStore } from '../../store/useMindGridStore';

interface KakuroBoardProps {
  puzzle: KakuroPuzzle;
  selected: Coord | null;
  conflicts: Coord[];
  incorrectCells: Coord[];
  hintHighlightCells?: Coord[];
  headerLabel?: string;
  onSelectCell: (coord: Coord) => void;
}

export function KakuroBoard({
  puzzle,
  selected,
  conflicts,
  incorrectCells,
  hintHighlightCells = [],
  headerLabel = 'Kakuro',
  onSelectCell,
}: KakuroBoardProps) {
  const palette = useTheme();
  const { width } = useWindowDimensions();
  const settings = useMindGridStore((s) => s.settings);

  const maxDim = Math.max(puzzle.rows, puzzle.cols);
  const isWide = width >= 820;
  const availableForBoard = isWide
    ? Math.min(390, width - 480)
    : Math.min(310, width - 140);
  const cellSize = Math.max(28, Math.floor((availableForBoard - 20) / maxDim));

  const conflictKeys = new Set(conflicts.map((c) => `${c.row},${c.col}`));
  const incorrectKeys = new Set(incorrectCells.map((c) => `${c.row},${c.col}`));
  const hintKeys = new Set(hintHighlightCells.map((c) => `${c.row},${c.col}`));

  let totalEntries = 0;
  let filledEntries = 0;
  for (const row of puzzle.cells) {
    for (const c of row) {
      if (c.type === 'entry') {
        totalEntries++;
        if (c.value !== null) filledEntries++;
      }
    }
  }

  return (
    <View
      style={[
        styles.outerFrame,
        {
          backgroundColor: palette.gridBorder,
          borderColor: palette.gridLine,
        },
      ]}
    >
      <View style={styles.boardHeader}>
        <Text style={styles.boardTitle}>{headerLabel}</Text>
        <Text style={styles.boardCount}>
          {filledEntries}/{totalEntries}
        </Text>
      </View>

      <View style={styles.grid}>
        {puzzle.cells.map((row, r) => (
          <View key={r} style={styles.row}>
            {row.map((cell, c) => {
              const key = `${r},${c}`;

              if (cell.type === 'block') {
                const hasClue = cell.downSum !== undefined || cell.rightSum !== undefined;
                return (
                  <View
                    key={c}
                    style={[
                      styles.tile,
                      {
                        width: cellSize,
                        height: cellSize,
                        backgroundColor: palette.blockBg,
                      },
                    ]}
                  >
                    {hasClue && (
                      <>
                        <Svg
                          width={cellSize}
                          height={cellSize}
                          style={StyleSheet.absoluteFill}
                        >
                          <Line
                            x1="2"
                            y1="2"
                            x2={String(cellSize - 2)}
                            y2={String(cellSize - 2)}
                            stroke="#F7F5EE"
                            strokeWidth="1.2"
                            strokeOpacity="0.4"
                          />
                        </Svg>
                        {cell.rightSum !== undefined && (
                          <Text
                            style={[
                              styles.rightSum,
                              {
                                color: palette.blockText,
                                fontSize: Math.max(9, Math.round(cellSize * 0.27)),
                              },
                            ]}
                          >
                            {cell.rightSum}
                          </Text>
                        )}
                        {cell.downSum !== undefined && (
                          <Text
                            style={[
                              styles.downSum,
                              {
                                color: palette.blockText,
                                fontSize: Math.max(9, Math.round(cellSize * 0.27)),
                              },
                            ]}
                          >
                            {cell.downSum}
                          </Text>
                        )}
                      </>
                    )}
                  </View>
                );
              }

              const isSelected = selected?.row === r && selected?.col === c;
              const isHint = hintKeys.has(key);
              const isError =
                conflictKeys.has(key) ||
                (settings.autoCheckMistakes && incorrectKeys.has(key));

              let bg = palette.cellBg;
              if (isHint) bg = palette.cellHint;
              if (isSelected) bg = palette.cellSelected;
              if (isError) bg = palette.cellError;

              return (
                <Pressable
                  key={c}
                  onPress={() => onSelectCell({ row: r, col: c })}
                  style={[
                    styles.tile,
                    {
                      width: cellSize,
                      height: cellSize,
                      backgroundColor: bg,
                    },
                  ]}
                >
                  {cell.value !== null ? (
                    <Text
                      style={[
                        styles.entryValue,
                        {
                          color: isError ? palette.cellErrorText : palette.text,
                          fontSize: Math.round(cellSize * 0.5),
                        },
                      ]}
                    >
                      {cell.value}
                    </Text>
                  ) : cell.notes.length > 0 ? (
                    <View style={styles.notesGrid}>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                        <View key={n} style={styles.noteSlot}>
                          <Text
                            style={[
                              styles.noteText,
                              {
                                color: palette.textMuted,
                                fontSize: Math.max(7, Math.round(cellSize * 0.22)),
                              },
                            ]}
                          >
                            {cell.notes.includes(n) ? n : ''}
                          </Text>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerFrame: {
    borderRadius: 16,
    borderWidth: 3,
    padding: 10,
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  boardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
    paddingBottom: 8,
  },
  boardTitle: {
    color: '#F7F5EE',
    fontSize: 15,
    fontWeight: '800',
  },
  boardCount: {
    color: '#F7F5EE',
    fontSize: 15,
    fontWeight: '800',
  },
  grid: {
    gap: 2,
  },
  row: {
    flexDirection: 'row',
    gap: 2,
  },
  tile: {
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  rightSum: {
    position: 'absolute',
    top: 3,
    right: 5,
    fontWeight: '800',
  },
  downSum: {
    position: 'absolute',
    bottom: 3,
    left: 5,
    fontWeight: '800',
  },
  entryValue: {
    fontWeight: '900',
  },
  notesGrid: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 1,
  },
  noteSlot: {
    width: '33.33%',
    height: '33.33%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteText: {
    fontWeight: '700',
  },
});
