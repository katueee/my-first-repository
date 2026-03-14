import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colors } from '../src/theme/colors';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.textPrimary,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="calendar/new"
          options={{ title: '予定を追加', presentation: 'modal' }}
        />
        <Stack.Screen
          name="tasks/new"
          options={{ title: 'タスクを追加', presentation: 'modal' }}
        />
        <Stack.Screen name="notifications/index" options={{ title: '通知' }} />
        <Stack.Screen name="settings/index" options={{ title: '設定' }} />
        <Stack.Screen name="settings/family" options={{ title: '家族管理' }} />
      </Stack>
    </>
  );
}
