import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { Input } from '../../src/components/ui/Input';
import { Button } from '../../src/components/ui/Button';
import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';
import { typography } from '../../src/theme/typography';

export default function NewTaskScreen() {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('HOUSEWORK');
  const [priority, setPriority] = useState('MEDIUM');

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Input label="\u30BF\u30B9\u30AF\u540D" value={title} onChangeText={setTitle} placeholder="\u3084\u308B\u3053\u3068\u3092\u5165\u529B" />

      <Text style={styles.label}>\u30AB\u30C6\u30B4\u30EA</Text>
      <View style={styles.options}>
        {[
          ['\u5BB6\u4E8B', 'HOUSEWORK'],
          ['\u80B2\u5150', 'CHILDCARE'],
          ['\u5B66\u6821\u95A2\u9023', 'SCHOOL'],
          ['\u8CB7\u3044\u7269', 'SHOPPING'],
          ['\u4E8B\u52D9', 'ADMIN'],
          ['\u305D\u306E\u4ED6', 'OTHER'],
        ].map(([label, value]) => (
          <Button
            key={value}
            title={label!}
            onPress={() => setCategory(value!)}
            variant={category === value ? 'primary' : 'outline'}
            size="sm"
          />
        ))}
      </View>

      <Text style={styles.label}>\u512A\u5148\u5EA6</Text>
      <View style={styles.options}>
        {[
          ['\u4F4E', 'LOW'],
          ['\u4E2D', 'MEDIUM'],
          ['\u9AD8', 'HIGH'],
          ['\u81F3\u6025', 'URGENT'],
        ].map(([label, value]) => (
          <Button
            key={value}
            title={label!}
            onPress={() => setPriority(value!)}
            variant={priority === value ? 'primary' : 'outline'}
            size="sm"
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
  label: { ...typography.smallBold, color: colors.textSecondary, marginBottom: spacing.sm, marginTop: spacing.lg },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  saveButton: { marginTop: spacing['2xl'] },
});
