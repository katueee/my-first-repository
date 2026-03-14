import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../../src/components/ui/Card';
import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';
import { typography } from '../../src/theme/typography';

export default function SettingsScreen() {
  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>\u901A\u77E5\u8A2D\u5B9A</Text>
          <Card>
            <Text style={styles.label}>\u30EA\u30DE\u30A4\u30F3\u30C9\u901A\u77E5</Text>
            <Text style={styles.value}>\u6709\u52B9\uFF08\u30A2\u30D7\u30EA\u5185\u901A\u77E5\uFF09</Text>
            <Text style={styles.note}>\u203B \u30D7\u30C3\u30B7\u30E5\u901A\u77E5\u306F\u5C06\u6765\u30A2\u30C3\u30D7\u30C7\u30FC\u30C8\u3067\u5BFE\u5FDC\u4E88\u5B9A</Text>
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>\u30A2\u30D7\u30EA\u60C5\u5831</Text>
          <Card>
            <View style={styles.infoRow}>
              <Text style={styles.label}>\u30D0\u30FC\u30B8\u30E7\u30F3</Text>
              <Text style={styles.value}>0.1.0 (MVP)</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.label}>AI\u30D7\u30ED\u30D0\u30A4\u30C0\u30FC</Text>
              <Text style={styles.value}>\u30E2\u30C3\u30AF\uFF08\u30C7\u30E2\u30E2\u30FC\u30C9\uFF09</Text>
            </View>
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>\u672A\u5B9F\u88C5\u6A5F\u80FD</Text>
          <Card>
            <Text style={styles.note}>\u4EE5\u4E0B\u306E\u6A5F\u80FD\u306F\u5C06\u6765\u30A2\u30C3\u30D7\u30C7\u30FC\u30C8\u3067\u8FFD\u52A0\u4E88\u5B9A\u3067\u3059\uFF1A</Text>
            <Text style={styles.noteItem}>{'\u30FB'} Google Calendar\u9023\u643A</Text>
            <Text style={styles.noteItem}>{'\u30FB'} LINE\u30ED\u30B0\u30A4\u30F3\u30FB\u901A\u77E5</Text>
            <Text style={styles.noteItem}>{'\u30FB'} \u30D7\u30C3\u30B7\u30E5\u901A\u77E5</Text>
            <Text style={styles.noteItem}>{'\u30FB'} \u5B9F\u969B\u306EAI\u89E3\u6790\uFF08OCR + LLM\uFF09</Text>
            <Text style={styles.noteItem}>{'\u30FB'} \u30C0\u30FC\u30AF\u30E2\u30FC\u30C9</Text>
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  section: { padding: spacing.xl },
  sectionTitle: { ...typography.smallBold, color: colors.textSecondary, marginBottom: spacing.sm },
  label: { ...typography.bodyBold, color: colors.textPrimary },
  value: { ...typography.body, color: colors.textSecondary, marginTop: 2 },
  note: { ...typography.small, color: colors.textTertiary, marginTop: spacing.sm },
  noteItem: { ...typography.small, color: colors.textSecondary, marginTop: 2 },
  infoRow: { marginBottom: spacing.md },
});
