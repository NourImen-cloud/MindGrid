import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { Sparkles } from 'lucide-react-native';
import { Achievement } from '../../types';
import { useTheme } from '../../hooks/useTheme';
import { formatDuration } from '../../hooks/useTimer';
import { CozyButton } from './CozyButton';

interface VictoryModalProps {
  visible: boolean;
  gameTitle: string;
  elapsedSeconds: number;
  mistakes: number;
  xpEarned: number;
  leveledUp: boolean;
  newLevel: number;
  newAchievements: Achievement[];
  onPlayAgain: () => void;
  onGoHome: () => void;
}

export function VictoryModal({
  visible,
  gameTitle,
  elapsedSeconds,
  mistakes,
  xpEarned,
  leveledUp,
  newLevel,
  newAchievements,
  onPlayAgain,
  onGoHome,
}: VictoryModalProps) {
  const palette = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onGoHome}>
      <View style={styles.backdrop}>
        <View
          style={[
            styles.dialog,
            { backgroundColor: palette.surface, borderColor: palette.cardBorder },
          ]}
        >
          <View style={[styles.iconCircle, { backgroundColor: palette.accentSoft }]}>
            <Sparkles size={28} color={palette.warning} />
          </View>

          <Text style={[styles.title, { color: palette.text }]}>Puzzle Complete!</Text>
          <Text style={[styles.subtitle, { color: palette.textMuted }]}>{gameTitle}</Text>

          <View style={[styles.statsRow, { backgroundColor: palette.surfaceAlt }]}>
            <View style={styles.statBox}>
              <Text style={[styles.statVal, { color: palette.text }]}>
                {formatDuration(elapsedSeconds)}
              </Text>
              <Text style={[styles.statLbl, { color: palette.textMuted }]}>Time</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statVal, { color: palette.text }]}>{mistakes}</Text>
              <Text style={[styles.statLbl, { color: palette.textMuted }]}>Mistakes</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statVal, { color: palette.success }]}>+{xpEarned}</Text>
              <Text style={[styles.statLbl, { color: palette.textMuted }]}>XP</Text>
            </View>
          </View>

          {leveledUp && (
            <View style={[styles.banner, { backgroundColor: palette.accentSoft }]}>
              <Text style={[styles.bannerText, { color: palette.text }]}>
                🎉 Level Up! You reached Level {newLevel}
              </Text>
            </View>
          )}

          {newAchievements.map((ach) => (
            <View
              key={ach.id}
              style={[styles.banner, { backgroundColor: palette.surfaceAlt }]}
            >
              <Text style={[styles.bannerText, { color: palette.text }]}>
                {ach.icon} Achievement Unlocked: {ach.title} (+{ach.xpReward} XP)
              </Text>
            </View>
          ))}

          <View style={styles.actions}>
            <CozyButton
              label="Home"
              variant="secondary"
              onPress={onGoHome}
              style={{ flex: 1 }}
            />
            <CozyButton
              label="New Puzzle"
              variant="primary"
              onPress={onPlayAgain}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 28, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dialog: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 26,
    borderWidth: 1.5,
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    width: '100%',
    borderRadius: 16,
    paddingVertical: 14,
    marginVertical: 4,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statVal: {
    fontSize: 18,
    fontWeight: '800',
  },
  statLbl: {
    fontSize: 12,
    fontWeight: '600',
  },
  banner: {
    width: '100%',
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
  },
  bannerText: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    width: '100%',
    gap: 10,
    marginTop: 8,
  },
});
