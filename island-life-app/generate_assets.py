"""Generate app icons and usage guide PDF for Island Life."""
from PIL import Image, ImageDraw
from fpdf import FPDF
import os, glob

BASE = os.path.dirname(os.path.abspath(__file__))

def generate_icons():
    for size in [180, 192, 512]:
        img = Image.new('RGBA', (size, size), (135, 206, 235, 255))
        d = ImageDraw.Draw(img)
        cx = size // 2

        # Cloud
        for ox, oy, r in [(-30, -60, 20), (-10, -70, 15), (-50, -65, 12)]:
            d.ellipse([cx+ox-r, size//4+oy-r, cx+ox+r, size//4+oy+r],
                       fill=(255,255,255,180))

        # Island (sand + grass)
        d.ellipse([cx-size*0.38, size*0.62, cx+size*0.38, size*0.78],
                   fill=(232,213,163,255))
        d.ellipse([cx-size*0.33, size*0.58, cx+size*0.33, size*0.75],
                   fill=(90,143,60,255))

        # Tree
        tw = size * 0.04
        d.rectangle([cx-tw, size*0.42, cx+tw, size*0.58], fill=(107,66,38,255))
        d.ellipse([cx-size*0.08, size*0.35, cx+size*0.08, size*0.48],
                   fill=(74,158,46,255))

        # House
        hw = size * 0.1
        d.rectangle([cx+size*0.05, size*0.50, cx+size*0.05+hw*2, size*0.60],
                     fill=(245,230,200,255))
        d.polygon([(cx+size*0.03, size*0.50), (cx+size*0.05+hw, size*0.42),
                    (cx+size*0.07+hw*2, size*0.50)], fill=(204,102,51,255))

        # Water
        d.rectangle([0, int(size*0.75), size, size], fill=(68,153,204,255))

        img.save(os.path.join(BASE, 'icons', f'icon-{size}.png'))
    print("Icons generated.")


def generate_pdf():
    pdf = FPDF()
    pdf.set_auto_page_break(auto=True, margin=20)

    # Find CJK font
    fn = 'Helvetica'
    cjk_fonts = glob.glob('/usr/share/fonts/**/*CJK*.tt[cf]', recursive=True)
    cjk_fonts += glob.glob('/usr/share/fonts/**/*Noto*JP*.tt[cf]', recursive=True)
    cjk_fonts += glob.glob('/usr/share/fonts/**/*zenhei*.tt[cf]', recursive=True)
    cjk_fonts += glob.glob('/usr/share/fonts/**/*wqy*.tt[cf]', recursive=True)
    if cjk_fonts:
        pdf.add_font('CJK', '', cjk_fonts[0])
        fn = 'CJK'

    def heading(text, size=22):
        pdf.set_font(fn, '', size)
        pdf.cell(0, 15, text=text, new_x='LMARGIN', new_y='NEXT')
        pdf.ln(3)

    def body(text, size=12):
        pdf.set_font(fn, '', size)
        pdf.cell(0, 8, text=text, new_x='LMARGIN', new_y='NEXT')

    # === Cover ===
    pdf.add_page()
    pdf.set_fill_color(135, 206, 235)
    pdf.rect(0, 0, 210, 297, 'F')
    pdf.set_fill_color(90, 143, 60)
    pdf.rect(0, 200, 210, 97, 'F')

    pdf.set_text_color(255, 255, 255)
    pdf.set_font(fn, '', 36)
    pdf.ln(70)
    pdf.cell(0, 20, text='のんびり島ぐらし', new_x='LMARGIN', new_y='NEXT', align='C')
    pdf.set_font(fn, '', 14)
    pdf.ln(8)
    pdf.cell(0, 10, text='使い方ガイド', new_x='LMARGIN', new_y='NEXT', align='C')
    pdf.set_font(fn, '', 11)
    pdf.ln(3)
    pdf.cell(0, 8, text='〜 あなただけの小さな島 〜', new_x='LMARGIN', new_y='NEXT', align='C')
    pdf.ln(50)
    pdf.set_text_color(200, 230, 200)
    pdf.set_font(fn, '', 9)
    pdf.cell(0, 8, text='Version 1.0', new_x='LMARGIN', new_y='NEXT', align='C')

    # === Install ===
    pdf.add_page()
    pdf.set_fill_color(255, 255, 255)
    pdf.rect(0, 0, 210, 297, 'F')
    pdf.set_text_color(30, 30, 30)

    heading('iPhoneへのインストール方法')
    lines = [
        '1. iPhoneのSafariブラウザを開きます',
        '2. アプリのURLにアクセスします',
        '   ※ GitHub PagesやローカルサーバーからアクセスOK',
        '3. 画面下部の共有ボタン（□に↑）をタップ',
        '4.「ホーム画面に追加」を選択',
        '5.「追加」をタップ → ホーム画面にアイコンが出現！',
        '',
        'フルスクリーンのアプリとして起動できます。',
        'オフラインでもプレイ可能です（PWA対応）。',
        '',
        '',
        'ローカルでの起動方法:',
        '  ターミナルでisland-life-appフォルダに移動し、',
        '  python3 -m http.server 8000 を実行。',
        '  iPhoneから http://<PCのIP>:8000 にアクセス。',
    ]
    for line in lines:
        body(line)

    # === How to Play ===
    pdf.add_page()
    pdf.set_fill_color(255, 255, 255)
    pdf.rect(0, 0, 210, 297, 'F')
    pdf.set_text_color(30, 30, 30)

    heading('基本操作')
    controls = [
        '移動パッド（画面左下）',
        '  ▲▼◀▶ をタッチして移動します',
        '',
        'Aボタン（緑・右下）',
        '  話しかける / 木を揺する / 岩を叩く / お店に入る',
        '  会話を送る',
        '',
        'Bボタン（赤・右下）',
        '  選択中のどうぐを使う',
        '',
        'ツールバー（画面中央下部）',
        '  🪱 あみ … 虫を捕まえる',
        '  🎣 つりざお … 魚を釣る',
        '  ⛏️ スコップ … 花を植える',
        '  💧 じょうろ … 花に水やり',
        '',
        'HUD（画面上部）',
        '  左: 時計（実際の時刻と連動）',
        '  右: ベル（通貨）/ 🎒もちもの / ☰メニュー',
        '',
        'キーボード操作（PC）',
        '  WASD/矢印キー: 移動',
        '  Z/スペース: Aボタン（アクション）',
        '  X: Bボタン（道具を使う）',
        '  1-4: 道具の切り替え',
    ]
    for line in controls:
        body(line, 11)

    # === Gameplay Guide ===
    pdf.add_page()
    pdf.set_fill_color(255, 255, 255)
    pdf.rect(0, 0, 210, 297, 'F')
    pdf.set_text_color(30, 30, 30)

    heading('遊び方ガイド')
    guide = [
        '🐛 虫とり',
        '  あみを選んで、虫の近くでBボタン！',
        '  虫は近づくと逃げるので、慎重に近づこう。',
        '  時間帯によって出現する虫が変わります。',
        '',
        '🎣 つり',
        '  つりざおを選んで、水辺に向かってBボタンで竿を投げる。',
        '  魚影が浮きに食いついたら「ヒットだ！」と出るので',
        '  すかさずBボタンで引き上げよう！',
        '  早すぎると逃げられるので注意。',
        '',
        '🌳 木を揺する',
        '  木の前でAボタンを押すとフルーツが落ちてくる！',
        '  まれにベルも出てくるよ。',
        '  1日1回揺すれます。',
        '',
        '⛏️ 岩を叩く',
        '  岩の前でAボタンを押すとベルが出てくる！',
        '',
        '🌷 花を植える',
        '  スコップを選んで草地でBボタン。',
        '  じょうろで水やりもできるよ。',
        '',
        '🏪 たぬき商店',
        '  建物の前でAボタンを押すと、',
        '  もちものを全て買い取ってもらえます。',
        '',
        '💬 住民との会話',
        '  住民に近づいてAボタンで話しかけよう。',
        '  ときどきベルをプレゼントしてくれるよ！',
    ]
    for line in guide:
        body(line, 11)

    # === Features ===
    pdf.add_page()
    pdf.set_fill_color(255, 255, 255)
    pdf.rect(0, 0, 210, 297, 'F')
    pdf.set_text_color(30, 30, 30)

    heading('ゲームの特徴')
    features = [
        'リアルタイム連動',
        '  実際の時刻と季節に連動！',
        '  朝・昼・夕方・夜で景色が変化。',
        '  夜にはホタルが飛びます。',
        '  出現する虫は時間帯で変化。',
        '',
        'いきもの図鑑',
        '  メニュー → 📖 いきもの図鑑',
        '  虫12種類、魚12種類をコンプリートしよう！',
        '  捕まえた生き物は図鑑に記録されます。',
        '',
        '島の住民',
        '  たぬきち 🦝 … 島の管理人',
        '  フータ 🦉 … 博物館の館長（虫が苦手）',
        '  しずえ 🐕 … 島の秘書',
        '  みゃー 🐱 … 食いしんぼうな猫',
        '  ペンタ 🐧 … 陽気なペンギン',
        '',
        'オートセーブ',
        '  15秒ごとに自動保存。',
        '  ブラウザを閉じても続きから遊べます。',
        '',
        '',
        '技術情報',
        '  ・HTML5 Canvas / JavaScript (PWA)',
        '  ・外部データ不要 - 全てコードで描画',
        '  ・iPhone Safari最適化',
        '  ・オフラインプレイ対応',
        '  ・ファイルサイズ 約40KB',
    ]
    for line in features:
        body(line, 11)

    # === File Structure ===
    pdf.add_page()
    pdf.set_fill_color(255, 255, 255)
    pdf.rect(0, 0, 210, 297, 'F')
    pdf.set_text_color(30, 30, 30)

    heading('ファイル構成')
    files = [
        'island-life-app/',
        '  index.html        - メインHTML',
        '  style.css          - スタイルシート',
        '  app.js             - アプリ制御・UI',
        '  game.js            - ゲームロジック',
        '  renderer.js        - Canvas描画エンジン',
        '  data.js            - ゲームデータ（虫・魚・住民・マップ）',
        '  sw.js              - Service Worker',
        '  manifest.json      - PWAマニフェスト',
        '  icons/             - アプリアイコン',
        '  guide.pdf          - この使い方ガイド',
    ]
    for line in files:
        body(line)

    pdf.output(os.path.join(BASE, 'guide.pdf'))
    print("PDF generated.")


if __name__ == '__main__':
    generate_icons()
    generate_pdf()
