import React from 'react';
import { Tabs } from 'expo-router';
import { Text, StyleSheet } from 'react-native';
import { colors } from '../../src/theme/colors';

function TabIcon({ label, focused }: { label: string; focused: boolean }) {
  const icons: Record<string, string> = {
    'index': '\u{1F3E0}',
    'calendar': '\u{1F4C5}',
    'tasks': '\u2705',
    'newsletters': '\u{1F4C4}',
    'more': '\u22EF',
  };
  return <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.5 }}>{icons[label] || '\u2022'}</Text>;
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        headerStyle: { backgroundColor: colors.surface },
        headerShadowVisible: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: '\u30DB\u30FC\u30E0',
          tabBarIcon: ({ focused }) => <TabIcon label="index" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          title: '\u30AB\u30EC\u30F3\u30C0\u30FC',
          tabBarIcon: ({ focused }) => <TabIcon label="calendar" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="tasks"
        options={{
          title: '\u30BF\u30B9\u30AF',
          tabBarIcon: ({ focused }) => <TabIcon label="tasks" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="newsletters"
        options={{
          title: '\u304A\u305F\u3088\u308A',
          tabBarIcon: ({ focused }) => <TabIcon label="newsletters" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: '\u305D\u306E\u4ED6',
          tabBarIcon: ({ focused }) => <TabIcon label="more" focused={focused} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.borderLight,
    height: 88,
    paddingTop: 8,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
});
