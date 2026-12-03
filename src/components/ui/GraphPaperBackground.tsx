import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, Path, Pattern, Rect } from 'react-native-svg';
import { useMindGridStore } from '../../store/useMindGridStore';
import { useTheme } from '../../hooks/useTheme';

export function GraphPaperBackground({ children }: { children: React.ReactNode }) {
  const palette = useTheme();
  const colorMode = useMindGridStore((s) => s.settings.colorMode);
  const lineColor =
    colorMode === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.32)';

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        <Defs>
          <Pattern id="grid" width="26" height="26" patternUnits="userSpaceOnUse">
            <Path
              d="M 26 0 L 0 0 0 26"
              fill="none"
              stroke={lineColor}
              strokeWidth="1"
            />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#grid)" />
      </Svg>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
