"""Generate app icons and usage guide PDF."""
from PIL import Image, ImageDraw
from fpdf import FPDF
import os

BASE = os.path.dirname(os.path.abspath(__file__))

def generate_icons():
    """Generate simple app icons."""
    for size in [180, 192, 512]:
        img = Image.new('RGBA', (size, size), (10, 10, 26, 255))
        d = ImageDraw.Draw(img)
        cx, cy = size // 2, size // 2

        # Moon
        moon_r = size // 12
        d.ellipse([size*0.7-moon_r, size*0.15-moon_r, size*0.7+moon_r, size*0.15+moon_r],
                   fill=(240, 208, 96, 200))

        # Fire glow
        for r in range(size//3, 0, -2):
            alpha = int(60 * (1 - r / (size//3)))
            d.ellipse([cx-r, cy+size//10-r, cx+r, cy+size//10+r],
                       fill=(255, 107, 53, alpha))

        # Flame
        flame_h = size // 4
        flame_w = size // 8
        fy = cy - size // 20
        for i in range(flame_h, 0, -1):
            t = i / flame_h
            w = int(flame_w * (1 - t * 0.6))
            r = int(255)
            g = int(100 + 155 * (1 - t))
            b = int(30 + 170 * (1 - t))
            a = int(200 * t)
            y = fy - i
            d.ellipse([cx-w, y-2, cx+w, y+2], fill=(r, g, b, a))

        # Ground
        d.rectangle([0, int(size*0.78), size, size], fill=(13, 10, 7, 255))

        img.save(os.path.join(BASE, 'icons', f'icon-{size}.png'))
    print("Icons generated.")


def generate_pdf():
    """Generate usage guide PDF in Japanese."""
    pdf = FPDF()
    pdf.set_auto_page_break(auto=True, margin=20)

    # Japanese font
    font_path = None
    font_candidates = [
        '/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc',
        '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',
        '/usr/share/fonts/noto-cjk/NotoSansCJK-Regular.ttc',
        '/usr/share/fonts/google-noto-cjk/NotoSansCJK-Regular.ttc',
    ]
    for fp in font_candidates:
        if os.path.exists(fp):
            font_path = fp
            break

    has_bold = False
    if font_path:
        pdf.add_font('NotoSans', '', font_path)
        fn = 'NotoSans'
    else:
        import glob
        cjk_fonts = glob.glob('/usr/share/fonts/**/*CJK*.tt[cf]', recursive=True)
        cjk_fonts += glob.glob('/usr/share/fonts/**/*Noto*JP*.tt[cf]', recursive=True)
        cjk_fonts += glob.glob('/usr/share/fonts/**/*gothic*.tt[cf]', recursive=True)
        if cjk_fonts:
            pdf.add_font('CJK', '', cjk_fonts[0])
            fn = 'CJK'
        else:
            fn = 'Helvetica'
            has_bold = True

    # === Cover Page ===
    pdf.add_page()
    pdf.set_fill_color(10, 10, 26)
    pdf.rect(0, 0, 210, 297, 'F')

    pdf.set_text_color(240, 208, 96)
    pdf.set_font(fn, 'B' if has_bold else '', 36)
    pdf.ln(80)
    pdf.cell(0, 20, 'Chill Night', ln=True, align='C')

    pdf.set_text_color(200, 200, 200)
    pdf.set_font(fn, '', 14)
    pdf.ln(10)
    pdf.cell(0, 10, txt='使い方ガイド', ln=True, align='C')

    pdf.set_text_color(150, 150, 150)
    pdf.set_font(fn, '', 11)
    pdf.ln(5)
    pdf.cell(0, 8, txt='入眠リラクゼーションアプリ', ln=True, align='C')

    pdf.ln(60)
    pdf.set_text_color(120, 120, 120)
    pdf.set_font(fn, '', 9)
    pdf.cell(0, 8, txt='Version 1.0', ln=True, align='C')

    # === Page 2: Getting Started ===
    pdf.add_page()
    pdf.set_fill_color(255, 255, 255)
    pdf.rect(0, 0, 210, 297, 'F')
    pdf.set_text_color(30, 30, 30)

    pdf.set_font(fn, 'B' if has_bold else '', 22)
    pdf.cell(0, 15, txt='iPhoneへのインストール方法', ln=True)
    pdf.ln(5)

    pdf.set_font(fn, '', 12)
    steps = [
        '1. iPhoneのSafariブラウザを開きます',
        '2. アプリのURL（index.html）にアクセスします',
        '   ※ ローカルサーバーまたはホスティングサービスから配信',
        '3. 画面下部の共有ボタン（□に↑のアイコン）をタップします',
        '4.「ホーム画面に追加」を選択します',
        '5.「追加」をタップして完了です',
        '',
        'ホーム画面にアプリアイコンが追加され、',
        'フルスクリーンで使用できるようになります。',
    ]
    for step in steps:
        pdf.cell(0, 9, txt=step, ln=True)

    pdf.ln(10)
    pdf.set_font(fn, 'B' if has_bold else '', 14)
    pdf.cell(0, 10, txt='簡単ホスティング方法（推奨）', ln=True)
    pdf.set_font(fn, '', 11)
    hosting = [
        '・GitHub Pagesを使用する場合:',
        '  リポジトリのSettingsからPages機能を有効にし、',
        '  relaxing-ambiance-appフォルダを公開してください。',
        '',
        '・ローカルで試す場合:',
        '  ターミナルでアプリフォルダに移動し、',
        '  python3 -m http.server 8000 を実行して',
        '  iPhoneのSafariから http://<PCのIP>:8000 にアクセス',
    ]
    for line in hosting:
        pdf.cell(0, 8, txt=line, ln=True)

    # === Page 3: Features ===
    pdf.add_page()
    pdf.set_fill_color(255, 255, 255)
    pdf.rect(0, 0, 210, 297, 'F')
    pdf.set_text_color(30, 30, 30)

    pdf.set_font(fn, 'B' if has_bold else '', 22)
    pdf.cell(0, 15, txt='機能紹介', ln=True)
    pdf.ln(5)

    sections = [
        ('4つのリラクゼーションシーン（高音質自然音）', [
            '焚き火（Campfire）',
            '  実録の焚き火音MP3をベースに、',
            '  プロシージャルな薪の爆ぜる音をリアルタイム合成。',
            '  暖かな炎のアニメーション付き。',
            '',
            '海岸（Ocean）',
            '  実録の海岸音MP3をベースに、',
            '  波のうねりをLFOで動的に変調。',
            '  月明かりの海辺のビジュアル。',
            '',
            '森林（Forest）',
            '  実録の風に揺れる草木の音MP3をベースに、',
            '  プロシージャルな小鳥のさえずりをリアルタイム合成。',
            '  ステレオパンで空間的な鳥の声を再現。',
            '',
            '雨音（Rain）',
            '  実録の雨音MP3をベースに、',
            '  プロシージャルな遠雷をステレオで合成。',
            '  夜の街並みに降る雨のアニメーション。',
        ]),
        ('音量コントロール', [
            '・メイン音量：自然音（焚き火・波など）の音量を調節',
            '・BGM音量：バックグラウンドの穏やかなドローン音を調節',
            '・それぞれ独立して調整可能です',
        ]),
        ('スリープタイマー', [
            '・画面右上のタイマーアイコンをタップ',
            '・15分 / 30分 / 45分 / 60分 / 90分から選択',
            '・設定時間の終了30秒前からフェードアウト開始',
            '・優しく音が消えていくので、眠りを妨げません',
            '・OFFを選択するとタイマーを解除できます',
        ]),
    ]

    for title, lines in sections:
        pdf.set_font(fn, 'B' if has_bold else '', 14)
        pdf.cell(0, 12, txt=title, ln=True)
        pdf.set_font(fn, '', 11)
        for line in lines:
            pdf.cell(0, 7, txt=line, ln=True)
        pdf.ln(5)

    # === Page 4: Tips ===
    pdf.add_page()
    pdf.set_fill_color(255, 255, 255)
    pdf.rect(0, 0, 210, 297, 'F')
    pdf.set_text_color(30, 30, 30)

    pdf.set_font(fn, 'B' if has_bold else '', 22)
    pdf.cell(0, 15, txt='快適にお使いいただくために', ln=True)
    pdf.ln(5)

    pdf.set_font(fn, '', 12)
    tips = [
        'おすすめの使い方',
        '',
        '1. 就寝前の準備',
        '   ・部屋の明かりを暗くします',
        '   ・iPhoneの画面輝度を最低に設定します',
        '   ・イヤホンまたはスピーカーを接続します',
        '',
        '2. シーンを選択',
        '   ・その日の気分に合ったシーンを選びましょう',
        '   ・焚き火：冬の夜や温かみが欲しい時に',
        '   ・海辺：夏の夜やリゾート気分の時に',
        '   ・森林：自然に包まれたい時に',
        '   ・雨音：集中したい時やリラックスしたい時に',
        '',
        '3. 音量を調整',
        '   ・メイン音量とBGM音量のバランスを好みに調整',
        '   ・BGMを0にして自然音だけ楽しむのもおすすめ',
        '',
        '4. タイマーを設定',
        '   ・入眠に必要な時間（通常15〜30分）を設定',
        '   ・音は自動でフェードアウトします',
        '',
        '',
        '注意事項',
        '',
        '・長時間のイヤホン使用は耳の負担になります',
        '  適切な音量でご使用ください',
        '・マナーモード解除でご使用ください',
        '・PWA（ホーム画面追加）でオフラインでも使用可能です',
        '・Web Audio APIを使用しているため',
        '  初回再生時にタップ操作が必要です',
    ]
    for line in tips:
        pdf.cell(0, 8, txt=line, ln=True)

    # === Page 5: Technical ===
    pdf.add_page()
    pdf.set_fill_color(255, 255, 255)
    pdf.rect(0, 0, 210, 297, 'F')
    pdf.set_text_color(30, 30, 30)

    pdf.set_font(fn, 'B' if has_bold else '', 22)
    pdf.cell(0, 15, txt='技術情報', ln=True)
    pdf.ln(5)

    pdf.set_font(fn, '', 12)
    tech = [
        '対応環境',
        '  ・iPhone Safari (iOS 14以降推奨)',
        '  ・iPad Safari',
        '  ・Chrome / Edge / Firefox (デスクトップ)',
        '',
        '使用技術',
        '  ・HTML5 / CSS3 / JavaScript (ES6+)',
        '  ・Web Audio API（プロシージャル音声生成）',
        '  ・Canvas API（リアルタイムビジュアル）',
        '  ・Progressive Web App (PWA)',
        '  ・Service Worker（オフライン対応）',
        '',
        '特徴',
        '  ・高音質MP3自然音 + プロシージャル合成のハイブリッド',
        '  ・MP3読み込み失敗時は自動でプロシージャル音声にフォールバック',
        '  ・オフライン動作対応',
        '  ・iPhone最適化（セーフエリア対応）',
        '',
        'ファイル構成',
        '  relaxing-ambiance-app/',
        '    index.html      - メインHTML',
        '    style.css        - スタイルシート',
        '    app.js           - アプリ制御',
        '    audio-engine.js  - 音声エンジン',
        '    visuals.js       - ビジュアルエンジン',
        '    sw.js            - Service Worker',
        '    manifest.json    - PWAマニフェスト',
        '    icons/           - アプリアイコン',
        '    sounds/          - 高音質自然音MP3',
        '      campfire.mp3   - たき火の音',
        '      ocean.mp3      - 海岸の波音',
        '      forest.mp3     - 風に揺れる草木の音',
        '      rain.mp3       - 雨が降る音',
        '    guide.pdf        - この使い方ガイド',
    ]
    for line in tech:
        pdf.cell(0, 8, txt=line, ln=True)

    output_path = os.path.join(BASE, 'guide.pdf')
    pdf.output(output_path)
    print(f"PDF generated: {output_path}")


if __name__ == '__main__':
    generate_icons()
    generate_pdf()
