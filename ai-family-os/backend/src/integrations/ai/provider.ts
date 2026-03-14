import type {
  NewsletterAnalysisResult,
  MealSuggestionContext,
  MealSuggestion,
  FamilyContext,
} from '@family-os/shared';
import type { ChatMessage } from '@family-os/shared';

/**
 * AI Provider インターフェース
 * 差し替え可能な設計: Mock → OpenAI → Claude 等
 */
export interface AIProvider {
  readonly name: string;

  analyzeNewsletter(params: {
    imageBase64: string;
    context: { childName: string; schoolType: string };
  }): Promise<NewsletterAnalysisResult>;

  suggestMeal(context: MealSuggestionContext): Promise<MealSuggestion[]>;

  chat(params: {
    messages: Array<{ role: string; content: string }>;
    familyContext: FamilyContext;
  }): Promise<string>;
}

/**
 * AI Provider ファクトリ
 */
export function createAIProvider(providerName: string): AIProvider {
  switch (providerName) {
    case 'mock':
    default: {
      // Dynamic import を避けてシンプルに
      const { MockAIProvider } = require('./mock');
      return new MockAIProvider();
    }
  }
}
