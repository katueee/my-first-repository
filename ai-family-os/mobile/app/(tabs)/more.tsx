import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../../src/components/ui/Card';
import { colors } from '../../src/theme/colors';
import { spacing, borderRadius } from '../../src/theme/spacing';
import { typography } from '../../src/theme/typography';
import { useAuthStore } from '../../src/store/authStore';

export default function MoreScreen() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const menuItems = [
    {
      section: '\u751F\u6D3B\u7BA1\u7406',
      items: [
        { icon: '\u{1F37D}', title: '\u732E\u7ACB', description: 'AI\u304C\u732E\u7ACB\u3092\u63D0\u6848', route: '/meals' },
        { icon: '\u{1F6D2}', title: '\u8CB7\u3044\u7269\u30EA\u30B9\u30C8', description: '\u732E\u7ACB\u304B\u3089\u81EA\u52D5\u751F\u6210', route: '/shopping' },
        { icon: '\u{1F4AC}', title: 'AI\u30C1\u30E3\u30C3\u30C8', description: '\u5BB6\u5EAD\u306E\u30A2\u30B7\u30B9\u30BF\u30F3\u30C8', route: '/chat' },
      ],
    },
    {
      section: '\u8A2D\u5B9A',
      items: [
        { icon: '\u{1F46A}', title: '\u5BB6\u65CF\u7BA1\u7406', description: '\u30E1\u30F3\u30D0\u30FC\u306E\u8FFD\u52A0\u30FB\u7DE8\u96C6', route: '/settings/family' },
        { icon: '\u{2699}', title: '\u30A2\u30D7\u30EA\u8A2D\u5B9A', description: '\u901A\u77E5\u30FB\u8868\u793A\u8A2D\u5B9A', route: '/settings' },
      ],
    },
  ];

  const handleLogout = () => {
    logout();
    router.replace('/(auth)/login');
  };

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile */}
        <View style={styles.profile}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.displayName?.charAt(0) || '?'}</Text>
          </View>
          <View>
            <Text style={styles.userName}>{user?.displayName || '\u30E6\u30FC\u30B6\u30FC'}</Text>
            <Text style={styles.userEmail}>{user?.email || ''}</Text>
          </View>
        </View>

        {/* Menu Sections */}
        {menuItems.map((section) => (
          <View key={section.section} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.section}</Text>
            <Card padding="xs">
              {section.items.map((item, i) => (
                <TouchableOpacity
                  key={item.title}
                  style={[styles.menuItem, i < section.items.length - 1 && styles.menuItemBorder]}
                  onPress={() => router.push(item.route as any)}
                  activeOpacity={0.6}
                >
                  <Text style={styles.menuIcon}>{item.icon}</Text>
                  <View style={styles.menuContent}>
                    <Text style={styles.menuTitle}>{item.title}</Text>
                    <Text style={styles.menuDesc}>{item.description}</Text>
                  </View>
                  <Text style={styles.menuArrow}>{'\u203A'}</Text>
                </TouchableOpacity>
              ))}
            </Card>
          </View>
        ))}

        {/* Logout */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>\u30ED\u30B0\u30A2\u30A6\u30C8</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.version}>
          <Text style={styles.versionText}>AI Family OS v0.1.0 (MVP)</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.lg,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: `${colors.primary}20`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 24, fontWeight: '700', color: colors.primary },
  userName: { ...typography.h3, color: colors.textPrimary },
  userEmail: { ...typography.small, color: colors.textSecondary },
  section: { paddingHorizontal: spacing.xl, marginBottom: spacing.lg },
  sectionTitle: { ...typography.smallBold, color: colors.textSecondary, marginBottom: spacing.sm, textTransform: 'uppercase' },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: spacing.md },
  menuItemBorder: { borderBottomWidth: 0.5, borderBottomColor: colors.borderLight },
  menuIcon: { fontSize: 24, marginRight: spacing.md },
  menuContent: { flex: 1 },
  menuTitle: { ...typography.bodyBold, color: colors.textPrimary },
  menuDesc: { ...typography.caption, color: colors.textSecondary },
  menuArrow: { fontSize: 20, color: colors.textTertiary },
  logoutButton: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center',
  },
  logoutText: { ...typography.bodyBold, color: colors.error },
  version: { alignItems: 'center', padding: spacing.xl },
  versionText: { ...typography.caption, color: colors.textTertiary },
});
