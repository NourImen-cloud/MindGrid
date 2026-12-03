import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  CalendarDays,
  Gamepad2,
  Globe,
  Music,
  Settings,
} from 'lucide-react-native';
import { useMindGridStore } from '../../store/useMindGridStore';
import { useTheme } from '../../hooks/useTheme';

interface CozyTopBarProps {
  title?: string;
  onNewGame?: () => void;
  onToggleMusic?: () => void;
}

export function CozyTopBar({
  title = 'New Game',
  onNewGame,
  onToggleMusic,
}: CozyTopBarProps) {
  const router = useRouter();
  const palette = useTheme();
  const soundEnabled = useMindGridStore((s) => s.settings.soundEnabled);
  const updateSettings = useMindGridStore((s) => s.updateSettings);
  const colorMode = useMindGridStore((s) => s.settings.colorMode);

  const barBg = colorMode === 'dark' ? '#2A3634' : '#9EB2AC';

  return (
    <View style={[styles.bar, { backgroundColor: barBg }]}>
      <Pressable
        onPress={onNewGame ?? (() => router.push('/(tabs)/games'))}
        style={({ pressed }) => [styles.titleBtn, { opacity: pressed ? 0.75 : 1 }]}
      >
        <Text style={styles.titleText}>{title}</Text>
      </Pressable>

      <View style={styles.iconsRow}>
        <Pressable
          onPress={
            onToggleMusic ??
            (() => updateSettings({ soundEnabled: !soundEnabled }))
          }
          style={({ pressed }) => [
            styles.iconBtn,
            { opacity: soundEnabled ? (pressed ? 0.7 : 1) : 0.45 },
          ]}
          accessibilityLabel="Toggle sound"
        >
          <Music size={20} color="#FFFFFF" />
        </Pressable>

        <Pressable
          onPress={() => router.push('/(tabs)/games')}
          style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.7 : 1 }]}
          accessibilityLabel="Games"
        >
          <Gamepad2 size={21} color="#FFFFFF" />
        </Pressable>

        <Pressable
          onPress={() => router.push('/(tabs)/challenges')}
          style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.7 : 1 }]}
          accessibilityLabel="Daily Challenges"
        >
          <CalendarDays size={20} color="#FFFFFF" />
        </Pressable>

        <Pressable
          onPress={() => router.push('/(tabs)/profile')}
          style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.7 : 1 }]}
          accessibilityLabel="Profile"
        >
          <Globe size={20} color="#FFFFFF" />
        </Pressable>

        <Pressable
          onPress={() => router.push('/settings')}
          style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.7 : 1 }]}
          accessibilityLabel="Settings"
        >
          <Settings size={20} color={palette.primaryText} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    width: '100%',
    height: 50,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleBtn: {
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  titleText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  iconsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  iconBtn: {
    padding: 4,
  },
});
