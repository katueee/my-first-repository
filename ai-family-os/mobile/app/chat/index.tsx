import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../src/theme/colors';
import { spacing, borderRadius } from '../../src/theme/spacing';
import { typography } from '../../src/theme/typography';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export default function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      role: 'assistant',
      content: '\u7530\u4E2D\u5BB6\u306E\u30A2\u30B7\u30B9\u30BF\u30F3\u30C8\u3067\u3059\u3002\u4EE5\u4E0B\u306E\u3053\u3068\u3092\u304A\u624B\u4F1D\u3044\u3067\u304D\u307E\u3059\uFF1A\n\n\u30FB\u4ECA\u5F8C\u306E\u4E88\u5B9A\u306E\u78BA\u8A8D\n\u30FB\u6301\u3061\u7269\u306E\u78BA\u8A8D\n\u30FB\u30BF\u30B9\u30AF\u306E\u78BA\u8A8D\n\u30FB\u732E\u7ACB\u306E\u76F8\u8AC7\n\n\u304A\u6C17\u8EFD\u306B\u304A\u58F0\u304C\u3051\u304F\u3060\u3055\u3044\u3002',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  const quickActions = [
    '\u660E\u65E5\u306E\u4E88\u5B9A\u3092\u6559\u3048\u3066',
    '\u6301\u3061\u7269\u3092\u78BA\u8A8D',
    '\u672A\u5B8C\u4E86\u306E\u30BF\u30B9\u30AF\u306F\uFF1F',
    '\u5915\u98EF\u306E\u63D0\u6848\u3092\u304A\u9858\u3044',
  ];

  const sendMessage = async (content: string) => {
    if (!content.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    // モックレスポンス
    setTimeout(() => {
      let response = '\u304A\u624B\u4F1D\u3044\u3044\u305F\u3057\u307E\u3059\u3002';
      if (content.includes('\u4E88\u5B9A') || content.includes('\u30B9\u30B1\u30B8\u30E5\u30FC\u30EB')) {
        response = '\u4ECA\u5F8C\u306E\u4E88\u5B9A\u3067\u3059\uFF1A\n\n\u30FB\u660E\u65E5: \u304A\u5F01\u5F53\u306E\u65E5(\u592A\u90CE)\n\u30FB\u660E\u5F8C\u65E5: \u53C2\u89B3\u65E5(\u82B1\u5B50) 13:00\u301C15:00\n\u30FB3/17: \u96C6\u91D1\u888B\u63D0\u51FA\u671F\u9650(\u82B1\u5B50)\n\u30FB3/19: \u5C0F\u5150\u79D1\u691C\u8A3A(\u82B1\u5B50) 15:30\n\n\u8A73\u3057\u3044\u5185\u5BB9\u306F\u30AB\u30EC\u30F3\u30C0\u30FC\u3067\u3054\u78BA\u8A8D\u304F\u3060\u3055\u3044\u3002';
      } else if (content.includes('\u6301\u3061\u7269') || content.includes('\u6E96\u5099')) {
        response = '\u660E\u65E5\u306F\u592A\u90CE\u306E\u300C\u304A\u5F01\u5F53\u306E\u65E5\u300D\u3067\u3059\uFF01\u6301\u3061\u7269\u306F\u4EE5\u4E0B\u306E\u901A\u308A\u3067\u3059\uFF1A\n\n\u30FB\u304A\u5F01\u5F53\n\u30FB\u6C34\u7B52\n\u30FB\u304A\u3057\u307C\u308A\n\n\u524D\u65E5\u306E\u3046\u3061\u306B\u6E96\u5099\u3057\u3066\u304A\u304F\u3068\u5B89\u5FC3\u3067\u3059\u3088\u3002';
      } else if (content.includes('\u30BF\u30B9\u30AF') || content.includes('\u3084\u308B\u3053\u3068')) {
        response = '\u672A\u5B8C\u4E86\u306E\u30BF\u30B9\u30AF\u3067\u3059\uFF1A\n\n\u30FB\u96C6\u91D1\u888B\u3092\u63D0\u51FA\u3059\u308B\uFF08\u7F8E\u54B2\uFF09\u671F\u9650: 3/17\n\u30FB\u304A\u5F01\u5F53\u3092\u4F5C\u308B\uFF08\u7F8E\u54B2\uFF09\u671F\u9650: \u660E\u65E5\n\u30FB\u725B\u4E73\u3092\u8CB7\u3046\n\u30FB\u82B1\u5B50\u306E\u4E0A\u5C65\u304D\u3092\u6D17\u3046\uFF08\u5065\u592A\uFF09\n\u30FB\u30A8\u30A2\u30B3\u30F3\u306E\u30D5\u30A3\u30EB\u30BF\u30FC\u6383\u9664\n\n\u512A\u5148\u5EA6\u306E\u9AD8\u3044\u3082\u306E\u304B\u3089\u53D6\u308A\u7D44\u307F\u307E\u3057\u3087\u3046\u3002';
      } else if (content.includes('\u732E\u7ACB') || content.includes('\u3054\u306F\u3093') || content.includes('\u5915\u98EF')) {
        response = '\u732E\u7ACB\u30E1\u30CB\u30E5\u30FC\u304B\u3089\u300CAI\u306B\u63D0\u6848\u3057\u3066\u3082\u3089\u3046\u300D\u3092\u9078\u3076\u3068\u3001\u3054\u5BB6\u65CF\u306E\u4EBA\u6570\u306B\u5408\u308F\u305B\u305F\u30E1\u30CB\u30E5\u30FC\u3092\u63D0\u6848\u3067\u304D\u307E\u3059\u3002\u548C\u98DF\u30FB\u6D0B\u98DF\u306A\u3069\u306E\u30EA\u30AF\u30A8\u30B9\u30C8\u3082\u53EF\u80FD\u3067\u3059\u3002';
      }

      const assistantMsg: Message = { id: (Date.now() + 1).toString(), role: 'assistant', content: response };
      setMessages((prev) => [...prev, assistantMsg]);
      setLoading(false);
    }, 800);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>{'\u{1F4AC}'} AI\u30A2\u30B7\u30B9\u30BF\u30F3\u30C8</Text>
      </View>

      <KeyboardAvoidingView
        style={styles.chatContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={100}
      >
        <ScrollView
          ref={scrollRef}
          style={styles.messages}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd()}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((msg) => (
            <View
              key={msg.id}
              style={[styles.bubble, msg.role === 'user' ? styles.userBubble : styles.assistantBubble]}
            >
              <Text
                style={[styles.bubbleText, msg.role === 'user' ? styles.userText : styles.assistantText]}
              >
                {msg.content}
              </Text>
            </View>
          ))}
          {loading && (
            <View style={[styles.bubble, styles.assistantBubble]}>
              <Text style={styles.assistantText}>\u8003\u3048\u4E2D...</Text>
            </View>
          )}

          {/* Quick Actions */}
          {messages.length <= 1 && (
            <View style={styles.quickActions}>
              {quickActions.map((action) => (
                <TouchableOpacity
                  key={action}
                  style={styles.quickAction}
                  onPress={() => sendMessage(action)}
                >
                  <Text style={styles.quickActionText}>{action}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </ScrollView>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="\u30E1\u30C3\u30BB\u30FC\u30B8\u3092\u5165\u529B..."
            placeholderTextColor={colors.textTertiary}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[styles.sendButton, !input.trim() && styles.sendButtonDisabled]}
            onPress={() => sendMessage(input)}
            disabled={!input.trim() || loading}
          >
            <Text style={styles.sendText}>{'\u{27A4}'}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
  title: { ...typography.h3, color: colors.textPrimary },
  chatContainer: { flex: 1 },
  messages: { flex: 1, paddingHorizontal: spacing.lg },
  bubble: { maxWidth: '80%', padding: spacing.md, borderRadius: borderRadius.lg, marginBottom: spacing.sm },
  userBubble: { alignSelf: 'flex-end', backgroundColor: colors.primary, borderBottomRightRadius: 4 },
  assistantBubble: { alignSelf: 'flex-start', backgroundColor: colors.surface, borderBottomLeftRadius: 4 },
  bubbleText: { ...typography.body, lineHeight: 22 },
  userText: { color: colors.textOnPrimary },
  assistantText: { color: colors.textPrimary },
  quickActions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.md },
  quickAction: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.chip,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: `${colors.primary}10`,
  },
  quickActionText: { ...typography.small, color: colors.primary },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.textPrimary,
    maxHeight: 100,
    paddingVertical: spacing.sm,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  sendButtonDisabled: { opacity: 0.4 },
  sendText: { fontSize: 18, color: colors.textOnPrimary },
});
