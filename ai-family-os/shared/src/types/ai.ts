import type { ExtractionType, MealType } from '../constants/enums';
import type { MealSuggestion, Ingredient } from './meal';

// AI Provider が返すおたより解析結果
export interface NewsletterAnalysisResult {
  rawText: string;
  extractions: AIExtraction[];
}

export interface AIExtraction {
  type: ExtractionType;
  content: Record<string, unknown>;
  confidence: number;
}

// AI Provider が受け取る献立提案コンテキスト
export interface MealSuggestionContext {
  date: string;
  mealType: MealType;
  familySize: number;
  childAges: number[];
  preferences?: {
    excludeIngredients?: string[];
    style?: string;
  };
}

// AI Provider が受け取るチャットコンテキスト
export interface FamilyContext {
  familyName: string;
  members: {
    name: string;
    role: string;
    schoolType?: string;
    schoolName?: string;
  }[];
  upcomingEvents: {
    title: string;
    date: string;
    items?: string[];
  }[];
  pendingTasks: {
    title: string;
    dueDate?: string;
    assignee?: string;
  }[];
}

export interface AIProviderConfig {
  name: string;
  apiKey?: string;
  model?: string;
  maxTokens?: number;
}

export { MealSuggestion, Ingredient };
