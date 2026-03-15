#!/usr/bin/env python3
"""
家族旅行向け プール付き貸別荘・ヴィラ カタログ生成スクリプト
- PowerPoint (.pptx) カタログ
- Excel (.xlsx) 一覧表
"""

import os
import io
import requests
from PIL import Image, ImageDraw, ImageFont
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
import openpyxl
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side

OUTPUT_DIR = os.path.dirname(os.path.abspath(__file__))

# ── 10候補施設データ ──
VILLAS = [
    {
        "no": 1,
        "name": "秘境の楽園 COCOS HARBOR",
        "area": "茨城県鉾田市",
        "access": "都心から車で約2時間",
        "capacity": "最大20名",
        "pool": "インフィニティープール（地下水利用・屋外）",
        "pool_temp": "非加温（地下水）",
        "price": "1泊2名 ¥33,000〜（人数追加で変動）",
        "price_est": "¥50,000〜70,000（7名想定）",
        "features": "1日1組限定 / 100畳リビング / 薪サウナ / BBQ / ビリヤード / 海前オーシャンビュー",
        "child_friendly": "広大な敷地で走り回れる。周囲1kmに建物なく騒音を気にしない。プール深さ要確認",
        "pros": "圧倒的な貸切感と開放感。コスパ抜群。大人数OK",
        "cons": "プールが非加温。幼児用浅いエリアの有無は要確認。設備はやや民泊寄り",
        "rating": "★★★★☆",
        "url": "https://cocosharbor.studio.site/",
        "color": (0, 119, 182),
        "image_label": "Ocean View\nInfinity Pool\n1日1組限定",
    },
    {
        "no": 2,
        "name": "sendouQ（せんどうきゅう）",
        "area": "千葉県長生郡一宮町",
        "access": "都心から車で約90分",
        "capacity": "最大6名",
        "pool": "プライベートプール（4m×3m / 水深1.2m）",
        "pool_temp": "加温機能あり（10〜11月も利用可）",
        "price": "1泊 ¥30,000〜",
        "price_est": "¥50,000〜80,000（7名想定・要相談）",
        "features": "1日1組限定 / サウナ / 露天ジャグジー / BBQ / 焚き火 / 九十九里徒歩5分",
        "child_friendly": "焼き芋・マシュマロ体験、お子様用おもちゃ完備。加温プールで肌寒い日も安心",
        "pros": "加温プール。子ども向けアメニティ充実。マイベスト1位の実績",
        "cons": "定員6名で7名は要相談。水深1.2mは幼児に深め",
        "rating": "★★★★★",
        "url": "https://sendouq.jp/",
        "color": (2, 62, 138),
        "image_label": "Heated Pool\nKids Friendly\n九十九里海岸",
    },
    {
        "no": 3,
        "name": "POOL VILLA 水戸",
        "area": "茨城県水戸市",
        "access": "水戸大洗ICから約9分",
        "capacity": "少人数向け（1LDK）",
        "pool": "ガーデンプール（南国風・屋外）",
        "pool_temp": "詳細要確認",
        "price": "1泊 ¥30,000〜50,000程度",
        "price_est": "¥30,000〜50,000",
        "features": "バリ風インテリア / サウナ（80℃）/ 水風呂（17℃）/ ロウリュ / ライトアップ",
        "child_friendly": "南国リゾート感で非日常体験。コンパクトなので目が届きやすい",
        "pros": "コスパ良好。サウナ充実。水戸・大洗観光にも便利",
        "cons": "1LDKで7名には手狭。幼児3名だと寝室が足りない可能性",
        "rating": "★★★☆☆",
        "url": "https://www.hotels.com/ho3659526880/pool-villa-mito/",
        "color": (0, 150, 136),
        "image_label": "Bali Style\nSauna & Pool\nCompact Villa",
    },
    {
        "no": 4,
        "name": "VILLA 藍水 -ransui-",
        "area": "千葉県鴨川市",
        "access": "都心から車で約90分",
        "capacity": "各棟 4〜6名",
        "pool": "プライベートプール（8m×3m / 深さ50cm・100cmの2段）",
        "pool_temp": "非加温（温水プールではない）",
        "price": "¥27,500/名〜（2名利用時・素泊）\n未就学児 添い寝無料",
        "price_est": "¥55,000〜80,000（大人4名＋幼児無料）",
        "features": "全棟オーシャンフロント / 天然温泉（鴨川温泉）/ BBQ / 3棟ペットOK",
        "child_friendly": "プール深さ50cm浅瀬あり！室内からプール監視可。温泉で湯冷め防止",
        "pros": "2段構造プールで幼児安心。温泉付き。オーシャンビュー",
        "cons": "非加温プール（6月下旬は寒い可能性）。鴨川は千葉南部でやや遠い",
        "rating": "★★★★☆",
        "url": "https://www.chiba-privatevilla.com/",
        "color": (0, 77, 153),
        "image_label": "Ocean Front\n2-Depth Pool\n天然温泉付き",
    },
    {
        "no": 5,
        "name": "プライベートヴィラ AMIRU 千葉一宮",
        "area": "千葉県長生郡一宮町",
        "access": "都心から車で約90分",
        "capacity": "各棟 定員制（デラックス棟あり）",
        "pool": "デラックス棟: 3m×8m大型プール / スイート棟: 小型プール",
        "pool_temp": "詳細要確認",
        "price": "¥24,600/名〜（2名利用素泊）\n未就学児 添い寝無料",
        "price_est": "¥50,000〜70,000（大人4名＋幼児無料）",
        "features": "2025年オープン新施設 / バレルサウナ / 畳スペース / 洗濯機完備",
        "child_friendly": "畳スペースで乳幼児安心。洗濯機あり（着替え多い子連れに便利）",
        "pros": "新築ピカピカ。畳あり。未就学児無料でコスパ◎",
        "cons": "2025年開業で口コミ少なめ。デラックス棟はペット不可",
        "rating": "★★★★☆",
        "url": "https://www.dogresort-chibatorami.com/",
        "color": (46, 125, 50),
        "image_label": "New Open 2025\nTatami Room\nBarrel Sauna",
    },
    {
        "no": 6,
        "name": "閑閑舎（かんかんしゃ）",
        "area": "千葉県九十九里（白幡海岸）",
        "access": "都心から車で約80分",
        "capacity": "各棟 最大8名",
        "pool": "屋外プール完備（East: サウナ付 / West: 岩盤浴付）",
        "pool_temp": "詳細要確認",
        "price": "1棟 ¥50,000（8名まで定額）",
        "price_est": "¥50,000（定額）",
        "features": "1棟貸切160㎡ / East棟:サウナ+プール / West棟:岩盤浴+プール / BBQ無料",
        "child_friendly": "定額料金で追加費用なし。BBQ設備無料貸出。全館禁煙で安心",
        "pros": "8名まで¥50,000定額は破格。設備充実。2棟から選べる",
        "cons": "花火不可。ペット不可。プールの温度管理は要確認",
        "rating": "★★★★★",
        "url": "https://www.ikyu.com/00051785/",
        "color": (121, 85, 72),
        "image_label": "¥50,000 Fixed\nSauna or 岩盤浴\n160㎡ 貸切",
    },
    {
        "no": 7,
        "name": "サンライズヴィラ大洗",
        "area": "茨城県東茨城郡大洗町",
        "access": "水戸大洗ICから約9分",
        "capacity": "各棟 定員6名",
        "pool": "ガーデンプール（ライトアップ対応）",
        "pool_temp": "ヒートポンプで加温（口コミ確認済）",
        "price": "2名1泊 ¥74,520〜（朝食付）\n12歳以下 宿泊料無料",
        "price_est": "¥74,520〜（大人4名分・子ども無料）",
        "features": "バリ風ラグジュアリー / HARVIA サウナ / フローティングブレックファースト / 全棟100㎡超",
        "child_friendly": "12歳以下無料！ヒートポンプ加温で子どもも長時間遊べる",
        "pros": "ヒートポンプ加温プール。子ども無料。バリ風で特別感抜群",
        "cons": "やや高価格帯。定員6名で7名は要確認。大洗エリアは夏混雑",
        "rating": "★★★★☆",
        "url": "https://sunrise-villa.jp/",
        "color": (230, 126, 34),
        "image_label": "Heated Pool\nBali Resort\n子ども無料",
    },
    {
        "no": 8,
        "name": "ヴィラ・センス・九十九里",
        "area": "千葉県山武郡九十九里町",
        "access": "都心から車で約70分",
        "capacity": "最大16名",
        "pool": "大型プール（7.8m×3.8m / 深さ1.2m）+ 200インチLED",
        "pool_temp": "28℃温水設定（3月末〜11月末）",
        "price": "¥99,800〜（4名利用時）",
        "price_est": "¥99,800〜（予算オーバーの可能性）",
        "features": "1日1組限定 / 976㎡敷地 / サウナ / ジャグジー / ピザ窯 / トランポリン / 200インチLED",
        "child_friendly": "トランポリン、ピザ窯体験など子どもが飽きない。温水28℃で安心",
        "pros": "設備が圧倒的に充実。温水プール。大人数OK",
        "cons": "予算オーバー（¥99,800〜）。ラグジュアリー路線でコスパ△",
        "rating": "★★★☆☆",
        "url": "https://villa-sense-kujukuri.com/",
        "color": (142, 36, 170),
        "image_label": "28℃ Heated\n200inch LED\nTrampoline",
    },
    {
        "no": 9,
        "name": "別邸四季",
        "area": "栃木県那須郡那須町",
        "access": "都心から車で約2.5時間",
        "capacity": "各棟 6〜8名",
        "pool": "各棟デザイン違いのプライベートプール",
        "pool_temp": "非加温（サウナ後の水風呂利用可）",
        "price": "要問合せ（2025年5月開業）",
        "price_est": "¥60,000〜100,000（推定）",
        "features": "2025年5月開業 / 天然温泉露天風呂 / 専用サウナ / 全室200㎡スイート / 1棟ペットOK",
        "child_friendly": "天然温泉でプール後に温まれる。200㎡の広さで子どもものびのび",
        "pros": "新築。天然温泉+サウナ+プールの3点セット。那須高原の自然",
        "cons": "那須は関東近郊としてはやや遠い。プール非加温。料金不明確",
        "rating": "★★★☆☆",
        "url": "https://www.privatevilla-nasu.com/",
        "color": (56, 142, 60),
        "image_label": "New 2025\n天然温泉\n那須高原",
    },
    {
        "no": 10,
        "name": "グランマーレ茨城大洗",
        "area": "茨城県東茨城郡大洗町",
        "access": "都心から車で約90分",
        "capacity": "最大5名",
        "pool": "共用プール（5〜10月利用可）",
        "pool_temp": "詳細要確認",
        "price": "¥14,300/名〜（素泊まり）",
        "price_est": "¥57,200〜（大人4名分・幼児要確認）",
        "features": "オーシャンビュー / オールインクルーシブ / 焚き火 / サウナ / 海近 / 犬同伴可",
        "child_friendly": "オールインクルーシブで追加費用なし。海が近く夏遊びに最適",
        "pros": "コスパ◎。オールインクルーシブ。大洗水族館近い",
        "cons": "プールは共用（貸切ではない）。定員5名で7名は不可の可能性大",
        "rating": "★★★☆☆",
        "url": "https://www.resort-glamping.com/accommodation_category/ibaraki/",
        "color": (33, 150, 243),
        "image_label": "All Inclusive\nOcean View\n大洗エリア",
    },
]


def create_villa_image(villa, width=800, height=500):
    """施設の雰囲気を伝えるビジュアルイメージを生成"""
    r, g, b = villa["color"]
    img = Image.new("RGB", (width, height), (r, g, b))
    draw = ImageDraw.Draw(img)

    # Gradient overlay
    for y in range(height):
        alpha = int(80 * (y / height))
        draw.line([(0, y), (width, y)], fill=(max(0, r - alpha), max(0, g - alpha), max(0, b - alpha)))

    # Decorative pool shape
    pool_x, pool_y = width // 2, height // 2 - 30
    pool_w, pool_h = 280, 140
    draw.rounded_rectangle(
        [pool_x - pool_w // 2, pool_y - pool_h // 2, pool_x + pool_w // 2, pool_y + pool_h // 2],
        radius=30,
        fill=(255, 255, 255, 80),
        outline=(255, 255, 255),
        width=3,
    )
    # Water ripple lines
    for i in range(3):
        y_off = pool_y - 20 + i * 25
        draw.arc(
            [pool_x - 60 + i * 10, y_off, pool_x + 60 - i * 10, y_off + 20],
            start=0, end=180,
            fill=(200, 230, 255), width=2,
        )

    # Palm tree silhouette (left side)
    draw.line([(80, height), (100, height - 200)], fill=(0, 0, 0, 60), width=6)
    for angle_offset in range(-3, 4):
        leaf_x = 100 + angle_offset * 25
        leaf_y = height - 200 + abs(angle_offset) * 15
        draw.line([(100, height - 200), (leaf_x, leaf_y - 40)], fill=(34, 100, 34), width=3)

    # Villa number badge
    draw.ellipse([30, 20, 90, 80], fill=(255, 255, 255))
    try:
        font_num = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 28)
    except (OSError, IOError):
        font_num = ImageFont.load_default()
    num_text = str(villa["no"])
    bbox = draw.textbbox((0, 0), num_text, font=font_num)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    draw.text((60 - tw // 2, 50 - th // 2 - 5), num_text, fill=(r, g, b), font=font_num)

    # Label text
    try:
        font_label = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
    except (OSError, IOError):
        font_label = ImageFont.load_default()

    label_lines = villa["image_label"].split("\n")
    y_start = height - 30 - len(label_lines) * 30
    for i, line in enumerate(label_lines):
        bbox = draw.textbbox((0, 0), line, font=font_label)
        tw = bbox[2] - bbox[0]
        draw.text((width // 2 - tw // 2, y_start + i * 32), line, fill=(255, 255, 255), font=font_label)

    # Border
    draw.rectangle([0, 0, width - 1, height - 1], outline=(255, 255, 255), width=2)

    return img


def create_pptx():
    """PowerPoint カタログを生成"""
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    # ── 表紙スライド ──
    slide = prs.slides.add_slide(prs.slide_layouts[6])  # Blank
    bg = slide.background.fill
    bg.solid()
    bg.fore_color.rgb = RGBColor(0, 51, 102)

    # Title box
    txBox = slide.shapes.add_textbox(Inches(1), Inches(1.5), Inches(11.333), Inches(2))
    tf = txBox.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "家族旅行向け プール付き貸別荘・ヴィラ カタログ"
    p.font.size = Pt(40)
    p.font.bold = True
    p.font.color.rgb = RGBColor(255, 255, 255)
    p.alignment = PP_ALIGN.CENTER

    # Subtitle
    txBox2 = slide.shapes.add_textbox(Inches(1.5), Inches(4), Inches(10.333), Inches(2.5))
    tf2 = txBox2.text_frame
    tf2.word_wrap = True
    lines = [
        "関東近郊（千葉・茨城中心）| 大人4名＋幼児3名",
        "時期: 6月下旬〜7月中旬 | 予算: 1泊6万円前後",
        "最優先: 貸切感・一棟貸し | 幼児が遊びやすいプール付き",
        "",
        "厳選10施設をご紹介",
    ]
    for i, line in enumerate(lines):
        if i == 0:
            p = tf2.paragraphs[0]
        else:
            p = tf2.add_paragraph()
        p.text = line
        p.font.size = Pt(20) if i < 3 else Pt(24)
        p.font.color.rgb = RGBColor(200, 220, 255) if i < 3 else RGBColor(255, 215, 0)
        p.font.bold = (i >= 4)
        p.alignment = PP_ALIGN.CENTER

    # ── 各施設スライド ──
    for villa in VILLAS:
        slide = prs.slides.add_slide(prs.slide_layouts[6])
        bg = slide.background.fill
        bg.solid()
        bg.fore_color.rgb = RGBColor(245, 245, 245)

        # Header bar
        header = slide.shapes.add_shape(
            MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), prs.slide_width, Inches(1.0)
        )
        header.fill.solid()
        r, g, b = villa["color"]
        header.fill.fore_color.rgb = RGBColor(r, g, b)
        header.line.fill.background()

        # Header text
        txH = slide.shapes.add_textbox(Inches(0.5), Inches(0.1), Inches(12), Inches(0.8))
        tfH = txH.text_frame
        tfH.word_wrap = True
        pH = tfH.paragraphs[0]
        pH.text = f"#{villa['no']}  {villa['name']}　　{villa['area']}"
        pH.font.size = Pt(28)
        pH.font.bold = True
        pH.font.color.rgb = RGBColor(255, 255, 255)

        # Image
        img = create_villa_image(villa, 640, 400)
        img_stream = io.BytesIO()
        img.save(img_stream, format="PNG")
        img_stream.seek(0)
        slide.shapes.add_picture(img_stream, Inches(0.4), Inches(1.2), Inches(5.0), Inches(3.1))

        # Info panel (right side)
        info_left = Inches(5.8)
        info_width = Inches(7.2)
        y_pos = Inches(1.2)
        line_height = Inches(0.42)

        info_items = [
            ("アクセス", villa["access"]),
            ("定員", villa["capacity"]),
            ("プール", villa["pool"]),
            ("水温管理", villa["pool_temp"]),
            ("料金目安", villa["price_est"]),
            ("主な特徴", villa["features"]),
            ("子連れ", villa["child_friendly"]),
        ]

        for label, value in info_items:
            # Label
            txL = slide.shapes.add_textbox(info_left, y_pos, Inches(1.5), line_height)
            tfL = txL.text_frame
            tfL.word_wrap = True
            pL = tfL.paragraphs[0]
            pL.text = f"■ {label}"
            pL.font.size = Pt(12)
            pL.font.bold = True
            pL.font.color.rgb = RGBColor(r, g, b)

            # Value
            txV = slide.shapes.add_textbox(Inches(7.5), y_pos, Inches(5.5), line_height)
            tfV = txV.text_frame
            tfV.word_wrap = True
            pV = tfV.paragraphs[0]
            pV.text = value
            pV.font.size = Pt(11)
            pV.font.color.rgb = RGBColor(51, 51, 51)

            y_pos += line_height

        # Pros / Cons / Rating bar at bottom
        y_bottom = Inches(4.5)

        # Pros box
        pros_shape = slide.shapes.add_shape(
            MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.4), y_bottom, Inches(5.8), Inches(1.2)
        )
        pros_shape.fill.solid()
        pros_shape.fill.fore_color.rgb = RGBColor(232, 245, 233)
        pros_shape.line.color.rgb = RGBColor(76, 175, 80)
        pros_tf = pros_shape.text_frame
        pros_tf.word_wrap = True
        pros_p1 = pros_tf.paragraphs[0]
        pros_p1.text = "◎ 向いている点"
        pros_p1.font.size = Pt(13)
        pros_p1.font.bold = True
        pros_p1.font.color.rgb = RGBColor(27, 94, 32)
        pros_p2 = pros_tf.add_paragraph()
        pros_p2.text = villa["pros"]
        pros_p2.font.size = Pt(11)
        pros_p2.font.color.rgb = RGBColor(51, 51, 51)

        # Cons box
        cons_shape = slide.shapes.add_shape(
            MSO_SHAPE.ROUNDED_RECTANGLE, Inches(6.5), y_bottom, Inches(5.8), Inches(1.2)
        )
        cons_shape.fill.solid()
        cons_shape.fill.fore_color.rgb = RGBColor(255, 235, 238)
        cons_shape.line.color.rgb = RGBColor(244, 67, 54)
        cons_tf = cons_shape.text_frame
        cons_tf.word_wrap = True
        cons_p1 = cons_tf.paragraphs[0]
        cons_p1.text = "△ 懸念点"
        cons_p1.font.size = Pt(13)
        cons_p1.font.bold = True
        cons_p1.font.color.rgb = RGBColor(183, 28, 28)
        cons_p2 = cons_tf.add_paragraph()
        cons_p2.text = villa["cons"]
        cons_p2.font.size = Pt(11)
        cons_p2.font.color.rgb = RGBColor(51, 51, 51)

        # Rating
        rating_box = slide.shapes.add_textbox(Inches(0.4), Inches(5.9), Inches(12), Inches(0.5))
        rating_tf = rating_box.text_frame
        rating_p = rating_tf.paragraphs[0]
        rating_p.text = f"総合おすすめ度: {villa['rating']}　　|　　URL: {villa['url']}"
        rating_p.font.size = Pt(12)
        rating_p.font.color.rgb = RGBColor(100, 100, 100)

    # ── 比較サマリースライド ──
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    bg = slide.background.fill
    bg.solid()
    bg.fore_color.rgb = RGBColor(0, 51, 102)

    txBox = slide.shapes.add_textbox(Inches(0.5), Inches(0.3), Inches(12), Inches(0.8))
    tf = txBox.text_frame
    p = tf.paragraphs[0]
    p.text = "比較サマリー & おすすめTOP3"
    p.font.size = Pt(32)
    p.font.bold = True
    p.font.color.rgb = RGBColor(255, 255, 255)
    p.alignment = PP_ALIGN.CENTER

    # TOP3 recommendations
    top3 = [
        ("1st", "閑閑舎", "8名¥50,000定額は圧倒的コスパ。BBQ無料。サウナor岩盤浴も選べて設備充実。", (255, 215, 0)),
        ("2nd", "sendouQ", "加温プール＋子ども向けアメニティで幼児連れ安心。定員6名で要相談だが好条件。", (192, 192, 192)),
        ("3rd", "AMIRU千葉一宮", "2025年新築。畳スペース＋洗濯機で乳幼児対応◎。未就学児無料でコスパ○。", (205, 127, 50)),
    ]

    for i, (rank, name, reason, color) in enumerate(top3):
        y = Inches(1.5) + Inches(i * 1.8)

        badge = slide.shapes.add_shape(
            MSO_SHAPE.OVAL, Inches(0.5), y, Inches(1.2), Inches(1.2)
        )
        badge.fill.solid()
        badge.fill.fore_color.rgb = RGBColor(*color)
        badge.line.fill.background()
        badge_tf = badge.text_frame
        badge_tf.word_wrap = True
        badge_p = badge_tf.paragraphs[0]
        badge_p.text = rank
        badge_p.font.size = Pt(20)
        badge_p.font.bold = True
        badge_p.font.color.rgb = RGBColor(0, 0, 0) if color == (255, 215, 0) else RGBColor(51, 51, 51)
        badge_p.alignment = PP_ALIGN.CENTER
        badge_tf.paragraphs[0].space_before = Pt(15)

        info_box = slide.shapes.add_shape(
            MSO_SHAPE.ROUNDED_RECTANGLE, Inches(2.0), y, Inches(10.8), Inches(1.3)
        )
        info_box.fill.solid()
        info_box.fill.fore_color.rgb = RGBColor(255, 255, 255)
        info_box.line.color.rgb = RGBColor(*color)
        info_box.line.width = Pt(2)

        info_tf = info_box.text_frame
        info_tf.word_wrap = True
        p1 = info_tf.paragraphs[0]
        p1.text = name
        p1.font.size = Pt(22)
        p1.font.bold = True
        p1.font.color.rgb = RGBColor(0, 51, 102)
        p2 = info_tf.add_paragraph()
        p2.text = reason
        p2.font.size = Pt(14)
        p2.font.color.rgb = RGBColor(80, 80, 80)

    # Footer note
    txNote = slide.shapes.add_textbox(Inches(0.5), Inches(6.8), Inches(12), Inches(0.5))
    tfNote = txNote.text_frame
    pNote = tfNote.paragraphs[0]
    pNote.text = "※ 料金は時期・人数・プランにより変動します。最新情報は各施設公式サイトでご確認ください。"
    pNote.font.size = Pt(12)
    pNote.font.color.rgb = RGBColor(180, 200, 220)
    pNote.alignment = PP_ALIGN.CENTER

    output_path = os.path.join(OUTPUT_DIR, "family-villa-pool-catalog.pptx")
    prs.save(output_path)
    print(f"PowerPoint saved: {output_path}")
    return output_path


def create_xlsx():
    """Excel 一覧表を生成"""
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "プール付きヴィラ一覧"

    # Column widths
    col_widths = {"A": 5, "B": 28, "C": 16, "D": 18, "E": 12, "F": 35, "G": 18, "H": 22, "I": 40, "J": 35, "K": 35, "L": 35, "M": 12, "N": 35}
    for col, width in col_widths.items():
        ws.column_dimensions[col].width = width

    # Header style
    header_fill = PatternFill(start_color="003366", end_color="003366", fill_type="solid")
    header_font = Font(name="Yu Gothic", bold=True, color="FFFFFF", size=11)
    header_align = Alignment(horizontal="center", vertical="center", wrap_text=True)
    thin_border = Border(
        left=Side(style="thin"), right=Side(style="thin"),
        top=Side(style="thin"), bottom=Side(style="thin"),
    )

    # Title row
    ws.merge_cells("A1:N1")
    ws["A1"] = "家族旅行向け プール付き貸別荘・ヴィラ 候補一覧（関東近郊）"
    ws["A1"].font = Font(name="Yu Gothic", bold=True, size=16, color="003366")
    ws["A1"].alignment = Alignment(horizontal="center", vertical="center")
    ws.row_dimensions[1].height = 40

    # Condition row
    ws.merge_cells("A2:N2")
    ws["A2"] = "条件: 大人4名＋幼児3名 / 千葉・茨城優先 / 6月下旬〜7月中旬 / 予算1泊6万円前後 / 一棟貸し / プール付き"
    ws["A2"].font = Font(name="Yu Gothic", size=10, color="666666")
    ws["A2"].alignment = Alignment(horizontal="center", vertical="center")
    ws.row_dimensions[2].height = 25

    # Headers
    headers = ["No.", "施設名", "エリア", "アクセス", "定員", "プール仕様", "水温管理", "料金目安（7名）", "主な特徴", "子連れポイント", "向いている点", "懸念点", "おすすめ度", "URL"]
    for col_idx, header in enumerate(headers, 1):
        cell = ws.cell(row=3, column=col_idx, value=header)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = header_align
        cell.border = thin_border
    ws.row_dimensions[3].height = 35

    # Data rows
    data_font = Font(name="Yu Gothic", size=10)
    data_align = Alignment(vertical="top", wrap_text=True)
    even_fill = PatternFill(start_color="F0F7FF", end_color="F0F7FF", fill_type="solid")

    for row_idx, villa in enumerate(VILLAS, 4):
        values = [
            villa["no"], villa["name"], villa["area"], villa["access"],
            villa["capacity"], villa["pool"], villa["pool_temp"], villa["price_est"],
            villa["features"], villa["child_friendly"], villa["pros"], villa["cons"],
            villa["rating"], villa["url"],
        ]
        for col_idx, value in enumerate(values, 1):
            cell = ws.cell(row=row_idx, column=col_idx, value=value)
            cell.font = data_font
            cell.alignment = data_align
            cell.border = thin_border
            if row_idx % 2 == 0:
                cell.fill = even_fill

        # Number column center
        ws.cell(row=row_idx, column=1).alignment = Alignment(horizontal="center", vertical="top")
        ws.row_dimensions[row_idx].height = 60

    # Freeze panes
    ws.freeze_panes = "B4"

    # Auto filter
    ws.auto_filter.ref = f"A3:N{3 + len(VILLAS)}"

    output_path = os.path.join(OUTPUT_DIR, "family-villa-pool-list.xlsx")
    wb.save(output_path)
    print(f"Excel saved: {output_path}")
    return output_path


if __name__ == "__main__":
    pptx_path = create_pptx()
    xlsx_path = create_xlsx()
    print("Done!")
