import { Achievement, PlayerStats, PuzzleHistoryEntry } from '../../types';

export const ACHIEVEMENTS_CATALOG: Omit<Achievement, 'unlockedAt'>[] = [
  {
    id: 'first-solve',
    title: 'First Light',
    description: 'Complete your very first MindGrid puzzle.',
    icon: '🌱',
    xpReward: 40,
  },
  {
    id: 'sudoku-apprentice',
    title: 'Grid Explorer',
    description: 'Solve 5 Sudoku puzzles.',
    icon: '🔢',
    xpReward: 80,
  },
  {
    id: 'kakuro-apprentice',
    title: 'Cross-Sum Initiate',
    description: 'Solve 5 Kakuro puzzles.',
    icon: '➕',
    xpReward: 100,
  },
  {
    id: 'perfect-mind',
    title: 'Calm Precision',
    description: 'Complete any puzzle with 0 mistakes and 0 hints.',
    icon: '✨',
    xpReward: 120,
  },
  {
    id: 'streak-3',
    title: 'Three-Day Habit',
    description: 'Maintain a 3-day daily puzzle streak.',
    icon: '🔥',
    xpReward: 100,
  },
  {
    id: 'streak-7',
    title: 'Weekly Ritual',
    description: 'Maintain a 7-day daily puzzle streak.',
    icon: '🏆',
    xpReward: 250,
  },
  {
    id: 'expert-solver',
    title: 'Master Tactician',
    description: 'Complete an Expert difficulty puzzle.',
    icon: '🧠',
    xpReward: 200,
  },
];

export function computeLevelFromXp(xp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progress: number;
} {
  // Gentle quadratic progression: level 1 = 0, level 2 = 150, level 3 = 350, etc.
  let level = 1;
  let threshold = 0;
  let step = 150;

  while (xp >= threshold + step) {
    threshold += step;
    level++;
    step += 75;
  }

  const currentLevelXp = xp - threshold;
  const nextLevelXp = step;
  return {
    level,
    currentLevelXp,
    nextLevelXp,
    progress: Math.min(1, currentLevelXp / nextLevelXp),
  };
}

export function evaluateNewAchievements(
  stats: PlayerStats,
  history: PuzzleHistoryEntry[],
  alreadyUnlockedIds: Set<string>
): Achievement[] {
  const newlyUnlocked: Achievement[] = [];
  const now = new Date().toISOString();

  const check = (id: string, condition: boolean) => {
    if (condition && !alreadyUnlockedIds.has(id)) {
      const def = ACHIEVEMENTS_CATALOG.find((a) => a.id === id);
      if (def) {
        newlyUnlocked.push({ ...def, unlockedAt: now });
      }
    }
  };

  check('first-solve', stats.totalSolved >= 1);
  check('sudoku-apprentice', stats.sudokuSolved >= 5);
  check('kakuro-apprentice', stats.kakuroSolved >= 5);
  check('perfect-mind', stats.perfectSolves >= 1);
  check('streak-3', stats.currentStreak >= 3 || stats.longestStreak >= 3);
  check('streak-7', stats.currentStreak >= 7 || stats.longestStreak >= 7);
  check(
    'expert-solver',
    history.some((entry) => entry.difficulty === 'expert')
  );

  return newlyUnlocked;
}
