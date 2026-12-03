import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { Lightbulb } from 'lucide-react-native';
import { useTheme } from '../../hooks/useTheme';
import { CozyButton } from './CozyButton';

interface LearningHintModalProps {
  visible: boolean;
  title: string;
  explanation: string;
  suggestedValue?: number;
  combinations?: number[][];
  onApply: () => void;
  onClose: () => void;
}

export function LearningHintModal({
  visible,
  title,
  explanation,
  suggestedValue,
  combinations,
  onApply,
  onClose,
}: LearningHintModalProps) {
  const palette = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View
          style={[
            styles.dialog,
            { backgroundColor: palette.surface, borderColor: palette.cardBorder },
          ]}
        >
          <View style={[styles.badge, { backgroundColor: palette.accentSoft }]}>
            <Lightbulb size={18} color={palette.warning} />
            <Text style={[styles.badgeText, { color: palette.text }]}>
              Learning Mode Technique
            </Text>
          </View>

          <Text style={[styles.title, { color: palette.text }]}>{title}</Text>
          <Text style={[styles.body, { color: palette.textMuted }]}>{explanation}</Text>

          {combinations && combinations.length > 0 && (
            <View style={[styles.comboBox, { backgroundColor: palette.surfaceAlt }]}>
              <Text style={[styles.comboLabel, { color: palette.text }]}>
                Possible digit combinations:
              </Text>
              <Text style={[styles.comboText, { color: palette.primary }]}>
                {combinations.map((c) => `{${c.join(', ')}}`).join('  •  ')}
              </Text>
            </View>
          )}

          <View style={styles.actions}>
            <CozyButton
              label="I'll place it"
              variant="secondary"
              onPress={onClose}
              style={{ flex: 1 }}
            />
            {suggestedValue !== undefined && (
              <CozyButton
                label={`Apply ${suggestedValue}`}
                variant="primary"
                onPress={onApply}
                style={{ flex: 1 }}
              />
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 28, 0.48)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dialog: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 24,
    borderWidth: 1.5,
    padding: 22,
    gap: 14,
  },
  badge: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
  },
  comboBox: {
    padding: 12,
    borderRadius: 14,
    gap: 4,
  },
  comboLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  comboText: {
    fontSize: 14,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
});
