import React from 'react';
import { Pressable } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { ArrowLeft, CalendarDays, Gamepad2, Home, User } from 'lucide-react-native';
import { useTheme } from '../../src/hooks/useTheme';

export default function TabsLayout() {
  const palette = useTheme();
  const router = useRouter();

  const backToHomeButton = () => (
    <Pressable
      onPress={() => router.push('/(tabs)')}
      style={{ paddingHorizontal: 14, paddingVertical: 6 }}
      accessibilityLabel="Back to puzzle"
    >
      <ArrowLeft size={20} color={palette.text} />
    </Pressable>
  );

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: palette.surface },
        headerTintColor: palette.text,
        headerTitleStyle: { fontWeight: '800' },
        headerShadowVisible: false,
        headerLeft: backToHomeButton,
        tabBarStyle: { display: 'none' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          headerShown: false,
          tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="games"
        options={{
          title: 'Games',
          tabBarIcon: ({ color, size }) => <Gamepad2 size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="challenges"
        options={{
          title: 'Daily',
          headerTitle: 'Daily Challenges',
          tabBarIcon: ({ color, size }) => <CalendarDays size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <User size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
