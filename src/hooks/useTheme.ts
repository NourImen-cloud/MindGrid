import { useMindGridStore } from '../store/useMindGridStore';
import { getPalette, MindGridPalette } from '../themes/themes';

export function useTheme(): MindGridPalette {
  const themeId = useMindGridStore((s) => s.settings.themeId);
  const colorMode = useMindGridStore((s) => s.settings.colorMode);
  return getPalette(themeId, colorMode);
}
