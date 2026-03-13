# Claude Codeを使ったYouTube動画企画と動画ファイルの自動生成

## はじめに

近年、AIツールの進化により、コンテンツ制作のワークフローが劇的に変わりつつあります。その中でもAnthropicが提供する**Claude Code**は、単なるコーディング支援ツールにとどまらず、YouTube動画の企画立案から動画ファイルの生成まで、一連のプロセスを自動化できる強力なツールです。

本記事では、Claude Codeを活用してYouTube動画の制作ワークフローを自動化する方法を、実践的なサンプルコードとともに解説します。

---

## Claude Codeとは

Claude Codeは、AnthropicのAIモデル「Claude」をターミナルから直接操作できるCLIツールです。自然言語で指示を出すだけで、ファイルの作成・編集・実行、Webからの情報収集、複雑なスクリプトの生成など、幅広いタスクをこなすことができます。

### 主な特徴

- **自然言語によるコード生成**: 日本語で「〇〇をするスクリプトを書いて」と指示するだけで実行可能なコードを生成
- **ファイルシステムへのアクセス**: プロジェクト内のファイルを読み書き・操作可能
- **外部ツールとの連携**: Python、ffmpeg、MoviePyなど様々なツールと組み合わせられる
- **マルチステップタスクの実行**: 複数の工程を順番に自動実行

---

## YouTube動画制作の自動化ワークフロー

Claude Codeを使ったYouTube動画制作は、大きく以下のステップで構成されます。

```
[1] テーマ・キーワード入力
        ↓
[2] 動画企画の自動生成（タイトル・構成・台本）
        ↓
[3] 素材の準備（画像・BGM・ナレーション）
        ↓
[4] 動画ファイルの自動生成（ffmpeg / MoviePy）
        ↓
[5] サムネイルの生成
        ↓
[6] メタデータ（概要欄・タグ）の自動生成
        ↓
[7] YouTube APIでアップロード（オプション）
```

---

## ステップ1: 動画企画の自動生成

### Claude Codeへの指示例

```bash
# Claude Codeを起動
claude

# 以下のように自然言語で指示する
> 「Pythonで機械学習を始める方法」というテーマで、
> 10分程度のYouTube動画の企画書を作成してください。
> タイトル案3つ、動画構成、各セクションの詳細な台本を含めてください。
> markdownファイルとして保存してください。
```

### 生成される企画書の例（`video_plan.md`）

Claude Codeは以下のような企画書を自動生成します。

```markdown
# 動画企画書: Pythonで機械学習を始める方法

## タイトル案
1. 【完全初心者向け】Pythonで機械学習を今日から始める方法
2. 知識ゼロからOK！Python機械学習入門 2024年最新版
3. エンジニアが教える！Pythonで機械学習を最速マスターする手順

## 採用タイトル
「【完全初心者向け】Pythonで機械学習を今日から始める方法」

## 動画構成（10分）
- 00:00 イントロ・フック（30秒）
- 00:30 機械学習とは何か（2分）
- 02:30 必要な環境のセットアップ（2分）
- 04:30 最初のモデルを作ってみよう（3分）
- 07:30 次のステップ・おすすめリソース（2分）
- 09:30 まとめ・チャンネル登録のお願い（30秒）

## 台本
### イントロ
「こんにちは！今日は機械学習を全く知らない方でも...」
```

---

## ステップ2: ナレーション音声の生成

台本が完成したら、テキスト読み上げ（TTS）ツールと連携して音声ファイルを生成します。

### Claude Codeへの指示例

```bash
> 先ほど生成した台本を使って、
> gTTSライブラリでナレーション音声を生成するPythonスクリプトを作成し、
> 実行してください。各セクションごとに別ファイルで保存してください。
```

### 生成されるスクリプト（`generate_narration.py`）

```python
from gtts import gTTS
import os
import json

# 台本データ
script = {
    "intro": "こんにちは！今日は機械学習を全く知らない方でも始められる方法を解説します。",
    "section1": "まず、機械学習とは何かを簡単に説明しましょう。",
    "section2": "次に、必要な環境をセットアップしていきます。",
    "section3": "それでは実際にモデルを作ってみましょう。",
    "outro": "今回の動画はいかがでしたか？チャンネル登録をよろしくお願いします！"
}

output_dir = "audio"
os.makedirs(output_dir, exist_ok=True)

for section_name, text in script.items():
    tts = gTTS(text=text, lang='ja', slow=False)
    output_path = os.path.join(output_dir, f"{section_name}.mp3")
    tts.save(output_path)
    print(f"生成完了: {output_path}")

print("全ナレーション音声の生成が完了しました！")
```

---

## ステップ3: スライド画像の自動生成

### Claude Codeへの指示例

```bash
> Pillowライブラリを使って、動画用のスライド画像を生成するスクリプトを書いてください。
> 背景はグラデーション、テキストは白色で、各セクションのタイトルを表示してください。
```

### 生成されるスクリプト（`generate_slides.py`）

```python
from PIL import Image, ImageDraw, ImageFont
import numpy as np
import os

def create_gradient_background(width, height, color1, color2):
    """グラデーション背景を生成"""
    base = Image.new('RGB', (width, height), color1)
    top = Image.new('RGB', (width, height), color2)
    mask = Image.new('L', (width, height))
    mask_data = []
    for y in range(height):
        mask_data.extend([int(255 * (y / height))] * width)
    mask.putdata(mask_data)
    base.paste(top, (0, 0), mask)
    return base

def create_slide(title, subtitle, output_path, width=1920, height=1080):
    """スライド画像を生成"""
    img = create_gradient_background(width, height, (26, 26, 46), (22, 33, 62))
    draw = ImageDraw.Draw(img)

    try:
        font_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 80)
        font_subtitle = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 40)
    except:
        font_title = ImageFont.load_default()
        font_subtitle = ImageFont.load_default()

    # タイトルを中央に配置
    draw.text((width // 2, height // 2 - 60), title,
              font=font_title, fill=(255, 255, 255), anchor="mm")
    draw.text((width // 2, height // 2 + 60), subtitle,
              font=font_subtitle, fill=(180, 180, 180), anchor="mm")

    img.save(output_path, quality=95)
    print(f"スライド生成完了: {output_path}")

# スライドデータ
slides = [
    ("Pythonで機械学習入門", "完全初心者向けガイド"),
    ("機械学習とは？", "データからパターンを学習するAI技術"),
    ("環境セットアップ", "Python + scikit-learn + Jupyter"),
    ("最初のモデル作成", "アイリスデータセットで分類を体験"),
    ("次のステップ", "おすすめの学習リソース紹介"),
]

os.makedirs("slides", exist_ok=True)
for i, (title, subtitle) in enumerate(slides):
    create_slide(title, subtitle, f"slides/slide_{i+1:02d}.png")

print("全スライドの生成が完了しました！")
```

---

## ステップ4: 動画ファイルの自動生成

スライド画像と音声ファイルが揃ったら、ffmpegやMoviePyを使って動画を合成します。

### Claude Codeへの指示例

```bash
> slidesフォルダの画像とaudioフォルダの音声を組み合わせて、
> MoviePyを使ってYouTube用の動画ファイルを生成するスクリプトを作成し実行してください。
> BGMも追加して、最終的にoutput.mp4として書き出してください。
```

### 生成されるスクリプト（`generate_video.py`）

```python
from moviepy.editor import (
    ImageClip, AudioFileClip, concatenate_videoclips,
    CompositeAudioClip, VideoFileClip
)
import os

def create_video_from_slides_and_audio():
    """スライドと音声から動画を生成"""

    slides_dir = "slides"
    audio_dir = "audio"
    output_path = "output.mp4"

    # スライドと対応する音声のマッピング
    sections = [
        ("slide_01.png", "intro.mp3"),
        ("slide_02.png", "section1.mp3"),
        ("slide_03.png", "section2.mp3"),
        ("slide_04.png", "section3.mp3"),
        ("slide_05.png", "outro.mp3"),
    ]

    clips = []

    for slide_file, audio_file in sections:
        slide_path = os.path.join(slides_dir, slide_file)
        audio_path = os.path.join(audio_dir, audio_file)

        if not os.path.exists(slide_path) or not os.path.exists(audio_path):
            print(f"ファイルが見つかりません: {slide_file} or {audio_file}")
            continue

        # 音声の長さに合わせてスライドの表示時間を設定
        audio_clip = AudioFileClip(audio_path)
        duration = audio_clip.duration + 0.5  # 0.5秒の余白を追加

        # 画像クリップを作成
        image_clip = (ImageClip(slide_path)
                      .set_duration(duration)
                      .set_audio(audio_clip)
                      .fadein(0.3)
                      .fadeout(0.3))

        clips.append(image_clip)
        print(f"クリップ追加: {slide_file} ({duration:.1f}秒)")

    if not clips:
        print("エラー: 有効なクリップがありません")
        return

    # 全クリップを結合
    final_video = concatenate_videoclips(clips, method="compose")

    # 動画を書き出し（YouTube推奨設定）
    final_video.write_videofile(
        output_path,
        fps=30,
        codec="libx264",
        audio_codec="aac",
        bitrate="5000k",
        preset="medium"
    )

    print(f"\n動画生成完了: {output_path}")
    print(f"総再生時間: {final_video.duration:.1f}秒")

    # メモリを解放
    final_video.close()
    for clip in clips:
        clip.close()

if __name__ == "__main__":
    create_video_from_slides_and_audio()
```

---

## ステップ5: サムネイルの自動生成

### Claude Codeへの指示例

```bash
> YouTubeのサムネイル画像（1280x720px）を生成するスクリプトを書いてください。
> インパクトのある文字、鮮やかな色使い、クリックしたくなるデザインにしてください。
```

### 生成されるスクリプト（`generate_thumbnail.py`）

```python
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os

def create_youtube_thumbnail(title, subtitle, output_path="thumbnail.png"):
    """YouTubeサムネイルを生成"""

    width, height = 1280, 720

    # 背景画像（グラデーション）
    img = Image.new('RGB', (width, height))
    draw = ImageDraw.Draw(img)

    # 背景グラデーション（濃い青→紫）
    for y in range(height):
        r = int(20 + (60 * y / height))
        g = int(10 + (20 * y / height))
        b = int(100 + (80 * y / height))
        draw.line([(0, y), (width, y)], fill=(r, g, b))

    # 装飾的な図形を追加
    draw.ellipse([900, -100, 1400, 400], fill=(255, 200, 0, 50))
    draw.rectangle([0, height - 10, width, height], fill=(255, 200, 0))

    # フォント設定
    try:
        font_main = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 90)
        font_sub = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 50)
        font_badge = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 35)
    except:
        font_main = font_sub = font_badge = ImageFont.load_default()

    # バッジ（完全初心者向け）
    badge_bg = [(40, 50), (380, 110)]
    draw.rectangle(badge_bg, fill=(255, 50, 50))
    draw.text((50, 62), "完全初心者向け", font=font_badge, fill=(255, 255, 255))

    # メインタイトル（黄色のシャドウ付き）
    draw.text((44, 154), title, font=font_main, fill=(255, 200, 0))
    draw.text((40, 150), title, font=font_main, fill=(255, 255, 255))

    # サブタイトル
    draw.text((40, 270), subtitle, font=font_sub, fill=(200, 230, 255))

    # Pythonロゴっぽいアクセント
    draw.text((40, 620), "🐍 Python × Machine Learning", font=font_sub, fill=(150, 255, 150))

    img.save(output_path, quality=95)
    print(f"サムネイル生成完了: {output_path}")

create_youtube_thumbnail(
    title="Python機械学習入門",
    subtitle="今日から始める完全ガイド",
    output_path="thumbnail.png"
)
```

---

## ステップ6: メタデータの自動生成

### Claude Codeへの指示例

```bash
> この動画のYouTube用メタデータ（タイトル・概要欄・タグ・カード情報）を
> SEOを意識して生成し、metadata.jsonとして保存してください。
```

### 生成されるファイル（`metadata.json`）

```json
{
  "title": "【完全初心者向け】Pythonで機械学習を今日から始める方法",
  "description": "▼ この動画でわかること\n✅ 機械学習の基本概念\n✅ Python環境のセットアップ方法\n✅ 最初のMLモデルを作る手順\n✅ 次のステップと学習リソース\n\n▼ 目次\n00:00 イントロ\n00:30 機械学習とは？\n02:30 環境セットアップ\n04:30 モデル作成ハンズオン\n07:30 次のステップ\n09:30 まとめ\n\n▼ 使用ツール・ライブラリ\n- Python 3.11\n- scikit-learn\n- Jupyter Notebook\n- pandas / numpy\n\n#Python #機械学習 #AI #プログラミング入門",
  "tags": [
    "Python", "機械学習", "AI", "人工知能", "プログラミング",
    "初心者向け", "scikit-learn", "データサイエンス",
    "機械学習入門", "Python入門", "エンジニア", "IT"
  ],
  "category": "Science & Technology",
  "language": "ja",
  "thumbnail": "thumbnail.png",
  "playlist": "Python機械学習シリーズ"
}
```

---

## ステップ7: 一括実行スクリプト（自動化の完成形）

以上のステップをすべてまとめて一括実行するマスタースクリプトをClaude Codeに作成させることができます。

### Claude Codeへの指示例

```bash
> これまでのすべてのスクリプトを順番に実行する
> マスタースクリプトmain.pyを作成してください。
> エラーハンドリングと進捗表示も含めてください。
```

### 生成されるスクリプト（`main.py`）

```python
import subprocess
import sys
import time

def run_step(step_name: str, script_path: str) -> bool:
    """各ステップを実行"""
    print(f"\n{'='*50}")
    print(f"▶ {step_name}")
    print('='*50)

    start_time = time.time()
    result = subprocess.run([sys.executable, script_path], capture_output=False)
    elapsed = time.time() - start_time

    if result.returncode == 0:
        print(f"✅ 完了 ({elapsed:.1f}秒)")
        return True
    else:
        print(f"❌ エラーが発生しました (終了コード: {result.returncode})")
        return False

def main():
    print("🎬 YouTube動画自動生成パイプライン開始")
    print(f"開始時刻: {time.strftime('%Y-%m-%d %H:%M:%S')}")

    steps = [
        ("ナレーション音声の生成", "generate_narration.py"),
        ("スライド画像の生成",     "generate_slides.py"),
        ("サムネイルの生成",       "generate_thumbnail.py"),
        ("動画ファイルの生成",     "generate_video.py"),
    ]

    total_start = time.time()

    for step_name, script in steps:
        success = run_step(step_name, script)
        if not success:
            print(f"\n⚠️  ステップ「{step_name}」で失敗しました。処理を中断します。")
            sys.exit(1)

    total_elapsed = time.time() - total_start

    print(f"\n{'='*50}")
    print(f"🎉 全工程完了！総所要時間: {total_elapsed:.1f}秒")
    print('='*50)
    print("\n生成されたファイル:")
    print("  📁 audio/      - ナレーション音声ファイル")
    print("  📁 slides/     - スライド画像ファイル")
    print("  🖼️  thumbnail.png - サムネイル画像")
    print("  🎬 output.mp4  - 最終動画ファイル")
    print("  📄 metadata.json - YouTube用メタデータ")

if __name__ == "__main__":
    main()
```

---

## 実践的なTips

### 1. CLAUDE.mdでプロジェクトの文脈を定義する

プロジェクトルートに`CLAUDE.md`を置くことで、Claude Codeがプロジェクトの目的や制約を理解した上で作業します。

```markdown
# YouTube動画自動生成プロジェクト

## 概要
Pythonを使ってYouTube動画を自動生成するパイプライン

## 使用技術
- gTTS: 日本語テキスト読み上げ
- Pillow: 画像生成
- MoviePy: 動画編集・生成
- ffmpeg: 動画エンコード

## 出力仕様
- 解像度: 1920x1080 (16:9)
- フレームレート: 30fps
- 音声: AAC 128kbps
- フォーマット: MP4 (H.264)
```

### 2. Claude Codeのサブエージェント機能を活用する

複雑なワークフローでは、Claude Codeのエージェント機能を使って複数のタスクを並列処理できます。

```bash
> 以下を並行して実行してください：
> 1. スライド1〜3の画像生成
> 2. ナレーション1〜3の音声生成
> 完了後、両方を合成して動画を作成してください。
```

### 3. バージョン管理と再利用

```bash
> このプロジェクトのgit管理を設定して、
> テンプレートとして再利用できるように整理してください。
```

---

## 必要な依存ライブラリのインストール

```bash
# 基本ライブラリ
pip install moviepy pillow gTTS

# 音声処理
pip install pydub librosa

# YouTube API連携（オプション）
pip install google-api-python-client google-auth-oauthlib

# ffmpegのインストール（OS別）
# macOS
brew install ffmpeg

# Ubuntu/Debian
sudo apt-get install ffmpeg

# Windows (Chocolatey)
choco install ffmpeg
```

---

## まとめ

Claude Codeを活用することで、YouTube動画制作の各工程を自動化できます。

| 工程 | 従来の時間 | Claude Code使用時 |
|------|-----------|------------------|
| 企画・台本作成 | 2〜4時間 | 5〜10分 |
| スライド制作 | 1〜2時間 | 2〜5分 |
| ナレーション収録 | 30分〜1時間 | 1〜2分 |
| 動画編集・書き出し | 1〜3時間 | 5〜15分 |
| サムネイル作成 | 30分〜1時間 | 1〜2分 |
| メタデータ作成 | 15〜30分 | 1〜2分 |

Claude Codeは「指示を出すだけ」でコードを書き、実行し、問題があれば自分で修正します。これにより、プログラミング経験が浅い方でも高品質な動画制作パイプラインを構築できます。

ぜひClaude Codeを使って、あなたのYouTubeチャンネル運営を効率化してみてください！

---

## 参考リンク

- [Claude Code 公式ドキュメント](https://docs.anthropic.com/ja/docs/claude-code)
- [MoviePy ドキュメント](https://zulko.github.io/moviepy/)
- [YouTube Data API v3](https://developers.google.com/youtube/v3)
- [gTTS (Google Text-to-Speech)](https://gtts.readthedocs.io/)
- [Pillow (PIL Fork)](https://pillow.readthedocs.io/)
