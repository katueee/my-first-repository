import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { MemberAvatar } from '../../src/components/domain/MemberAvatar';
import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';
import { typography } from '../../src/theme/typography';
import { SchoolTypeLabel } from '@family-os/shared';

export default function FamilySettingsScreen() {
  // サンプルデータ
  const family = {
    name: '\u7530\u4E2D\u5BB6',
    inviteCode: 'TANAKA01',
    members: [
      { name: '\u7F8E\u54B2', role: 'PARENT', color: '#E91E63', school: null },
      { name: '\u5065\u592A', role: 'PARENT', color: '#4A90D9', school: null },
      { name: '\u82B1\u5B50', role: 'CHILD', color: '#4ECDC4', school: '\u3055\u304F\u3089\u5C0F\u5B66\u6821', grade: '1\u5E742\u7D44', schoolType: 'ELEMENTARY' },
      { name: '\u592A\u90CE', role: 'CHILD', color: '#FF8A65', school: '\u3072\u307E\u308F\u308A\u4FDD\u80B2\u5712', grade: '\u5E74\u5C11', schoolType: 'NURSERY' },
    ],
  };

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView>
        <View style={styles.section}>
          <Card>
            <Text style={styles.familyName}>{family.name}</Text>
            <View style={styles.inviteRow}>
              <Text style={styles.inviteLabel}>\u62DB\u5F85\u30B3\u30FC\u30C9: </Text>
              <Text style={styles.inviteCode}>{family.inviteCode}</Text>
            </View>
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>\u5BB6\u65CF\u30E1\u30F3\u30D0\u30FC</Text>
          {family.members.map((member, i) => (
            <Card key={i} style={styles.memberCard}>
              <View style={styles.memberRow}>
                <MemberAvatar name={member.name} color={member.color} size={44} />
                <View style={styles.memberInfo}>
                  <Text style={styles.memberName}>{member.name}</Text>
                  <Text style={styles.memberRole}>
                    {member.role === 'PARENT' ? '\u4FDD\u8B77\u8005' : '\u5B50\u3069\u3082'}
                  </Text>
                  {member.school && (
                    <Text style={styles.memberSchool}>
                      {member.school} {member.grade}
                    </Text>
                  )}
                </View>
                <View style={[styles.colorDot, { backgroundColor: member.color }]} />
              </View>
            </Card>
          ))}
          <Button
            title="+ \u30E1\u30F3\u30D0\u30FC\u3092\u8FFD\u52A0"
            onPress={() => {}}
            variant="outline"
            style={styles.addButton}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  section: { padding: spacing.xl },
  sectionTitle: { ...typography.smallBold, color: colors.textSecondary, marginBottom: spacing.md },
  familyName: { ...typography.h2, color: colors.textPrimary },
  inviteRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.md },
  inviteLabel: { ...typography.small, color: colors.textSecondary },
  inviteCode: { ...typography.bodyBold, color: colors.primary, letterSpacing: 2 },
  memberCard: { marginBottom: spacing.sm },
  memberRow: { flexDirection: 'row', alignItems: 'center' },
  memberInfo: { flex: 1, marginLeft: spacing.md },
  memberName: { ...typography.bodyBold, color: colors.textPrimary },
  memberRole: { ...typography.caption, color: colors.textSecondary },
  memberSchool: { ...typography.caption, color: colors.textTertiary },
  colorDot: { width: 12, height: 12, borderRadius: 6 },
  addButton: { marginTop: spacing.md },
});
