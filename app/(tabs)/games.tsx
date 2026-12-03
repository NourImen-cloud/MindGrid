import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BookOpen, Play } from 'lucide-react-native';
import { CozyCard } from '../../src/components/ui/CozyCard';
import { CozyButton } from '../../src/components/ui/CozyButton';
import { useTheme } from '../../src/hooks/useTheme';
import { Difficulty } from '../../src/types';

const DIFFICULTIES: { id: Difficulty; label: string; sub: string }[] = [
  { id: 'easy', label: 'Easy', sub: 'Gentle & beginner-friendly' },
  { id: 'medium', label: 'Medium', sub: 'Balanced daily challenge' },
  { id: 'hard', label: 'Hard', sub: 'Deeper deduction required' },
  { id: 'expert', label: 'Expert', sub: 'For seasoned tacticians' },
];

export default function GamesScreen() {
  const palette = useTheme();
  const router = useRouter();
  const [sudokuDiff, setSudokuDiff] = useState<Difficulty>('easy');
  const [kakuroDiff, setKakuroDiff] = useState<Difficulty>('easy');

  const startSudoku = () => {
    const seed = `s-${Date.now()}`;
    router.push(`/sudoku/${seed}?difficulty=${sudokuDiff}`);
  };

  const startKakuro = () => {
    const seed = `k-${Date.now()}`;
    router.push(`/kakuro/${seed}?difficulty=${kakuroDiff}`);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.background }}
      contentContainerStyle={styles.container}
    >
      {/* Sudoku Card */}
      <CozyCard style={{ gap: 14 }}>
        <View style={styles.cardHeader}>
          <Text style={styles.emoji}>🔢</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: palette.text }]}>Classic Sudoku</Text>
            <Text style={[styles.sub, { color: palette.textMuted }]}>
              9×9 grid • Guaranteed unique solution
            </Text>
          </View>
        </View>

        <View style={styles.diffRow}>
          {DIFFICULTIES.map((d) => {
            const active = sudokuDiff === d.id;
            return (
              <Pressable
                key={d.id}
                onPress={() => setSudokuDiff(d.id)}
                style={[
                  styles.diffChip,
                  {
                    backgroundColor: active ? palette.primary : palette.surfaceAlt,
                    borderColor: active ? palette.primary : palette.cardBorder,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.diffLabel,
                    { color: active ? palette.primaryText : palette.text },
                  ]}
                >
                  {d.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <CozyButton
          label={`Start ${sudokuDiff.charAt(0).toUpperCase() + sudokuDiff.slice(1)} Sudoku`}
          icon={<Play size={16} color={palette.primaryText} />}
          onPress={startSudoku}
        />
      </CozyCard>

      {/* Kakuro Card */}
      <CozyCard style={{ gap: 14 }}>
        <View style={styles.cardHeader}>
          <Text style={styles.emoji}>➕</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: palette.text }]}>Kakuro (Cross Sums)</Text>
            <Text style={[styles.sub, { color: palette.textMuted }]}>
              6×6 to 9×9 boards • No repeated digits per run
            </Text>
          </View>
        </View>

        <View style={styles.diffRow}>
          {DIFFICULTIES.map((d) => {
            const active = kakuroDiff === d.id;
            return (
              <Pressable
                key={d.id}
                onPress={() => setKakuroDiff(d.id)}
                style={[
                  styles.diffChip,
                  {
                    backgroundColor: active ? palette.primary : palette.surfaceAlt,
                    borderColor: active ? palette.primary : palette.cardBorder,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.diffLabel,
                    { color: active ? palette.primaryText : palette.text },
                  ]}
                >
                  {d.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <CozyButton
          label={`Start ${kakuroDiff.charAt(0).toUpperCase() + kakuroDiff.slice(1)} Kakuro`}
          icon={<Play size={16} color={palette.primaryText} />}
          onPress={startKakuro}
        />
      </CozyCard>

      {/* Technique Guide */}
      <CozyCard style={{ gap: 10 }}>
        <View style={styles.cardHeader}>
          <BookOpen size={20} color={palette.primary} />
          <Text style={[styles.title, { color: palette.text, fontSize: 17 }]}>
            Logic Technique Quick Guide
          </Text>
        </View>
        <Text style={[styles.guideItem, { color: palette.textMuted }]}>
          <Text style={{ fontWeight: '800', color: palette.text }}>• Naked Single (Sudoku): </Text>
          A cell with only 1 remaining candidate after checking its row, column, and 3×3 box.
        </Text>
        <Text style={[styles.guideItem, { color: palette.textMuted }]}>
          <Text style={{ fontWeight: '800', color: palette.text }}>• Hidden Single (Sudoku): </Text>
          A digit that can only fit in one cell inside a row, column, or 3×3 box.
        </Text>
        <Text style={[styles.guideItem, { color: palette.textMuted }]}>
          <Text style={{ fontWeight: '800', color: palette.text }}>• Unique Sum Sets (Kakuro): </Text>
          Sums like 3 in 2 cells ({'{1, 2}'}) or 17 in 2 cells ({'{8, 9}'}) lock down digits immediately.
        </Text>
        <Text style={[styles.guideItem, { color: palette.textMuted }]}>
          <Text style={{ fontWeight: '800', color: palette.text }}>• Cross-Intersection (Kakuro): </Text>
          Intersect the possible digits of an across clue and a down clue at their shared cell.
        </Text>
      </CozyCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 18,
    gap: 16,
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  emoji: {
    fontSize: 32,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
  },
  sub: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  diffRow: {
    flexDirection: 'row',
    gap: 8,
  },
  diffChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  diffLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  guideItem: {
    fontSize: 13,
    lineHeight: 19,
  },
});
