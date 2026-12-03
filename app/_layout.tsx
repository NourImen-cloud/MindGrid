import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { fetchCloudState, getSupabaseClient } from '../src/services/supabase';
import { useTheme } from '../src/hooks/useTheme';
import { useMindGridStore } from '../src/store/useMindGridStore';

export default function RootLayout() {
  const palette = useTheme();
  const colorMode = useMindGridStore((s) => s.settings.colorMode);
  const hydrateFromCloud = useMindGridStore((s) => s.hydrateFromCloud);

  useEffect(() => {
    const sb = getSupabaseClient();
    if (!sb) return;

    void sb.auth.getSession().then(async ({ data }) => {
      const user = data.session?.user;
      if (user) {
        const cloud = await fetchCloudState(user.id);
        hydrateFromCloud({
          ...cloud,
          profile: {
            id: user.id,
            email: user.email ?? undefined,
            displayName:
              cloud?.profile?.displayName ??
              (user.user_metadata?.display_name as string | undefined) ??
              'Cozy Solver',
            isGuest: false,
          },
        });
      }
    });
  }, [hydrateFromCloud]);

  return (
    <>
      <StatusBar style={colorMode === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: palette.surface },
          headerTintColor: palette.text,
          headerTitleStyle: { fontWeight: '800' },
          contentStyle: { backgroundColor: palette.background },
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="sudoku/[id]"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="kakuro/[id]"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="settings"
          options={{ title: 'Settings & Themes', presentation: 'modal' }}
        />
      </Stack>
    </>
  );
}
