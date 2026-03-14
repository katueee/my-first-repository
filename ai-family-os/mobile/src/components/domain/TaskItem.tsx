import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '../../theme/colors';
import { borderRadius, spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { TaskPriorityLabel, TaskCategoryLabel } from '@family-os/shared';
import type { Task } from '@family-os/shared';

interface TaskItemProps {
  task: Task;
  assigneeName?: string;
  assigneeColor?: string;
  onToggle?: () => void;
  onPress?: () => void;
}

export function TaskItem({ task, assigneeName, assigneeColor, onToggle, onPress }: TaskItemProps) {
  const isDone = task.status === 'DONE';
  const priorityColors: Record<string, string> = {
    URGENT: colors.error,
    HIGH: colors.warning,
    MEDIUM: colors.primary,
    LOW: colors.textTertiary,
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <TouchableOpacity
        style={[styles.checkbox, isDone && styles.checkboxDone]}
        onPress={onToggle}
        activeOpacity={0.6}
      >
        {isDone && <Text style={styles.checkmark}>&#10003;</Text>}
      </TouchableOpacity>
      <View style={styles.content}>
        <Text style={[styles.title, isDone && styles.titleDone]} numberOfLines={1}>
          {task.title}
        </Text>
        <View style={styles.meta}>
          {task.priority !== 'MEDIUM' && (
            <Text style={[styles.priority, { color: priorityColors[task.priority] }]}>
              {TaskPriorityLabel[task.priority as keyof typeof TaskPriorityLabel]}
            </Text>
          )}
          <Text style={styles.category}>
            {TaskCategoryLabel[task.category as keyof typeof TaskCategoryLabel]}
          </Text>
          {assigneeName && (
            <Text style={[styles.assignee, { color: assigneeColor || colors.textSecondary }]}>
              {assigneeName}
            </Text>
          )}
          {task.dueDate && (
            <Text style={styles.dueDate}>
              {new Date(task.dueDate).toLocaleDateString('ja-JP', { month: 'short', day: 'numeric' })}
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: borderRadius.sm,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  checkboxDone: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  checkmark: {
    color: colors.textOnPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  content: { flex: 1 },
  title: { ...typography.body, color: colors.textPrimary },
  titleDone: { textDecorationLine: 'line-through', color: colors.textTertiary },
  meta: { flexDirection: 'row', alignItems: 'center', marginTop: 2, gap: spacing.sm },
  priority: { ...typography.caption, fontWeight: '600' },
  category: { ...typography.caption, color: colors.textTertiary },
  assignee: { ...typography.caption, fontWeight: '600' },
  dueDate: { ...typography.caption, color: colors.textSecondary },
});
