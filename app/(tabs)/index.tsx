import React from 'react';
import SudokuScreen from '../sudoku/[id]';

/**
 * The Home screen opens directly into the Cozy Corner workspace
 * (Top Bar + Date/Clock + Cozy Cat + Music Player + Live Sudoku Board + Vertical Controls),
 * matching the signature MindGrid aesthetic immediately on launch.
 */
export default function HomeScreen() {
  return <SudokuScreen />;
}
