from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.util import Inches, Pt
import copy

# ===== カラーパレット =====
COLOR_BG_DARK   = RGBColor(0x1A, 0x1A, 0x2E)   # 濃紺（背景）
COLOR_ACCENT    = RGBColor(0x4F, 0xC3, 0xF7)   # 水色（アクセント）
COLOR_YELLOW    = RGBColor(0xFF, 0xC8, 0x00)   # 黄色（強調）
COLOR_WHITE     = RGBColor(0xFF, 0xFF, 0xFF)   # 白
COLOR_LIGHT     = RGBColor(0xB0, 0xC4, 0xDE)   # 薄青（サブテキスト）
COLOR_CARD      = RGBColor(0x16, 0x21, 0x3E)   # カード背景

W = Inches(13.33)  # 16:9 幅
H = Inches(7.5)    # 16:9 高さ


def set_bg(slide, color):
    """スライド背景色を設定"""
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = color


def add_rect(slide, x, y, w, h, color, alpha=None):
    """矩形を追加"""
    shape = slide.shapes.add_shape(1, x, y, w, h)  # MSO_SHAPE_TYPE.RECTANGLE = 1
    shape.fill.solid()
    shape.fill.fore_color.rgb = color
    shape.line.fill.background()
    return shape


def add_textbox(slide, text, x, y, w, h,
                font_size=24, bold=False, color=None,
                align=PP_ALIGN.LEFT, wrap=True):
    """テキストボックスを追加"""
    txBox = slide.shapes.add_textbox(x, y, w, h)
    tf = txBox.text_frame
    tf.word_wrap = wrap
    p = tf.paragraphs[0]
    p.alignment = align
    run = p.add_run()
    run.text = text
    run.font.size = Pt(font_size)
    run.font.bold = bold
    run.font.color.rgb = color or COLOR_WHITE
    return txBox


def add_para(tf, text, font_size=20, bold=False, color=None,
             align=PP_ALIGN.LEFT, space_before=0):
    """テキストフレームに段落を追加"""
    p = tf.add_paragraph()
    p.alignment = align
    p.space_before = Pt(space_before)
    run = p.add_run()
    run.text = text
    run.font.size = Pt(font_size)
    run.font.bold = bold
    run.font.color.rgb = color or COLOR_WHITE
    return p


# =================================================================
# スライド定義
# =================================================================

prs = Presentation()
prs.slide_width  = W
prs.slide_height = H
blank_layout = prs.slide_layouts[6]  # 完全空白レイアウト


# -----------------------------------------------------------------
# スライド 1: タイトル
# -----------------------------------------------------------------
slide = prs.slides.add_slide(blank_layout)
set_bg(slide, COLOR_BG_DARK)

# アクセントライン（左側）
add_rect(slide, Inches(0), Inches(2.5), Inches(0.15), Inches(2.5), COLOR_ACCENT)

# タイトル
add_textbox(slide,
    "Claude Codeを使って\nYouTube動画を全自動生成してみた",
    Inches(0.5), Inches(1.8), Inches(12), Inches(2.8),
    font_size=40, bold=True, color=COLOR_WHITE)

# サブタイトル
add_textbox(slide,
    "企画 → 台本 → 音声 → スライド → 動画ファイル まで全部自動化",
    Inches(0.5), Inches(4.5), Inches(11), Inches(0.8),
    font_size=22, color=COLOR_ACCENT)

# 日付・タグ
add_textbox(slide,
    "Claude Code  ×  Python  ×  MoviePy  ×  gTTS",
    Inches(0.5), Inches(6.2), Inches(10), Inches(0.6),
    font_size=16, color=COLOR_LIGHT)


# -----------------------------------------------------------------
# スライド 2: 目次
# -----------------------------------------------------------------
slide = prs.slides.add_slide(blank_layout)
set_bg(slide, COLOR_BG_DARK)

add_rect(slide, Inches(0), Inches(0), W, Inches(1.3), COLOR_CARD)
add_textbox(slide, "目次", Inches(0.5), Inches(0.2), Inches(12), Inches(0.9),
            font_size=32, bold=True, color=COLOR_ACCENT)

items = [
    ("01", "Claude Codeとは？"),
    ("02", "全体ワークフローの概要"),
    ("03", "STEP 1 ─ 動画企画の自動生成"),
    ("04", "STEP 2 ─ ナレーション音声の生成"),
    ("05", "STEP 3 ─ スライド画像の自動生成"),
    ("06", "STEP 4 ─ 動画ファイルの生成（MoviePy）"),
    ("07", "STEP 5 ─ サムネイルの自動生成"),
    ("08", "STEP 6 ─ 概要欄・タグの自動生成"),
    ("09", "STEP 7 ─ 全工程を一括実行"),
    ("10", "作業時間の比較 & まとめ"),
]

for i, (num, label) in enumerate(items):
    row = i % 5
    col = i // 5
    x = Inches(0.5 + col * 6.4)
    y = Inches(1.6 + row * 1.1)
    add_rect(slide, x, y, Inches(0.55), Inches(0.55), COLOR_ACCENT)
    add_textbox(slide, num, x, y + Inches(0.02), Inches(0.55), Inches(0.55),
                font_size=14, bold=True, color=COLOR_BG_DARK, align=PP_ALIGN.CENTER)
    add_textbox(slide, label, x + Inches(0.65), y + Inches(0.05), Inches(5.5), Inches(0.55),
                font_size=18, color=COLOR_WHITE)


# -----------------------------------------------------------------
# スライド 3: Claude Codeとは？
# -----------------------------------------------------------------
slide = prs.slides.add_slide(blank_layout)
set_bg(slide, COLOR_BG_DARK)

add_rect(slide, Inches(0), Inches(0), W, Inches(1.3), COLOR_CARD)
add_textbox(slide, "01  Claude Codeとは？",
            Inches(0.5), Inches(0.2), Inches(12), Inches(0.9),
            font_size=30, bold=True, color=COLOR_ACCENT)

add_textbox(slide,
    "Claude CodeはAnthropicのAI「Claude」をターミナルから直接使えるCLIツール。\n"
    "「日本語で話しかけるだけ」でファイルを書いて、実行して、修正までやってくれる。",
    Inches(0.5), Inches(1.5), Inches(12.3), Inches(1.2),
    font_size=20, color=COLOR_LIGHT)

features = [
    ("💬", "自然言語でコード生成",    "「〇〇するスクリプト書いて」→ 動くコードが即完成"),
    ("📁", "ファイルの読み書き",      "プロジェクト内のファイルを自分で操作してくれる"),
    ("🔗", "外部ツールと連携",        "ffmpeg / MoviePy / gTTS など何でも組み合わせOK"),
    ("🔄", "複数工程を連続実行",      "「全部順番にやっておいて」が一言で通じる"),
]

for i, (icon, title, desc) in enumerate(features):
    col = i % 2
    row = i // 2
    x = Inches(0.4 + col * 6.5)
    y = Inches(2.8 + row * 2.0)
    add_rect(slide, x, y, Inches(6.0), Inches(1.7), COLOR_CARD)
    add_textbox(slide, f"{icon}  {title}", x + Inches(0.2), y + Inches(0.15),
                Inches(5.6), Inches(0.5), font_size=18, bold=True, color=COLOR_YELLOW)
    add_textbox(slide, desc, x + Inches(0.2), y + Inches(0.65),
                Inches(5.6), Inches(0.8), font_size=15, color=COLOR_LIGHT)


# -----------------------------------------------------------------
# スライド 4: 全体ワークフロー
# -----------------------------------------------------------------
slide = prs.slides.add_slide(blank_layout)
set_bg(slide, COLOR_BG_DARK)

add_rect(slide, Inches(0), Inches(0), W, Inches(1.3), COLOR_CARD)
add_textbox(slide, "02  全体ワークフローの概要",
            Inches(0.5), Inches(0.2), Inches(12), Inches(0.9),
            font_size=30, bold=True, color=COLOR_ACCENT)

steps = [
    "① テーマを入力",
    "② 企画・台本",
    "③ 音声生成",
    "④ スライド",
    "⑤ 動画生成",
    "⑥ サムネイル",
    "⑦ メタデータ",
]

box_w = Inches(1.6)
gap   = Inches(0.18)
start_x = Inches(0.25)

for i, label in enumerate(steps):
    x = start_x + i * (box_w + gap)
    add_rect(slide, x, Inches(2.2), box_w, Inches(1.1), COLOR_ACCENT)
    add_textbox(slide, label, x, Inches(2.3), box_w, Inches(0.9),
                font_size=14, bold=True, color=COLOR_BG_DARK, align=PP_ALIGN.CENTER)
    if i < len(steps) - 1:
        add_textbox(slide, "→", x + box_w, Inches(2.4), gap + Inches(0.05), Inches(0.7),
                    font_size=20, bold=True, color=COLOR_WHITE, align=PP_ALIGN.CENTER)

add_textbox(slide,
    "テーマを入力するだけで、企画書から動画ファイルまでが全自動で生成されます。\n"
    "作業時間を従来の 1/10 以下 に削減できるのが最大のメリット。",
    Inches(0.5), Inches(3.7), Inches(12.3), Inches(1.2),
    font_size=19, color=COLOR_LIGHT)

tools = [
    "Claude Code", "gTTS", "Pillow", "MoviePy / ffmpeg", "python-pptx"
]
add_textbox(slide, "使用ツール：", Inches(0.5), Inches(5.2), Inches(2.0), Inches(0.5),
            font_size=16, bold=True, color=COLOR_YELLOW)
tx = Inches(2.5)
for t in tools:
    add_rect(slide, tx, Inches(5.25), Inches(1.9), Inches(0.45), RGBColor(0x0D, 0x47, 0xA1))
    add_textbox(slide, t, tx + Inches(0.1), Inches(5.28), Inches(1.7), Inches(0.4),
                font_size=13, color=COLOR_WHITE, align=PP_ALIGN.CENTER)
    tx += Inches(2.0)


# -----------------------------------------------------------------
# Helper: コード付きステップスライド
# -----------------------------------------------------------------
def add_step_slide(prs, step_num, step_title, description, instruction, code_lines, note=""):
    slide = prs.slides.add_slide(blank_layout)
    set_bg(slide, COLOR_BG_DARK)

    add_rect(slide, Inches(0), Inches(0), W, Inches(1.3), COLOR_CARD)
    add_textbox(slide, f"{step_num}  {step_title}",
                Inches(0.5), Inches(0.2), Inches(12), Inches(0.9),
                font_size=28, bold=True, color=COLOR_ACCENT)

    add_textbox(slide, description,
                Inches(0.5), Inches(1.4), Inches(12.3), Inches(0.7),
                font_size=17, color=COLOR_LIGHT)

    # 指示ボックス
    add_rect(slide, Inches(0.4), Inches(2.1), Inches(5.5), Inches(1.1), COLOR_CARD)
    add_textbox(slide, "💬 Claude Codeへの指示",
                Inches(0.5), Inches(2.15), Inches(5.3), Inches(0.4),
                font_size=13, bold=True, color=COLOR_YELLOW)
    add_textbox(slide, instruction,
                Inches(0.5), Inches(2.55), Inches(5.3), Inches(0.55),
                font_size=13, color=COLOR_LIGHT)

    # コードボックス
    add_rect(slide, Inches(0.4), Inches(3.3), Inches(12.5), Inches(3.5),
             RGBColor(0x0D, 0x1B, 0x2A))
    add_textbox(slide, "# 生成されるコード",
                Inches(0.55), Inches(3.38), Inches(12), Inches(0.35),
                font_size=12, color=RGBColor(0x60, 0x60, 0x60))

    code_text = "\n".join(code_lines)
    add_textbox(slide, code_text,
                Inches(0.55), Inches(3.72), Inches(12.1), Inches(2.9),
                font_size=12, color=RGBColor(0xA8, 0xD8, 0xEA))

    if note:
        add_textbox(slide, f"💡 {note}",
                    Inches(6.1), Inches(2.15), Inches(6.7), Inches(0.9),
                    font_size=14, color=COLOR_YELLOW)


# -----------------------------------------------------------------
# スライド 5: STEP 1 動画企画
# -----------------------------------------------------------------
add_step_slide(prs,
    step_num   = "03  STEP 1",
    step_title = "動画企画の自動生成",
    description= "テーマを伝えるだけで、タイトル案・動画構成・台本を一気に生成してくれます。",
    instruction= "「Pythonで機械学習を始める方法」\nというテーマで動画企画書を作って",
    code_lines = [
        "# video_plan.md（自動生成される企画書の例）",
        "",
        "## タイトル案",
        "1. 【完全初心者向け】Pythonで機械学習を今日から始める方法",
        "2. 知識ゼロからOK！Python機械学習入門",
        "",
        "## 動画構成（10分）",
        "- 00:00  イントロ・フック（30秒）",
        "- 00:30  機械学習とは何か（2分）",
        "- 02:30  環境のセットアップ（2分）",
        "- 04:30  最初のモデルを作ってみよう（3分）",
        "- 07:30  次のステップ・おすすめリソース（2分）",
    ],
    note = "タイトル案出しから時間割まで一発で完成！"
)


# -----------------------------------------------------------------
# スライド 6: STEP 2 ナレーション音声
# -----------------------------------------------------------------
add_step_slide(prs,
    step_num   = "04  STEP 2",
    step_title = "ナレーション音声の生成",
    description= "台本テキストをgTTSで音声化。マイクなしでプロっぽいナレーションが作れます。",
    instruction= "台本からgTTSで音声を生成して\n各セクションごとに保存して",
    code_lines = [
        "from gtts import gTTS",
        "import os",
        "",
        "script = {",
        "    'intro':   'こんにちは！今日は機械学習の始め方を解説します。',",
        "    'section1':'まず機械学習とは何かを説明しましょう。',",
        "    'outro':   'チャンネル登録をよろしくお願いします！'",
        "}",
        "",
        "for name, text in script.items():",
        "    tts = gTTS(text=text, lang='ja')",
        "    tts.save(f'audio/{name}.mp3')",
    ],
    note = "収録不要！テキストが音声に自動変換"
)


# -----------------------------------------------------------------
# スライド 7: STEP 3 スライド画像
# -----------------------------------------------------------------
add_step_slide(prs,
    step_num   = "05  STEP 3",
    step_title = "スライド画像の自動生成",
    description= "Pillowでグラデーション背景＋テキストのスライドを全セクション分まとめて生成。",
    instruction= "動画用スライド画像をPillowで\nグラデーション背景で生成して",
    code_lines = [
        "from PIL import Image, ImageDraw, ImageFont",
        "",
        "def create_slide(title, subtitle, output_path,",
        "                 width=1920, height=1080):",
        "    img = Image.new('RGB', (width, height), (26, 26, 46))",
        "    draw = ImageDraw.Draw(img)",
        "    font = ImageFont.truetype('font.ttf', 80)",
        "    draw.text((width//2, height//2 - 60), title,",
        "              font=font, fill=(255,255,255), anchor='mm')",
        "    img.save(output_path, quality=95)",
        "",
        "# 全スライドをループで一括生成",
        "for i, (title, sub) in enumerate(slides):",
        "    create_slide(title, sub, f'slides/slide_{i+1:02d}.png')",
    ],
    note = "デザインの指定も日本語で伝えればOK"
)


# -----------------------------------------------------------------
# スライド 8: STEP 4 動画生成
# -----------------------------------------------------------------
add_step_slide(prs,
    step_num   = "06  STEP 4",
    step_title = "動画ファイルの生成（MoviePy）",
    description= "スライド画像＋ナレーション音声をMoviePyで合成。YouTube推奨設定でMP4を書き出し。",
    instruction= "slidesとaudioを合わせて\noutput.mp4を生成して",
    code_lines = [
        "from moviepy.editor import ImageClip, AudioFileClip, concatenate_videoclips",
        "",
        "clips = []",
        "for slide_file, audio_file in sections:",
        "    audio = AudioFileClip(f'audio/{audio_file}')",
        "    clip  = (ImageClip(f'slides/{slide_file}')",
        "             .set_duration(audio.duration + 0.5)",
        "             .set_audio(audio)",
        "             .fadein(0.3).fadeout(0.3))",
        "    clips.append(clip)",
        "",
        "final = concatenate_videoclips(clips, method='compose')",
        "final.write_videofile('output.mp4', fps=30,",
        "    codec='libx264', audio_codec='aac', bitrate='5000k')",
    ],
    note = "python main.py 一発で動画が完成！"
)


# -----------------------------------------------------------------
# スライド 9: STEP 5 サムネイル
# -----------------------------------------------------------------
add_step_slide(prs,
    step_num   = "07  STEP 5",
    step_title = "サムネイルの自動生成",
    description= "クリック率に直結するサムネインも自動化。インパクトあるデザインを指示するだけ。",
    instruction= "YouTube用サムネイル1280×720px\nクリックしたくなるデザインで",
    code_lines = [
        "from PIL import Image, ImageDraw, ImageFont",
        "",
        "img  = Image.new('RGB', (1280, 720))",
        "draw = ImageDraw.Draw(img)",
        "",
        "# グラデーション背景",
        "for y in range(720):",
        "    r = int(20 + 60 * y / 720)",
        "    b = int(100 + 80 * y / 720)",
        "    draw.line([(0, y), (1280, y)], fill=(r, 10, b))",
        "",
        "# 赤バッジ＋タイトル文字を重ねて描画",
        "draw.rectangle([(40,50),(380,110)], fill=(255,50,50))",
        "draw.text((50, 62), '完全初心者向け', font=font_badge, fill='white')",
    ],
    note = "「目立つデザインで」と一言添えるだけ"
)


# -----------------------------------------------------------------
# スライド 10: STEP 6 メタデータ
# -----------------------------------------------------------------
slide = prs.slides.add_slide(blank_layout)
set_bg(slide, COLOR_BG_DARK)
add_rect(slide, Inches(0), Inches(0), W, Inches(1.3), COLOR_CARD)
add_textbox(slide, "08  STEP 6  概要欄・タグの自動生成",
            Inches(0.5), Inches(0.2), Inches(12), Inches(0.9),
            font_size=28, bold=True, color=COLOR_ACCENT)
add_textbox(slide,
    "手を抜きがちな概要欄もSEOを意識してClaude Codeが丸ごと書いてくれます。",
    Inches(0.5), Inches(1.4), Inches(12.3), Inches(0.6), font_size=17, color=COLOR_LIGHT)

json_code = '''{
  "title": "【完全初心者向け】Pythonで機械学習を今日から始める方法",
  "description": "▼ この動画でわかること\\n✅ 機械学習の基本概念\\n✅ Python環境のセットアップ\\n...",
  "tags": ["Python","機械学習","AI","初心者向け","scikit-learn"],
  "category": "Science & Technology",
  "playlist": "Python機械学習シリーズ"
}'''
add_rect(slide, Inches(0.4), Inches(2.1), Inches(12.5), Inches(4.6),
         RGBColor(0x0D, 0x1B, 0x2A))
add_textbox(slide, "# metadata.json（自動生成）",
            Inches(0.55), Inches(2.2), Inches(12), Inches(0.35),
            font_size=12, color=RGBColor(0x60, 0x60, 0x60))
add_textbox(slide, json_code,
            Inches(0.55), Inches(2.55), Inches(12.1), Inches(4.0),
            font_size=14, color=RGBColor(0xA8, 0xD8, 0xEA))
add_textbox(slide, "💡 概要欄って地味に時間かかる…ここも全自動化できると本当に楽！",
            Inches(0.5), Inches(6.8), Inches(12.3), Inches(0.5),
            font_size=15, color=COLOR_YELLOW)


# -----------------------------------------------------------------
# スライド 11: STEP 7 一括実行
# -----------------------------------------------------------------
add_step_slide(prs,
    step_num   = "09  STEP 7",
    step_title = "全工程を一括実行（完成形）",
    description= "全スクリプトをまとめて走らせるmain.py。コーヒーを淹れている間に動画が完成します。",
    instruction= "全スクリプトを順番に実行する\nmain.pyを作って",
    code_lines = [
        "import subprocess, sys, time",
        "",
        "steps = [",
        "    ('ナレーション生成', 'generate_narration.py'),",
        "    ('スライド生成',     'generate_slides.py'),",
        "    ('サムネイル生成',   'generate_thumbnail.py'),",
        "    ('動画生成',         'generate_video.py'),",
        "]",
        "",
        "for name, script in steps:",
        "    result = subprocess.run([sys.executable, script])",
        "    if result.returncode != 0:",
        "        print(f'❌ {name} で失敗'); sys.exit(1)",
        "    print(f'✅ {name} 完了')",
    ],
    note = "python main.py\nだけで全部終わる！"
)


# -----------------------------------------------------------------
# スライド 12: 作業時間比較
# -----------------------------------------------------------------
slide = prs.slides.add_slide(blank_layout)
set_bg(slide, COLOR_BG_DARK)
add_rect(slide, Inches(0), Inches(0), W, Inches(1.3), COLOR_CARD)
add_textbox(slide, "10  作業時間の比較",
            Inches(0.5), Inches(0.2), Inches(12), Inches(0.9),
            font_size=30, bold=True, color=COLOR_ACCENT)

rows = [
    ("工程",             "手作業",       "Claude Code使用"),
    ("企画・台本作成",   "2〜4時間",    "5〜10分"),
    ("スライド制作",     "1〜2時間",    "2〜5分"),
    ("ナレーション収録", "30分〜1時間", "1〜2分"),
    ("動画編集・書き出し","1〜3時間",   "5〜15分"),
    ("サムネイル作成",   "30分〜1時間", "1〜2分"),
    ("概要欄・タグ作成", "15〜30分",    "1〜2分"),
]

col_x = [Inches(0.4), Inches(4.8), Inches(9.4)]
col_w = [Inches(4.2), Inches(4.2), Inches(3.7)]

for r, row in enumerate(rows):
    y = Inches(1.5 + r * 0.83)
    h = Inches(0.75)
    is_header = (r == 0)
    bg = COLOR_ACCENT if is_header else (COLOR_CARD if r % 2 == 0 else COLOR_BG_DARK)
    for c, (text, cx, cw) in enumerate(zip(row, col_x, col_w)):
        add_rect(slide, cx, y, cw, h, bg)
        fc = COLOR_BG_DARK if is_header else (COLOR_WHITE if c == 0 else
             (RGBColor(0xFF, 0x80, 0x80) if c == 1 else RGBColor(0x80, 0xFF, 0xA0)))
        add_textbox(slide, text, cx + Inches(0.1), y + Inches(0.12),
                    cw - Inches(0.2), Inches(0.5),
                    font_size=16 if not is_header else 17,
                    bold=is_header, color=fc)

add_textbox(slide,
    "トータル5〜10時間 → 30〜40分 に短縮！",
    Inches(0.5), Inches(7.0), Inches(12.3), Inches(0.35),
    font_size=18, bold=True, color=COLOR_YELLOW, align=PP_ALIGN.CENTER)


# -----------------------------------------------------------------
# スライド 13: まとめ
# -----------------------------------------------------------------
slide = prs.slides.add_slide(blank_layout)
set_bg(slide, COLOR_BG_DARK)
add_rect(slide, Inches(0), Inches(0), W, Inches(1.3), COLOR_CARD)
add_textbox(slide, "まとめ",
            Inches(0.5), Inches(0.2), Inches(12), Inches(0.9),
            font_size=32, bold=True, color=COLOR_ACCENT)

points = [
    "テーマを入力するだけで、企画書から動画ファイルまで全自動生成",
    "プログラミング経験が浅くても日本語で指示するだけでOK",
    "作業時間を1/10以下に削減 ─ 毎週の動画投稿も現実的に",
    "CLAUDE.md を使えばプロジェクトの文脈を毎回説明しなくて済む",
    "サブエージェント機能で複数工程の並列処理も可能",
]

for i, pt in enumerate(points):
    y = Inches(1.55 + i * 1.05)
    add_rect(slide, Inches(0.4), y, Inches(0.6), Inches(0.6), COLOR_ACCENT)
    add_textbox(slide, str(i + 1), Inches(0.4), y + Inches(0.05),
                Inches(0.6), Inches(0.5), font_size=20, bold=True,
                color=COLOR_BG_DARK, align=PP_ALIGN.CENTER)
    add_textbox(slide, pt, Inches(1.2), y + Inches(0.08),
                Inches(11.6), Inches(0.5), font_size=18, color=COLOR_WHITE)

add_textbox(slide,
    "ぜひClaude Codeで、あなたのYouTubeチャンネル運営を効率化してみてください！",
    Inches(0.5), Inches(6.9), Inches(12.3), Inches(0.45),
    font_size=17, bold=True, color=COLOR_YELLOW, align=PP_ALIGN.CENTER)


# =================================================================
# 保存
# =================================================================
output_path = "/home/user/my-first-repository/claude-code-youtube-video-automation.pptx"
prs.save(output_path)
print(f"✅ 保存完了: {output_path}")
print(f"スライド数: {len(prs.slides)} 枚")
