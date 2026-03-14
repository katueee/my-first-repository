import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';
import { typography } from '../../src/theme/typography';

export default function NotificationsScreen() {
  const notifications = [
    { id: '1', title: '\u304A\u305F\u3088\u308A\u306E\u89E3\u6790\u304C\u5B8C\u4E86\u3057\u307E\u3057\u305F', body: '\u82B1\u5B50\u306E\u30AF\u30E9\u30B9\u3060\u3088\u308A\u306E\u89E3\u6790\u304C\u5B8C\u4E86\u3057\u307E\u3057\u305F\u3002\u78BA\u8A8D\u3057\u3066\u30AB\u30EC\u30F3\u30C0\u30FC\u306B\u767B\u9332\u3057\u307E\u3057\u3087\u3046\u3002', time: '10\u5206\u524D', read: false, type: 'NEWSLETTER_ANALYZED' },
    { id: '2', title: '\u660E\u65E5\u306E\u4E88\u5B9A\u30EA\u30DE\u30A4\u30F3\u30C9', body: '\u660E\u65E5\u306F\u592A\u90CE\u306E\u300C\u304A\u5F01\u5F53\u306E\u65E5\u300D\u3067\u3059\u3002\u6301\u3061\u7269\uFF1A\u304A\u5F01\u5F53\u3001\u6C34\u7B52\u3001\u304A\u3057\u307C\u308A', time: '1\u6642\u9593\u524D', read: false, type: 'EVENT_TOMORROW' },
    { id: '3', title: '\u30BF\u30B9\u30AF\u304C\u5B8C\u4E86\u3057\u307E\u3057\u305F', body: '\u5065\u592A\u3055\u3093\u304C\u300C\u6D17\u6FEF\u7269\u3092\u53D6\u308A\u8FBC\u3080\u300D\u30BF\u30B9\u30AF\u3092\u5B8C\u4E86\u3057\u307E\u3057\u305F\u3002', time: '1\u65E5\u524D', read: true, type: 'TASK_ASSIGNED' },
  ];

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <View style={styles.header}>
        <Button title="\u3059\u3079\u3066\u65E2\u8AAD\u306B\u3059\u308B" onPress={() => {}} size="sm" variant="ghost" />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {notifications.map((n) => (
          <TouchableOpacity key={n.id} style={[styles.item, !n.read && styles.itemUnread]}>
            <View style={styles.itemRow}>
              {!n.read && <View style={styles.dot} />}
              <View style={styles.itemContent}>
                <Text style={styles.itemTitle}>{n.title}</Text>
                <Text style={styles.itemBody} numberOfLines={2}>{n.body}</Text>
                <Text style={styles.itemTime}>{n.time}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: spacing.xl, paddingVertical: spacing.sm },
  item: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  itemUnread: { backgroundColor: `${colors.primary}06` },
  itemRow: { flexDirection: 'row', alignItems: 'flex-start' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary, marginTop: 6, marginRight: spacing.sm },
  itemContent: { flex: 1 },
  itemTitle: { ...typography.bodyBold, color: colors.textPrimary },
  itemBody: { ...typography.small, color: colors.textSecondary, marginTop: 2 },
  itemTime: { ...typography.caption, color: colors.textTertiary, marginTop: spacing.xs },
});
