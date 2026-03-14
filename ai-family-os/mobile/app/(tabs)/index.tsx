import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../../src/components/ui/Card';
import { colors } from '../../src/theme/colors';
import { spacing, borderRadius } from '../../src/theme/spacing';
import { typography } from '../../src/theme/typography';
import { useAuthStore } from '../../src/store/authStore';

export default function HomeScreen() {
  const user = useAuthStore((s) => s.user);
  const [refreshing, setRefreshing] = React.useState(false);

  const now = new Date();
  const greeting = now.getHours() < 12 ? '\u304A\u306F\u3088\u3046\u3054\u3056\u3044\u307E\u3059' : now.getHours() < 18 ? '\u3053\u3093\u306B\u3061\u306F' : '\u304A\u3064\u304B\u308C\u3055\u307E\u3067\u3059';
  const dateStr = now.toLocaleDateString('ja-JP', { month: 'long', day: 'numeric', weekday: 'short' });

  const onRefresh = async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  // サンプルデータ (実運用ではAPIから取得)
  const todayEvents = [
    { id: '1', title: '\u4FDD\u80B2\u5712\u304A\u8FCE\u3048', time: '17:30', member: '\u592A\u90CE', color: '#FF8A65' },
    { id: '2', title: '\u5C0F\u5B66\u6821 \u53C2\u89B3\u65E5', time: '13:00-15:00', member: '\u82B1\u5B50', color: '#4ECDC4', items: ['\u30B9\u30EA\u30C3\u30D1'] },
  ];

  const todayTasks = [
    { id: '1', title: '\u96C6\u91D1\u888B\u3092\u63D0\u51FA (\u82B1\u5B50)', done: false, priority: 'HIGH' },
    { id: '2', title: '\u725B\u4E73\u3092\u8CB7\u3046', done: false, priority: 'MEDIUM' },
    { id: '3', title: '\u6D17\u6FEF\u7269\u3092\u53D6\u308A\u8FBC\u3080', done: true, priority: 'MEDIUM' },
    { id: '4', title: '\u304A\u5F01\u5F53\u3092\u4F5C\u308B (\u592A\u90CE)', done: false, priority: 'HIGH' },
  ];

  const todayMeals = [
    { type: '\u5915\u98DF', dishes: ['\u9D8F\u306E\u7167\u308A\u713C\u304D', '\u307B\u3046\u308C\u3093\u8349\u306E\u304A\u3072\u305F\u3057', '\u5473\u564C\u6C41'] },
  ];

  const notifications = [
    { id: '1', text: '\u304A\u305F\u3088\u308A\u306E\u89E3\u6790\u304C\u5B8C\u4E86\u3057\u307E\u3057\u305F' },
    { id: '2', text: '\u660E\u65E5: \u5F01\u5F53\u306E\u65E5(\u592A\u90CE)' },
  ];

  const doneCount = todayTasks.filter((t) => t.done).length;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting}\u3001{user?.displayName || '\u3055\u3093'}</Text>
            <Text style={styles.date}>{dateStr}</Text>
          </View>
          <TouchableOpacity
            style={styles.notifButton}
            onPress={() => router.push('/notifications')}
          >
            <Text style={styles.notifIcon}>{'\u{1F514}'}</Text>
            <View style={styles.notifBadge}>
              <Text style={styles.notifBadgeText}>{notifications.length}</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Today's Events */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{'\u{1F4CB}'} \u4ECA\u65E5\u306E\u4E88\u5B9A</Text>
          {todayEvents.map((event) => (
            <Card key={event.id} style={styles.eventCard}>
              <View style={styles.eventRow}>
                <View style={[styles.eventDot, { backgroundColor: event.color }]} />
                <View style={styles.eventContent}>
                  <View style={styles.eventHeader}>
                    <Text style={[styles.eventMember, { color: event.color }]}>{event.member}</Text>
                    <Text style={styles.eventTitle}> - {event.title}</Text>
                  </View>
                  <Text style={styles.eventTime}>{event.time}</Text>
                  {event.items && (
                    <Text style={styles.eventItems}>\u6301\u3061\u7269: {event.items.join('\u3001')}</Text>
                  )}
                </View>
              </View>
            </Card>
          ))}
        </View>

        {/* Today's Tasks */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{'\u2705'} \u4ECA\u65E5\u306E\u30BF\u30B9\u30AF ({doneCount}/{todayTasks.length})</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/tasks')}>
              <Text style={styles.seeAll}>\u3059\u3079\u3066\u898B\u308B</Text>
            </TouchableOpacity>
          </View>
          <Card padding="sm">
            {todayTasks.map((task) => (
              <View key={task.id} style={styles.taskRow}>
                <View
                  style={[
                    styles.taskCheckbox,
                    task.done && styles.taskCheckboxDone,
                  ]}
                >
                  {task.done && <Text style={styles.taskCheckmark}>{'\u2713'}</Text>}
                </View>
                <Text
                  style={[styles.taskTitle, task.done && styles.taskTitleDone]}
                  numberOfLines={1}
                >
                  {task.title}
                </Text>
                {task.priority === 'HIGH' && !task.done && (
                  <View style={styles.priorityBadge}>
                    <Text style={styles.priorityText}>\u9AD8</Text>
                  </View>
                )}
              </View>
            ))}
          </Card>
        </View>

        {/* Today's Meal */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{'\u{1F37D}'} \u4ECA\u65E5\u306E\u732E\u7ACB</Text>
          {todayMeals.map((meal, i) => (
            <Card key={i}>
              <Text style={styles.mealType}>{meal.type}</Text>
              {meal.dishes.map((dish, j) => (
                <Text key={j} style={styles.mealDish}>{'\u30FB'} {dish}</Text>
              ))}
            </Card>
          ))}
        </View>

        {/* Notifications */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{'\u{1F514}'} \u901A\u77E5 ({notifications.length}\u4EF6)</Text>
          <Card padding="sm">
            {notifications.map((n) => (
              <View key={n.id} style={styles.notifRow}>
                <View style={styles.notifDot} />
                <Text style={styles.notifText}>{n.text}</Text>
              </View>
            ))}
          </Card>
        </View>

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
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  greeting: { ...typography.h3, color: colors.textPrimary },
  date: { ...typography.body, color: colors.textSecondary, marginTop: 2 },
  notifButton: { position: 'relative', padding: spacing.sm },
  notifIcon: { fontSize: 24 },
  notifBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: colors.error,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBadgeText: { ...typography.caption, color: colors.textOnPrimary, fontWeight: '700', fontSize: 10 },

  section: { paddingHorizontal: spacing.xl, marginBottom: spacing.xl },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { ...typography.h4, color: colors.textPrimary, marginBottom: spacing.md },
  seeAll: { ...typography.small, color: colors.primary },

  eventCard: { marginBottom: spacing.sm },
  eventRow: { flexDirection: 'row', alignItems: 'flex-start' },
  eventDot: { width: 10, height: 10, borderRadius: 5, marginTop: 5, marginRight: spacing.md },
  eventContent: { flex: 1 },
  eventHeader: { flexDirection: 'row', alignItems: 'center' },
  eventMember: { ...typography.bodyBold },
  eventTitle: { ...typography.body, color: colors.textPrimary },
  eventTime: { ...typography.small, color: colors.textSecondary, marginTop: 2 },
  eventItems: { ...typography.caption, color: colors.accent, marginTop: 2 },

  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.borderLight,
  },
  taskCheckbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: colors.border,
    marginRight: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskCheckboxDone: { backgroundColor: colors.success, borderColor: colors.success },
  taskCheckmark: { color: '#fff', fontSize: 12, fontWeight: '700' },
  taskTitle: { ...typography.body, color: colors.textPrimary, flex: 1 },
  taskTitleDone: { textDecorationLine: 'line-through', color: colors.textTertiary },
  priorityBadge: {
    backgroundColor: colors.warningLight,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: borderRadius.chip,
  },
  priorityText: { ...typography.caption, color: colors.warning, fontWeight: '600' },

  mealType: { ...typography.bodyBold, color: colors.textPrimary, marginBottom: spacing.xs },
  mealDish: { ...typography.body, color: colors.textSecondary, marginLeft: spacing.sm },

  notifRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  notifDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary,
    marginRight: spacing.md,
  },
  notifText: { ...typography.small, color: colors.textSecondary, flex: 1 },
});
