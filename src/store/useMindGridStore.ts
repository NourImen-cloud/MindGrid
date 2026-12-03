import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  Achievement,
  CustomAudioTrack,
  DailyChallengeItem,
  Difficulty,
  GameType,
  PlayerStats,
  PuzzleHistoryEntry,
  UserProfile,
  UserSettings,
  WeeklyChallenge,
} from '../types';
import {
  computeLevelFromXp,
  evaluateNewAchievements,
} from '../features/achievements/achievements';
import {
  buildDailyChallengesForDate,
  buildWeeklyChallenge,
  getTodayDateKey,
  getWeekKey,
} from '../features/challenges/daily';
import { SUDOKU_DIFFICULTY_CONFIG } from '../engines/sudoku/difficulty';
import { KAKURO_DIFFICULTY_CONFIG } from '../engines/kakuro/difficulty';
import {
  CloudHydrationData,
  syncCompletionToCloud,
  syncProfileAndSettings,
} from '../services/supabase';

interface CompletionInput {
  gameType: GameType;
  difficulty: Difficulty;
  elapsedSeconds: number;
  mistakes: number;
  hintsUsed: number;
  isDaily?: boolean;
  dailyDate?: string;
}

interface CompletionResult {
  xpEarned: number;
  newAchievements: Achievement[];
  leveledUp: boolean;
  newLevel: number;
}

interface MindGridState {
  profile: UserProfile;
  settings: UserSettings;
  stats: PlayerStats;
  history: PuzzleHistoryEntry[];
  achievements: Achievement[];
  dailyChallenges: Record<string, DailyChallengeItem[]>;
  weeklyChallenge: WeeklyChallenge;
  customTracks: CustomAudioTrack[];

  updateSettings: (partial: Partial<UserSettings>) => void;
  updateProfile: (partial: Partial<UserProfile>) => void;
  addCustomTrack: (track: CustomAudioTrack) => void;
  removeCustomTrack: (id: string) => void;
  hydrateFromCloud: (data: CloudHydrationData) => void;
  signOutToGuest: () => void;
  ensureTodayChallenges: () => void;
  recordPuzzleCompletion: (input: CompletionInput) => CompletionResult;
  resetProgress: () => void;
}

const DEFAULT_SETTINGS: UserSettings = {
  themeId: 'cozy-sage',
  colorMode: 'light',
  soundEnabled: true,
  hapticsEnabled: true,
  highlightSameNumbers: true,
  highlightPeerCells: true,
  autoCheckMistakes: true,
  autoRemoveNotes: true,
  learningModeDefault: true,
  largeText: false,
  highContrast: false,
};

const DEFAULT_STATS: PlayerStats = {
  xp: 0,
  level: 1,
  totalSolved: 0,
  sudokuSolved: 0,
  kakuroSolved: 0,
  currentStreak: 0,
  longestStreak: 0,
  lastPlayedDate: null,
  bestTimes: {},
  totalTimeSeconds: 0,
  perfectSolves: 0,
};

const DEFAULT_PROFILE: UserProfile = {
  id: 'guest-local',
  displayName: 'Cozy Solver',
  isGuest: true,
  avatarEmoji: '🐱',
};

function isYesterday(prevDate: string | null, todayDate: string): boolean {
  if (!prevDate) return false;
  const prev = new Date(`${prevDate}T00:00:00Z`);
  const curr = new Date(`${todayDate}T00:00:00Z`);
  const diffDays = Math.round((curr.getTime() - prev.getTime()) / 86400000);
  return diffDays === 1;
}

export const useMindGridStore = create<MindGridState>()(
  persist(
    (set, get) => ({
      profile: DEFAULT_PROFILE,
      settings: DEFAULT_SETTINGS,
      stats: DEFAULT_STATS,
      history: [],
      achievements: [],
      dailyChallenges: {
        [getTodayDateKey()]: buildDailyChallengesForDate(getTodayDateKey()),
      },
      weeklyChallenge: buildWeeklyChallenge(),
      customTracks: [],

      addCustomTrack: (track) =>
        set((state) => ({
          customTracks: [...state.customTracks, track],
        })),

      removeCustomTrack: (id) =>
        set((state) => ({
          customTracks: state.customTracks.filter((t) => t.id !== id),
        })),

      updateSettings: (partial) =>
        set((state) => {
          const nextSettings = { ...state.settings, ...partial };
          if (!state.profile.isGuest) {
            void syncProfileAndSettings(state.profile.id, state.profile, nextSettings);
          }
          return { settings: nextSettings };
        }),

      updateProfile: (partial) =>
        set((state) => {
          const nextProfile = { ...state.profile, ...partial };
          if (!nextProfile.isGuest) {
            void syncProfileAndSettings(nextProfile.id, nextProfile, state.settings);
          }
          return { profile: nextProfile };
        }),

      hydrateFromCloud: (data) =>
        set((state) => {
          const mergedStats =
            data.stats && data.stats.xp >= state.stats.xp ? data.stats : state.stats;
          const mergedHistory =
            data.history && data.history.length > 0 ? data.history : state.history;
          const mergedAchievements =
            data.achievements && data.achievements.length > state.achievements.length
              ? data.achievements
              : state.achievements;

          return {
            profile: { ...state.profile, ...data.profile, isGuest: false },
            settings: { ...state.settings, ...data.settings },
            stats: mergedStats,
            history: mergedHistory,
            achievements: mergedAchievements,
          };
        }),

      signOutToGuest: () =>
        set({
          profile: DEFAULT_PROFILE,
        }),

      ensureTodayChallenges: () => {
        const today = getTodayDateKey();
        const weekKey = getWeekKey();
        const state = get();
        const updates: Partial<MindGridState> = {};

        if (!state.dailyChallenges[today]) {
          updates.dailyChallenges = {
            ...state.dailyChallenges,
            [today]: buildDailyChallengesForDate(today),
          };
        }
        if (state.weeklyChallenge.weekKey !== weekKey) {
          updates.weeklyChallenge = buildWeeklyChallenge();
        }
        if (Object.keys(updates).length > 0) {
          set(updates);
        }
      },

      recordPuzzleCompletion: (input) => {
        const state = get();
        const today = getTodayDateKey();
        const baseXp =
          input.gameType === 'sudoku'
            ? SUDOKU_DIFFICULTY_CONFIG[input.difficulty].xpReward
            : KAKURO_DIFFICULTY_CONFIG[input.difficulty].xpReward;

        const perfectBonus = input.mistakes === 0 && input.hintsUsed === 0 ? 25 : 0;
        const dailyBonus = input.isDaily ? 75 : 0;
        let xpEarned = baseXp + perfectBonus + dailyBonus;

        // Update streak if first solve today
        let currentStreak = state.stats.currentStreak;
        if (state.stats.lastPlayedDate !== today) {
          currentStreak = isYesterday(state.stats.lastPlayedDate, today)
            ? currentStreak + 1
            : 1;
        }
        const longestStreak = Math.max(state.stats.longestStreak, currentStreak);

        const bestKey = `${input.gameType}-${input.difficulty}`;
        const prevBest = state.stats.bestTimes[bestKey];
        const nextBestTimes = {
          ...state.stats.bestTimes,
          [bestKey]:
            prevBest === undefined
              ? input.elapsedSeconds
              : Math.min(prevBest, input.elapsedSeconds),
        };

        const preliminaryStats: PlayerStats = {
          ...state.stats,
          xp: state.stats.xp + xpEarned,
          totalSolved: state.stats.totalSolved + 1,
          sudokuSolved:
            state.stats.sudokuSolved + (input.gameType === 'sudoku' ? 1 : 0),
          kakuroSolved:
            state.stats.kakuroSolved + (input.gameType === 'kakuro' ? 1 : 0),
          currentStreak,
          longestStreak,
          lastPlayedDate: today,
          bestTimes: nextBestTimes,
          totalTimeSeconds: state.stats.totalTimeSeconds + input.elapsedSeconds,
          perfectSolves:
            state.stats.perfectSolves +
            (input.mistakes === 0 && input.hintsUsed === 0 ? 1 : 0),
        };

        const newEntry: PuzzleHistoryEntry = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          gameType: input.gameType,
          difficulty: input.difficulty,
          completedAt: new Date().toISOString(),
          elapsedSeconds: input.elapsedSeconds,
          mistakes: input.mistakes,
          hintsUsed: input.hintsUsed,
          xpEarned,
          isDaily: input.isDaily,
          dailyDate: input.dailyDate,
        };

        const nextHistory = [newEntry, ...state.history].slice(0, 100);

        // Evaluate achievements
        const unlockedIds = new Set(state.achievements.map((a) => a.id));
        const newAchievements = evaluateNewAchievements(
          preliminaryStats,
          nextHistory,
          unlockedIds
        );
        const achievementXp = newAchievements.reduce((s, a) => s + a.xpReward, 0);
        xpEarned += achievementXp;

        // Weekly challenge progress
        const currentWeekKey = getWeekKey();
        const weekly =
          state.weeklyChallenge.weekKey === currentWeekKey
            ? { ...state.weeklyChallenge }
            : buildWeeklyChallenge();
        let weeklyBonusXp = 0;
        if (!weekly.completed) {
          weekly.currentCount = Math.min(weekly.targetCount, weekly.currentCount + 1);
          if (weekly.currentCount >= weekly.targetCount) {
            weekly.completed = true;
            weeklyBonusXp = weekly.xpReward;
            xpEarned += weeklyBonusXp;
          }
        }

        const finalXp = state.stats.xp + xpEarned;
        const levelInfo = computeLevelFromXp(finalXp);
        const leveledUp = levelInfo.level > state.stats.level;

        const finalStats: PlayerStats = {
          ...preliminaryStats,
          xp: finalXp,
          level: levelInfo.level,
        };

        // Update daily challenge completion
        const dailyMap = { ...state.dailyChallenges };
        if (input.isDaily && input.dailyDate) {
          const list = dailyMap[input.dailyDate] ?? buildDailyChallengesForDate(input.dailyDate);
          dailyMap[input.dailyDate] = list.map((item) =>
            item.gameType === input.gameType
              ? { ...item, completed: true, elapsedSeconds: input.elapsedSeconds }
              : item
          );
        }

        set({
          stats: finalStats,
          history: nextHistory,
          achievements: [...newAchievements, ...state.achievements],
          dailyChallenges: dailyMap,
          weeklyChallenge: weekly,
        });

        if (!state.profile.isGuest) {
          void syncCompletionToCloud(
            state.profile.id,
            finalStats,
            newEntry,
            newAchievements
          );
        }

        return {
          xpEarned,
          newAchievements,
          leveledUp,
          newLevel: levelInfo.level,
        };
      },

      resetProgress: () =>
        set({
          stats: DEFAULT_STATS,
          history: [],
          achievements: [],
          dailyChallenges: {
            [getTodayDateKey()]: buildDailyChallengesForDate(getTodayDateKey()),
          },
          weeklyChallenge: buildWeeklyChallenge(),
        }),
    }),
    {
      name: 'mindgrid-storage-v1',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
