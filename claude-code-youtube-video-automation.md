# Claude Codeを使ってYouTube動画の企画から生成まで全部自動化してみた

## はじめに

「動画作りたいけど、企画考えたり台本書いたりが面倒くさい...」って思ったことありませんか？

実は**Claude Code**を使うと、テーマを入力するだけで企画書・台本・スライド・ナレーション音声・動画ファイルまで、ぜんぶ自動で作れちゃいます。

この記事ではその具体的なやり方を、実際のコードつきでまるっと解説します！

---

## そもそもClaude Codeって何？

Claude Codeは、AnthropicのAI「Claude」をターミナルから直接使えるCLIツールです。要は「AIにターミナル操作をお願いできる」やつです。

普通のAIチャットと違うのは、**ファイルを読み書きしたりスクリプトを実行したり**、実際に手を動かしてくれるところ。「〇〇するPythonスクリプト書いて実行して」って日本語で言うだけで、コード書いて動かすまでやってくれます。

### できること（主なもの）

- **日本語でコード生成**: 「〇〇するスクリプト書いて」→ 動くコードがすぐ完成
- **ファイルの読み書き**: プロジェクト内のファイルを自分で操作してくれる
- **外部ツールと連携**: Python、ffmpeg、MoviePyなど好きなものと組み合わせOK
- **複数の工程を連続実行**: 「これ全部順番にやっておいて」が通じる

---

## 全体の流れを把握しよう

Claude Codeを使った動画制作のワークフローはこんな感じです。

```
[1] テーマ・キーワードを入力するだけ
        ↓
[2] 動画企画の自動生成（タイトル・構成・台本）
        ↓
[3] 素材を自動で準備（画像・ナレーション音声）
        ↓
[4] 動画ファイルを自動生成（ffmpeg / MoviePy）
        ↓
[5] サムネイルも自動生成
        ↓
[6] 概要欄・タグも自動生成
        ↓
[7] YouTube APIでそのままアップロード（オプション）
```

それぞれのステップを順番に見ていきましょう！

---

## ステップ1: まずは動画企画を作ってもらおう

### Claude Codeへの指示

```bash
# まずClaude Codeを起動
claude

# あとはこんな感じで話しかけるだけ！
> 「Pythonで機械学習を始める方法」というテーマで、
> 10分程度のYouTube動画の企画書を作成してください。
> タイトル案3つ、動画構成、各セクションの詳細な台本を含めてください。
> markdownファイルとして保存してください。
```

### こんな企画書が生成される（`video_plan.md`）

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

タイトルの案出しから時間割まで、一発で出てくるのがすごく便利です。

---

## ステップ2: 台本を音声に変換しよう

台本ができたら、テキスト読み上げ（TTS）を使って音声ファイルにします。

### Claude Codeへの指示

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

自分でマイクに向かって録音しなくていいのは地味にありがたいですよね。

---

## ステップ3: スライド画像も自動で作ろう

動画の見た目を作るスライド画像も、Pythonで自動生成できます。

### Claude Codeへの指示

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

## ステップ4: いよいよ動画ファイルを生成！

スライドと音声が揃ったら、MoviePyで合体させて動画にします。ここが一番の醍醐味です。

### Claude Codeへの指示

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

コマンド一発で`output.mp4`が出来上がります。最初にこれが動いたときは結構感動します。

---

## ステップ5: サムネイルもついでに作っちゃおう

サムネインは動画の顔。クリック率に直結するのでこだわりたいところですが、ここも自動化できます。

### Claude Codeへの指示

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

## ステップ6: 概要欄やタグもSEO意識して自動生成

手を抜きがちな概要欄もClaude Codeに任せましょう。

### Claude Codeへの指示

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

概要欄って地味に時間かかるんですよね。ここも自動化できると本当に楽です。

---

## ステップ7: 全部まとめて一括実行！（これが完成形）

ステップ1〜6を毎回手動でやるのは面倒なので、最後にまとめて動かすスクリプトも作ってもらいましょう。

### Claude Codeへの指示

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
    print("  📁 audio/        - ナレーション音声ファイル")
    print("  📁 slides/       - スライド画像ファイル")
    print("  🖼️  thumbnail.png  - サムネイル画像")
    print("  🎬 output.mp4    - 最終動画ファイル")
    print("  📄 metadata.json - YouTube用メタデータ")

if __name__ == "__main__":
    main()
```

`python main.py` を実行するだけで、コーヒーを飲んでいる間に動画が完成します。

---

## 使うときに知っておくと便利なTips

### CLAUDE.mdにプロジェクトの情報を書いておこう

プロジェクトのルートに`CLAUDE.md`を置いておくと、Claude Codeが「このプロジェクトは何をするためのものか」を理解した状態で作業してくれます。毎回説明しなくてよくなるのでかなり便利です。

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

### 複数の工程を並行してやってもらう

Claude Codeはサブエージェント機能で複数タスクを同時進行できます。

```bash
> 以下を並行して実行してください：
> 1. スライド1〜3の画像生成
> 2. ナレーション1〜3の音声生成
> 完了後、両方を合成して動画を作成してください。
```

### テンプレートとして使い回せるようにgit管理する

```bash
> このプロジェクトのgit管理を設定して、
> テンプレートとして再利用できるように整理してください。
```

---

## まず必要なライブラリをインストールしよう

```bash
# 基本ライブラリ
pip install moviepy pillow gTTS

# 音声処理（必要に応じて）
pip install pydub librosa

# YouTube APIでアップロードもしたい場合
pip install google-api-python-client google-auth-oauthlib

# ffmpegもインストールしておこう（動画処理に必要）
# macOS
brew install ffmpeg

# Ubuntu/Debian
sudo apt-get install ffmpeg

# Windows（Chocolateyを使う場合）
choco install ffmpeg
```

---

## 作業時間の比較

実際にどれくらい時間が変わるか比べてみました。

| 工程 | 手作業だと | Claude Codeだと |
|------|-----------|-----------------|
| 企画・台本作成 | 2〜4時間 | 5〜10分 |
| スライド制作 | 1〜2時間 | 2〜5分 |
| ナレーション収録 | 30分〜1時間 | 1〜2分 |
| 動画編集・書き出し | 1〜3時間 | 5〜15分 |
| サムネイル作成 | 30分〜1時間 | 1〜2分 |
| 概要欄・タグ作成 | 15〜30分 | 1〜2分 |

トータルで**5〜10時間かかっていた作業が30〜40分**になるイメージです。

---

## まとめ

Claude Codeは「指示を出すだけ」でコードを書いて、実行して、うまくいかなければ自分で修正してくれます。プログラミングに自信がなくても、日本語で話しかけるだけで高品質な動画制作パイプラインが作れてしまいます。

「毎週動画投稿したいけど時間が...」という方は、ぜひ一度試してみてください！最初の1本を自動生成できたときの感動、ぜひ体験してみてほしいです。

---

## 参考リンク

- [Claude Code 公式ドキュメント](https://docs.anthropic.com/ja/docs/claude-code)
- [MoviePy ドキュメント](https://zulko.github.io/moviepy/)
- [YouTube Data API v3](https://developers.google.com/youtube/v3)
- [gTTS (Google Text-to-Speech)](https://gtts.readthedocs.io/)
- [Pillow (PIL Fork)](https://pillow.readthedocs.io/)
