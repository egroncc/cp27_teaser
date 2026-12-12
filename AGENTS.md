# CP+2027 ティザー コーディングルール

このファイルは Claude Code（CLAUDE.md から読み込み）と Codex の共通ルールです。
返答・コメント・ドキュメントは日本語で書くこと。

## プロジェクト概要

- NIJ（ニコンイメージングジャパン）CP+2027 ニコンブースのティザーサイト。昨年（CP+2026）のコードがベース。
- 公開先は NIJ サイトの CMS「UNITE」。納品した HTML は `forcms_block` の中身だけが CMS に登録される。
- フレームワーク：AisleWire（gulp + handlebars + Dart Sass + webpack/babel）。Node 24.22.3（`.node-version`、fnm で自動切替）、yarn 4（corepack）。
- 主なコマンド：`yarn dev`（開発ビルド＋サーバー）／`yarn stg`／`yarn prod`（本番ビルド）／`yarn clear`（出力の削除）
- 主な場所：`src/config.jsonc`（URL・アセットパス・CACHE_VERSION）、`src/templates/`（hbs）、`src/stylesheets/`、`src/javascripts/`、`src/common/`（共通 SCSS・lib.js）
- ルールの根拠資料：`../document/`（納品ルール pptx、UNITE ガイドライン pptx、スペコン用チェックリスト html、オリエン資料 docx、CSP 設定管理台帳 xlsx）

## 保留中（回答が来るまで対応しない）

- `<header>` `<main>` `<footer>` を forcms_block の中で使ってよいか
- title の書き方
- 本番のディレクトリの確定（予定のディレクトリで作業中。詳細は「2. ファイル・パス」）

## アクセシビリティ（NIJ 様の回答：2026年12月）

- スペコンやイベントのページは、現状**アクセシビリティ対応（WCAG 2.1 AA レベル）はしない**。
- ただし、見やすさや色弱の方への配慮は、ルール以前の問題として行う。
- そのうえで、次のルールは必ず守る。
  - **alt 属性は必ず書く**。書き方は昨年と同じレベル・雰囲気にする。変える場合はお客さんからテキストをもらう。
  - **フォーカス表示を消さない**（`outline: none` を指定しない）。
  - **クリックできる要素は `a` か `button` で作る**（`div` や `span` にクリック処理を付けない）。
  - **外部リンクには別窓アイコンと `rel="noopener noreferrer"` を付ける**。
- 文字サイズの方針
  - 本文は 16px 以上（SP は 14px 以上）、注釈は 12px 以上。
  - 画像の上にテキストを重ねる箇所は、PC / SP の切り替え幅付近やタブレット幅でも、重なりや見切れが出ないようにする。
  - 375px 幅で横スクロールを出さない。

### 昨年のコードに残っている違反（各セクションの作業時に直す）

- `stylesheets/layouts/_default.scss` の `button { all: unset; outline: none; }`：フォーカス表示が消える。囲みで絞っていないので NIJ 側の共通ヘッダーにも効く。
- `stylesheets/partials/_modal.scss` の `outline: none`。
- `templates/partials/footer.hbs` の「推奨環境」と、推奨環境モーダルの閉じるボタン2つ：`<a href="javascript:void(0);">` → `<button type="button">` にする。

## 1. CMS（UNITE）への組込

- body 直下に `<div class="forcms_block">` を置き、ページの中身はすべてこの中に入れる（外にあるものは公開されない）。
- forcms_block のタグには、ほかのクラスや ID を付けない。CSS も当てない。
- body・html にクラスを付けない。JS で付けるクラス（is-pc など）は、独自の囲み（`.cpplus`）に付ける。
- CSS は独自の囲みの中だけに効くように書く（共通 CSS との干渉を防ぐ）。
- **html の font-size は変更しない**（テンプレートの共通 CSS が rem を使っているため）。1rem = 16px のまま。
- forcms_block の中には HTML だけを書く。CSS・JS は `<head>` で読み込み、ページ固有の分はコメントで囲んで分かるようにする。
- meta 情報は CMS 側で入力するので書かない。jQuery・GTM・favicon はテンプレート側が入れるので書かない。
- クラス名や属性名を NIJ 側の共通 JS（a11y.hf.js など）と重ねない（`data-modal`、`js-smoothlink`、`btn_close`、`is-youtube` など）。

## 2. ファイル・パス

- **ディレクトリは今年から変更**（NIJ 様に確定を確認中だが、予定のディレクトリで作業する）。
  | | 昨年 | 今年（現在の設定） |
  |---|---|---|
  | ページの URL | `/event/cpplus2026/` | `/connect/event/cpplus2027/` |
  | アセット（img / css / js） | `/cms/event/cpplus2026/` | `/cms/connect/event/cpplus2027/assets/` |
  - 設定場所：`config.jsonc` の `SITE_URL`（ドメインのみ）・`CURRENT_DIR`・`ASSETS_DIR`。テンプレートは `src/templates/pages/connect/event/cpplus2027/`。
  - ページの URL はテンプレートでは `{{ WEB_SITE_URL }}`（＝ SITE_URL ＋ CURRENT_DIR）と書く（SNS シェアの URL など）。
  - 変更になったら、上の設定とテンプレートのフォルダ名を変える。URL を決めるときは、念のため事前に WSD 課へ確認する（納品ルール）。
- アセットは `/cms/<カテゴリ>/<コンテンツ名>/` の下に置く。パスは `config.jsonc` の `ASSETS_DIR.MAIN` で管理する。
  - hbs では `/{{ ASSETS_DIR.MAIN }}img/～` と書く（パスを直書きしない）。
  - SCSS では CSS からの相対パス `url('../img/～')` で書く。
- SSI は禁止。拡張子は `.html`。
- ファイル名・フォルダ名は半角の小文字・数字・ハイフン・アンダースコアのみ。
- 使える拡張子は決まっている（Webフォントは woff / woff2 のみ。zip は原則不可）。
- 納品データは UTF-8、BOM なし、改行コード CR+LF。
- CSS・JS・画像を同じ名前で上書きするときは `?v=日付` を付ける（`config.jsonc` の CACHE_VERSION。lib.js には付けない）。
- 外部ドメインから読み込むものは CSP 設定管理台帳で許可されているものだけ（Google Fonts は許可済み）。polyfill.io は禁止。

## 3. レイアウト・ブレイクポイント

- **SP は 1080px 以下、PC は 1081px 以上**（昨年は 820px / 821px）。
  - SCSS：`@include RESPONSIVE('SP', $MIN_WIDTH)`（`$MIN_WIDTH` は `vars/_variable.scss`）。
  - JS：`BREAKPOINT`（`config.jsonc` の値を webpack の DefinePlugin で渡している）。
  - HTML の `<source media>`：`(max-width: 1080px)` / `(min-width: 1081px)`。
  - 値を変えるときは `config.jsonc` と `$MIN_WIDTH` の両方を変える。
- 要素は昨年と同じく、画面幅に合わせて拡大・縮小する（vw / vmin）。拡大は**ウィンドウ幅 1920px まで**。デザインによっては上限なしで横幅いっぱいまで広げる部分もある。どこをそうするかは、できるだけ昨年のデザインに合わせる。
- **375px 幅で横スクロールを出さない**。
- 画像の上にテキストを重ねる箇所は、1080px / 1081px 付近やタブレット幅でも、重なりや見切れが出ないようにする。
- **ブラウザで 200% に拡大しても崩れない**ようにする（画面幅とブレイクポイントの関係で SP 表示に切り替わるのは問題ない）。

## 4. 文字

- **文字は基本的に画面幅に合わせて伸び縮みさせない**。要素は拡大・縮小するが、文字の大きさはそのまま。
- 文字サイズは `rem(px値)` で指定する（`src/common/stylesheets/functions/_rootem.scss`。例：`rem(12)` → 0.75rem）。
  - PC：PSD（1600px）の px 値をそのまま `rem(18)`。
  - SP：PSD（750px = 2倍）の px 値を `rem_sp(28)` と書くと半分（14px）になる。
  - 昨年の `s_font_size()`・`element_get_vmin()` による文字サイズ指定は、各セクションの作業時に `rem()` / `rem_sp()` に置き換える。`s_font_size()` は拡大縮小させたい例外の箇所だけに使う。
- 画像と文字のバランスを保たないと違和感が大きい箇所だけ、テキストの画像化か vw 指定にしてよい。
- **狭い PC 幅（1081px〜）での文字の扱いは、一律に決めず、要素ごとに一番自然な方法を選ぶ**（2026年12月に決定）。
  - 守る前提（どの方法でも固定）
    - 文字サイズは画面幅に合わせて連続して変えない（vw にしない。画像扱いの部分は例外）。
    - 本文 16px 以上（SP 14px 以上）、注釈 12px 以上。
    - どの幅でも、重なり・見切れ・横スクロールを出さない。
  - 使える手段
    | 手段 | 合う要素 |
    |---|---|
    | 枠だけ縮小＋自由改行 | 本文、注釈 |
    | 改行させない（PC で `white-space: nowrap`） | 日付、時間、ラベルなど1行で見せたいもの |
    | 縦積み | 横並びの要素が収まらない箇所 |
    | 見出しを一段だけ小さくする（一律 0.8 倍） | PSD の並びを残したい見出し |
    | 画像化、または vw | ロゴと一体の文字など |
  - **追加のブレイクポイントは「狭い PC 幅」の1つだけ（サイト共通）**。文字サイズを細かく設定するとカオスになるため。
    - `$PC_NARROW: 1440px`（1081〜1439px が狭い PC 幅。ノート PC に多い 1280 / 1366px を含む）。mixin は `@include pc_narrow { … }`。どちらも `common/stylesheets/mixins/_mediaqueries.scss`。
    - 縦積みも、見出しの縮小も、この同じ幅で切り替える。セクションごとに別の幅を作らない。
    - 見出しを小さくするときは、比率を `$PC_NARROW_FONT_SCALE`（0.8）で統一する（例：`font-size: rem(72 * $PC_NARROW_FONT_SCALE)`）。要素ごとに個別のサイズを決めない。
    - それでも収まらない箇所が出たら、例外としてユーザーに相談する。
    - やめるときは `@include pc_narrow { … }` のブロックを消せばよい。
  - 縦積みで並びが変わる、縮小したサイズが PSD に無い、など**デザインの見た目が変わる箇所は、ユーザーに確認する**（必要ならお客さんへはキャプチャを添えて確認）。
  - 各セクションで選んだ方法は、下のメモに残す。
  - 選んだ方法のメモ
    | セクション | 要素 | 方法 |
    |---|---|---|
    | ステートメント | タイトル ＋ 日時の横並び | 狭い PC 幅（pc_narrow）で縦積み。日付・時間の行は nowrap |
    | ステートメント | 本文・注釈 | 枠だけ縮小＋自由改行 |
    | ステートメント | THEME | NIKON MEETUP ロゴ（SVG）と一体なので、ロゴと一緒に拡大縮小（`s_font_size`） |
    | PHOTO WALK | カードのタイトル（白抜き＋黒フチの英字） | 画像に近いあしらいなので拡大縮小（`s_font_size`）。昨年は画像だった |
    | PHOTO WALK | 日時と写真の横並び | 写真を右に float。狭い PC 幅では写真を一段小さく（545 → 420）。日付は nowrap、講師名は自由改行 |
    | PHOTO WALK | 申込期間 | 開始・終了のまとまり（span）を nowrap にして、その間でだけ改行 |
    | PHOTO WALK・NICO STOP | 説明文 | 枠だけ縮小＋自由改行 |
- 見出しなど画像に近いあしらいの文字は、行間のルールを気にしなくてよい（ユーザー確認済み）。
- **文字を包む部品（ボタン・タグ・ラベル・枠）は、文字と同じく固定サイズにする**（画面幅で伸び縮みさせない）。
  - PC は PSD の値の px、SP は PSD の半分の px。SP は `max-width: 100%` を付けて 320px でもはみ出さないようにする。
  - 共通のボタン `.cp-btn`（`layouts/_default.scss`）も固定サイズ。セクションごとのサイズは、セクション側で上書きする。
  - 位置や余白（margin など）は、これまでどおり要素と一緒に拡大縮小してよい。
- `p` `h1`〜`h6` は共通 CSS（リセット）で `font-weight: normal` になる。親に太さを指定しても効かないので、太さは各要素に直接指定する。
- 文字サイズは、本文が PC 16px 以上・SP 14px 以上、注釈が 12px 以上。ガイドラインに合わせたデザインどおりに実装する。
- 行間は 1.5 以上（ガイドラインの実装値は 1.7。パーツによって 1.4〜1.8 で調整）。
- 書体はデザインの指定を優先する（ガイドラインの基本は `"Roboto", "Noto Sans JP", "YuGothic", "Customized Yu Gothic", "Hiragino Kaku Gothic Pro", sans-serif`）。

## 5. HTML の書き方

- 特殊文字は HTML エンティティにする。対象は UTF-8 でも問題になりうる予約文字（`&` `<` `>` `"` `'`）だけでよい。中黒（・）などの記号はそのままでよい。
- 機種依存文字（①など）・半角カナは使わない。
- 一時的なコメントアウトや不要なコメントは、納品前に消す。
- ページ内リンクは `href="#walk"` のように実際のアンカーにする（`href="#" data-tar="…"` や `javascript:void(0)` は使わない）。
- YouTube は `www.youtube-nocookie.com` を使う。通常動画は `?rel=0&loop=1&playlist=動画ID`、ショート動画は `?rel=0` のみ。

## 6. 画像

- 画像は**基本 WebP**（フォールバックは不要）。アイコンや図形など SVG が適している部分は SVG（素材がある場合）。
- SVG の中の文字はアウトライン化する。
- Retina 用に2倍で書き出す。公開する画像の Exif 情報は消す。
- alt は必ず書く。書き方は昨年と同じレベル・雰囲気にする（「アクセシビリティ」の節を参照）。
- ファーストビュー以外の画像には `loading="lazy"` を付ける。
- 素材がまだ無い画像は、placehold.jp の仮画像を**表示サイズの等倍**で入れる（例：`https://placehold.jp/545x492.png`）。本番の画像は2倍で用意して差し替える。placehold.jp は CSP で許可されていないので、納品前に必ず差し替える。
- OGP 画像は 1200×630 の PNG にし、`?v=` を付ける。

## 7. リンク・ロゴ

- 外部リンクは `target="_blank" rel="noopener noreferrer"` にし、別窓アイコンを付ける。
- 自社ページへのリンクはルートパス（`/～/`）で書き、別窓にする（index.html は省略）。
- ニコンのロゴは 68px（SP は 40px）以上にし、別窓で `https://nij.nikon.com/` にリンクする。

## 8. バナー

- バナーの枠線（ボーダー）は画像に含めず、CSS で付ける。
- バナー右下の別窓アイコンも画像に含めず、CSS で付ける。
- 共通クラス（`stylesheets/layouts/_default.scss`）：枠線は `.bnr-line`（::before）、別窓アイコンは `.ico-blank--black` / `.ico-blank--white`（::after）。要素に position が必要。
- 書き出すバナー画像は、枠線・別窓アイコンなしの状態にする。

## 9. デザインデータ・素材

- デザインは PSD（`../design/nikon_npc2027_ティザー_PC.psd` / `_SP.psd`）。PC は幅 1600px、SP は幅 750px 基準。
- 基本は昨年（CP+2026）のティザーがベース。変更は情報の差し替え、一部のあしらいの削除・追加程度（例：昨年角丸だった箇所が角丸なし）。
- 写真などで昨年と同じものは、プロジェクトにある昨年の画像（`src/img/`）を使う。新しい素材だけ PSD から書き出す。
- PSD は Python の `psd-tools` で読める（レイヤー構造・位置・テキストのフォント／サイズ／行送り）。スマートオブジェクトは `layer.smart_object.data` から埋め込み元の画像を取り出す（通常の書き出しでは白くなることがある）。

## 10. 納品・検証

- W3C Markup Validator でエラー 0 件。
- 確認ブラウザ：PC は Edge / Chrome / Firefox / Mac Safari の最新版、SP は iOS 16 以降 / Android 12 以降。
- SP 実機は解像度の違う 4 台以上（375px、390px、400px 超の機種を含む）。
- チェックリストを PDF にして納品物に入れる。更新時は差分のみ送り、削除ファイルは一覧を付ける。
