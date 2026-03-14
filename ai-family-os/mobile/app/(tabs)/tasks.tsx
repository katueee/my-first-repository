import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { Badge } from '../../src/components/ui/Badge';
import { colors } from '../../src/theme/colors';
import { spacing, borderRadius } from '../../src/theme/spacing';
import { typography } from '../../src/theme/typography';

type FilterStatus = 'ALL' | 'TODO' | 'DONE';

export default function TasksScreen() {
  const [filter, setFilter] = useState<FilterStatus>('ALL');

  // サンプルデータ
  const tasks = [
    { id: '1', title: '\u96C6\u91D1\u888B\u3092\u63D0\u51FA\u3059\u308B', description: '\u82B1\u5B50\u306E\u6559\u6750\u8CBB 2,500\u5186', status: 'TODO', priority: 'HIGH', category: '\u5B66\u6821\u95A2\u9023', assignee: '\u7F8E\u54B2', assigneeColor: '#E91E63', dueDate: '3/17' },
    { id: '2', title: '\u304A\u5F01\u5F53\u3092\u4F5C\u308B', description: '\u592A\u90CE\u306E\u4FDD\u80B2\u5712\u7528', status: 'TODO', priority: 'HIGH', category: '\u80B2\u5150', assignee: '\u7F8E\u54B2', assigneeColor: '#E91E63', dueDate: '\u660E\u65E5' },
    { id: '3', title: '\u725B\u4E73\u3092\u8CB7\u3046', status: 'TODO', priority: 'MEDIUM', category: '\u8CB7\u3044\u7269', assignee: null, assigneeColor: null, dueDate: null },
    { id: '4', title: '\u82B1\u5B50\u306E\u4E0A\u5C65\u304D\u3092\u6D17\u3046', status: 'TODO', priority: 'LOW', category: '\u80B2\u5150', assignee: '\u5065\u592A', assigneeColor: '#4A90D9', dueDate: null },
    { id: '5', title: '\u30A8\u30A2\u30B3\u30F3\u306E\u30D5\u30A3\u30EB\u30BF\u30FC\u6383\u9664', status: 'TODO', priority: 'LOW', category: '\u5BB6\u4E8B', assignee: null, assigneeColor: null, dueDate: null },
    { id: '6', title: '\u6D17\u6FEF\u7269\u3092\u53D6\u308A\u8FBC\u3080', status: 'DONE', priority: 'MEDIUM', category: '\u5BB6\u4E8B', assignee: '\u5065\u592A', assigneeColor: '#4A90D9', dueDate: null },
  ];

  const filtered = filter === 'ALL' ? tasks : tasks.filter((t) => t.status === filter);

  const priorityColors: Record<string, string> = {
    HIGH: colors.warning,
    URGENT: colors.error,
    MEDIUM: colors.primary,
    LOW: colors.textTertiary,
  };

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <View style={styles.header}>
        <Text style={styles.title}>\u30BF\u30B9\u30AF</Text>
        <Button
          title="+ \u8FFD\u52A0"
          onPress={() => router.push('/tasks/new')}
          size="sm"
          variant="outline"
        />
      </View>

      {/* Filters */}
      <View style={styles.filters}>
        {([['ALL', '\u3059\u3079\u3066'], ['TODO', '\u672A\u5B8C\u4E86'], ['DONE', '\u5B8C\u4E86']] as [FilterStatus, string][]).map(([key, label]) => (
          <TouchableOpacity
            key={key}
            style={[styles.filterChip, filter === key && styles.filterChipActive]}
            onPress={() => setFilter(key)}
          >
            <Text style={[styles.filterText, filter === key && styles.filterTextActive]}>
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Card style={styles.taskList} padding="xs">
          {filtered.map((task) => {
            const isDone = task.status === 'DONE';
            return (
              <View key={task.id} style={styles.taskRow}>
                <View style={[styles.checkbox, isDone && styles.checkboxDone]}>
                  {isDone && <Text style={styles.checkmark}>{'\u2713'}</Text>}
                </View>
                <View style={styles.taskContent}>
                  <Text style={[styles.taskTitle, isDone && styles.taskTitleDone]} numberOfLines={1}>
                    {task.title}
                  </Text>
                  <View style={styles.taskMeta}>
                    {task.priority !== 'MEDIUM' && (
                      <Badge
                        label={task.priority === 'HIGH' ? '\u9AD8' : task.priority === 'URGENT' ? '\u81F3\u6025' : '\u4F4E'}
                        backgroundColor={`${priorityColors[task.priority]}20`}
                        color={priorityColors[task.priority] || colors.textTertiary}
                      />
                    )}
                    <Text style={styles.taskCategory}>{task.category}</Text>
                    {task.assignee && (
                      <Text style={[styles.taskAssignee, { color: task.assigneeColor || colors.textSecondary }]}>
                        {task.assignee}
                      </Text>
                    )}
                    {task.dueDate && (
                      <Text style={styles.taskDue}>{task.dueDate}</Text>
                    )}
                  </View>
                </View>
              </View>
            );
          })}
        </Card>
        <View style={{ height: spacing['3xl'] }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  title: { ...typography.h2, color: colors.textPrimary },
  filters: {
    flexDirection: 'row',
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.chip,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: { ...typography.small, color: colors.textSecondary },
  filterTextActive: { color: colors.textOnPrimary },
  taskList: { marginHorizontal: spacing.xl },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.borderLight,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  checkboxDone: { backgroundColor: colors.success, borderColor: colors.success },
  checkmark: { color: '#fff', fontSize: 14, fontWeight: '700' },
  taskContent: { flex: 1 },
  taskTitle: { ...typography.body, color: colors.textPrimary },
  taskTitleDone: { textDecorationLine: 'line-through', color: colors.textTertiary },
  taskMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 3, gap: spacing.sm },
  taskCategory: { ...typography.caption, color: colors.textTertiary },
  taskAssignee: { ...typography.caption, fontWeight: '600' },
  taskDue: { ...typography.caption, color: colors.textSecondary },
});
