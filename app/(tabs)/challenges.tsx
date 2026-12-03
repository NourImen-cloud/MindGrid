import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Award, Calendar, Flame } from 'lucide-react-native';
import { CozyCard } from '../../src/components/ui/CozyCard';
import { CozyButton } from '../../src/components/ui/CozyButton';
import { getTodayDateKey } from '../../src/features/challenges/daily';
import { useTheme } from '../../src/hooks/useTheme';
import { useMindGridStore } from '../../src/store/useMindGridStore';

export default function ChallengesScreen() {
  const palette = useTheme();
  const router = useRouter();
  const stats = useMindGridStore((s) => s.stats);
  const dailyChallenges = useMindGridStore((s) => s.dailyChallenges);
  const weeklyChallenge = useMindGridStore((s) => s.weeklyChallenge);
  const ensureTodayChallenges = useMindGridStore((s) => s.ensureTodayChallenges);

  useEffect(() => {
    ensureTodayChallenges();
  }, [ensureTodayChallenges]);

  const today = getTodayDateKey();
  const todaysList = dailyChallenges[today] ?? [];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.background }}
      contentContainerStyle={styles.container}
    >
      {/* Streak Card */}
      <CozyCard style={{ backgroundColor: palette.accentSoft, gap: 8 }}>
        <View style={styles.rowBetween}>
          <View style={styles.iconRow}>
            <Flame size={22} color={palette.warning} />
            <Text style={[styles.cardTitle, { color: palette.text }]}>
              {stats.currentStreak} Day Streak
            </Text>
          </View>
          <Text style={[styles.muted, { color: palette.textMuted }]}>
            Best: {stats.longestStreak} days
          </Text>
        </View>
        <Text style={[styles.body, { color: palette.textMuted }]}>
          Solve at least one puzzle each day to keep your cozy habit alive and earn +75 XP
          daily bonuses.
        </Text>
      </CozyCard>

      {/* Daily Challenges */}
      <View style={styles.iconRow}>
        <Calendar size={18} color={palette.primary} />
        <Text style={[styles.sectionTitle, { color: palette.text }]}>
          Daily Puzzles ({today})
        </Text>
      </View>

      {todaysList.map((item) => (
        <CozyCard key={item.gameType} style={{ gap: 10 }}>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: palette.text }]}>
                {item.gameType === 'sudoku' ? '🔢 Daily Sudoku' : '➕ Daily Kakuro'}
              </Text>
              <Text style={[styles.muted, { color: palette.textMuted }]}>
                Difficulty: {item.difficulty.toUpperCase()} • +{item.xpBonus} XP Bonus
              </Text>
            </View>
            <CozyButton
              label={item.completed ? 'Completed ✓' : 'Play Now'}
              compact
              variant={item.completed ? 'secondary' : 'primary'}
              onPress={() =>
                router.push(
                  `/${item.gameType}/${item.seed}?difficulty=${item.difficulty}&daily=1&date=${item.date}`
                )
              }
            />
          </View>
        </CozyCard>
      ))}

      {/* Weekly Challenge */}
      <View style={styles.iconRow}>
        <Award size={18} color={palette.primary} />
        <Text style={[styles.sectionTitle, { color: palette.text }]}>
          Weekly Challenge ({weeklyChallenge.weekKey})
        </Text>
      </View>

      <CozyCard style={{ gap: 10 }}>
        <View style={styles.rowBetween}>
          <Text style={[styles.cardTitle, { color: palette.text }]}>
            {weeklyChallenge.title}
          </Text>
          <Text style={[styles.xpBadge, { color: palette.success }]}>
            +{weeklyChallenge.xpReward} XP
          </Text>
        </View>
        <Text style={[styles.body, { color: palette.textMuted }]}>
          {weeklyChallenge.description}
        </Text>
        <View style={[styles.track, { backgroundColor: palette.surfaceAlt }]}>
          <View
            style={[
              styles.fill,
              {
                backgroundColor: weeklyChallenge.completed
                  ? palette.success
                  : palette.primary,
                width: `${Math.round(
                  (weeklyChallenge.currentCount / weeklyChallenge.targetCount) * 100
                )}%`,
              },
            ]}
          />
        </View>
        <Text style={[styles.muted, { color: palette.textMuted }]}>
          {weeklyChallenge.currentCount} / {weeklyChallenge.targetCount} puzzles completed
          {weeklyChallenge.completed ? ' — Reward Claimed!' : ''}
        </Text>
      </CozyCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 18,
    gap: 14,
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  body: {
    fontSize: 13,
    lineHeight: 19,
  },
  muted: {
    fontSize: 12,
    fontWeight: '600',
  },
  xpBadge: {
    fontSize: 14,
    fontWeight: '800',
  },
  track: {
    height: 10,
    borderRadius: 999,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
});
