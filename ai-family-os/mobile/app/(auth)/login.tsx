import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { Link, router } from 'expo-router';
import { Input } from '../../src/components/ui/Input';
import { Button } from '../../src/components/ui/Button';
import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';
import { typography } from '../../src/theme/typography';
import { useAuthStore } from '../../src/store/authStore';
import { authApi } from '../../src/api/auth';
import { getErrorMessage } from '../../src/api/client';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const setAuth = useAuthStore((s) => s.setAuth);

  const validate = () => {
    const newErrors: typeof errors = {};
    if (!email) newErrors.email = 'メールアドレスを入力してください';
    if (!password) newErrors.password = 'パスワードを入力してください';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const result = await authApi.login(email, password);
      setAuth(result.user, result.token.accessToken, result.token.refreshToken);
      router.replace('/(tabs)');
    } catch (error) {
      Alert.alert('ログイン失敗', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.logo}>AI Family OS</Text>
          <Text style={styles.subtitle}>家庭運営をもっとスマートに</Text>
        </View>

        <View style={styles.form}>
          <Input
            label="メールアドレス"
            value={email}
            onChangeText={setEmail}
            placeholder="example@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
          />
          <Input
            label="パスワード"
            value={password}
            onChangeText={setPassword}
            placeholder="8文字以上"
            secureTextEntry
            error={errors.password}
          />
          <Button
            title="ログイン"
            onPress={handleLogin}
            loading={loading}
            style={styles.loginButton}
          />
          <View style={styles.signupLink}>
            <Text style={styles.signupText}>アカウントをお持ちでない方は </Text>
            <Link href="/(auth)/signup" style={styles.link}>
              新規登録
            </Link>
          </View>
        </View>

        <View style={styles.demo}>
          <Text style={styles.demoTitle}>デモアカウント</Text>
          <Text style={styles.demoText}>misaki@example.com / password123</Text>
          <Text style={styles.demoText}>kenta@example.com / password123</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: spacing['2xl'] },
  header: { alignItems: 'center', marginBottom: spacing['4xl'] },
  logo: { ...typography.h1, color: colors.primary, fontWeight: '800' },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: spacing.sm },
  form: { marginBottom: spacing['3xl'] },
  loginButton: { marginTop: spacing.sm },
  signupLink: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.lg },
  signupText: { ...typography.small, color: colors.textSecondary },
  link: { ...typography.smallBold, color: colors.primary },
  demo: {
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: `${colors.info}10`,
    borderRadius: 8,
  },
  demoTitle: { ...typography.smallBold, color: colors.info, marginBottom: spacing.xs },
  demoText: { ...typography.caption, color: colors.textSecondary },
});
