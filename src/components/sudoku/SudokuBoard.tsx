import React from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Coord, SudokuCell } from '../../types';
import { useTheme } from '../../hooks/useTheme';
import { useMindGridStore } from '../../store/useMindGridStore';

interface SudokuBoardProps {
  cells: SudokuCell[][];
  selected: Coord | null;
  conflicts: Coord[];
  incorrectCells: Coord[];
  hintHighlightCells?: Coord[];
  headerLabel?: string;
  onSelectCell: (coord: Coord) => void;
}

export function SudokuBoard({
  cells,
  selected,
  conflicts,
  incorrectCells,
  hintHighlightCells = [],
  headerLabel = 'Sudoku',
  onSelectCell,
}: SudokuBoardProps) {
  const palette = useTheme();
  const { width } = useWindowDimensions();
  const settings = useMindGridStore((s) => s.settings);

  const isWide = width >= 820;
  const availableForBoard = isWide
    ? Math.min(390, width - 480)
    : Math.min(310, width - 140);
  const cellSize = Math.max(24, Math.floor((availableForBoard - 24) / 9));

  const selectedValue =
    selected && cells[selected.row]?.[selected.col]?.value
      ? cells[selected.row][selected.col].value
      : null;

  const conflictKeys = new Set(conflicts.map((c) => `${c.row},${c.col}`));
  const incorrectKeys = new Set(incorrectCells.map((c) => `${c.row},${c.col}`));
  const hintKeys = new Set(hintHighlightCells.map((c) => `${c.row},${c.col}`));

  let filledCount = 0;
  for (const row of cells) {
    for (const c of row) {
      if (c.value !== null) filledCount++;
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
        <Text style={styles.boardCount}>{filledCount}/81</Text>
      </View>

      <View style={styles.grid}>
        {cells.map((row, r) => (
          <View
            key={r}
            style={[
              styles.row,
              { marginBottom: r === 2 || r === 5 ? 5 : 2 },
            ]}
          >
            {row.map((cell, c) => {
              const key = `${r},${c}`;
              const isSelected = selected?.row === r && selected?.col === c;
              const isSameBox =
                selected &&
                Math.floor(selected.row / 3) === Math.floor(r / 3) &&
                Math.floor(selected.col / 3) === Math.floor(c / 3);
              const isPeer =
                settings.highlightPeerCells &&
                selected &&
                !isSelected &&
                (selected.row === r || selected.col === c || isSameBox);
              const isSameNum =
                settings.highlightSameNumbers &&
                selectedValue !== null &&
                cell.value === selectedValue &&
                !isSelected;
              const isError =
                conflictKeys.has(key) ||
                (settings.autoCheckMistakes && incorrectKeys.has(key));
              const isHint = hintKeys.has(key);

              let bg = cell.given ? palette.cellGivenBg : palette.cellBg;
              if (isPeer) bg = palette.cellPeer;
              if (isSameNum) bg = palette.cellSameNumber;
              if (isHint) bg = palette.cellHint;
              if (isSelected) bg = palette.cellSelected;
              if (isError) bg = palette.cellError;

              const textColor = isError
                ? palette.cellErrorText
                : cell.given
                ? palette.text
                : palette.primary;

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
                      marginRight: c === 2 || c === 5 ? 5 : c === 8 ? 0 : 2,
                    },
                  ]}
                >
                  {cell.value !== null ? (
                    <Text
                      style={[
                        styles.cellValue,
                        {
                          color: textColor,
                          fontSize: settings.largeText
                            ? Math.round(cellSize * 0.62)
                            : Math.round(cellSize * 0.56),
                          fontWeight: cell.given ? '900' : '800',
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
                                color:
                                  selectedValue === n
                                    ? palette.primary
                                    : palette.textMuted,
                                fontWeight: selectedValue === n ? '800' : '700',
                                fontSize: Math.max(7, Math.round(cellSize * 0.24)),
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
  grid: {},
  row: {
    flexDirection: 'row',
  },
  tile: {
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellValue: {
    textAlign: 'center',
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
    textAlign: 'center',
  },
});
