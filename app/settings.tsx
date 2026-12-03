import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { CozyCard } from '../src/components/ui/CozyCard';
import { CozyButton } from '../src/components/ui/CozyButton';
import { THEME_LIST } from '../src/themes/themes';
import { useTheme } from '../src/hooks/useTheme';
import { useMindGridStore } from '../src/store/useMindGridStore';
import { isSupabaseConfigured } from '../src/services/supabase';

export default function SettingsScreen() {
  const palette = useTheme();
  const settings = useMindGridStore((s) => s.settings);
  const profile = useMindGridStore((s) => s.profile);
  const updateSettings = useMindGridStore((s) => s.updateSettings);
  const resetProgress = useMindGridStore((s) => s.resetProgress);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.background }}
      contentContainerStyle={styles.container}
    >
      {/* Theme Selection */}
      <Text style={[styles.sectionTitle, { color: palette.text }]}>Cozy Themes</Text>
      <CozyCard style={{ gap: 12 }}>
        <View style={styles.themeGrid}>
          {THEME_LIST.map((t) => {
            const active = settings.themeId === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => updateSettings({ themeId: t.id })}
                style={[
                  styles.themeChip,
                  {
                    backgroundColor: active ? palette.accentSoft : palette.surfaceAlt,
                    borderColor: active ? palette.primary : palette.cardBorder,
                  },
                ]}
              >
                <View style={[styles.swatch, { backgroundColor: t.swatch }]} />
                <Text style={[styles.themeName, { color: palette.text }]}>
                  {t.name}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <SettingToggle
          label="Dark Mode"
          description="Soft, low-glare palette for evening solving"
          value={settings.colorMode === 'dark'}
          onChange={(v) => updateSettings({ colorMode: v ? 'dark' : 'light' })}
          palette={palette}
        />
      </CozyCard>

      {/* Gameplay & Learning */}
      <Text style={[styles.sectionTitle, { color: palette.text }]}>
        Gameplay & Learning
      </Text>
      <CozyCard style={{ gap: 14 }}>
        <SettingToggle
          label="Auto-Check Mistakes"
          description="Gently highlight numbers that conflict or don't match the solution"
          value={settings.autoCheckMistakes}
          onChange={(v) => updateSettings({ autoCheckMistakes: v })}
          palette={palette}
        />
        <SettingToggle
          label="Highlight Same Numbers"
          description="Highlight matching digits across the grid"
          value={settings.highlightSameNumbers}
          onChange={(v) => updateSettings({ highlightSameNumbers: v })}
          palette={palette}
        />
        <SettingToggle
          label="Highlight Row, Column & Box"
          description="Show peer cells around the active selection"
          value={settings.highlightPeerCells}
          onChange={(v) => updateSettings({ highlightPeerCells: v })}
          palette={palette}
        />
        <SettingToggle
          label="Auto-Remove Notes"
          description="Clear matching candidate notes when placing a digit"
          value={settings.autoRemoveNotes}
          onChange={(v) => updateSettings({ autoRemoveNotes: v })}
          palette={palette}
        />
      </CozyCard>

      {/* Sound & Accessibility */}
      <Text style={[styles.sectionTitle, { color: palette.text }]}>
        Sound & Accessibility
      </Text>
      <CozyCard style={{ gap: 14 }}>
        <SettingToggle
          label="Sound Effects"
          description="Gentle audio feedback on placements and completion"
          value={settings.soundEnabled}
          onChange={(v) => updateSettings({ soundEnabled: v })}
          palette={palette}
        />
        <SettingToggle
          label="Haptic Feedback"
          description="Subtle vibration on mobile devices"
          value={settings.hapticsEnabled}
          onChange={(v) => updateSettings({ hapticsEnabled: v })}
          palette={palette}
        />
        <SettingToggle
          label="Large Cell Text"
          description="Increase digit size inside puzzle grids"
          value={settings.largeText}
          onChange={(v) => updateSettings({ largeText: v })}
          palette={palette}
        />
      </CozyCard>

      {/* Account & Data */}
      <Text style={[styles.sectionTitle, { color: palette.text }]}>
        Account & Sync
      </Text>
      <CozyCard style={{ gap: 10 }}>
        <Text style={[styles.toggleLabel, { color: palette.text }]}>
          {profile.isGuest ? 'Guest Mode (Offline-First)' : `Signed in as ${profile.displayName}`}
        </Text>
        <Text style={[styles.toggleDesc, { color: palette.textMuted }]}>
          {isSupabaseConfigured
            ? 'Supabase cloud sync is configured and ready.'
            : 'Running locally with AsyncStorage. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to enable cloud sync.'}
        </Text>
        <CozyButton
          label="Reset Local Progress"
          variant="secondary"
          compact
          onPress={resetProgress}
        />
      </CozyCard>
    </ScrollView>
  );
}

function SettingToggle({
  label,
  description,
  value,
  onChange,
  palette,
}: {
  label: string;
  description: string;
  value: boolean;
  onChange: (val: boolean) => void;
  palette: ReturnType<typeof useTheme>;
}) {
  return (
    <View style={styles.toggleRow}>
      <View style={{ flex: 1, paddingRight: 12 }}>
        <Text style={[styles.toggleLabel, { color: palette.text }]}>{label}</Text>
        <Text style={[styles.toggleDesc, { color: palette.textMuted }]}>
          {description}
        </Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: palette.surfaceAlt, true: palette.primary }}
        thumbColor="#FFFFFF"
      />
    </View>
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
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 4,
  },
  themeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  themeChip: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  swatch: {
    width: 22,
    height: 22,
    borderRadius: 11,
  },
  themeName: {
    fontSize: 14,
    fontWeight: '700',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toggleLabel: {
    fontSize: 15,
    fontWeight: '700',
  },
  toggleDesc: {
    fontSize: 12,
    marginTop: 2,
    lineHeight: 17,
  },
});
