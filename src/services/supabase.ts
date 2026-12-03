import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';
import {
  Achievement,
  PlayerStats,
  PuzzleHistoryEntry,
  UserProfile,
  UserSettings,
} from '../types';
import { ACHIEVEMENTS_CATALOG } from '../features/achievements/achievements';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: Platform.OS === 'web' ? undefined : AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: Platform.OS === 'web',
      },
    });
  }
  return client;
}

export async function signUpWithEmail(
  email: string,
  password: string,
  displayName: string
): Promise<{ userId: string | null; email: string | null; error: string | null }> {
  const sb = getSupabaseClient();
  if (!sb) return { userId: null, email: null, error: 'Supabase is not configured.' };

  const { data, error } = await sb.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: { display_name: displayName.trim() || 'Cozy Solver' },
    },
  });

  if (error) {
    return { userId: null, email: null, error: error.message };
  }

  const user = data.user;
  if (user) {
    await sb.from('profiles').upsert({
      id: user.id,
      display_name: displayName.trim() || 'Cozy Solver',
      avatar_emoji: '🐱',
      updated_at: new Date().toISOString(),
    });
  }

  return {
    userId: user?.id ?? null,
    email: user?.email ?? null,
    error: null,
  };
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<{ userId: string | null; email: string | null; error: string | null }> {
  const sb = getSupabaseClient();
  if (!sb) return { userId: null, email: null, error: 'Supabase is not configured.' };

  const { data, error } = await sb.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) {
    return { userId: null, email: null, error: error.message };
  }

  return {
    userId: data.user?.id ?? null,
    email: data.user?.email ?? null,
    error: null,
  };
}

export async function signOutFromCloud(): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb) return;
  await sb.auth.signOut();
}

export interface CloudHydrationData {
  profile?: Partial<UserProfile>;
  settings?: Partial<UserSettings>;
  stats?: PlayerStats;
  history?: PuzzleHistoryEntry[];
  achievements?: Achievement[];
}

export async function fetchCloudState(
  userId: string
): Promise<CloudHydrationData | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;

  try {
    const [profileRes, statsRes, historyRes, achRes] = await Promise.all([
      sb.from('profiles').select('*').eq('id', userId).maybeSingle(),
      sb.from('player_stats').select('*').eq('user_id', userId).maybeSingle(),
      sb
        .from('puzzle_history')
        .select('*')
        .eq('user_id', userId)
        .order('completed_at', { ascending: false })
        .limit(50),
      sb.from('player_achievements').select('*').eq('user_id', userId),
    ]);

    const result: CloudHydrationData = {};

    if (profileRes.data) {
      result.profile = {
        id: userId,
        displayName: profileRes.data.display_name ?? 'Cozy Solver',
        avatarEmoji: profileRes.data.avatar_emoji ?? '🐱',
        isGuest: false,
      };
      if (profileRes.data.settings && typeof profileRes.data.settings === 'object') {
        result.settings = profileRes.data.settings as Partial<UserSettings>;
      }
    }

    if (statsRes.data) {
      result.stats = {
        xp: statsRes.data.xp ?? 0,
        level: statsRes.data.level ?? 1,
        totalSolved: statsRes.data.total_solved ?? 0,
        sudokuSolved: statsRes.data.sudoku_solved ?? 0,
        kakuroSolved: statsRes.data.kakuro_solved ?? 0,
        currentStreak: statsRes.data.current_streak ?? 0,
        longestStreak: statsRes.data.longest_streak ?? 0,
        lastPlayedDate: statsRes.data.last_played_date ?? null,
        bestTimes: statsRes.data.best_times ?? {},
        totalTimeSeconds: statsRes.data.total_time_seconds ?? 0,
        perfectSolves: statsRes.data.perfect_solves ?? 0,
      };
    }

    if (Array.isArray(historyRes.data)) {
      result.history = historyRes.data.map((row) => ({
        id: row.id,
        gameType: row.game_type,
        difficulty: row.difficulty,
        elapsedSeconds: row.elapsed_seconds,
        mistakes: row.mistakes,
        hintsUsed: row.hints_used,
        xpEarned: row.xp_earned,
        isDaily: row.is_daily,
        dailyDate: row.daily_date ?? undefined,
        completedAt: row.completed_at,
      }));
    }

    if (Array.isArray(achRes.data)) {
      result.achievements = achRes.data
        .map((row) => {
          const def = ACHIEVEMENTS_CATALOG.find((a) => a.id === row.achievement_id);
          return def ? { ...def, unlockedAt: row.unlocked_at } : null;
        })
        .filter((x): x is Achievement => x !== null);
    }

    return result;
  } catch {
    return null;
  }
}

export async function syncProfileAndSettings(
  userId: string,
  profile: UserProfile,
  settings: UserSettings
): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb) return;
  try {
    await sb.from('profiles').upsert({
      id: userId,
      display_name: profile.displayName,
      avatar_emoji: profile.avatarEmoji,
      settings,
      updated_at: new Date().toISOString(),
    });
  } catch {
    // Offline-first fallback
  }
}

export async function syncCompletionToCloud(
  userId: string,
  stats: PlayerStats,
  entry: PuzzleHistoryEntry,
  newAchievements: Achievement[] = []
): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb) return;

  try {
    await sb.from('player_stats').upsert({
      user_id: userId,
      xp: stats.xp,
      level: stats.level,
      total_solved: stats.totalSolved,
      sudoku_solved: stats.sudokuSolved,
      kakuro_solved: stats.kakuroSolved,
      current_streak: stats.currentStreak,
      longest_streak: stats.longestStreak,
      last_played_date: stats.lastPlayedDate,
      best_times: stats.bestTimes,
      total_time_seconds: stats.totalTimeSeconds,
      perfect_solves: stats.perfectSolves,
      updated_at: new Date().toISOString(),
    });

    await sb.from('puzzle_history').insert({
      user_id: userId,
      game_type: entry.gameType,
      difficulty: entry.difficulty,
      elapsed_seconds: entry.elapsedSeconds,
      mistakes: entry.mistakes,
      hints_used: entry.hintsUsed,
      xp_earned: entry.xpEarned,
      is_daily: Boolean(entry.isDaily),
      daily_date: entry.dailyDate ?? null,
      completed_at: entry.completedAt,
    });

    if (newAchievements.length > 0) {
      await sb.from('player_achievements').upsert(
        newAchievements.map((ach) => ({
          user_id: userId,
          achievement_id: ach.id,
          unlocked_at: ach.unlockedAt ?? new Date().toISOString(),
        }))
      );
    }
  } catch {
    // Offline-first: silently ignore cloud sync errors; local state remains authoritative
  }
}
