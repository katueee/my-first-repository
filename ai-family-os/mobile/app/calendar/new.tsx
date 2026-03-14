import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { Input } from '../../src/components/ui/Input';
import { Button } from '../../src/components/ui/Button';
import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';
import { typography } from '../../src/theme/typography';

export default function NewEventScreen() {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [category, setCategory] = useState('FAMILY');

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Input label="\u30BF\u30A4\u30C8\u30EB" value={title} onChangeText={setTitle} placeholder="\u4E88\u5B9A\u540D\u3092\u5165\u529B" />
      <Input label="\u65E5\u6642" value={date} onChangeText={setDate} placeholder="2026-03-15 10:00" />
      <Text style={styles.label}>\u30AB\u30C6\u30B4\u30EA</Text>
      <View style={styles.categories}>
        {[
          ['\u5B66\u6821\u884C\u4E8B', 'SCHOOL_EVENT'],
          ['\u5BB6\u65CF', 'FAMILY'],
          ['\u901A\u9662', 'MEDICAL'],
          ['\u63D0\u51FA\u671F\u9650', 'DEADLINE'],
          ['\u9001\u8FCE', 'PICKUP'],
          ['\u305D\u306E\u4ED6', 'OTHER'],
        ].map(([label, value]) => (
          <Button
            key={value}
            title={label!}
            onPress={() => setCategory(value!)}
            variant={category === value ? 'primary' : 'outline'}
            size="sm"
            style={styles.categoryButton}
          />
        ))}
      </View>
      <Button
        title="\u4FDD\u5B58"
        onPress={() => router.back()}
        style={styles.saveButton}
        disabled={!title}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.xl },
  label: { ...typography.smallBold, color: colors.textSecondary, marginBottom: spacing.sm },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.xl },
  categoryButton: { marginBottom: 0 },
  saveButton: { marginTop: spacing.lg },
});
