import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { EventCategoryLabel } from '@family-os/shared';
import type { CalendarEvent } from '@family-os/shared';

interface EventCardProps {
  event: CalendarEvent;
  memberColor?: string;
  memberName?: string;
  onPress?: () => void;
}

export function EventCard({ event, memberColor, memberName, onPress }: EventCardProps) {
  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
  };

  const categoryColor = colors.categoryColors[event.category as keyof typeof colors.categoryColors] || colors.textSecondary;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Card style={styles.card}>
        <View style={styles.row}>
          <View style={[styles.colorBar, { backgroundColor: memberColor || categoryColor }]} />
          <View style={styles.content}>
            <View style={styles.header}>
              <Text style={styles.title} numberOfLines={1}>{event.title}</Text>
              <Badge
                label={EventCategoryLabel[event.category as keyof typeof EventCategoryLabel] || event.category}
                backgroundColor={`${categoryColor}20`}
                color={categoryColor}
              />
            </View>
            <View style={styles.details}>
              <Text style={styles.time}>
                {event.isAllDay ? '終日' : formatTime(event.startDate)}
                {event.endDate && !event.isAllDay && ` - ${formatTime(event.endDate)}`}
              </Text>
              {memberName && (
                <Text style={[styles.member, { color: memberColor }]}>{memberName}</Text>
              )}
            </View>
            {event.items && (event.items as string[]).length > 0 && (
              <View style={styles.items}>
                <Text style={styles.itemsLabel}>持ち物: </Text>
                <Text style={styles.itemsText}>{(event.items as string[]).join('、')}</Text>
              </View>
            )}
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.sm, padding: 0, overflow: 'hidden' },
  row: { flexDirection: 'row' },
  colorBar: { width: 4, borderTopLeftRadius: 12, borderBottomLeftRadius: 12 },
  content: { flex: 1, padding: spacing.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { ...typography.bodyBold, color: colors.textPrimary, flex: 1, marginRight: spacing.sm },
  details: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.xs },
  time: { ...typography.small, color: colors.textSecondary },
  member: { ...typography.small, marginLeft: spacing.sm, fontWeight: '600' },
  items: { flexDirection: 'row', marginTop: spacing.xs, flexWrap: 'wrap' },
  itemsLabel: { ...typography.caption, color: colors.accent, fontWeight: '600' },
  itemsText: { ...typography.caption, color: colors.textSecondary, flex: 1 },
});
