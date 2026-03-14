import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { colors } from '../../src/theme/colors';
import { spacing, borderRadius } from '../../src/theme/spacing';
import { typography } from '../../src/theme/typography';

export default function ShoppingScreen() {
  const [items, setItems] = useState([
    { id: '1', name: '\u725B\u4E73', quantity: '1\u672C', category: '\u4E73\u88FD\u54C1\u30FB\u5375', checked: false },
    { id: '2', name: '\u5375', quantity: '1\u30D1\u30C3\u30AF', category: '\u4E73\u88FD\u54C1\u30FB\u5375', checked: false },
    { id: '3', name: '\u307B\u3046\u308C\u3093\u8349', quantity: '1\u675F', category: '\u91CE\u83DC', checked: false },
    { id: '4', name: '\u9D8F\u3082\u3082\u8089', quantity: '2\u679A', category: '\u8089', checked: false },
    { id: '5', name: '\u8C�\u8150', quantity: '1\u4E01', category: '\u8C46\u8150\u30FB\u5927\u8C46', checked: false },
    { id: '6', name: '\u30D1\u30F3', quantity: '1\u65A4', category: '\u305D\u306E\u4ED6', checked: true },
    { id: '7', name: '\u30D0\u30CA\u30CA', quantity: '1\u623F', category: '\u679C\u7269', checked: true },
  ]);

  const toggleItem = (id: string) => {
    setItems(items.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item)));
  };

  const unchecked = items.filter((i) => !i.checked);
  const checked = items.filter((i) => i.checked);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>{'\u{1F6D2}'} \u8CB7\u3044\u7269\u30EA\u30B9\u30C8</Text>
          <Text style={styles.subtitle}>\u4ECA\u9031\u306E\u8CB7\u3044\u7269</Text>
        </View>

        <View style={styles.progress}>
          <Text style={styles.progressText}>
            {checked.length} / {items.length} \u5B8C\u4E86
          </Text>
          <View style={styles.progressBar}>
            <View
              style={[styles.progressFill, { width: `${(checked.length / items.length) * 100}%` }]}
            />
          </View>
        </View>

        {/* Unchecked Items */}
        {unchecked.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>\u8CB7\u3046\u3082\u306E</Text>
            <Card padding="xs">
              {unchecked.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.itemRow}
                  onPress={() => toggleItem(item.id)}
                >
                  <View style={styles.checkbox} />
                  <View style={styles.itemContent}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    {item.quantity && <Text style={styles.itemQuantity}>{item.quantity}</Text>}
                  </View>
                  <Text style={styles.itemCategory}>{item.category}</Text>
                </TouchableOpacity>
              ))}
            </Card>
          </View>
        )}

        {/* Checked Items */}
        {checked.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>\u8CFC\u5165\u6E08\u307F</Text>
            <Card padding="xs">
              {checked.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.itemRow}
                  onPress={() => toggleItem(item.id)}
                >
                  <View style={[styles.checkbox, styles.checkboxDone]}>
                    <Text style={styles.checkmark}>{'\u2713'}</Text>
                  </View>
                  <View style={styles.itemContent}>
                    <Text style={[styles.itemName, styles.itemNameDone]}>{item.name}</Text>
                    {item.quantity && <Text style={styles.itemQuantity}>{item.quantity}</Text>}
                  </View>
                </TouchableOpacity>
              ))}
            </Card>
          </View>
        )}

        <View style={styles.actions}>
          <Button title="\u732E\u7ACB\u304B\u3089\u81EA\u52D5\u751F\u6210" onPress={() => {}} variant="outline" />
        </View>

        <View style={{ height: spacing['3xl'] }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg },
  title: { ...typography.h2, color: colors.textPrimary },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs },
  progress: { paddingHorizontal: spacing.xl, marginTop: spacing.lg },
  progressText: { ...typography.small, color: colors.textSecondary, marginBottom: spacing.xs },
  progressBar: { height: 6, backgroundColor: colors.borderLight, borderRadius: 3 },
  progressFill: { height: 6, backgroundColor: colors.success, borderRadius: 3 },
  section: { paddingHorizontal: spacing.xl, marginTop: spacing.xl },
  sectionTitle: { ...typography.h4, color: colors.textPrimary, marginBottom: spacing.md },
  itemRow: {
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
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    marginRight: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: { backgroundColor: colors.success, borderColor: colors.success },
  checkmark: { color: '#fff', fontSize: 14, fontWeight: '700' },
  itemContent: { flex: 1 },
  itemName: { ...typography.body, color: colors.textPrimary },
  itemNameDone: { textDecorationLine: 'line-through', color: colors.textTertiary },
  itemQuantity: { ...typography.caption, color: colors.textSecondary },
  itemCategory: { ...typography.caption, color: colors.textTertiary },
  actions: { paddingHorizontal: spacing.xl, marginTop: spacing['2xl'] },
});
