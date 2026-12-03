import React from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Eraser, Lightbulb, Pencil, Undo2 } from 'lucide-react-native';
import { useTheme } from '../../hooks/useTheme';

interface NumberPadProps {
  notesMode: boolean;
  canUndo: boolean;
  canRedo: boolean;
  remainingCounts?: Record<number, number>;
  onNumberPress: (num: number) => void;
  onToggleNotes: () => void;
  onErase: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onHint: () => void;
  onCheck: () => void;
}

export function NumberPad({
  notesMode,
  canUndo,
  remainingCounts,
  onNumberPress,
  onToggleNotes,
  onErase,
  onUndo,
  onHint,
  onCheck,
}: NumberPadProps) {
  const palette = useTheme();
  const { width } = useWindowDimensions();
  const compact = width < 480;

  return (
    <View style={styles.sideControls}>
      <View style={styles.digitsColumn}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
          const remaining = remainingCounts?.[num];
          const isCompleted = remaining !== undefined && remaining <= 0;
          return (
            <Pressable
              key={num}
              onPress={() => onNumberPress(num)}
              style={({ pressed }) => [
                styles.digitTab,
                compact && styles.digitTabCompact,
                {
                  backgroundColor: isCompleted ? palette.surfaceAlt : palette.primary,
                  borderColor: palette.gridBorder,
                  opacity: isCompleted ? 0.45 : pressed ? 0.82 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.digitText,
                  compact && styles.digitTextCompact,
                  { color: isCompleted ? palette.textMuted : palette.primaryText },
                ]}
              >
                {num}
              </Text>
              {remaining !== undefined && remaining > 0 && (
                <Text style={[styles.remainingText, { color: palette.primaryText }]}>
                  {remaining}
                </Text>
              )}
            </Pressable>
          );
        })}
      </View>

      <View style={styles.toolsColumn}>
        <ToolCard
          label="Note"
          icon={
            <Pencil
              size={compact ? 18 : 22}
              color={notesMode ? palette.text : palette.primary}
            />
          }
          onPress={onToggleNotes}
          bg={notesMode ? palette.accent : palette.surface}
          border={palette.gridBorder}
          textColor={palette.text}
          compact={compact}
        />
        <ToolCard
          label="Erase"
          icon={<Eraser size={compact ? 18 : 22} color={palette.primary} />}
          onPress={onErase}
          bg={palette.surface}
          border={palette.gridBorder}
          textColor={palette.text}
          compact={compact}
        />
        <ToolCard
          label="Check"
          icon={<Lightbulb size={compact ? 18 : 22} color={palette.primary} />}
          onPress={onCheck}
          bg={palette.surface}
          border={palette.gridBorder}
          textColor={palette.text}
          compact={compact}
        />
        <ToolCard
          label="Undo"
          icon={<Undo2 size={compact ? 18 : 22} color={palette.primary} />}
          onPress={onUndo}
          disabled={!canUndo}
          bg={palette.surface}
          border={palette.gridBorder}
          textColor={palette.text}
          compact={compact}
        />
        <ToolCard
          label="Learn"
          icon={<Lightbulb size={compact ? 16 : 19} color={palette.warning} />}
          onPress={onHint}
          bg={palette.accentSoft}
          border={palette.warning}
          textColor={palette.text}
          compact={compact}
        />
      </View>
    </View>
  );
}

function ToolCard({
  label,
  icon,
  onPress,
  disabled,
  bg,
  border,
  textColor,
  compact,
}: {
  label: string;
  icon: React.ReactNode;
  onPress: () => void;
  disabled?: boolean;
  bg: string;
  border: string;
  textColor: string;
  compact: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.toolCard,
        compact && styles.toolCardCompact,
        {
          backgroundColor: bg,
          borderColor: border,
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
        },
      ]}
    >
      {icon}
      <Text style={[styles.toolLabel, { color: textColor }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sideControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  digitsColumn: {
    gap: 4,
  },
  digitTab: {
    width: 44,
    height: 37,
    borderRadius: 9,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  digitTabCompact: {
    width: 34,
    height: 30,
    borderRadius: 7,
  },
  digitText: {
    fontSize: 19,
    fontWeight: '900',
  },
  digitTextCompact: {
    fontSize: 15,
  },
  remainingText: {
    position: 'absolute',
    top: 2,
    right: 4,
    fontSize: 8,
    fontWeight: '800',
    opacity: 0.9,
  },
  toolsColumn: {
    gap: 8,
  },
  toolCard: {
    width: 66,
    height: 62,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  toolCardCompact: {
    width: 50,
    height: 50,
    borderRadius: 12,
  },
  toolLabel: {
    fontSize: 10,
    fontWeight: '800',
  },
});
