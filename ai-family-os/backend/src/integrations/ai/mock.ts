import type { AIProvider } from './provider';
import type {
  NewsletterAnalysisResult,
  MealSuggestionContext,
  MealSuggestion,
  FamilyContext,
} from '@family-os/shared';

/**
 * モック AI Provider
 * MVP段階では固定レスポンスを返す。
 * 本番では OpenAI/Claude 等に差し替え。
 */
export class MockAIProvider implements AIProvider {
  readonly name = 'mock';

  async analyzeNewsletter(params: {
    imageBase64: string;
    context: { childName: string; schoolType: string };
  }): Promise<NewsletterAnalysisResult> {
    const childName = params.context.childName || 'お子さま';

    return {
      rawText: `${childName}のクラスだより\n\n5月の予定\n・5月15日（木）遠足（雨天時は16日に延期）\n持ち物：お弁当、水筒、リュック、レジャーシート、着替え\n\n・5月20日（火）内科検診\n\n・5月28日（水）集金日 教材費 2,500円\n締切：5月28日（水）まで\n\nお願い\n・名前の記入をお願いします`,
      extractions: [
        {
          type: 'EVENT',
          content: {
            title: '遠足',
            date: '2026-05-15',
            description: `${childName}のクラス遠足。雨天時は16日に延期。`,
          },
          confidence: 0.95,
        },
        {
          type: 'ITEM',
          content: {
            items: ['お弁当', '水筒', 'リュック', 'レジャーシート', '着替え'],
            eventTitle: '遠足',
            date: '2026-05-15',
          },
          confidence: 0.92,
        },
        {
          type: 'EVENT',
          content: {
            title: '内科検診',
            date: '2026-05-20',
            description: `${childName}の内科検診`,
          },
          confidence: 0.90,
        },
        {
          type: 'FEE',
          content: {
            title: '教材費',
            amount: 2500,
            dueDate: '2026-05-28',
            description: '集金袋で提出',
          },
          confidence: 0.88,
        },
        {
          type: 'DEADLINE',
          content: {
            title: '教材費集金締切',
            dueDate: '2026-05-28',
            description: '教材費 2,500円の集金締切',
          },
          confidence: 0.85,
        },
      ],
    };
  }

  async suggestMeal(context: MealSuggestionContext): Promise<MealSuggestion[]> {
    const dinnerSuggestions: MealSuggestion[] = [
      {
        dishName: '鶏の照り焼き',
        description: '甘辛いタレが食欲をそそる定番メニュー。子どもにも大人気。',
        recipe:
          '1. 鶏もも肉を一口大に切る\n2. フライパンで皮目から焼く\n3. 醤油・みりん・砂糖・酒を混ぜたタレを加える\n4. 照りが出るまで煮絡める',
        ingredients: [
          { name: '鶏もも肉', amount: '2', unit: '枚' },
          { name: '醤油', amount: '大さじ3', unit: '' },
          { name: 'みりん', amount: '大さじ2', unit: '' },
          { name: '砂糖', amount: '大さじ1', unit: '' },
          { name: '酒', amount: '大さじ2', unit: '' },
        ],
        servings: context.familySize,
      },
      {
        dishName: '豚の生姜焼き',
        description: '生姜の風味が効いた、ご飯が進む定番おかず。',
        recipe:
          '1. 豚ロース薄切りに下味をつける\n2. 玉ねぎを薄切りにする\n3. フライパンで豚肉を焼く\n4. 玉ねぎを加えて炒め合わせる\n5. 生姜醤油ダレで味付け',
        ingredients: [
          { name: '豚ロース薄切り', amount: '400', unit: 'g' },
          { name: '玉ねぎ', amount: '1', unit: '個' },
          { name: '生姜', amount: '1', unit: 'かけ' },
          { name: '醤油', amount: '大さじ3', unit: '' },
          { name: 'みりん', amount: '大さじ2', unit: '' },
        ],
        servings: context.familySize,
      },
      {
        dishName: '肉じゃが',
        description: 'ほっくりしたじゃがいもと甘辛い味付けが懐かしい家庭料理。',
        recipe:
          '1. じゃがいも・にんじんを大きめに切る\n2. 牛肉を炒める\n3. 野菜を加えてだし汁で煮る\n4. 醤油・砂糖・みりんで味付け\n5. 落し蓋をして20分煮る',
        ingredients: [
          { name: '牛薄切り肉', amount: '200', unit: 'g' },
          { name: 'じゃがいも', amount: '4', unit: '個' },
          { name: 'にんじん', amount: '1', unit: '本' },
          { name: '玉ねぎ', amount: '1', unit: '個' },
          { name: 'しらたき', amount: '1', unit: '袋' },
          { name: '醤油', amount: '大さじ3', unit: '' },
          { name: '砂糖', amount: '大さじ2', unit: '' },
          { name: 'みりん', amount: '大さじ2', unit: '' },
        ],
        servings: context.familySize,
      },
    ];

    if (context.mealType === 'DINNER') return dinnerSuggestions;
    if (context.mealType === 'BREAKFAST') {
      return [
        {
          dishName: '焼き鮭定食',
          description: '朝の定番。ごはん、味噌汁、焼き鮭のシンプルな組み合わせ。',
          recipe: '1. 鮭をグリルで焼く\n2. 味噌汁を作る\n3. ごはんと一緒に盛り付け',
          ingredients: [
            { name: '塩鮭', amount: '4', unit: '切れ' },
            { name: '味噌', amount: '大さじ2', unit: '' },
            { name: '豆腐', amount: '1/2', unit: '丁' },
            { name: 'わかめ', amount: '適量', unit: '' },
          ],
          servings: context.familySize,
        },
      ];
    }

    return dinnerSuggestions;
  }

  async chat(params: {
    messages: Array<{ role: string; content: string }>;
    familyContext: FamilyContext;
  }): Promise<string> {
    const lastMessage = params.messages[params.messages.length - 1];
    if (!lastMessage) return 'ご質問をどうぞ。';

    const content = lastMessage.content.toLowerCase();
    const familyName = params.familyContext.familyName;

    if (content.includes('持ち物') || content.includes('準備')) {
      const events = params.familyContext.upcomingEvents;
      if (events.length > 0) {
        const event = events[0];
        const items = event?.items?.join('、') || 'なし';
        return `${familyName}の皆さん、明日の「${event?.title}」の持ち物は以下の通りです：\n\n${items}\n\n前日のうちに準備しておくと安心ですよ。`;
      }
      return '直近の予定で持ち物が必要なイベントは登録されていません。おたよりをアップロードすると、持ち物を自動で抽出できます。';
    }

    if (content.includes('予定') || content.includes('スケジュール')) {
      const events = params.familyContext.upcomingEvents;
      if (events.length > 0) {
        const eventList = events.map((e) => `・${e.date}: ${e.title}`).join('\n');
        return `今後の予定です：\n\n${eventList}\n\n詳しい内容はカレンダーでご確認ください。`;
      }
      return '登録されている今後の予定はありません。カレンダーから予定を追加できます。';
    }

    if (content.includes('タスク') || content.includes('やること')) {
      const tasks = params.familyContext.pendingTasks;
      if (tasks.length > 0) {
        const taskList = tasks
          .map((t) => `・${t.title}${t.assignee ? `（${t.assignee}）` : ''}${t.dueDate ? ` 期限: ${t.dueDate}` : ''}`)
          .join('\n');
        return `未完了のタスクです：\n\n${taskList}\n\n優先度の高いものから取り組みましょう。`;
      }
      return 'すべてのタスクが完了しています。お疲れさまです！';
    }

    if (content.includes('献立') || content.includes('ごはん') || content.includes('夕飯')) {
      return '献立メニューから「AIに提案してもらう」を選ぶと、ご家族の人数に合わせたメニューを提案できます。和食・洋食などのリクエストも可能です。';
    }

    return `${familyName}のアシスタントです。以下のことをお手伝いできます：\n\n・今後の予定の確認\n・持ち物の確認\n・タスクの確認\n・献立の相談\n\nお気軽にお声がけください。`;
  }
}
