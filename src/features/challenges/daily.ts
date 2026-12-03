import { DailyChallengeItem, Difficulty, WeeklyChallenge } from '../../types';

export function getTodayDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getWeekKey(date: Date = new Date()): string {
  const temp = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = temp.getUTCDay() || 7;
  temp.setUTCDate(temp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((temp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${temp.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function buildDailyChallengesForDate(dateKey: string): DailyChallengeItem[] {
  const dayNum = Number(dateKey.split('-')[2] || 1);
  const sudokuDiffs: Difficulty[] = ['easy', 'medium', 'hard', 'medium'];
  const kakuroDiffs: Difficulty[] = ['easy', 'medium', 'easy', 'hard'];

  return [
    {
      date: dateKey,
      gameType: 'sudoku',
      difficulty: sudokuDiffs[dayNum % sudokuDiffs.length],
      seed: `daily-sudoku-${dateKey}`,
      completed: false,
      xpBonus: 75,
    },
    {
      date: dateKey,
      gameType: 'kakuro',
      difficulty: kakuroDiffs[dayNum % kakuroDiffs.length],
      seed: `daily-kakuro-${dateKey}`,
      completed: false,
      xpBonus: 90,
    },
  ];
}

export function buildWeeklyChallenge(date: Date = new Date()): WeeklyChallenge {
  const weekKey = getWeekKey(date);
  return {
    weekKey,
    title: 'Mindful Five',
    description: 'Complete 5 puzzles of any difficulty this week to earn a weekly bonus.',
    targetCount: 5,
    currentCount: 0,
    xpReward: 200,
    completed: false,
  };
}
