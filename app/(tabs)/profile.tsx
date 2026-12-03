import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Cloud, LogOut, Settings, Trophy } from 'lucide-react-native';
import { CozyButton } from '../../src/components/ui/CozyButton';
import { CozyCard } from '../../src/components/ui/CozyCard';
import {
  ACHIEVEMENTS_CATALOG,
  computeLevelFromXp,
} from '../../src/features/achievements/achievements';
import { formatDuration } from '../../src/hooks/useTimer';
import { useTheme } from '../../src/hooks/useTheme';
import {
  fetchCloudState,
  isSupabaseConfigured,
  signInWithEmail,
  signOutFromCloud,
  signUpWithEmail,
} from '../../src/services/supabase';
import { useMindGridStore } from '../../src/store/useMindGridStore';

export default function ProfileScreen() {
  const palette = useTheme();
  const router = useRouter();
  const profile = useMindGridStore((s) => s.profile);
  const stats = useMindGridStore((s) => s.stats);
  const achievements = useMindGridStore((s) => s.achievements);
  const history = useMindGridStore((s) => s.history);
  const hydrateFromCloud = useMindGridStore((s) => s.hydrateFromCloud);
  const signOutToGuest = useMindGridStore((s) => s.signOutToGuest);

  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [authStatus, setAuthStatus] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const levelInfo = computeLevelFromXp(stats.xp);
  const unlockedIds = new Set(achievements.map((a) => a.id));

  const handleAuthSubmit = async () => {
    if (!email.trim() || !password) {
      setAuthStatus('Please enter both email and password.');
      return;
    }
    setAuthBusy(true);
    setAuthStatus(null);

    if (authMode === 'signup') {
      const res = await signUpWithEmail(email, password, displayName);
      if (res.error) {
        setAuthStatus(res.error);
      } else if (res.userId) {
        hydrateFromCloud({
          profile: {
            id: res.userId,
            email: res.email ?? email.trim(),
            displayName: displayName.trim() || 'Cozy Solver',
            isGuest: false,
          },
        });
        setAuthStatus('Account created! Check your email if confirmation is enabled.');
      }
    } else {
      const res = await signInWithEmail(email, password);
      if (res.error) {
        setAuthStatus(res.error);
      } else if (res.userId) {
        const cloud = await fetchCloudState(res.userId);
        hydrateFromCloud({
          ...cloud,
          profile: {
            id: res.userId,
            email: res.email ?? email.trim(),
            displayName: cloud?.profile?.displayName ?? 'Cozy Solver',
            isGuest: false,
          },
        });
        setAuthStatus('Signed in & synced with Supabase!');
      }
    }
    setAuthBusy(false);
  };

  const handleSignOut = async () => {
    await signOutFromCloud();
    signOutToGuest();
    setAuthStatus('Signed out to Guest Mode.');
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.background }}
      contentContainerStyle={styles.container}
    >
      {/* Profile Header */}
      <CozyCard style={styles.profileCard}>
        <View style={styles.profileRow}>
          <View style={[styles.avatar, { backgroundColor: palette.surfaceAlt }]}>
            <Text style={{ fontSize: 32 }}>{profile.avatarEmoji}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.name, { color: palette.text }]}>
              {profile.displayName}
            </Text>
            <Text style={[styles.sub, { color: palette.textMuted }]}>
              Level {levelInfo.level} • {stats.xp} XP Total •{' '}
              {profile.isGuest ? 'Guest Mode' : 'Cloud Synced'}
            </Text>
          </View>
          <Pressable
            onPress={() => router.push('/settings')}
            style={[styles.settingsBtn, { backgroundColor: palette.surfaceAlt }]}
          >
            <Settings size={18} color={palette.text} />
          </Pressable>
        </View>
      </CozyCard>

      {/* Supabase Cloud Account Card */}
      <CozyCard style={{ gap: 10 }}>
        <View style={styles.rowIcon}>
          <Cloud size={18} color={palette.primary} />
          <Text style={[styles.cardTitle, { color: palette.text }]}>
            {profile.isGuest ? 'Cloud Sync (Sign In / Register)' : 'Cloud Sync Active'}
          </Text>
        </View>

        {!isSupabaseConfigured ? (
          <Text style={[styles.sub, { color: palette.textMuted }]}>
            Cloud sign-in is disabled in this build because EXPO_PUBLIC_SUPABASE_URL
            and EXPO_PUBLIC_SUPABASE_ANON_KEY were not set at build time. Add them in
            Vercel Environment Variables and redeploy.
          </Text>
        ) : profile.isGuest ? (
            <>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <CozyButton
                  label="Sign In"
                  compact
                  variant={authMode === 'signin' ? 'primary' : 'secondary'}
                  onPress={() => setAuthMode('signin')}
                  style={{ flex: 1 }}
                />
                <CozyButton
                  label="Create Account"
                  compact
                  variant={authMode === 'signup' ? 'primary' : 'secondary'}
                  onPress={() => setAuthMode('signup')}
                  style={{ flex: 1 }}
                />
              </View>

              {authMode === 'signup' && (
                <TextInput
                  placeholder="Display Name"
                  placeholderTextColor={palette.textMuted}
                  value={displayName}
                  onChangeText={setDisplayName}
                  style={[
                    styles.input,
                    {
                      color: palette.text,
                      backgroundColor: palette.surfaceAlt,
                      borderColor: palette.cardBorder,
                    },
                  ]}
                />
              )}

              <TextInput
                placeholder="Email"
                placeholderTextColor={palette.textMuted}
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
                style={[
                  styles.input,
                  {
                    color: palette.text,
                    backgroundColor: palette.surfaceAlt,
                    borderColor: palette.cardBorder,
                  },
                ]}
              />

              <TextInput
                placeholder="Password"
                placeholderTextColor={palette.textMuted}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
                style={[
                  styles.input,
                  {
                    color: palette.text,
                    backgroundColor: palette.surfaceAlt,
                    borderColor: palette.cardBorder,
                  },
                ]}
              />

              <CozyButton
                label={
                  authBusy
                    ? 'Connecting...'
                    : authMode === 'signin'
                    ? 'Sign In & Sync'
                    : 'Create Account'
                }
                disabled={authBusy}
                onPress={handleAuthSubmit}
              />
            </>
          ) : (
            <View style={styles.bestRow}>
              <Text style={[styles.sub, { color: palette.textMuted }]}>
                Signed in as {profile.email ?? profile.id}
              </Text>
              <CozyButton
                label="Sign Out"
                compact
                variant="secondary"
                icon={<LogOut size={14} color={palette.text} />}
                onPress={handleSignOut}
              />
            </View>
          )}

          {authStatus && (
            <Text style={[styles.sub, { color: palette.primary }]}>{authStatus}</Text>
          )}
      </CozyCard>

      {/* Statistics Grid */}
      <Text style={[styles.sectionTitle, { color: palette.text }]}>Statistics</Text>
      <View style={styles.statsGrid}>
        <StatTile label="Solved" value={String(stats.totalSolved)} palette={palette} />
        <StatTile label="Sudoku" value={String(stats.sudokuSolved)} palette={palette} />
        <StatTile label="Kakuro" value={String(stats.kakuroSolved)} palette={palette} />
        <StatTile label="Perfect" value={String(stats.perfectSolves)} palette={palette} />
      </View>

      {/* Best Times */}
      {Object.keys(stats.bestTimes).length > 0 && (
        <CozyCard style={{ gap: 8 }}>
          <Text style={[styles.cardTitle, { color: palette.text }]}>Best Times</Text>
          {Object.entries(stats.bestTimes).map(([key, secs]) => (
            <View key={key} style={styles.bestRow}>
              <Text style={[styles.bestKey, { color: palette.textMuted }]}>
                {key.replace('-', ' • ').toUpperCase()}
              </Text>
              <Text style={[styles.bestVal, { color: palette.primary }]}>
                {formatDuration(secs)}
              </Text>
            </View>
          ))}
        </CozyCard>
      )}

      {/* Achievements */}
      <View style={styles.rowIcon}>
        <Trophy size={18} color={palette.warning} />
        <Text style={[styles.sectionTitle, { color: palette.text }]}>
          Achievements ({achievements.length}/{ACHIEVEMENTS_CATALOG.length})
        </Text>
      </View>
      <CozyCard style={{ gap: 10 }}>
        {ACHIEVEMENTS_CATALOG.map((ach) => {
          const unlocked = unlockedIds.has(ach.id);
          return (
            <View
              key={ach.id}
              style={[
                styles.achRow,
                {
                  backgroundColor: unlocked ? palette.accentSoft : palette.surfaceAlt,
                  opacity: unlocked ? 1 : 0.6,
                },
              ]}
            >
              <Text style={{ fontSize: 24 }}>{ach.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.achTitle, { color: palette.text }]}>
                  {ach.title} {unlocked ? '✓' : ''}
                </Text>
                <Text style={[styles.achDesc, { color: palette.textMuted }]}>
                  {ach.description}
                </Text>
              </View>
              <Text style={[styles.achXp, { color: palette.primary }]}>
                +{ach.xpReward} XP
              </Text>
            </View>
          );
        })}
      </CozyCard>

      {/* Recent Puzzle History */}
      <Text style={[styles.sectionTitle, { color: palette.text }]}>Recent History</Text>
      <CozyCard style={{ gap: 8 }}>
        {history.length === 0 ? (
          <Text style={[styles.sub, { color: palette.textMuted }]}>
            Complete a puzzle to see your history here!
          </Text>
        ) : (
          history.slice(0, 8).map((entry) => (
            <View
              key={entry.id}
              style={[styles.historyRow, { borderBottomColor: palette.cardBorder }]}
            >
              <View>
                <Text style={[styles.achTitle, { color: palette.text }]}>
                  {entry.gameType === 'sudoku' ? '🔢 Sudoku' : '➕ Kakuro'} •{' '}
                  {entry.difficulty.toUpperCase()}
                </Text>
                <Text style={[styles.achDesc, { color: palette.textMuted }]}>
                  Time: {formatDuration(entry.elapsedSeconds)} • Mistakes: {entry.mistakes}
                </Text>
              </View>
              <Text style={[styles.achXp, { color: palette.success }]}>
                +{entry.xpEarned} XP
              </Text>
            </View>
          ))
        )}
      </CozyCard>
    </ScrollView>
  );
}

function StatTile({
  label,
  value,
  palette,
}: {
  label: string;
  value: string;
  palette: ReturnType<typeof useTheme>;
}) {
  return (
    <CozyCard style={styles.statTile} padding={12}>
      <Text style={[styles.statVal, { color: palette.text }]}>{value}</Text>
      <Text style={[styles.statLbl, { color: palette.textMuted }]}>{label}</Text>
    </CozyCard>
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
  profileCard: {
    padding: 16,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontSize: 19,
    fontWeight: '800',
  },
  sub: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  statTile: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statVal: {
    fontSize: 20,
    fontWeight: '800',
  },
  statLbl: {
    fontSize: 11,
    fontWeight: '600',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  bestRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  bestKey: {
    fontSize: 13,
    fontWeight: '700',
  },
  bestVal: {
    fontSize: 14,
    fontWeight: '800',
  },
  rowIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  achRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
  },
  achTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  achDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  achXp: {
    fontSize: 12,
    fontWeight: '800',
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontWeight: '600',
  },
});
