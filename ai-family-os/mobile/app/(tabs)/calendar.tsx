import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';
import { typography } from '../../src/theme/typography';

export default function CalendarScreen() {
  const [selectedDate, setSelectedDate] = useState(new Date());

  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).getDay();

  const monthStr = today.toLocaleDateString('ja-JP', { year: 'numeric', month: 'long' });

  // サンプルイベント
  const events: Record<number, Array<{ title: string; color: string; time?: string }>> = {
    [today.getDate()]: [
      { title: '\u4FDD\u80B2\u5712\u304A\u8FCE\u3048', color: '#FF8A65', time: '17:30' },
    ],
    [today.getDate() + 1]: [
      { title: '\u304A\u5F01\u5F53\u306E\u65E5', color: '#FF8A65' },
    ],
    [today.getDate() + 2]: [
      { title: '\u53C2\u89B3\u65E5', color: '#4ECDC4', time: '13:00' },
    ],
    [today.getDate() + 3]: [
      { title: '\u96C6\u91D1\u888B\u63D0\u51FA\u671F\u9650', color: '#F39C12' },
    ],
    [today.getDate() + 5]: [
      { title: '\u5C0F\u5150\u79D1\u691C\u8A3A', color: '#4ECDC4', time: '15:30' },
    ],
    [today.getDate() + 6]: [
      { title: '\u5BB6\u65CF\u304A\u51FA\u304B\u3051', color: '#27AE60', time: '10:00' },
    ],
  };

  const weeks: (number | null)[][] = [];
  let week: (number | null)[] = Array(firstDay).fill(null);
  for (let day = 1; day <= daysInMonth; day++) {
    week.push(day);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length > 0) {
    while (week.length < 7) week.push(null);
    weeks.push(week);
  }

  const selectedDay = selectedDate.getDate();
  const selectedEvents = events[selectedDay] || [];

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <View style={styles.header}>
        <Text style={styles.monthTitle}>{monthStr}</Text>
        <Button
          title="+ \u4E88\u5B9A\u3092\u8FFD\u52A0"
          onPress={() => router.push('/calendar/new')}
          size="sm"
          variant="outline"
        />
      </View>

      {/* Calendar Grid */}
      <Card style={styles.calendarCard}>
        <View style={styles.weekHeader}>
          {['\u65E5', '\u6708', '\u706B', '\u6C34', '\u6728', '\u91D1', '\u571F'].map((d, i) => (
            <Text
              key={d}
              style={[styles.weekDay, i === 0 && styles.sunday, i === 6 && styles.saturday]}
            >
              {d}
            </Text>
          ))}
        </View>
        {weeks.map((w, wi) => (
          <View key={wi} style={styles.weekRow}>
            {w.map((day, di) => {
              const isToday = day === today.getDate();
              const isSelected = day === selectedDay;
              const hasEvents = day !== null && events[day];

              return (
                <TouchableOpacity
                  key={di}
                  style={[styles.dayCell, isSelected && styles.dayCellSelected]}
                  onPress={() => day && setSelectedDate(new Date(today.getFullYear(), today.getMonth(), day))}
                  disabled={day === null}
                >
                  <Text
                    style={[
                      styles.dayText,
                      isToday && styles.dayToday,
                      isSelected && styles.dayTextSelected,
                      di === 0 && styles.sundayText,
                      di === 6 && styles.saturdayText,
                    ]}
                  >
                    {day || ''}
                  </Text>
                  {hasEvents && (
                    <View style={styles.eventDots}>
                      {events[day]!.slice(0, 3).map((e, ei) => (
                        <View key={ei} style={[styles.eventDot, { backgroundColor: e.color }]} />
                      ))}
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </Card>

      {/* Selected Day Events */}
      <View style={styles.dayEvents}>
        <Text style={styles.dayEventsTitle}>
          {selectedDate.toLocaleDateString('ja-JP', { month: 'long', day: 'numeric', weekday: 'short' })}
        </Text>
        {selectedEvents.length === 0 ? (
          <Text style={styles.noEvents}>\u4E88\u5B9A\u306F\u3042\u308A\u307E\u305B\u3093</Text>
        ) : (
          <ScrollView>
            {selectedEvents.map((event, i) => (
              <Card key={i} style={styles.eventItem}>
                <View style={styles.eventRow}>
                  <View style={[styles.eventBar, { backgroundColor: event.color }]} />
                  <View>
                    <Text style={styles.eventTitle}>{event.title}</Text>
                    {event.time && <Text style={styles.eventTime}>{event.time}</Text>}
                  </View>
                </View>
              </Card>
            ))}
          </ScrollView>
        )}
      </View>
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
  monthTitle: { ...typography.h3, color: colors.textPrimary },
  calendarCard: { marginHorizontal: spacing.xl, padding: spacing.md },
  weekHeader: { flexDirection: 'row', marginBottom: spacing.sm },
  weekDay: { flex: 1, textAlign: 'center', ...typography.caption, color: colors.textSecondary, fontWeight: '600' },
  sunday: { color: colors.error },
  saturday: { color: colors.primary },
  weekRow: { flexDirection: 'row' },
  dayCell: { flex: 1, alignItems: 'center', paddingVertical: spacing.sm, borderRadius: 8 },
  dayCellSelected: { backgroundColor: `${colors.primary}15` },
  dayText: { ...typography.body, color: colors.textPrimary },
  dayToday: { color: colors.primary, fontWeight: '700' },
  dayTextSelected: { color: colors.primary, fontWeight: '700' },
  sundayText: { color: colors.error },
  saturdayText: { color: colors.primary },
  eventDots: { flexDirection: 'row', marginTop: 2, gap: 2 },
  eventDot: { width: 5, height: 5, borderRadius: 2.5 },
  dayEvents: { flex: 1, paddingHorizontal: spacing.xl, paddingTop: spacing.lg },
  dayEventsTitle: { ...typography.h4, color: colors.textPrimary, marginBottom: spacing.md },
  noEvents: { ...typography.body, color: colors.textTertiary, textAlign: 'center', marginTop: spacing.xl },
  eventItem: { marginBottom: spacing.sm },
  eventRow: { flexDirection: 'row', alignItems: 'center' },
  eventBar: { width: 4, height: 36, borderRadius: 2, marginRight: spacing.md },
  eventTitle: { ...typography.bodyBold, color: colors.textPrimary },
  eventTime: { ...typography.small, color: colors.textSecondary },
});
