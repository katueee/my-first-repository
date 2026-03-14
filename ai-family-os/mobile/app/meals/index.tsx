import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { colors } from '../../src/theme/colors';
import { spacing, borderRadius } from '../../src/theme/spacing';
import { typography } from '../../src/theme/typography';

export default function MealsScreen() {
  const [showSuggestions, setShowSuggestions] = useState(false);

  const todayMeals = [
    { type: '\u671D\u98DF', dishes: ['\u713C\u304D\u9� \u5B9A\u98DF'] },
    { type: '\u5915\u98DF', dishes: ['\u9D8F\u306E\u7167\u308A\u713C\u304D', '\u307B\u3046\u308C\u3093\u8349\u306E\u304A\u3072\u305F\u3057', '\u5473\u564C\u6C41'] },
  ];

  const suggestions = [
    {
      name: '\u8C5A\u306E\u751F\u59DC\u713C\u304D',
      description: '\u751F\u59DC\u306E\u98A8\u5473\u304C\u52B9\u3044\u305F\u3001\u3054\u306F\u3093\u304C\u9032\u3080\u5B9A\u756A\u304A\u304B\u305A\u3002',
      ingredients: ['\u8C5A\u30ED\u30FC\u30B9\u8584\u5207\u308A', '\u7389\u306D\u304E', '\u751F\u59DC', '\u91A4\u6CB9', '\u307F\u308A\u3093'],
    },
    {
      name: '\u8089\u3058\u3083\u304C',
      description: '\u307B\u3063\u304F\u308A\u3057\u305F\u3058\u3083\u304C\u3044\u3082\u3068\u7518\u8F9B\u3044\u5473\u4ED8\u3051\u304C\u61D0\u304B\u3057\u3044\u5BB6\u5EAD\u6599\u7406\u3002',
      ingredients: ['\u725B\u8584\u5207\u308A\u8089', '\u3058\u3083\u304C\u3044\u3082', '\u306B\u3093\u3058\u3093', '\u7389\u306D\u304E', '\u3057\u3089\u305F\u304D'],
    },
    {
      name: '\u9D8F\u306E\u7167\u308A\u713C\u304D',
      description: '\u7518\u8F9B\u3044\u30BF\u30EC\u304C\u98DF\u6B32\u3092\u305D\u305D\u308B\u5B9A\u756A\u30E1\u30CB\u30E5\u30FC\u3002\u5B50\u3069\u3082\u306B\u3082\u5927\u4EBA\u6C17\u3002',
      ingredients: ['\u9D8F\u3082\u3082\u8089', '\u91A4\u6CB9', '\u307F\u308A\u3093', '\u7802\u7CD6', '\u9152'],
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>{'\u{1F37D}'} \u732E\u7ACB</Text>
        </View>

        {/* Today's Menu */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>\u4ECA\u65E5\u306E\u732E\u7ACB</Text>
          {todayMeals.map((meal, i) => (
            <Card key={i} style={styles.mealCard}>
              <Text style={styles.mealType}>{meal.type}</Text>
              {meal.dishes.map((dish, j) => (
                <Text key={j} style={styles.dish}>{'\u30FB'} {dish}</Text>
              ))}
            </Card>
          ))}
        </View>

        {/* AI Suggestions */}
        <View style={styles.section}>
          <Button
            title={showSuggestions ? '\u63D0\u6848\u3092\u9589\u3058\u308B' : 'AI\u306B\u63D0\u6848\u3057\u3066\u3082\u3089\u3046'}
            onPress={() => setShowSuggestions(!showSuggestions)}
            variant={showSuggestions ? 'outline' : 'primary'}
          />

          {showSuggestions && (
            <View style={styles.suggestions}>
              <Text style={styles.sectionTitle}>{'\u{2728}'} AI\u304B\u3089\u306E\u63D0\u6848</Text>
              {suggestions.map((s, i) => (
                <Card key={i} style={styles.suggestionCard}>
                  <Text style={styles.suggestionName}>{s.name}</Text>
                  <Text style={styles.suggestionDesc}>{s.description}</Text>
                  <Text style={styles.ingredientsLabel}>\u6750\u6599:</Text>
                  <Text style={styles.ingredientsList}>{s.ingredients.join('\u3001')}</Text>
                  <View style={styles.suggestionActions}>
                    <Button title="\u732E\u7ACB\u306B\u8FFD\u52A0" onPress={() => {}} size="sm" />
                    <Button title="\u8CB7\u3044\u7269\u30EA\u30B9\u30C8\u306B\u8FFD\u52A0" onPress={() => {}} size="sm" variant="outline" />
                  </View>
                </Card>
              ))}
            </View>
          )}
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
  section: { paddingHorizontal: spacing.xl, marginTop: spacing.xl },
  sectionTitle: { ...typography.h4, color: colors.textPrimary, marginBottom: spacing.md },
  mealCard: { marginBottom: spacing.sm },
  mealType: { ...typography.bodyBold, color: colors.primary, marginBottom: spacing.xs },
  dish: { ...typography.body, color: colors.textPrimary, marginLeft: spacing.sm },
  suggestions: { marginTop: spacing.xl },
  suggestionCard: { marginBottom: spacing.md },
  suggestionName: { ...typography.h4, color: colors.textPrimary },
  suggestionDesc: { ...typography.small, color: colors.textSecondary, marginTop: spacing.xs },
  ingredientsLabel: { ...typography.smallBold, color: colors.textSecondary, marginTop: spacing.md },
  ingredientsList: { ...typography.small, color: colors.textPrimary, marginTop: 2 },
  suggestionActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
});
