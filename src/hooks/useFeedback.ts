import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { useMindGridStore } from '../store/useMindGridStore';

export function useFeedback() {
  const hapticsEnabled = useMindGridStore((s) => s.settings.hapticsEnabled);

  const tapLight = () => {
    if (!hapticsEnabled || Platform.OS === 'web') return;
    void Haptics.selectionAsync();
  };

  const tapSuccess = () => {
    if (!hapticsEnabled || Platform.OS === 'web') return;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const tapError = () => {
    if (!hapticsEnabled || Platform.OS === 'web') return;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  };

  return { tapLight, tapSuccess, tapError };
}
