import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 シードデータを投入中...');

  // ユーザー作成
  const passwordHash = await bcrypt.hash('password123', 12);

  const misaki = await prisma.user.upsert({
    where: { email: 'misaki@example.com' },
    update: {},
    create: {
      email: 'misaki@example.com',
      passwordHash,
      displayName: '田中 美咲',
    },
  });

  const kenta = await prisma.user.upsert({
    where: { email: 'kenta@example.com' },
    update: {},
    create: {
      email: 'kenta@example.com',
      passwordHash,
      displayName: '田中 健太',
    },
  });

  console.log('✅ ユーザー作成完了');

  // 家族作成
  const family = await prisma.family.create({
    data: {
      name: '田中家',
      inviteCode: 'TANAKA01',
    },
  });

  // 家族メンバー作成
  const mama = await prisma.familyMember.create({
    data: {
      familyId: family.id,
      userId: misaki.id,
      name: '美咲',
      role: 'PARENT',
      color: '#E91E63',
    },
  });

  const papa = await prisma.familyMember.create({
    data: {
      familyId: family.id,
      userId: kenta.id,
      name: '健太',
      role: 'PARENT',
      color: '#4A90D9',
    },
  });

  const hanako = await prisma.familyMember.create({
    data: {
      familyId: family.id,
      name: '花子',
      role: 'CHILD',
      birthDate: new Date('2020-03-15'),
      schoolType: 'ELEMENTARY',
      schoolName: 'さくら小学校',
      grade: '1年2組',
      color: '#4ECDC4',
    },
  });

  const taro = await prisma.familyMember.create({
    data: {
      familyId: family.id,
      name: '太郎',
      role: 'CHILD',
      birthDate: new Date('2023-07-20'),
      schoolType: 'NURSERY',
      schoolName: 'ひまわり保育園',
      grade: '年少',
      color: '#FF8A65',
    },
  });

  console.log('✅ 家族作成完了');

  // カレンダーイベント
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);

  await prisma.calendarEvent.createMany({
    data: [
      {
        familyId: family.id,
        title: '小学校 参観日',
        description: '1年生の授業参観。スリッパ持参。',
        startDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2, 13, 0),
        endDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2, 15, 0),
        category: 'SCHOOL_EVENT',
        relatedMemberId: hanako.id,
        items: JSON.parse(JSON.stringify(['スリッパ', '筆記用具'])),
        createdBy: misaki.id,
      },
      {
        familyId: family.id,
        title: '保育園 お弁当の日',
        description: '太郎のお弁当持参日。',
        startDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1, 0, 0),
        isAllDay: true,
        category: 'SCHOOL_EVENT',
        relatedMemberId: taro.id,
        items: JSON.parse(JSON.stringify(['お弁当', '水筒', 'おしぼり'])),
        createdBy: misaki.id,
      },
      {
        familyId: family.id,
        title: '花子 小児科定期検診',
        startDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 5, 15, 30),
        category: 'MEDICAL',
        relatedMemberId: hanako.id,
        items: JSON.parse(JSON.stringify(['母子手帳', '保険証', '医療証'])),
        createdBy: misaki.id,
      },
      {
        familyId: family.id,
        title: '保育園お迎え',
        description: '17:30までにお迎え',
        startDate: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 17, 30),
        category: 'PICKUP',
        relatedMemberId: taro.id,
        createdBy: kenta.id,
      },
      {
        familyId: family.id,
        title: '集金袋 提出期限',
        description: '教材費 2,500円',
        startDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3, 0, 0),
        isAllDay: true,
        category: 'DEADLINE',
        relatedMemberId: hanako.id,
        createdBy: misaki.id,
      },
      {
        familyId: family.id,
        title: '家族でお出かけ',
        description: '近くの公園でピクニック',
        startDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 6, 10, 0),
        endDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 6, 15, 0),
        category: 'FAMILY',
        createdBy: kenta.id,
      },
    ],
  });

  console.log('✅ カレンダーイベント作成完了');

  // タスク
  await prisma.task.createMany({
    data: [
      {
        familyId: family.id,
        title: '集金袋を提出する',
        description: '花子の教材費 2,500円',
        status: 'TODO',
        priority: 'HIGH',
        dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3),
        assigneeId: mama.id,
        category: 'SCHOOL',
        createdBy: misaki.id,
      },
      {
        familyId: family.id,
        title: '牛乳を買う',
        status: 'TODO',
        priority: 'MEDIUM',
        category: 'SHOPPING',
        createdBy: misaki.id,
      },
      {
        familyId: family.id,
        title: '洗濯物を取り込む',
        status: 'DONE',
        priority: 'MEDIUM',
        assigneeId: papa.id,
        category: 'HOUSEWORK',
        createdBy: misaki.id,
      },
      {
        familyId: family.id,
        title: 'お弁当を作る',
        description: '太郎の保育園用',
        status: 'TODO',
        priority: 'HIGH',
        dueDate: tomorrow,
        assigneeId: mama.id,
        category: 'CHILDCARE',
        createdBy: misaki.id,
      },
      {
        familyId: family.id,
        title: '花子の上履きを洗う',
        status: 'TODO',
        priority: 'LOW',
        assigneeId: papa.id,
        category: 'CHILDCARE',
        createdBy: kenta.id,
      },
      {
        familyId: family.id,
        title: 'エアコンのフィルター掃除',
        status: 'TODO',
        priority: 'LOW',
        category: 'HOUSEWORK',
        createdBy: kenta.id,
      },
    ],
  });

  console.log('✅ タスク作成完了');

  // 献立
  const mealPlan = await prisma.mealPlan.create({
    data: {
      familyId: family.id,
      date: today,
      items: {
        create: [
          {
            mealType: 'BREAKFAST',
            dishName: '焼き鮭定食',
            recipe: '鮭をグリルで焼き、味噌汁を作る。ごはんと一緒に盛り付け。',
            ingredients: [
              { name: '塩鮭', amount: '4', unit: '切れ' },
              { name: '味噌', amount: '大さじ2' },
              { name: '豆腐', amount: '1/2', unit: '丁' },
              { name: 'わかめ', amount: '適量' },
            ],
            servings: 4,
          },
          {
            mealType: 'DINNER',
            dishName: '鶏の照り焼き',
            recipe: '鶏もも肉を一口大に切り、フライパンで焼く。醤油・みりん・砂糖のタレで煮絡める。',
            ingredients: [
              { name: '鶏もも肉', amount: '2', unit: '枚' },
              { name: '醤油', amount: '大さじ3' },
              { name: 'みりん', amount: '大さじ2' },
              { name: '砂糖', amount: '大さじ1' },
            ],
            servings: 4,
          },
          {
            mealType: 'DINNER',
            dishName: 'ほうれん草のおひたし',
            recipe: 'ほうれん草を茹でて水にさらし、醤油とかつお節で和える。',
            ingredients: [
              { name: 'ほうれん草', amount: '1', unit: '束' },
              { name: '醤油', amount: '小さじ2' },
              { name: 'かつお節', amount: '適量' },
            ],
            servings: 4,
          },
        ],
      },
    },
  });

  console.log('✅ 献立作成完了');

  // 買い物リスト
  await prisma.shoppingList.create({
    data: {
      familyId: family.id,
      name: '今週の買い物',
      createdBy: misaki.id,
      items: {
        create: [
          { name: '牛乳', quantity: '1本', category: '乳製品・卵' },
          { name: '卵', quantity: '1パック', category: '乳製品・卵' },
          { name: 'ほうれん草', quantity: '1束', category: '野菜' },
          { name: '鶏もも肉', quantity: '2枚', category: '肉' },
          { name: '豆腐', quantity: '1丁', category: '豆腐・大豆' },
          { name: 'パン', quantity: '1斤', category: 'その他', isChecked: true },
          { name: 'バナナ', quantity: '1房', category: '果物', isChecked: true },
        ],
      },
    },
  });

  console.log('✅ 買い物リスト作成完了');

  // 通知
  await prisma.notification.createMany({
    data: [
      {
        familyId: family.id,
        userId: misaki.id,
        title: 'おたよりの解析が完了しました',
        body: '花子のクラスだよりの解析が完了しました。確認してカレンダーに登録しましょう。',
        type: 'NEWSLETTER_ANALYZED',
        sentAt: new Date(),
      },
      {
        familyId: family.id,
        userId: misaki.id,
        title: '明日の予定リマインド',
        body: '明日は太郎の「お弁当の日」です。持ち物：お弁当、水筒、おしぼり',
        type: 'EVENT_TOMORROW',
        sentAt: new Date(),
      },
      {
        familyId: family.id,
        userId: misaki.id,
        title: 'タスクが割り当てられました',
        body: '健太さんが「花子の上履きを洗う」タスクを完了しました。',
        type: 'TASK_ASSIGNED',
        isRead: true,
        sentAt: new Date(Date.now() - 86400000),
      },
      {
        familyId: family.id,
        userId: kenta.id,
        title: '明日の予定リマインド',
        body: '明日は太郎の「お弁当の日」です。',
        type: 'EVENT_TOMORROW',
        sentAt: new Date(),
      },
    ],
  });

  console.log('✅ 通知作成完了');
  console.log('🎉 シードデータの投入が完了しました！');
  console.log('');
  console.log('テスト用アカウント:');
  console.log('  ママ: misaki@example.com / password123');
  console.log('  パパ: kenta@example.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ シードデータの投入に失敗しました:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
