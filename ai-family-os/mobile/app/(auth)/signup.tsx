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

export default function SignupScreen() {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const setAuth = useAuthStore((s) => s.setAuth);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!displayName) newErrors['displayName'] = '表示名を入力してください';
    if (!email) newErrors['email'] = 'メールアドレスを入力してください';
    if (!password || password.length < 8) newErrors['password'] = 'パスワードは8文字以上で入力してください';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignup = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const result = await authApi.signup(email, password, displayName);
      setAuth(result.user, result.token.accessToken, result.token.refreshToken);
      router.replace('/(tabs)');
    } catch (error) {
      Alert.alert('登録失敗', getErrorMessage(error));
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
          <Text style={styles.title}>新規登録</Text>
          <Text style={styles.subtitle}>家族の情報管理を始めましょう</Text>
        </View>

        <View style={styles.form}>
          <Input
            label="表示名"
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="田中 美咲"
            error={errors['displayName']}
          />
          <Input
            label="メールアドレス"
            value={email}
            onChangeText={setEmail}
            placeholder="example@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors['email']}
          />
          <Input
            label="パスワード"
            value={password}
            onChangeText={setPassword}
            placeholder="8文字以上（英数字混合）"
            secureTextEntry
            error={errors['password']}
          />
          <Button
            title="アカウント作成"
            onPress={handleSignup}
            loading={loading}
            style={styles.button}
          />
          <View style={styles.loginLink}>
            <Text style={styles.loginText}>既にアカウントをお持ちの方は </Text>
            <Link href="/(auth)/login" style={styles.link}>
              ログイン
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: spacing['2xl'] },
  header: { alignItems: 'center', marginBottom: spacing['3xl'] },
  title: { ...typography.h1, color: colors.textPrimary },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: spacing.sm },
  form: {},
  button: { marginTop: spacing.sm },
  loginLink: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.lg },
  loginText: { ...typography.small, color: colors.textSecondary },
  link: { ...typography.smallBold, color: colors.primary },
});
