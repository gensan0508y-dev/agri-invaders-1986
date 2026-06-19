// AGRI INVADERS 1986 - 農業高校教育用シューティング
// GitHub Pagesで公開できます。

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const GAME_WIDTH = canvas.width;   // 960
const GAME_HEIGHT = canvas.height; // 540

// ===== アセットパス =====
const ASSET_PATHS = {
  title: "assets/ui/title_agri_invaders.webp",
  bgGreenhouse: "assets/backgrounds/bg_greenhouse_lab.webp",
  playerIdle: "assets/player/player_idle.png",
  playerShoot: "assets/player/player_shoot.png",
  playerDamage: "assets/player/player_damage.png",
  bulletWater: "assets/items/bullet_water.png",
  waterSplashSmall: "assets/effects/water_splash_small.png",
  waterSplashBig: "assets/effects/water_splash_big.png",
  leafBurst: "assets/effects/leaf_burst.png",
  cleanEffect: "assets/effects/clean_effect.png",
  itemWaterBoost: "assets/items/item_water_boost.png",
  itemLightBoost: "assets/items/item_light_boost.png",
  itemEcoShield: "assets/items/item_eco_shield.png",
  itemLabDrone: "assets/items/item_lab_drone.png",
  itemHeart: "assets/items/item_heart.png",
};

// ===== 敵定義（全26種） =====
const ENEMY_DEFS = {
  // ── 既存16種 ──
  aphid:              { label:"アブラムシ",         points:10,  hp:1,  speed:1.0, w:36, h:30, behavior:"normal" },
  caterpillar:        { label:"イモムシ",           points:20,  hp:2,  speed:0.7, w:46, h:32, behavior:"normal" },
  stinkbug:           { label:"カメムシ",           points:30,  hp:2,  speed:1.0, w:40, h:36, behavior:"shoots" },
  whitefly:           { label:"コナジラミ",         points:40,  hp:1,  speed:1.5, w:40, h:34, behavior:"wobble" },
  mite:               { label:"ハダニ",             points:15,  hp:1,  speed:2.0, w:28, h:24, behavior:"normal" },
  thrips:             { label:"アザミウマ",         points:25,  hp:1,  speed:1.5, w:32, h:28, behavior:"diagonal" },
  armyworm:           { label:"ヨトウムシ",         points:35,  hp:3,  speed:0.8, w:44, h:32, behavior:"normal" },
  planthopper:        { label:"ウンカ",             points:20,  hp:1,  speed:1.2, w:34, h:28, behavior:"normal" },
  slug:               { label:"ナメクジ",           points:15,  hp:2,  speed:0.5, w:40, h:28, behavior:"low" },
  bird:               { label:"鳥型モンスター",     points:50,  hp:2,  speed:3.5, w:48, h:36, behavior:"flyby" },
  weed:               { label:"雑草モンスター",     points:25,  hp:3,  speed:0.3, w:38, h:44, behavior:"low" },
  powdery_mildew:     { label:"うどんこ病",         points:30,  hp:2,  speed:0.6, w:50, h:40, behavior:"normal" },
  gray_mold:          { label:"灰色かび病",         points:30,  hp:2,  speed:0.5, w:48, h:38, behavior:"normal" },
  root_rot:           { label:"根腐れスライム",     points:35,  hp:3,  speed:0.4, w:44, h:40, behavior:"low" },
  nutrient_deficiency:{ label:"肥料不足ゴーレム",   points:60,  hp:5,  speed:0.5, w:56, h:52, behavior:"normal" },
  pest_queen:         { label:"害虫クイーン",       points:500, hp:24, speed:0.8, w:130,h:96, behavior:"boss", minionPool:["aphid","whitefly","caterpillar"] },
  // ── 中ボス・最終ボス ──
  rose_king:          { label:"ローズキング",       points:300, hp:15, speed:0.9, w:110,h:88, behavior:"boss", minionPool:["aphid","mite","thrips"] },
  solar_titan:        { label:"ソーラータイタン",   points:350, hp:18, speed:1.0, w:120,h:90, behavior:"boss", minionPool:["wing_bug","solar_beetle","dust_storm"] },
  sludge_king:        { label:"ヘドロキング",       points:400, hp:20, speed:0.7, w:112,h:86, behavior:"boss", minionPool:["ferment_slime","soil_bug","aqua_microbe"] },
  agri_dx_devil:      { label:"アグリDXデビル",     points:1500,hp:40, speed:1.2, w:144,h:110,behavior:"boss", minionPool:["drone_core","floating_eye","dark_weevil"] },
  // ── 追加10種（ステージ6〜10） ──
  solar_beetle:       { label:"ソーラーカブトムシ", points:45,  hp:4,  speed:0.8, w:52, h:40, behavior:"normal" },
  wing_bug:           { label:"翼付きグリーンバグ", points:15,  hp:1,  speed:2.0, w:36, h:30, behavior:"wobble" },
  dust_storm:         { label:"砂ぼこりストーム",   points:25,  hp:2,  speed:1.0, w:50, h:44, behavior:"normal" },
  ferment_slime:      { label:"発酵クリームスライム",points:20,  hp:2,  speed:0.6, w:44, h:40, behavior:"low" },
  grape_bird:         { label:"グレープバード",     points:45,  hp:2,  speed:3.5, w:52, h:42, behavior:"flyby" },
  dark_weevil:        { label:"ダークノーズビートル",points:55,  hp:3,  speed:1.0, w:44, h:52, behavior:"shoots" },
  soil_bug:           { label:"土壌ダンゴムシ",     points:20,  hp:3,  speed:0.4, w:48, h:34, behavior:"low" },
  aqua_microbe:       { label:"アクア菌スライム",   points:25,  hp:2,  speed:0.8, w:48, h:44, behavior:"normal" },
  floating_eye:       { label:"フローティングアイ", points:35,  hp:2,  speed:1.5, w:44, h:40, behavior:"diagonal" },
  drone_core:         { label:"ドローンコア",       points:50,  hp:3,  speed:1.2, w:56, h:44, behavior:"shoots" },
};

// 敵画像をASSET_PATHSに追加
for (const key of Object.keys(ENEMY_DEFS)) {
  ASSET_PATHS[`enemy_${key}`] = `assets/enemies/enemy_${key}.png`;
}

// ===== アセット読み込み =====
const assets = {};
let loadedCount = 0;

function loadAssets() {
  for (const [key, src] of Object.entries(ASSET_PATHS)) {
    const img = new Image();
    img.onload  = () => loadedCount++;
    img.onerror = () => { console.warn("Asset missing:", src); loadedCount++; };
    img.src = src;
    assets[key] = img;
  }
}
loadAssets();

// ===== 敵図鑑データ（インライン埋め込み） =====
// JSONファイルが読めない環境でも動作するようにデータを直接埋め込んでいます
let enemyCatalogData = [
  { id:"E001", name:"アブラムシ",       key:"aphid",              category:"害虫系",       stages:["トマト温室","バラ庭園"],           game_feature:"数が多いが弱い。集団で迫ってくる基本敵。",                   agri_knowledge:"植物の汁を吸い、生育を弱らせる。新芽や葉裏に発生しやすい。",                                     observation:"新芽、葉裏、茎の先端、アリの動き。",                                       countermeasure:"早期発見、天敵利用、風通し改善、必要に応じた防除。" },
  { id:"E002", name:"イモムシ",         key:"caterpillar",        category:"害虫系",       stages:["トマト温室","果樹園"],             game_feature:"少し耐久力がある。ゆっくり近づく。",                         agri_knowledge:"葉を食害し、被害が進むと葉面積が減って生育に影響する。",                                         observation:"葉の穴、食べ跡、ふん、葉裏。",                                             countermeasure:"若齢期の発見、捕殺、発生状況に応じた防除。" },
  { id:"E003", name:"カメムシ",         key:"stinkbug",           category:"害虫系",       stages:["水田","果樹園"],                   game_feature:"敵弾を撃つ。果実ステージで危険度が高い。",                   agri_knowledge:"作物や果実を吸汁し、品質低下や斑点などの被害につながることがある。",                             observation:"果実、葉、園地周辺、雑草地との境界。",                                     countermeasure:"発生時期の観察、防虫ネット、周辺環境管理、必要な防除。" },
  { id:"E004", name:"コナジラミ",       key:"whitefly",           category:"害虫系",       stages:["トマト温室","バラ庭園"],           game_feature:"左右に揺れて動く。当てにくい。",                             agri_knowledge:"葉裏に寄生し、吸汁やすす病の原因になることがある。",                                             observation:"葉裏、株を揺らしたときに飛ぶ白い小虫。",                                   countermeasure:"黄色粘着板、葉裏観察、侵入防止、早期対応。" },
  { id:"E005", name:"ハダニ",           key:"mite",               category:"害虫系",       stages:["トマト温室","バラ庭園"],           game_feature:"小さく素早い。細かく移動する。",                             agri_knowledge:"葉の汁を吸い、葉色低下やかすり状の被害を起こす。乾燥条件で増えやすい。",                       observation:"葉裏、葉のかすれ、細い糸状の痕跡。",                                       countermeasure:"葉裏観察、湿度管理、発生初期の対応。" },
  { id:"E006", name:"アザミウマ",       key:"thrips",             category:"害虫系",       stages:["バラ庭園","果樹園"],               game_feature:"細長く、斜めにすばやく移動する。",                           agri_knowledge:"花や新芽、果実表面に被害を出すことがあり、品質低下につながる。",                                 observation:"花の内部、新芽、傷やかすれ、変色。",                                       countermeasure:"花の観察、粘着板、侵入防止、早期対応。" },
  { id:"E007", name:"ヨトウムシ",       key:"armyworm",           category:"害虫系",       stages:["トマト温室","水田"],               game_feature:"夜に強くなる設定。耐久力が高い。",                           agri_knowledge:"葉を食害し、発見が遅れると被害が大きくなりやすい。",                                             observation:"葉の食害、ふん、株元、夜間の活動。",                                       countermeasure:"若齢期発見、発生調査、必要な防除。" },
  { id:"E008", name:"ウンカ",           key:"planthopper",        category:"害虫系",       stages:["水田"],                           game_feature:"群れで出現し、列を乱して進む。",                             agri_knowledge:"稲の汁を吸い、生育不良や坪枯れにつながることがある。",                                           observation:"株元、葉色変化、田面近くの小さな虫。",                                     countermeasure:"発生予察、株元観察、適切な水管理と防除。" },
  { id:"E009", name:"ナメクジ",         key:"slug",               category:"害虫系",       stages:["バラ庭園","果樹園"],               game_feature:"地面近くをゆっくり移動する。弾が当たりにくい。",             agri_knowledge:"葉や苗を食害し、湿った場所で活動しやすい。",                                                     observation:"食害跡、粘液の跡、鉢下や湿った場所。",                                     countermeasure:"ほ場周辺整理、過湿回避、発生場所の確認。" },
  { id:"E010", name:"鳥型モンスター",   key:"bird",               category:"環境・管理系", stages:["果樹園","水田"],                   game_feature:"画面上を横切る高速敵。",                                     agri_knowledge:"鳥害は果実や種子、苗などに被害を与えることがある。",                                             observation:"果実の食害、足跡、飛来時刻、園地周辺。",                                   countermeasure:"防鳥ネット、見回り、被害時期の把握。" },
  { id:"E011", name:"雑草モンスター",   key:"weed",               category:"環境・管理系", stages:["水田","果樹園"],                   game_feature:"倒さないと画面下の作物エリアをふさぐ。",                     agri_knowledge:"雑草は水分、養分、光を作物と競合し、病害虫のすみかになることもある。",                           observation:"株元、畝間、ほ場周辺、発生初期の小さな雑草。",                             countermeasure:"早期除草、草生管理、マルチ、防草対策。" },
  { id:"E012", name:"うどんこ病クラウド",key:"powdery_mildew",    category:"病気系",       stages:["バラ庭園","トマト温室"],           game_feature:"白い雲のように広がり、ゆっくり増殖する。",                   agri_knowledge:"葉や茎に白い粉状の症状が出る病気。風通しや管理条件が関係する。",                                 observation:"葉の表面、若い葉、風通しの悪い場所。",                                     countermeasure:"風通し改善、発生初期対応、適切な肥培管理。" },
  { id:"E013", name:"灰色かび病ミスト", key:"gray_mold",          category:"病気系",       stages:["バラ庭園","トマト温室"],           game_feature:"霧のように広がり、触れると視界が悪くなる。",                 agri_knowledge:"多湿条件で発生しやすく、花や果実、葉に被害を出すことがある。",                                   observation:"枯れた花、傷んだ葉、湿気がこもる場所。",                                   countermeasure:"換気、過湿回避、残さ整理、早期発見。" },
  { id:"E014", name:"根腐れスライム",   key:"root_rot",           category:"病気系",       stages:["アグリDX研究所","トマト温室"],     game_feature:"地面から出現し、作物エリアにダメージを与える。",             agri_knowledge:"過湿や排水不良などで根が傷み、生育不良につながることがある。",                                   observation:"株のしおれ、根の変色、排水状態、土壌の過湿。",                             countermeasure:"排水改善、適切な水管理、土壌環境の確認。" },
  { id:"E015", name:"肥料不足ゴーレム", key:"nutrient_deficiency",category:"環境・管理系", stages:["アグリDX研究所","果樹園"],         game_feature:"硬い。弱点は光ショットとスキャン。",                         agri_knowledge:"養分不足は葉色低下や生育不良につながる。作物の状態を観察することが重要。",                       observation:"葉色、草丈、生育ムラ、下葉の変化。",                                       countermeasure:"観察記録、土壌診断、適切な施肥設計。" },
  { id:"B001", name:"害虫クイーン",         key:"pest_queen",         category:"ボス系",       stages:["アグリDX研究所"],                       game_feature:"敵を召喚し、HP半分以下で怒り状態になる。",                   agri_knowledge:"病害虫管理では、発生要因を総合的に見て、観察・環境改善・防除を組み合わせることが大切。",         observation:"発生場所、発生数、作物の状態、環境条件。",                                 countermeasure:"IPMの考え方、記録、早期対応、環境保全型農業。" },
  // ── 追加10種 ──
  { id:"E016", name:"ソーラーカブトムシ",   key:"solar_beetle",       category:"DX・メカ系",   stages:["ソーラーフィールド","ファイナルコア"],   game_feature:"硬い。ソーラーパネル翼でエネルギーをため込む。",             agri_knowledge:"ソーラーシェアリングは農地で太陽光発電と農業を組み合わせた取り組みです。",                       observation:"パネル下の環境変化、光量、作物の生育状況。",                               countermeasure:"日照管理、定期モニタリング、データ記録。" },
  { id:"E017", name:"翼付きグリーンバグ",   key:"wing_bug",           category:"害虫系",       stages:["ソーラーフィールド"],                   game_feature:"素早く左右に揺れながら飛ぶ小型害虫。",                     agri_knowledge:"飛翔性の小型害虫は広範囲に広がりやすく、早期発見が重要です。",                                   observation:"葉の表裏、新芽、飛翔の様子。",                                             countermeasure:"防虫ネット、早期発見・対応、黄色粘着板。" },
  { id:"E018", name:"砂ぼこりストーム",     key:"dust_storm",         category:"環境・管理系", stages:["ソーラーフィールド"],                   game_feature:"乾燥ストレスの象徴。ゆっくりだが視界を遮る。",             agri_knowledge:"乾燥や高温ストレスは作物の生育に影響します。水分管理と観察が重要。",                             observation:"葉のしおれ、乾燥した土壌、気温・湿度データ。",                             countermeasure:"適切な灌水、マルチング、センサーによる環境把握。" },
  { id:"E019", name:"発酵クリームスライム", key:"ferment_slime",      category:"病気系",       stages:["発酵工房","コンポストラボ"],             game_feature:"地面から出現。接触で発酵ダメージ。",                       agri_knowledge:"不適切な発酵管理は腐敗や有害菌の繁殖につながることがあります。",                                 observation:"発酵物の色・臭い・温度変化、腐敗の兆候。",                               countermeasure:"温度管理、適切な水分調整、定期的な観察記録。" },
  { id:"E020", name:"グレープバード",       key:"grape_bird",         category:"環境・管理系", stages:["GGAPブドウ園"],                         game_feature:"横切る高速飛行敵。ブドウをねらう。",                       agri_knowledge:"鳥害は果実農業で重要な問題で、飛来時刻や被害場所の記録が対策に役立ちます。",                     observation:"食害のあるブドウ粒、羽根、飛来パターン。",                                 countermeasure:"防鳥ネット、テグス、飛来時刻の記録。" },
  { id:"E021", name:"ダークノーズビートル", key:"dark_weevil",        category:"害虫系",       stages:["GGAPブドウ園","ファイナルコア"],         game_feature:"中型の強敵。長い口吻で敵弾を撃つ。",                       agri_knowledge:"口吻の長い甲虫類は作物の茎や果実を食害し、品質低下の原因になることがあります。",                 observation:"食害跡、虫の痕跡、茎の穴、果実の傷。",                                   countermeasure:"発生調査、誘殺トラップ、適切な防除記録。" },
  { id:"E022", name:"土壌ダンゴムシ",       key:"soil_bug",           category:"環境・管理系", stages:["コンポストラボ"],                       game_feature:"低位置をゆっくり移動する土壌モンスター。",                 agri_knowledge:"土壌生物の多様性は土壌環境の豊かさを示します。分解者としての役割も重要です。",                   observation:"土壌のにおい、土の色、有機物の分解状態。",                               countermeasure:"コンポスト管理、土壌pH確認、有機物の適切な投入。" },
  { id:"E023", name:"アクア菌スライム",     key:"aqua_microbe",       category:"病気系",       stages:["発酵工房","コンポストラボ"],             game_feature:"ゆっくり広がる菌系スライム敵。",                           agri_knowledge:"有益な微生物と有害な微生物を見分けることが発酵・土壌管理の基本です。",                           observation:"液の色・臭い、pH値、顕微鏡観察。",                                       countermeasure:"適切な発酵条件管理、pH調整、定期記録。" },
  { id:"E024", name:"フローティングアイ",   key:"floating_eye",       category:"DX・メカ系",   stages:["アグリDX研究所","ファイナルコア"],       game_feature:"斜めに漂う監視型の敵。単眼カメラをイメージ。",             agri_knowledge:"スマート農業ではカメラやセンサーを活用して圃場を遠隔監視します。",                               observation:"センサーデータ、映像記録、異常アラート。",                                 countermeasure:"センサーの定期点検、データの定期確認、適切なメンテナンス。" },
  { id:"E025", name:"ドローンコア",         key:"drone_core",         category:"DX・メカ系",   stages:["アグリDX研究所","ファイナルコア"],       game_feature:"メカ型飛行敵。直線移動＋連続弾を撃つ。",                   agri_knowledge:"農業用ドローンは農薬散布・生育観察・圃場モニタリングなど多目的に活用されます。",                 observation:"飛行経路、散布むら、バッテリー状態の確認。",                               countermeasure:"適切な操縦訓練、法令遵守、飛行記録の保存。" },
  // ── 中ボス・最終ボス ──
  { id:"B002", name:"ローズキング",         key:"rose_king",          category:"ボス系",       stages:["バラ庭園"],                             game_feature:"バラ庭園の中ボス。HP半減でRAGE、バラ害虫のミニオンを召喚する。",           agri_knowledge:"バラの病害虫は多種にわたる。早期発見と環境管理の組み合わせが品質保持の鍵。",                     observation:"花・新芽・葉裏の複合観察、風通し・湿度の状態。",                           countermeasure:"IPM的視点で複数の対策を組み合わせる。記録と継続観察が重要。" },
  { id:"B003", name:"ソーラータイタン",     key:"solar_titan",        category:"ボス系",       stages:["ソーラーフィールド"],                   game_feature:"ソーラー農地の中ボス。エネルギーコアが発射ポイント。RAGE後は高速化。",     agri_knowledge:"ソーラーシェアリングでは発電量・作物の両方をモニタリングする総合管理が求められる。",             observation:"パネル下環境、生育データ、日照量、センサー情報の総合確認。",               countermeasure:"データ記録と分析、環境変化への早期対応、関係機関への報告。" },
  { id:"B004", name:"ヘドロキング",         key:"sludge_king",        category:"ボス系",       stages:["コンポストラボ"],                       game_feature:"コンポスト施設の中ボス。土壌ミニオンを召喚する巨大スライム。",             agri_knowledge:"コンポスト管理が不適切だと有害菌や悪臭の原因になる。温度・水分の記録が重要。",                   observation:"コンポストの色・臭い・温度、周囲の土壌状態、生物相。",                   countermeasure:"適切な発酵管理、定期的なデータ記録、異常時の早期対応。" },
  { id:"B005", name:"アグリDXデビル",       key:"agri_dx_devil",      category:"ボス系",       stages:["ファイナルコア"],                       game_feature:"最終ボス。全能力を持つサイバー悪魔。DXミニオンを大量召喚し猛攻を仕掛ける。",agri_knowledge:"スマート農業は技術だけでなく、使う人の観察力・判断力・記録力が土台になる。",                   observation:"あらゆるデータを総合的に分析し、現地観察と組み合わせる。",               countermeasure:"IPM・GGAP・DXを統合した持続可能な農業経営と人材育成が最終的な答え。" },
];

let stageLessonsData = [
  { stage:1, name:"トマト温室",       mission:"アブラムシやコナジラミの発生を防ぎ、トマトを守れ！",           theme:"害虫の早期発見",         term:"早期発見", explanation:"害虫は発生初期に見つけることで、被害を小さくしやすくなります。葉裏や新芽を観察しましょう。",                                               enemies:["aphid","whitefly","mite","armyworm"],
    quiz:[
      { type:"知識",   question:"アブラムシの主な被害は？",                         choices:["植物の汁を吸い、生育を弱らせる","根を大きくする","葉を青くする"],                       answer:0 },
      { type:"観察",   question:"アブラムシを観察しやすい場所は？",                 choices:["新芽や葉裏","石の中","空中だけ"],                                                       answer:0 },
      { type:"判断",   question:"小さな虫を見つけたとき、最初に大切な行動は？",     choices:["発生場所と数を観察する","何も見ずに大量散布する","すぐ収穫をやめる"],               answer:0 },
      { type:"DX・環境",question:"農業DXで害虫管理に役立つものは？",               choices:["写真記録や発生状況のデータ化","記録を全く残さないこと","勘だけで判断すること"],       answer:0 },
    ]},
  { stage:2, name:"水田",             mission:"水田に迫るウンカと雑草を防ぎ、稲の生育を守れ！",               theme:"水管理と観察",           term:"水管理",   explanation:"水田では水の深さや時期が稲の生育に関係します。株元や葉色も観察しましょう。",                                                               enemies:["planthopper","stinkbug","weed","bird"],
    quiz:[
      { type:"知識",   question:"ウンカが稲に与える主な被害は？",                   choices:["汁を吸い、生育を弱らせる","花を赤くする","土を固める"],                               answer:0 },
      { type:"観察",   question:"水田で害虫を観察するときに見る場所は？",           choices:["株元や葉色","教室の天井","収穫後の袋だけ"],                                           answer:0 },
      { type:"判断",   question:"雑草が増え始めたときに大切な考え方は？",           choices:["早期に状況を確認して管理する","作物より雑草を優先して育てる","全く観察しない"],     answer:0 },
      { type:"DX・環境",question:"水管理を記録する目的は？",                       choices:["生育との関係を後で見直すため","記録用紙を増やすためだけ","天気を忘れるため"],         answer:0 },
    ]},
  { stage:3, name:"バラ庭園",         mission:"病害虫を見つけ、バラの品質を守れ！中ボス・ローズキングを倒せ！",  theme:"病害虫管理と品質",       term:"病害虫管理",explanation:"バラは花の品質が大切です。葉裏、花、新芽、風通しを観察し、早期対応につなげます。",                                                       enemies:["aphid","mite","thrips","powdery_mildew","gray_mold","rose_king"],
    quiz:[
      { type:"知識",   question:"うどんこ病の特徴として近いものは？",               choices:["白い粉状の症状","実が必ず大きくなる","葉が金属になる"],                               answer:0 },
      { type:"観察",   question:"バラでアザミウマを確認しやすい場所は？",           choices:["花の内部や新芽","校門の外だけ","水道管の中"],                                         answer:0 },
      { type:"判断",   question:"病気が出やすい環境を改善する方法は？",             choices:["風通しや過湿を見直す","観察をやめる","枯れた花を放置する"],                           answer:0 },
      { type:"DX・環境",question:"写真記録のよさは？",                             choices:["発生の変化を比べられる","見た目だけで遊べる","水やりが不要になる"],                   answer:0 },
    ]},
  { stage:4, name:"果樹園",           mission:"果実をねらうカメムシや鳥型モンスターから果樹園を守れ！",         theme:"果実被害と防除",         term:"品質管理", explanation:"果樹では果実の品質が重要です。被害の時期や場所を観察し、対策を考えます。",                                                               enemies:["stinkbug","bird","slug","thrips","nutrient_deficiency"],
    quiz:[
      { type:"知識",   question:"カメムシが果実に与える被害として近いものは？",     choices:["吸汁による品質低下","果実を透明にする","枝を鉄に変える"],                             answer:0 },
      { type:"観察",   question:"鳥害を確認するときに見るものは？",                 choices:["食害跡や飛来時刻","黒板の文字","ゲームの点数だけ"],                                   answer:0 },
      { type:"判断",   question:"果実被害を減らすために有効な考え方は？",           choices:["発生時期を把握し、必要な対策を行う","収穫まで一切見ない","被害を記録しない"],       answer:0 },
      { type:"DX・環境",question:"果樹園で記録すると役立つ情報は？",               choices:["被害場所、時期、天気、写真","好きなゲーム名だけ","机の色だけ"],                       answer:0 },
    ]},
  { stage:5, name:"アグリDX研究所",   mission:"データと観察を活用し、害虫クイーンを止めろ！",                 theme:"農業DXと環境保全型農業", term:"IPM",      explanation:"観察、記録、環境改善、必要な防除を組み合わせることで、持続的な農業管理につながります。",                                                   enemies:["root_rot","nutrient_deficiency","weed","pest_queen"],
    quiz:[
      { type:"知識",   question:"IPMの考え方に近いものは？",                       choices:["観察や環境管理、防除を組み合わせる","必ず一つの方法だけ使う","記録を残さない"],     answer:0 },
      { type:"観察",   question:"根腐れを疑うときに見るポイントは？",               choices:["しおれ、根の色、排水状態","空の色だけ","机の高さ"],                                   answer:0 },
      { type:"判断",   question:"葉色低下が見られたとき、まず大切なことは？",       choices:["観察と記録、原因の確認","すぐ結論だけ決める","作物を見ない"],                         answer:0 },
      { type:"DX・環境",question:"農業DXの役割として正しいものは？",               choices:["観察データを管理し、判断を助ける","農業を全て遊びにする","天気をなくす"],             answer:0 },
    ]},
  { stage:6, name:"ソーラーフィールド",  mission:"ソーラー農地を守れ！中ボス・ソーラータイタンを撃破せよ！",           theme:"アグリソーラー",          term:"ソーラーシェアリング", explanation:"ソーラーシェアリングは農地で発電と農業を両立します。日照・生育データの記録が重要です。",                                           enemies:["solar_beetle","wing_bug","dust_storm","solar_titan"],
    quiz:[
      { type:"知識",   question:"ソーラーシェアリングの説明として正しいものは？",   choices:["農地で発電と農業を両立する取り組み","農地を全て舗装して発電だけ行う","太陽をなくす農法"],         answer:0 },
      { type:"観察",   question:"ソーラーパネル下の作物観察で大切なことは？",       choices:["日照量と生育状況の変化を記録する","パネルだけ見て作物は無視する","昼だけ見ればよい"],           answer:0 },
      { type:"判断",   question:"ソーラーフィールドで砂ぼこりが多いとき、まずすることは？", choices:["パネルと作物の状態を確認し記録する","何もしない","すぐ設備を撤去する"],               answer:0 },
      { type:"DX・環境",question:"農業DXをソーラー農地で活かす方法は？",           choices:["センサーで日照・気温・生育を自動記録する","データを捨てる","太陽光だけ記録する"],           answer:0 },
    ]},
  { stage:7, name:"発酵工房",           mission:"石鎚黒茶の発酵工程を守り、伝統の味と技術を未来へつなげ！",         theme:"発酵と微生物管理",       term:"発酵管理",  explanation:"発酵は温度・湿度・時間の管理が重要です。記録と観察で品質を守ります。",                                                               enemies:["ferment_slime","aqua_microbe","gray_mold"],
    quiz:[
      { type:"知識",   question:"発酵食品の品質管理で重要なものは？",               choices:["温度・湿度・時間の記録と管理","全てを勘だけで決める","観察を全くしない"],               answer:0 },
      { type:"観察",   question:"発酵中に異変を見つける観察ポイントは？",           choices:["色・臭い・温度の変化","音楽の好み","机の種類"],                                           answer:0 },
      { type:"判断",   question:"発酵スライムが発生したとき、最初に大切なことは？", choices:["発生状況を確認して原因を調べる","全てすぐ廃棄する","何もしない"],                         answer:0 },
      { type:"DX・環境",question:"発酵データを記録・管理する利点は？",             choices:["品質の安定化と改善に役立てられる","記録が増えて大変なだけ","発酵が止まる"],             answer:0 },
    ]},
  { stage:8, name:"GGAPブドウ園",       mission:"GGAP認証ブドウ園に迫る害虫・鳥害を防ぎ、輸出品質を守れ！",         theme:"GGAP・輸出農業",         term:"GGAP",      explanation:"GGAPは農産物の安全性と農場管理の国際基準です。記録と観察が評価の柱です。",                                                           enemies:["grape_bird","dark_weevil","stinkbug"],
    quiz:[
      { type:"知識",   question:"GGAPの目的として正しいものは？",                   choices:["農産物の安全性と農場管理の向上","ゲームのルール作り","野菜の色を変えること"],           answer:0 },
      { type:"観察",   question:"ブドウ園で品質管理のために観察すべきものは？",     choices:["果粒の傷・病斑・食害跡","空の色だけ","教室の黒板"],                                       answer:0 },
      { type:"判断",   question:"輸出用ブドウに食害が見つかったとき、大切な行動は？", choices:["被害の程度を記録し、原因と対策を検討する","すぐ全て廃棄して何も記録しない","放置する"], answer:0 },
      { type:"DX・環境",question:"GGAP農場でデータ記録が求められる理由は？",       choices:["管理の透明性を示し、品質を証明するため","データは不要だから","記録は時間の無駄だから"], answer:0 },
    ]},
  { stage:9, name:"コンポストラボ",      mission:"コンポスト施設を守れ！中ボス・ヘドロキングを倒せ！",                theme:"循環型農業・土壌管理",   term:"コンポスト", explanation:"コンポストは有機物を分解・発酵させた堆肥です。土壌改善と循環型農業の基本です。",                                                   enemies:["soil_bug","weed","root_rot","ferment_slime","sludge_king"],
    quiz:[
      { type:"知識",   question:"コンポストの目的として正しいものは？",             choices:["有機物を分解して堆肥を作り、土壌を改善する","土をただ混ぜること","化学肥料を増やすこと"], answer:0 },
      { type:"観察",   question:"コンポストの状態を確認するとき見るポイントは？",   choices:["温度・臭い・色・水分状態","音楽の種類","机の高さ"],                                       answer:0 },
      { type:"判断",   question:"根腐れスライムが現れたとき、土壌管理で大切なことは？", choices:["排水状態と土壌の過湿を確認する","何もしない","全ての植物をすぐ捨てる"],             answer:0 },
      { type:"DX・環境",question:"土壌データを活用した循環型農業の利点は？",       choices:["施肥や土壌改善の判断精度が上がる","データは土壌に関係ない","記録は意味がない"],         answer:0 },
    ]},
  { stage:10, name:"ファイナルコア",     mission:"最終決戦！アグリDXデビルを倒し、スマート農業の未来を守れ！",         theme:"スマート農業総合",       term:"スマート農業", explanation:"スマート農業はAI・IoT・ドローンなどの技術で農業の生産性と持続性を高める取り組みです。",                                             enemies:["drone_core","floating_eye","solar_beetle","dark_weevil","agri_dx_devil"],
    quiz:[
      { type:"知識",   question:"スマート農業で使われる技術として正しいものは？",   choices:["IoT・AI・ドローン・センサーなど","黒板と消しゴムだけ","全て手作業で行う"],             answer:0 },
      { type:"観察",   question:"農業用ドローンで確認できることは？",               choices:["圃場の生育状況や病害虫の広がり","ゲームの進行度","机の数"],                             answer:0 },
      { type:"判断",   question:"AIが異常を検知したとき、農業者がまず大切にすることは？", choices:["現地で状況を確認し、記録・対応する","AIに全て任せて何もしない","データを消す"],     answer:0 },
      { type:"DX・環境",question:"スマート農業が持続可能な農業に貢献する理由は？", choices:["資源の無駄を減らし、的確な判断を支援するから","農業を止めるから","環境に全く関係ないから"], answer:0 },
    ]},
];

// JSONファイルが読める環境ではそちらを優先して使用する
(async () => {
  try {
    const [c, s] = await Promise.all([
      fetch("data/enemy_catalog.json"),
      fetch("data/stage_lessons.json"),
    ]);
    if (c.ok) enemyCatalogData = await c.json();
    if (s.ok) stageLessonsData = await s.json();
  } catch (e) {
    // file://プロトコルなどではfetchが失敗するため、インラインデータを使用
  }
})();

// ===== localStorage =====
const LS_SCORE  = "agriInvadersHighScore";
const LS_UNLOCK = "agriInvadersUnlockedEnemies";

function getUnlocked() {
  try { return new Set(JSON.parse(localStorage.getItem(LS_UNLOCK) || "[]")); }
  catch { return new Set(); }
}
function saveUnlocked(set) {
  localStorage.setItem(LS_UNLOCK, JSON.stringify([...set]));
}
function unlockEnemy(key) {
  const s = getUnlocked();
  if (!s.has(key)) { s.add(key); saveUnlocked(s); return true; }
  return false;
}

// ===== 入力 =====
const keys = { left: false, right: false, shoot: false };
const touchState = { left: false, right: false, shoot: false };

// ===== ゲーム状態 =====
const game = {
  state: "title",
  score: 0,
  highScore: Number(localStorage.getItem(LS_SCORE) || 0),
  stage: 1,
  lives: 3,
  power: 3,
  frame: 0,
  lastShotFrame: 0,
  message: "",
  messageTimer: 0,
  mode: "normal",
  quizScores: [],       // [{knowledge, thinking}] per stage
  newUnlocks: [],       // 今回解放した敵キー
  killedKeys: new Set(),
};

// ===== プレイヤー =====
const player = {
  x: GAME_WIDTH / 2 - 24,
  y: GAME_HEIGHT - 88,
  w: 52,
  h: 52,
  speed: 5.2,
  invincible: 0,
  shootingFlash: 0,
  shieldTimer: 0,
};

let bullets = [];
let enemyBullets = [];
let enemies = [];
let particles = [];
let items = [];
let enemyDirection = 1;
let enemyDropTimer = 0;
let stageHasStarted = false;

// ===== ボス =====
const boss = { enemy: null, maxHp: 24, rage: false, summonTimer: 0 };

// ===== アイテム =====
const itemTypes = [
  { name:"water",  image:"itemWaterBoost", effect:"power"     },
  { name:"light",  image:"itemLightBoost", effect:"score"     },
  { name:"shield", image:"itemEcoShield",  effect:"shield"    },
  { name:"drone",  image:"itemLabDrone",   effect:"clearLine" },
  { name:"heart",  image:"itemHeart",      effect:"life"      },
];

// ===== クイズ状態 =====
const qz = {
  questions: [],
  current: 0,
  answers: [],   // 1=正解 -1=不正解 0=未回答
  feedback: null, // "correct" | "wrong" | null
  wrongIdx: -1,
};

// ===== 図鑑状態 =====
const zukan = {
  category: "害虫系",
  selectedKey: null,
  origin: "title",
};
const ZUKAN_CATS = ["害虫系", "病気系", "環境・管理系", "ボス系"];

// ===== クリックエリア（毎フレーム再構築） =====
let clickAreas = [];

// ========================================
// ユーティリティ
// ========================================
function drawImageSafe(key, x, y, w, h, fb) {
  const img = assets[key];
  if (img && img.complete && img.naturalWidth > 0) {
    ctx.drawImage(img, x, y, w, h);
  } else if (fb) {
    fb(x, y, w, h);
  }
}

function px(text, x, y, size, color, align = "left") {
  ctx.save();
  ctx.font = `bold ${size}px "Courier New", monospace`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  ctx.shadowColor = "#000";
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 2;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function jp(text, x, y, size, color, align = "left") {
  ctx.save();
  ctx.font = `bold ${size}px "Yu Gothic","Meiryo","Hiragino Kaku Gothic Pro",sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  ctx.shadowColor = "rgba(0,0,0,0.9)";
  ctx.shadowOffsetX = 1;
  ctx.shadowOffsetY = 1;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function wrapJp(text, x, y, maxW, size, color, lineH) {
  ctx.save();
  ctx.font = `${size}px "Yu Gothic","Meiryo",sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  let line = "", ly = y;
  for (const ch of String(text)) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, ly);
      line = ch; ly += lineH;
    } else { line = test; }
  }
  if (line) ctx.fillText(line, x, ly);
  ctx.restore();
}

function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x+r, y);
  ctx.lineTo(x+w-r, y); ctx.quadraticCurveTo(x+w, y, x+w, y+r);
  ctx.lineTo(x+w, y+h-r); ctx.quadraticCurveTo(x+w, y+h, x+w-r, y+h);
  ctx.lineTo(x+r, y+h); ctx.quadraticCurveTo(x, y+h, x, y+h-r);
  ctx.lineTo(x, y+r); ctx.quadraticCurveTo(x, y, x+r, y);
  ctx.closePath();
}

function box(x, y, w, h, fill, stroke, rad = 8) {
  ctx.fillStyle = fill; rr(x,y,w,h,rad); ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = 2; rr(x,y,w,h,rad); ctx.stroke();
}

function addClick(x, y, w, h, id, data = {}) {
  clickAreas.push({ x, y, w, h, id, ...data });
}

function hitTest(cx, cy) {
  for (const a of clickAreas) {
    if (cx >= a.x && cx <= a.x+a.w && cy >= a.y && cy <= a.y+a.h) return a;
  }
  return null;
}

// ========================================
// ゲーム初期化
// ========================================
function resetGame(mode) {
  game.mode = mode;
  game.score = 0;
  game.stage = 1;
  game.lives = 3;
  game.power = 3;
  game.frame = 0;
  game.lastShotFrame = 0;
  game.message = "";
  game.messageTimer = 0;
  game.quizScores = [];
  game.newUnlocks = [];
  game.killedKeys = new Set();
  player.x = GAME_WIDTH/2 - player.w/2;
  player.invincible = 0; player.shieldTimer = 0; player.shootingFlash = 0;
  bullets = []; enemyBullets = []; particles = []; items = [];
  boss.enemy = null; boss.rage = false; boss.summonTimer = 0;
  game.state = "mission";
}

function startStage() {
  game.message = `STAGE ${game.stage}`;
  game.messageTimer = 80;
  bullets = []; enemyBullets = []; items = [];
  player.x = GAME_WIDTH/2 - player.w/2;
  player.invincible = 60;
  boss.enemy = null; boss.rage = false; boss.summonTimer = 0;
  enemyDirection = 1; enemyDropTimer = 0;
  stageHasStarted = false;
  spawnEnemies();
  game.state = "playing";
}

// ========================================
// 敵スポーン
// ========================================
function getStageKeys() {
  const d = stageLessonsData[game.stage - 1];
  return d ? d.enemies : ["aphid","caterpillar","stinkbug","whitefly"];
}

function mkEnemy(key, x, y, isMain) {
  const d = ENEMY_DEFS[key];
  if (!d) return null;
  return {
    x, y, w: d.w, h: d.h,
    key, behavior: d.behavior,
    hp: d.hp, maxHp: d.hp,
    alive: true,
    isMain: !!isMain,
    isBoss: d.behavior === "boss",
    wobble: Math.random() * Math.PI * 2,
    shootTimer: 60 + Math.floor(Math.random()*80),
    lowDir: Math.random() > 0.5 ? 1 : -1,
    diag: Math.random() > 0.5 ? 1 : -1,
    image: `enemy_${key}`,
    label: d.label,
    points: d.points,
  };
}

function spawnEnemies() {
  enemies = [];
  const stageKeys = getStageKeys();
  const gridKeys = stageKeys.filter(k => {
    const d = ENEMY_DEFS[k];
    return d && d.behavior !== "flyby" && d.behavior !== "low" && d.behavior !== "boss";
  });
  const bossKey = stageKeys.find(k => ENEMY_DEFS[k]?.behavior === "boss");
  const hasBoss = !!bossKey;

  // グリッド敵
  if (gridKeys.length > 0) {
    const rows = Math.min(gridKeys.length, 4);
    const cols = hasBoss ? 7 : 9;
    const gapX = hasBoss ? 88 : 72;
    const gapY = 46;
    const startX = (GAME_WIDTH - (cols-1)*gapX) / 2 - 20;
    const startY = hasBoss ? 100 : 86;

    for (let row = 0; row < rows; row++) {
      const key = gridKeys[row];
      for (let col = 0; col < cols; col++) {
        const e = mkEnemy(key, startX + col*gapX, startY + row*gapY, true);
        if (e) enemies.push(e);
      }
    }
  }

  // 低位置敵（ナメクジ・雑草・根腐れなど）
  for (const key of stageKeys) {
    const d = ENEMY_DEFS[key];
    if (d && d.behavior === "low") {
      for (let i = 0; i < 3; i++) {
        const e = mkEnemy(key, 120 + i*260, GAME_HEIGHT - 150, true);
        if (e) enemies.push(e);
      }
    }
  }

  // ボス（汎用：behavior:"boss" を持つ最初のキーを使用）
  if (hasBoss) {
    const d = ENEMY_DEFS[bossKey];
    const e = mkEnemy(bossKey, GAME_WIDTH/2 - d.w/2, 52, true);
    if (e) {
      enemies.push(e);
      boss.enemy = e;
      boss.maxHp = d.hp;
      boss.summonTimer = 200;
    }
  }

  stageHasStarted = true;
}

// flyby敵を追加スポーン（updateEnemies内から呼ぶ）
function spawnFlyby(key) {
  const d = ENEMY_DEFS[key];
  if (!d) return;
  const dir = Math.random() > 0.5 ? 1 : -1;
  const e = mkEnemy(key, dir === 1 ? -d.w : GAME_WIDTH + d.w, 70 + Math.random()*140, false);
  if (e) { e.flyDir = dir; enemies.push(e); }
}

// ========================================
// 描画ユーティリティ
// ========================================
function drawBackground() {
  drawImageSafe("bgGreenhouse", 0, 0, GAME_WIDTH, GAME_HEIGHT, () => {
    const g = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    g.addColorStop(0, "#071729");
    g.addColorStop(0.5, "#0b1838");
    g.addColorStop(1, "#15331d");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  });
  ctx.fillStyle = "rgba(0,0,0,0.20)";
  ctx.fillRect(0, 50, GAME_WIDTH, 280);
}

function drawHud() {
  ctx.fillStyle = "rgba(0,0,0,0.86)";
  ctx.fillRect(0, 0, GAME_WIDTH, 52);
  ctx.strokeStyle = "#2ec4ff"; ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, GAME_WIDTH, 52);

  px(`1P ${String(game.score).padStart(6,"0")}`, 14, 14, 17, "#ffd34e");
  px(`HI ${String(game.highScore).padStart(6,"0")}`, GAME_WIDTH/2, 14, 17, "#ffd34e", "center");
  px(`STG${game.stage}`, 652, 14, 17, "#ffd34e");
  px(`${"●".repeat(game.lives)}`, 726, 14, 17, "#ff72cf");
  px(`PWR${"▮".repeat(game.power)}`, 818, 14, 16, "#8bdcff");
  if (game.mode === "lesson") jp("授業", 928, 14, 14, "#80ff80");

  // ボスHPバー
  if (boss.enemy && boss.enemy.alive) {
    const bx = 14, by = 54, bw = 260, bh = 12;
    ctx.fillStyle = "rgba(0,0,0,0.7)"; ctx.fillRect(bx, by, bw, bh);
    const r = Math.max(0, boss.enemy.hp / boss.maxHp);
    ctx.fillStyle = boss.rage ? "#ff3a3a" : "#ffd34e";
    ctx.fillRect(bx, by, bw*r, bh);
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 1; ctx.strokeRect(bx, by, bw, bh);
    const bossLabel = boss.enemy.key === "agri_dx_devil" ? "FINAL BOSS HP" : "BOSS HP";
    jp(bossLabel, bx + bw + 6, by - 1, 12, boss.enemy.key === "agri_dx_devil" ? "#ff80ff" : "#fff");
    if (boss.rage) jp("RAGE！", bx + bw + 6, by + 12, 11, "#ff5555");
  }
}

function drawPlayer() {
  let k = "playerIdle";
  if (player.invincible > 0) k = "playerDamage";
  else if (player.shootingFlash > 0) k = "playerShoot";
  const dw = 74, dh = 74;
  const dx = player.x + player.w/2 - dw/2;
  const dy = player.y + player.h/2 - dh/2;
  ctx.save();
  if (player.invincible > 0 && Math.floor(game.frame/5)%2===0) ctx.globalAlpha = 0.45;
  drawImageSafe(k, dx, dy, dw, dh, fbPlayer);
  ctx.restore();
  if (player.shieldTimer > 0) {
    ctx.strokeStyle = "rgba(128,255,128,0.9)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(player.x+player.w/2, player.y+player.h/2, 42, 0, Math.PI*2); ctx.stroke();
  }
  if (player.shootingFlash > 0) player.shootingFlash--;
  if (player.shieldTimer > 0) player.shieldTimer--;
}

function fbPlayer(x, y, w, h) {
  ctx.fillStyle = "#1d4f95"; ctx.fillRect(x+20, y+24, 30, 28);
  ctx.fillStyle = "#f2dfc2"; ctx.fillRect(x+24, y+10, 22, 18);
  ctx.fillStyle = "#fff"; ctx.fillRect(x+18, y+4, 34, 10);
  ctx.fillStyle = "#8bd450"; ctx.fillRect(x+28, y+5, 8, 6);
}

function drawEnemy(e) {
  if (!e.alive) return;
  const t = game.frame*0.08 + e.wobble;
  const dx = e.behavior==="wobble" ? Math.sin(t)*8 : 0;
  drawImageSafe(e.image, e.x+dx, e.y, e.w, e.h, fbEnemy);
  if (e.maxHp > 1 && !e.isBoss) {
    ctx.fillStyle = "rgba(0,0,0,0.6)"; ctx.fillRect(e.x+dx, e.y-6, e.w, 4);
    ctx.fillStyle = "#80ff50"; ctx.fillRect(e.x+dx, e.y-6, e.w*(e.hp/e.maxHp), 4);
  }
}

function fbEnemy(x, y, w, h) {
  ctx.fillStyle = "#8bd450"; ctx.fillRect(x+5, y+5, w-10, h-10);
  ctx.fillStyle = "#111";
  ctx.fillRect(x+10, y+12, 5, 5); ctx.fillRect(x+w-15, y+12, 5, 5);
}

function drawBullets() {
  for (const b of bullets) {
    drawImageSafe("bulletWater", b.x-b.r, b.y-b.r, b.r*2, b.r*2, () => {
      ctx.fillStyle = "#5ee3ff"; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI*2); ctx.fill();
    });
  }
  for (const b of enemyBullets) {
    ctx.fillStyle = b.color || "#c9ff4f"; ctx.fillRect(b.x-3, b.y-3, 6, 8);
  }
}

function drawItems() {
  for (const item of items) {
    drawImageSafe(item.type.image, item.x, item.y, item.w, item.h, () => {
      ctx.fillStyle = "#ffd34e"; ctx.fillRect(item.x, item.y, item.w, item.h);
    });
  }
}

function drawParticles() {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life/p.maxLife);
    if (p.image) drawImageSafe(p.image, p.x-p.size/2, p.y-p.size/2, p.size, p.size);
    else { ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size); }
  }
  ctx.globalAlpha = 1;
}

function drawScene() {
  drawBackground(); drawHud();
  enemies.filter(e => e.alive).forEach(drawEnemy);
  drawBullets(); drawItems(); drawPlayer(); drawParticles();
  if (game.messageTimer > 0) {
    ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(GAME_WIDTH/2-200, 64, 400, 44);
    jp(game.message, GAME_WIDTH/2, 72, 26, "#fff", "center");
    game.messageTimer--;
  }
}

// ========================================
// 更新
// ========================================
function updatePlayer() {
  if ((keys.left||touchState.left))  player.x -= player.speed;
  if ((keys.right||touchState.right)) player.x += player.speed;
  player.x = Math.max(10, Math.min(GAME_WIDTH-player.w-10, player.x));
  const shoot = keys.shoot || touchState.shoot;
  if (shoot && game.frame - game.lastShotFrame > Math.max(6, 13-game.power)) {
    bullets.push({ x: player.x+player.w/2, y: player.y+4, r: 18, speed: 8.5 });
    game.lastShotFrame = game.frame;
    player.shootingFlash = 8;
  }
  if (player.invincible > 0) player.invincible--;
}

function updateEnemies() {
  const spd = 0.52 + game.stage*0.08;
  const grid = enemies.filter(e => e.alive && !e.isBoss && e.behavior!=="flyby" && e.behavior!=="low");
  const lows  = enemies.filter(e => e.alive && e.behavior==="low");
  const flybys= enemies.filter(e => e.alive && e.behavior==="flyby");

  // グリッド敵
  let drop = false;
  for (const e of grid) {
    const es = e.behavior==="mite" ? spd*1.5 : spd;
    e.x += enemyDirection * es;
    if (e.behavior==="diagonal") e.y += Math.sin(game.frame*0.05)*0.7;
    if (e.x < 18 || e.x+e.w > GAME_WIDTH-18) drop = true;
    if (e.behavior==="shoots") {
      e.shootTimer--;
      if (e.shootTimer<=0) {
        e.shootTimer = 80 + Math.floor(Math.random()*60);
        enemyBullets.push({ x: e.x+e.w/2, y: e.y+e.h, speed: 3.0, color:"#ff8040" });
      }
    }
    if (e.y+e.h > player.y-20) { damagePlayer(); grid.forEach(g=>g.y-=44); break; }
  }
  if (drop && enemyDropTimer<=0) {
    enemyDirection *= -1;
    grid.forEach(e=>e.y+=14);
    enemyDropTimer = 22;
  }
  if (enemyDropTimer>0) enemyDropTimer--;

  // ランダム敵弾
  if (game.frame % Math.max(36,88-game.stage*7) === 0 && grid.length>0) {
    const ns = grid.filter(e=>e.behavior!=="shoots");
    if (ns.length>0) {
      const sh = ns[Math.floor(Math.random()*ns.length)];
      enemyBullets.push({ x: sh.x+sh.w/2, y: sh.y+sh.h, speed: 3.2+game.stage*0.2 });
    }
  }

  // 低位置敵
  for (const e of lows) {
    e.x += e.lowDir * (ENEMY_DEFS[e.key]?.speed || 0.4);
    if (e.x<10||e.x+e.w>GAME_WIDTH-10) e.lowDir *= -1;
    if (e.y+e.h > GAME_HEIGHT-60) { damagePlayer(); e.alive=false; }
    if (rectIntersect(e,player)) { damagePlayer(); e.alive=false; }
  }

  // 横切り敵
  for (const e of flybys) {
    e.x += (e.flyDir||1) * (ENEMY_DEFS[e.key]?.speed || 3);
    if (Math.abs(e.x) > GAME_WIDTH+100) { e.alive=false; continue; }
    if (rectIntersect(e,player)) { damagePlayer(); e.alive=false; }
  }
  // flybyタイマー補充
  const flyKeys = getStageKeys().filter(k=>ENEMY_DEFS[k]?.behavior==="flyby");
  if (flyKeys.length>0 && game.frame%300===0) spawnFlyby(flyKeys[0]);

  // ボス
  if (boss.enemy?.alive) {
    const bspd = boss.rage ? 1.4 : 0.85;
    boss.enemy.x += enemyDirection * bspd;
    if (boss.enemy.x<30||boss.enemy.x+boss.enemy.w>GAME_WIDTH-30) enemyDirection*=-1;
    if (!boss.rage && boss.enemy.hp <= boss.maxHp/2) {
      boss.rage = true;
      game.message = "！RAGE MODE！"; game.messageTimer = 90;
    }
    const bfr = boss.rage ? 38 : 80;
    if (game.frame%bfr===0) {
      enemyBullets.push({ x: boss.enemy.x+boss.enemy.w/2, y: boss.enemy.y+boss.enemy.h, speed:4.0, color:"#ff3a3a" });
      if (boss.rage) {
        enemyBullets.push({ x: boss.enemy.x+boss.enemy.w*0.28, y: boss.enemy.y+boss.enemy.h, speed:3.2, color:"#ff8040" });
        enemyBullets.push({ x: boss.enemy.x+boss.enemy.w*0.72, y: boss.enemy.y+boss.enemy.h, speed:3.2, color:"#ff8040" });
      }
    }
    if (boss.rage) {
      boss.summonTimer--;
      if (boss.summonTimer<=0) {
        boss.summonTimer = 150;
        const pool = ENEMY_DEFS[boss.enemy.key]?.minionPool || ["aphid","whitefly","mite"];
        const mk = pool[Math.floor(Math.random()*pool.length)];
        for (let i=0;i<3;i++) {
          const me = mkEnemy(mk, boss.enemy.x+(i-1)*52, boss.enemy.y+boss.enemy.h+8, false);
          if (me) enemies.push(me);
        }
      }
    }
  }

  // ステージクリア判定（メイン敵が全滅）
  if (stageHasStarted) {
    const mainAlive = enemies.filter(e=>e.alive && e.isMain);
    if (mainAlive.length===0) {
      stageHasStarted = false;
      stageCleared();
    }
  }
}

function stageCleared() {
  const bonus = 100 * game.stage;
  game.score += bonus;
  game.highScore = Math.max(game.highScore, game.score);
  localStorage.setItem(LS_SCORE, String(game.highScore));

  if (game.mode === "lesson") {
    game.state = "stageclear_card";
  } else {
    if (game.stage >= 10) { game.state = "result"; }
    else { game.stage++; game.power = Math.min(5,game.power+1); game.state = "mission"; }
  }
}

function updateBullets() {
  for (const b of bullets) b.y -= b.speed;
  bullets = bullets.filter(b=>b.y>-30);
  for (const b of enemyBullets) b.y += b.speed;
  enemyBullets = enemyBullets.filter(b=>b.y<GAME_HEIGHT+20);
}

function updateItems() {
  for (const it of items) it.y += it.speed;
  items = items.filter(it=>it.y<GAME_HEIGHT+40);
  for (const it of items) {
    if (rectIntersect(it,player)) {
      it.dead=true; applyItem(it.type.effect);
      spawnParticle(it.x+it.w/2, it.y+it.h/2, "cleanEffect", 92);
    }
  }
  items = items.filter(it=>!it.dead);
}

function applyItem(effect) {
  if (effect==="power")    game.power = Math.min(5,game.power+1);
  if (effect==="score")    game.score += 200;
  if (effect==="shield")   player.shieldTimer = 420;
  if (effect==="life")     game.lives = Math.min(5,game.lives+1);
  if (effect==="clearLine") {
    enemies.filter(e=>e.alive&&!e.isBoss).slice(0,4).forEach(e=>{
      e.alive=false; game.score+=e.points;
      spawnParticle(e.x+e.w/2, e.y+e.h/2, "leafBurst", 88);
    });
  }
  game.highScore = Math.max(game.highScore, game.score);
  localStorage.setItem(LS_SCORE, String(game.highScore));
}

function updateParticles() {
  for (const p of particles) { p.x+=p.vx||0; p.y+=p.vy||0; p.life--; }
  particles = particles.filter(p=>p.life>0);
}

function checkCollisions() {
  for (const b of bullets) {
    for (const e of enemies) {
      if (!e.alive) continue;
      if (circleRect(b,e)) {
        b.dead=true; e.hp--;
        spawnParticle(b.x, b.y, "waterSplashSmall", 48);
        if (e.hp<=0) {
          e.alive=false;
          game.score += e.points;
          game.highScore = Math.max(game.highScore,game.score);
          localStorage.setItem(LS_SCORE,String(game.highScore));
          // 図鑑解放
          if (e.key) {
            const isNew = unlockEnemy(e.key);
            if (isNew) {
              game.newUnlocks.push(e.key);
              game.message = `図鑑登録！ ${ENEMY_DEFS[e.key]?.label||e.key}`;
              game.messageTimer = 90;
            }
            game.killedKeys.add(e.key);
          }
          if (e.isBoss) {
            boss.enemy = null;
            for (let i=0;i<10;i++) {
              particles.push({ x:e.x+Math.random()*e.w, y:e.y+Math.random()*e.h, image:"leafBurst", size:60+Math.random()*40, life:36, maxLife:36, vx:(Math.random()-0.5)*3, vy:(Math.random()-0.5)*3 });
            }
            spawnParticle(e.x+e.w/2, e.y+e.h/2, "waterSplashBig", 160);
          } else {
            spawnParticle(e.x+e.w/2, e.y+e.h/2, "leafBurst", 72);
          }
          maybeDropItem(e.x+e.w/2, e.y+e.h/2);
        }
        break;
      }
    }
  }
  bullets = bullets.filter(b=>!b.dead);
  for (const b of enemyBullets) {
    if (b.x>player.x && b.x<player.x+player.w && b.y>player.y && b.y<player.y+player.h) {
      b.dead=true; damagePlayer();
    }
  }
  enemyBullets = enemyBullets.filter(b=>!b.dead);
}

function maybeDropItem(x,y) {
  if (Math.random()>0.12) return;
  const t = itemTypes[Math.floor(Math.random()*itemTypes.length)];
  items.push({ x:x-18, y, w:36, h:36, speed:2.2, type:t });
}

function damagePlayer() {
  if (player.invincible>0||player.shieldTimer>0) return;
  game.lives--;
  player.invincible = 90;
  spawnParticle(player.x+player.w/2, player.y+player.h/2, "cleanEffect", 92);
  if (game.lives<=0) game.state = "gameover";
}

function circleRect(c,r) {
  const cx=Math.max(r.x,Math.min(c.x,r.x+r.w));
  const cy=Math.max(r.y,Math.min(c.y,r.y+r.h));
  return (c.x-cx)**2+(c.y-cy)**2 < c.r*c.r;
}

function rectIntersect(a,b) {
  return a.x<b.x+b.w && a.x+a.w>b.x && a.y<b.y+b.h && a.y+a.h>b.y;
}

function spawnParticle(x,y,image,size) {
  particles.push({ x,y,image,size,life:26,maxLife:26,vx:0,vy:0 });
}

// ========================================
// タイトル画面
// ========================================
function drawTitle() {
  drawImageSafe("title",0,0,GAME_WIDTH,GAME_HEIGHT,()=>{
    ctx.fillStyle="#02030a"; ctx.fillRect(0,0,GAME_WIDTH,GAME_HEIGHT);
  });
  ctx.fillStyle="rgba(0,0,0,0.52)"; ctx.fillRect(0,0,GAME_WIDTH,GAME_HEIGHT);
  px("AGRI INVADERS 1986", GAME_WIDTH/2, 60, 40, "#ffd34e", "center");
  jp("農業高校 ファームカデット", GAME_WIDTH/2, 112, 19, "#8bdcff", "center");

  clickAreas = [];
  const btns = [
    { id:"normal", label:"▶ START NORMAL", sub:"通常モード", color:"#ffd34e" },
    { id:"lesson", label:"▶ START LESSON", sub:"授業モード（解説＋クイズ）", color:"#80ff80" },
    { id:"zukan",  label:"★ ZUKAN 図鑑",   sub:"倒した敵を確認する", color:"#ff72cf" },
  ];
  const bw=300, bh=58, gap=16;
  const totalH = btns.length*(bh+gap)-gap;
  let by = (GAME_HEIGHT-totalH)/2+30;
  for (const b of btns) {
    const bx = GAME_WIDTH/2-bw/2;
    box(bx,by,bw,bh,"rgba(0,0,0,0.78)",b.color,9);
    px(b.label, GAME_WIDTH/2, by+12, 20, b.color, "center");
    jp(b.sub, GAME_WIDTH/2, by+bh-18, 13, "#999", "center");
    addClick(bx,by,bw,bh,b.id);
    by += bh+gap;
  }
  jp("PC: ← → Space　iPad: ◀ WATER ▶", GAME_WIDTH/2, GAME_HEIGHT-34, 13, "#666", "center");
}

// ========================================
// ミッション画面
// ========================================
function getLesson() {
  return stageLessonsData[game.stage-1] || { name:`STAGE ${game.stage}`, mission:"害虫を倒せ！", theme:"", term:"", explanation:"" };
}

function drawMission() {
  ctx.fillStyle="#030c1a"; ctx.fillRect(0,0,GAME_WIDTH,GAME_HEIGHT);
  px(`STAGE ${game.stage}`, GAME_WIDTH/2, 26, 38, "#ffd34e", "center");
  const L = getLesson();
  jp(L.name, GAME_WIDTH/2, 76, 24, "#8bdcff", "center");

  // ミッション枠
  const mx=60, my=118, mw=GAME_WIDTH-120;
  box(mx,my,mw,150,"rgba(0,50,25,0.88)","#2ec4ff",10);
  jp("MISSION", mx+16, my+12, 13, "#2ec4ff");
  wrapJp(L.mission, mx+16, my+36, mw-32, 18, "#fff", 26);
  if (L.theme) jp(`学習テーマ：${L.theme}`, mx+16, my+96, 15, "#ffd34e");
  if (L.term)  jp(`今日の用語：「${L.term}」`, mx+16, my+118, 15, "#80ff80");

  // ボタン
  clickAreas = [];
  const bw=150, bh=50, bbtns=[
    { id:"start", label:"START",  color:"#ffd34e" },
    { id:"zukan", label:"ZUKAN",  color:"#ff72cf" },
    { id:"title", label:"TITLE",  color:"#aaa" },
  ];
  const totW = bbtns.length*(bw+16)-16;
  let bx = GAME_WIDTH/2-totW/2, bY=318;
  for (const b of bbtns) {
    box(bx,bY,bw,bh,"rgba(0,0,0,0.78)",b.color,8);
    px(b.label, bx+bw/2, bY+15, 18, b.color, "center");
    addClick(bx,bY,bw,bh,b.id);
    bx += bw+16;
  }
  jp("SPACE / WATER で START", GAME_WIDTH/2, GAME_HEIGHT-30, 13, "#555", "center");
}

// ========================================
// ステージクリア教材カード
// ========================================
function drawClearCard() {
  ctx.fillStyle="#040d1a"; ctx.fillRect(0,0,GAME_WIDTH,GAME_HEIGHT);
  px("STAGE CLEAR!", GAME_WIDTH/2, 22, 34, "#ffd34e", "center");

  const L = getLesson();
  const cx=60, cy=76, cw=GAME_WIDTH-120;
  box(cx,cy,cw,270,"rgba(5,28,18,0.92)","#80ff80",10);
  jp(L.name, cx+cw/2, cy+14, 20, "#8bdcff", "center");
  jp(`テーマ：${L.theme||""}`, cx+16, cy+48, 16, "#ffd34e");
  jp(`用語：「${L.term||""}」`, cx+16, cy+74, 16, "#80ff80");
  jp("【解説】", cx+16, cy+106, 14, "#aaa");
  wrapJp(L.explanation||"", cx+16, cy+128, cw-32, 16, "#fff", 24);

  clickAreas=[];
  const bx=GAME_WIDTH/2-110, by=372;
  box(bx,by,220,52,"rgba(0,0,0,0.82)","#ffd34e",8);
  px("NEXT → QUIZ", GAME_WIDTH/2, by+14, 19, "#ffd34e","center");
  addClick(bx,by,220,52,"next");
  jp("SPACE / WATER で次へ", GAME_WIDTH/2, GAME_HEIGHT-28, 13, "#555","center");
}

// ========================================
// クイズ
// ========================================
function startQuiz() {
  const L = getLesson();
  qz.questions = (L.quiz || []).map(q => {
    const idx = q.choices.map((_,i) => i);
    for (let i = idx.length-1; i > 0; i--) {
      const j = Math.floor(Math.random()*(i+1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    return { ...q, choices: idx.map(i => q.choices[i]), answer: idx.indexOf(q.answer) };
  });
  qz.current = 0;
  qz.answers = Array(qz.questions.length).fill(0);
  qz.feedback = null;
  qz.wrongIdx = -1;
  game.state = "quiz";
}

function drawQuiz() {
  ctx.fillStyle="#030c1a"; ctx.fillRect(0,0,GAME_WIDTH,GAME_HEIGHT);
  if (!qz.questions.length) { finishQuiz(); return; }

  const q = qz.questions[qz.current];
  const tot = qz.questions.length;
  jp(`ステージ${game.stage} ミニチェック`, GAME_WIDTH/2, 12, 15, "#888","center");
  jp(`Q${qz.current+1} / ${tot}　【${q.type}】`, GAME_WIDTH/2, 36, 20, "#ffd34e","center");

  // 問題
  box(60,68,GAME_WIDTH-120,68,"rgba(0,40,20,0.88)","#2ec4ff",8);
  wrapJp(q.question, 76, 82, GAME_WIDTH-152, 18, "#fff", 26);

  // 選択肢
  clickAreas=[];
  const ch=54, cg=10, startY=156;
  q.choices.forEach((choice,i)=>{
    const by=startY+i*(ch+cg);
    let fill="rgba(0,0,0,0.78)", stroke="#777", tc="#fff";
    if (qz.feedback!==null) {
      if (i===q.answer) { fill="rgba(0,90,0,0.9)"; stroke="#80ff80"; tc="#80ff80"; }
      else if (i===qz.wrongIdx) { fill="rgba(90,0,0,0.9)"; stroke="#ff5555"; tc="#ff5555"; }
    }
    box(60,by,GAME_WIDTH-120,ch,fill,stroke,7);
    jp(`${["A","B","C"][i]}. ${choice}`, 76, by+ch/2-9, 16, tc);
    if (qz.feedback===null) addClick(60,by,GAME_WIDTH-120,ch,"choice",{idx:i});
  });

  // フィードバック
  if (qz.feedback!==null) {
    const fy = startY + q.choices.length*(ch+cg) + 8;
    const col = qz.feedback==="correct" ? "#80ff80" : "#ff5555";
    const msg = qz.feedback==="correct" ? "正解！" : `不正解　正解は【${["A","B","C"][q.answer]}】`;
    jp(msg, GAME_WIDTH/2, fy, 22, col, "center");
    jp("SPACE / タップで次へ", GAME_WIDTH/2, fy+34, 14, "#888","center");
    addClick(0,0,GAME_WIDTH,GAME_HEIGHT,"nextQ");
  }
}

function handleQuizClick(cx,cy) {
  const hit = hitTest(cx,cy);
  if (!hit) return;
  if (hit.id==="nextQ") {
    qz.current++;
    qz.feedback=null; qz.wrongIdx=-1;
    if (qz.current>=qz.questions.length) finishQuiz();
    return;
  }
  if (hit.id==="choice" && qz.feedback===null) {
    const q = qz.questions[qz.current];
    if (hit.idx===q.answer) { qz.answers[qz.current]=1; qz.feedback="correct"; }
    else { qz.answers[qz.current]=-1; qz.feedback="wrong"; qz.wrongIdx=hit.idx; }
    clickAreas=[];
    // 次へエリアを全画面に
    addClick(0,0,GAME_WIDTH,GAME_HEIGHT,"nextQ");
  }
}

function finishQuiz() {
  const corr = qz.answers.map(a=>a===1?1:0);
  const knowledge = (corr[0]||0)+(corr[1]||0);
  const thinking  = (corr[2]||0)+(corr[3]||0);
  game.quizScores.push({ knowledge, thinking });
  game.state = "quiz_result";
}

// ========================================
// クイズ結果
// ========================================
function drawQuizResult() {
  ctx.fillStyle="#030c1a"; ctx.fillRect(0,0,GAME_WIDTH,GAME_HEIGHT);
  px(`STAGE ${game.stage} RESULT`, GAME_WIDTH/2, 22, 26, "#ffd34e","center");

  const sc = game.quizScores[game.quizScores.length-1]||{knowledge:0,thinking:0};
  const total = sc.knowledge+sc.thinking;

  const rx=110, ry=72, rw=GAME_WIDTH-220;
  box(rx,ry,rw,210,"rgba(0,18,28,0.92)","#ffd34e",10);
  jp(`知識・技術：${sc.knowledge} / 2`, rx+24, ry+22, 20, "#8bdcff");
  jp(`思考・判断：${sc.thinking}  / 2`, rx+24, ry+56, 20, "#80ff80");
  jp(`総合理解　：${total} / 4`,         rx+24, ry+90, 20, "#ffd34e");

  const comments = [
    "素晴らしい！全問正解です。",
    "あと少し。観察と記録を大切にしましょう。",
    "基本を見直してみましょう。",
    "次は観察の視点を意識しましょう。",
  ];
  const cmt = total===4?comments[0]:total>=3?comments[1]:total>=2?comments[2]:comments[3];
  jp("コメント：", rx+24, ry+130, 13, "#aaa");
  wrapJp(cmt, rx+24, ry+152, rw-48, 16, "#fff", 24);

  clickAreas=[];
  const nextLabel = game.stage>=10 ? "観察ノートへ →" : "次のステージへ →";
  const bx=GAME_WIDTH/2-140, by=312;
  box(bx,by,280,54,"rgba(0,0,0,0.82)","#ffd34e",8);
  jp(nextLabel, GAME_WIDTH/2, by+16, 18, "#ffd34e","center");
  addClick(bx,by,280,54,"next");
  jp("SPACE / WATER で次へ", GAME_WIDTH/2, GAME_HEIGHT-28, 13, "#555","center");
}

function handleQuizResultClick(cx,cy) {
  const hit = hitTest(cx,cy);
  if (!hit) return;
  if (hit.id==="next") {
    if (game.stage>=10) { game.state="result"; }
    else { game.stage++; game.power=Math.min(5,game.power+1); game.state="mission"; }
  }
}

// ========================================
// 結果画面（観察ノート）
// ========================================
function drawResult() {
  ctx.fillStyle="#04120a"; ctx.fillRect(0,0,GAME_WIDTH,GAME_HEIGHT);
  jp("今日の観察ノート", GAME_WIDTH/2, 16, 24, "#ffd34e","center");
  px("AGRI INVADERS 1986", GAME_WIDTH/2, 48, 13, "#444","center");

  const tK = game.quizScores.reduce((s,q)=>s+q.knowledge,0);
  const tT = game.quizScores.reduce((s,q)=>s+q.thinking,0);
  const unlocked = getUnlocked();

  jp(`到達ステージ：STAGE ${game.stage}`, 40, 80, 16, "#8bdcff");
  jp(`スコア：${String(game.score).padStart(6,"0")}`, 40, 106, 16, "#ffd34e");
  jp(`ハイスコア：${String(game.highScore).padStart(6,"0")}`, 40, 130, 14, "#666");

  // 成績ボックス
  if (game.quizScores.length>0) {
    box(40,160,GAME_WIDTH-80,110,"rgba(0,28,18,0.9)","#2ec4ff",8);
    jp("【学習成績】", 58, 172, 14, "#2ec4ff");
    jp(`知識・技術：${tK} / ${game.quizScores.length*2}`, 58, 196, 15, "#8bdcff");
    jp(`思考・判断：${tT} / ${game.quizScores.length*2}`, 58, 220, 15, "#80ff80");
    jp(`総合理解　：${tK+tT} / ${game.quizScores.length*4}`, 400, 208, 15, "#ffd34e");
  }

  // 図鑑
  jp(`図鑑登録：${unlocked.size} / ${Object.keys(ENEMY_DEFS).length}`, 40, 286, 15, "#ff72cf");
  if (game.newUnlocks.length>0) {
    const names = game.newUnlocks.map(k=>ENEMY_DEFS[k]?.label||k).join("・");
    jp(`新登録：${names}`, 40, 308, 13, "#fff");
  }

  // 今日の学び
  const last = stageLessonsData[game.stage-1];
  if (last) {
    box(40,336,GAME_WIDTH-80,80,"rgba(0,22,10,0.88)","#80ff80",7);
    jp("【今日の学び】", 58, 346, 14, "#80ff80");
    wrapJp(`${last.term||""}：${last.explanation||""}`, 58, 368, GAME_WIDTH-116, 13, "#ddd", 22);
  }

  // ボタン
  clickAreas=[];
  const bY=GAME_HEIGHT-68;
  const btns=[
    { id:"zukan", label:"ZUKAN",  color:"#ff72cf", x:GAME_WIDTH/2-290 },
    { id:"retry", label:"RETRY",  color:"#80ff80", x:GAME_WIDTH/2-120 },
    { id:"title", label:"TITLE",  color:"#ffd34e", x:GAME_WIDTH/2+50  },
  ];
  for (const b of btns) {
    box(b.x,bY,130,48,"rgba(0,0,0,0.82)",b.color,7);
    px(b.label, b.x+65, bY+13, 16, b.color,"center");
    addClick(b.x,bY,130,48,b.id);
  }
}

function handleResultClick(cx,cy) {
  const hit = hitTest(cx,cy);
  if (!hit) return;
  if (hit.id==="zukan") { zukan.origin="result"; game.state="zukan"; }
  else if (hit.id==="title") game.state="title";
  else if (hit.id==="retry") resetGame(game.mode);
}

// ========================================
// 図鑑画面
// ========================================
function drawZukan() {
  ctx.fillStyle="#020810"; ctx.fillRect(0,0,GAME_WIDTH,GAME_HEIGHT);
  jp("ZUKAN　敵図鑑", GAME_WIDTH/2, 10, 22, "#ffd34e","center");
  const unlocked = getUnlocked();

  if (zukan.selectedKey) { drawZukanDetail(unlocked); return; }

  // カテゴリタブ
  clickAreas=[];
  const tw=220, th=34, tY=44;
  ZUKAN_CATS.forEach((cat,i)=>{
    const tx = 8 + i*(tw+6);
    const act = zukan.category===cat;
    box(tx,tY,tw,th, act?"rgba(0,80,40,0.95)":"rgba(0,0,0,0.75)", act?"#80ff80":"#444",6);
    jp(cat, tx+tw/2, tY+8, 13, act?"#80ff80":"#888","center");
    addClick(tx,tY,tw,th,"tab",{cat});
  });

  // カード一覧
  const filtered = enemyCatalogData.filter(e=>e.category===zukan.category);
  const cw=200, ch=108, gx=18, gy=10, cols=4, sX=28, sY=88;
  filtered.forEach((entry,idx)=>{
    const col=idx%cols, row=Math.floor(idx/cols);
    const ex=sX+col*(cw+gx), ey=sY+row*(ch+gy);
    const ok=unlocked.has(entry.key);
    box(ex,ey,cw,ch, ok?"rgba(0,38,18,0.92)":"rgba(8,8,16,0.9)", ok?"#2ec4ff":"#2a2a2a",7);
    if (ok) {
      drawImageSafe(`enemy_${entry.key}`, ex+4, ey+4, 56, 56, (x,y,w,h)=>{
        ctx.fillStyle="#334"; ctx.fillRect(x,y,w,h);
        jp("?",x+w/2,y+h/2-8,18,"#555","center");
      });
      jp(entry.name, ex+8, ey+66, 13, "#fff");
      jp(entry.id,   ex+8, ey+84, 10, "#555");
      jp("▶詳細", ex+cw-44, ey+ch-20, 11, "#2ec4ff");
      addClick(ex,ey,cw,ch,"card",{key:entry.key});
    } else {
      ctx.fillStyle="#111"; ctx.fillRect(ex+4,ey+4,56,56);
      jp("？？？", ex+cw/2, ey+28, 18, "#2a2a2a","center");
      jp("未発見", ex+cw/2, ey+70, 12, "#2a2a2a","center");
    }
  });

  // 戻る
  const bkX=GAME_WIDTH-130, bkY=8;
  box(bkX,bkY,118,34,"rgba(0,0,0,0.82)","#888",6);
  px("← BACK", bkX+8, bkY+8, 14, "#aaa");
  addClick(bkX,bkY,118,34,"back");

  // デバッグリセット（小さく）
  jp("図鑑リセット", 10, GAME_HEIGHT-18, 10, "#2a2a2a");
  addClick(8,GAME_HEIGHT-22,76,18,"reset");
}

function drawZukanDetail(unlocked) {
  const entry = enemyCatalogData.find(e=>e.key===zukan.selectedKey);
  if (!entry) { zukan.selectedKey=null; return; }

  ctx.fillStyle="rgba(2,8,18,0.97)"; ctx.fillRect(0,0,GAME_WIDTH,GAME_HEIGHT);
  jp(entry.name, GAME_WIDTH/2, 10, 26, "#ffd34e","center");
  jp(`${entry.id}　${entry.category}`, GAME_WIDTH/2, 44, 14, "#888","center");

  drawImageSafe(`enemy_${entry.key}`, GAME_WIDTH/2-44, 66, 88, 80, (x,y,w,h)=>{
    ctx.fillStyle="#222"; ctx.fillRect(x,y,w,h);
    jp("?",x+w/2,y+h/2-8,26,"#555","center");
  });

  const rows=[
    { label:"出現ステージ", val: entry.stages.join("、") },
    { label:"農業知識",     val: entry.agri_knowledge },
    { label:"観察ポイント", val: entry.observation },
    { label:"対策",         val: entry.countermeasure },
  ];
  let ry=158;
  const rw=GAME_WIDTH-100;
  rows.forEach(r=>{
    box(50,ry,rw,52,"rgba(0,18,12,0.88)","#2ec4ff",6);
    jp(r.label, 66, ry+6, 12, "#2ec4ff");
    wrapJp(r.val, 66, ry+24, rw-32, 13, "#fff", 20);
    ry+=60;
  });

  clickAreas=[];
  const bx=GAME_WIDTH/2-90, by=GAME_HEIGHT-58;
  box(bx,by,180,44,"rgba(0,0,0,0.82)","#ffd34e",8);
  px("← BACK", GAME_WIDTH/2, by+13, 16, "#ffd34e","center");
  addClick(bx,by,180,44,"detailBack");
}

function handleZukanClick(cx,cy) {
  const hit=hitTest(cx,cy);
  if (!hit) return;
  if (hit.id==="tab") { zukan.category=hit.cat; zukan.selectedKey=null; }
  else if (hit.id==="card") zukan.selectedKey=hit.key;
  else if (hit.id==="back") { zukan.selectedKey=null; game.state=zukan.origin||"title"; }
  else if (hit.id==="detailBack") zukan.selectedKey=null;
  else if (hit.id==="reset") { if (confirm("図鑑をリセットしますか？")) { localStorage.removeItem(LS_UNLOCK); } }
}

// ========================================
// ゲームオーバー
// ========================================
function drawGameOver() {
  drawScene();
  ctx.fillStyle="rgba(0,0,0,0.72)"; ctx.fillRect(0,0,GAME_WIDTH,GAME_HEIGHT);
  px("GAME OVER", GAME_WIDTH/2, 188, 52, "#ff4f5e","center");
  px(`SCORE ${String(game.score).padStart(6,"0")}`, GAME_WIDTH/2, 260, 24, "#ffd34e","center");
  jp("SPACE / WATER でリトライ", GAME_WIDTH/2, 318, 18, "#fff","center");
}

// ========================================
// ゲームループ
// ========================================
function gameLoop() {
  game.frame++;
  switch (game.state) {
    case "title":         drawTitle();      break;
    case "mission":       drawMission();    break;
    case "playing":
      updatePlayer(); updateEnemies(); updateBullets();
      updateItems(); updateParticles(); checkCollisions();
      drawScene(); break;
    case "gameover":
      updateParticles(); drawGameOver(); break;
    case "stageclear_card": drawClearCard(); break;
    case "quiz":          drawQuiz();       break;
    case "quiz_result":   drawQuizResult(); break;
    case "result":        drawResult();     break;
    case "zukan":         drawZukan();      break;
  }
  requestAnimationFrame(gameLoop);
}

// ========================================
// 入力ハンドラ
// ========================================
function onSpaceOrWater() {
  switch (game.state) {
    case "title":         resetGame("normal"); break;
    case "gameover":      resetGame(game.mode); break;
    case "mission":       startStage(); break;
    case "stageclear_card": startQuiz(); break;
    case "quiz":
      if (qz.feedback!==null) {
        qz.current++;
        qz.feedback=null; qz.wrongIdx=-1;
        if (qz.current>=qz.questions.length) finishQuiz();
      }
      break;
    case "quiz_result":
      if (game.stage>=10) game.state="result";
      else { game.stage++; game.power=Math.min(5,game.power+1); game.state="mission"; }
      break;
    case "result": game.state="title"; break;
  }
}

function canvasXY(e) {
  const rect=canvas.getBoundingClientRect();
  const sx=GAME_WIDTH/rect.width, sy=GAME_HEIGHT/rect.height;
  const src = e.touches||e.changedTouches ? (e.touches||e.changedTouches)[0] : e;
  return { x:(src.clientX-rect.left)*sx, y:(src.clientY-rect.top)*sy };
}

function dispatchClick(cx,cy) {
  switch (game.state) {
    case "title":
      { const h=hitTest(cx,cy);
        if (h?.id==="normal") resetGame("normal");
        else if (h?.id==="lesson") resetGame("lesson");
        else if (h?.id==="zukan") { zukan.origin="title"; game.state="zukan"; }
      } break;
    case "mission":
      { const h=hitTest(cx,cy);
        if (h?.id==="start") startStage();
        else if (h?.id==="zukan") { zukan.origin="mission"; game.state="zukan"; }
        else if (h?.id==="title") game.state="title";
      } break;
    case "stageclear_card":
      { const h=hitTest(cx,cy); if (h?.id==="next") startQuiz(); } break;
    case "quiz":      handleQuizClick(cx,cy); break;
    case "quiz_result": handleQuizResultClick(cx,cy); break;
    case "result":    handleResultClick(cx,cy); break;
    case "zukan":     handleZukanClick(cx,cy); break;
  }
}

canvas.addEventListener("click", e => {
  const { x, y } = canvasXY(e);
  dispatchClick(x, y);
});

canvas.addEventListener("touchend", e => {
  e.preventDefault();
  const { x, y } = canvasXY(e);
  dispatchClick(x, y);
}, { passive: false });

window.addEventListener("keydown", e => {
  if (e.key==="ArrowLeft")  keys.left=true;
  if (e.key==="ArrowRight") keys.right=true;
  if (e.code==="Space") {
    keys.shoot=true;
    if (game.state!=="playing") onSpaceOrWater();
    e.preventDefault();
  }
});
window.addEventListener("keyup", e => {
  if (e.key==="ArrowLeft")  keys.left=false;
  if (e.key==="ArrowRight") keys.right=false;
  if (e.code==="Space") keys.shoot=false;
});

function bindButton(id,prop) {
  const el=document.getElementById(id);
  if (!el) return;
  const dn=e=>{ e.preventDefault(); touchState[prop]=true; if (prop==="shoot" && game.state!=="playing") onSpaceOrWater(); };
  const up=e=>{ e.preventDefault(); touchState[prop]=false; };
  el.addEventListener("pointerdown",dn);
  el.addEventListener("pointerup",up);
  el.addEventListener("pointerleave",up);
  el.addEventListener("pointercancel",up);
}
bindButton("leftBtn","left");
bindButton("rightBtn","right");
bindButton("shootBtn","shoot");

gameLoop();
