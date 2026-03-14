import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { Badge } from '../../src/components/ui/Badge';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { colors } from '../../src/theme/colors';
import { spacing, borderRadius } from '../../src/theme/spacing';
import { typography } from '../../src/theme/typography';

export default function NewslettersScreen() {
  // サンプルデータ
  const newsletters = [
    {
      id: '1',
      title: '5\u6708\u306E\u30AF\u30E9\u30B9\u3060\u3088\u308A',
      member: '\u82B1\u5B50',
      memberColor: '#4ECDC4',
      school: '\u3055\u304F\u3089\u5C0F\u5B66\u6821',
      status: 'ANALYZED',
      statusLabel: '\u89E3\u6790\u6E08\u307F',
      date: '3\u670813\u65E5',
      extractionCount: 5,
    },
    {
      id: '2',
      title: '\u4FDD\u5065\u3060\u3088\u308A',
      member: '\u592A\u90CE',
      memberColor: '#FF8A65',
      school: '\u3072\u307E\u308F\u308A\u4FDD\u80B2\u5712',
      status: 'UPLOADED',
      statusLabel: '\u672A\u89E3\u6790',
      date: '3\u670812\u65E5',
      extractionCount: 0,
    },
  ];

  const statusColors: Record<string, { bg: string; text: string }> = {
    ANALYZED: { bg: colors.successLight, text: colors.success },
    UPLOADED: { bg: colors.warningLight, text: colors.warning },
    ANALYZING: { bg: colors.infoLight, text: colors.info },
    CONFIRMED: { bg: colors.successLight, text: colors.success },
    FAILED: { bg: colors.errorLight, text: colors.error },
  };

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <View style={styles.header}>
        <Text style={styles.title}>\u304A\u305F\u3088\u308A</Text>
        <Button
          title="+ \u30A2\u30C3\u30D7\u30ED\u30FC\u30C9"
          onPress={() => {}}
          size="sm"
          variant="outline"
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {newsletters.length === 0 ? (
          <EmptyState
            icon={'\u{1F4F8}'}
            title="\u304A\u305F\u3088\u308A\u304C\u3042\u308A\u307E\u305B\u3093"
            description="\u5B66\u6821\u3084\u4FDD\u80B2\u5712\u306E\u304A\u305F\u3088\u308A\u3092\u64AE\u5F71\u3057\u3066\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u3057\u307E\u3057\u3087\u3046\u3002AI\u304C\u4E88\u5B9A\u3084\u6301\u3061\u7269\u3092\u81EA\u52D5\u3067\u62BD\u51FA\u3057\u307E\u3059\u3002"
            actionLabel="\u304A\u305F\u3088\u308A\u3092\u64AE\u5F71"
            onAction={() => {}}
          />
        ) : (
          <View style={styles.list}>
            {newsletters.map((nl) => {
              const sc = statusColors[nl.status] || statusColors['UPLOADED'];
              return (
                <TouchableOpacity key={nl.id} activeOpacity={0.7}>
                  <Card style={styles.card}>
                    <View style={styles.cardHeader}>
                      <View style={styles.cardInfo}>
                        <Text style={styles.cardTitle}>{nl.title || '\u304A\u305F\u3088\u308A'}</Text>
                        <View style={styles.cardMeta}>
                          <Text style={[styles.cardMember, { color: nl.memberColor }]}>{nl.member}</Text>
                          <Text style={styles.cardSchool}>{nl.school}</Text>
                        </View>
                        <Text style={styles.cardDate}>{nl.date}</Text>
                      </View>
                      <Badge
                        label={nl.statusLabel}
                        backgroundColor={sc.bg}
                        color={sc.text}
                      />
                    </View>
                    {nl.status === 'ANALYZED' && (
                      <View style={styles.extractionInfo}>
                        <Text style={styles.extractionText}>
                          {nl.extractionCount}\u4EF6\u306E\u60C5\u5831\u3092\u62BD\u51FA\u3057\u307E\u3057\u305F
                        </Text>
                        <Button
                          title="\u78BA\u8A8D\u3059\u308B"
                          onPress={() => {}}
                          size="sm"
                          variant="ghost"
                        />
                      </View>
                    )}
                    {nl.status === 'UPLOADED' && (
                      <View style={styles.extractionInfo}>
                        <Button
                          title="AI\u3067\u89E3\u6790\u3059\u308B"
                          onPress={() => {}}
                          size="sm"
                        />
                      </View>
                    )}
                  </Card>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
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
  list: { paddingHorizontal: spacing.xl },
  card: { marginBottom: spacing.md },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardInfo: { flex: 1, marginRight: spacing.md },
  cardTitle: { ...typography.bodyBold, color: colors.textPrimary },
  cardMeta: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.xs, gap: spacing.sm },
  cardMember: { ...typography.smallBold },
  cardSchool: { ...typography.small, color: colors.textSecondary },
  cardDate: { ...typography.caption, color: colors.textTertiary, marginTop: 2 },
  extractionInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  extractionText: { ...typography.small, color: colors.success },
});
