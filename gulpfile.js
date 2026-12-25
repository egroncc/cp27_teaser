//------------------------------------------------------
// Load dependencies module
// 依存モジュール読み込み
//------------------------------------------------------

// Gulp Modules
import gulp from 'gulp'
const { src, dest, series, parallel, watch } = gulp // Gulp 本体
import concat from 'gulp-concat' // 複数ファイルの結合
import postcss from 'gulp-postcss' // PostCSS 本体
import header from 'gulp-header' // 先頭に記述を追加
import changed, { compareContents } from 'gulp-changed' // ファイルの変更点を監視
import gulpIf from 'gulp-if' // pipe 内で条件分岐
import purgecss from 'gulp-purgecss' // 未使用の CSS を削除
import through2 from 'through2' // ストリーム変換
import beautify from 'js-beautify' // HTML 整形

// PostCSS Modules
import sass from './tasks/modules/postcss-dart-sass/index.js' // SCSS を使用可能にする
import sassGlob from './tasks/modules/dart-sass-glob/index.js' // dart-sass に glob 機能を追加
import sassFunctions from './tasks/modules/dart-sass-functions/index.js' // dart-sass に function 機能を追加
import postcssScss from 'postcss-scss' // PostCSS で SCSS 構文を解釈する
import autoprefixer from 'autoprefixer' // プレフィックスを付与
import sorter from 'css-declaration-sorter' // CSS をソートする
import mqpacker from 'node-css-mqpacker' // MediaQuery を 1 つにまとめる
import cssNano from 'cssnano' // CSS を圧縮する

// Task Debugger Module
import path from 'path' // パス解析
import minimist from 'minimist' // 引数を解析
import plumber from 'gulp-plumber' // エラー回避
import { readFileSync } from 'node:fs' // ファイル / ディレクトリ操作
import { deleteAsync } from 'del' // ファイル / ディレクトリ削除
import { parse } from 'jsonc-parser'; // JSONC ファイル読み込み

// WebServer Module
import browserSync from 'browser-sync'
const bs = browserSync.create() // Web サーバー作成
// import ssi from 'connect-ssi' // SSI を有効化（NIJ サイトは SSI 禁止のため無効化）
import jsonServer from 'gulp-json-srv' // API サーバー作成
import gitServer from 'node-git-server' // ローカル Git を作成

// Webpack Module
import webpack from 'webpack' // Webpack 読み込み
import webpackStream from 'webpack-stream' // Gulp で Webpack を読み込む
import { merge } from 'webpack-merge' // 共通の Webpack 設定をマージ
import { glob, globSync, globStream, globStreamSync, Glob } from 'glob' // Glob でディレクトリ検索

//------------------------------------------------------
// Load original module
// 独自モジュール読み込み
//------------------------------------------------------

// import webConfig from './src/config.json' assert { type: 'json' } // サイト共通設定（Experimental）
const webConfig = parse(readFileSync('./src/config.jsonc').toString()) // サイト共通設定
import handlebars from './tasks/modules/handlebars/index.js' // Handlebars 拡張
import webpackConfig from './tasks/webpack.config.js' // Webpack 共通設定

//------------------------------------------------------
// Development & Production Environment Branch processing
// 開発＆本番環境の振り分け処理
//------------------------------------------------------

const options = minimist(process.argv.slice(2), {
  string: 'env',
  default: {
    env: process.env.NODE_ENV || 'development'
  }
})
const isProduction = (options.env === 'production') || (options.env === 'staging') ? true : false
const isStaging = options.env === 'staging' ? true : false

//------------------------------------------------------
// Additional settings of webConfig
// webConfig の追加設定
//------------------------------------------------------

let WEB_SITE_URL;

if (isProduction) {
  if (isStaging) {
    WEB_SITE_URL = webConfig.SITE_URL.STG
  } else {
    WEB_SITE_URL = webConfig.SITE_URL.PROD
  }
} else {
  WEB_SITE_URL = webConfig.SITE_URL.DEV
}

webConfig.WEB_BASE_URL = WEB_SITE_URL // config.jsonc に WEB_BASE_URL 項目を追加
webConfig.WEB_SITE_URL = WEB_SITE_URL + webConfig.CURRENT_DIR // config.jsonc に WEB_SITE_URL 項目を追加

//------------------------------------------------------
// Path Settings
// パス設定
//------------------------------------------------------

const rootDir = {
  src: 'src',
  htdocs: 'htdocs',
  assets: {
    main: webConfig.ASSETS_DIR.MAIN,
    common: webConfig.ASSETS_DIR.COMMON
  },
  tasks: 'tasks',
  setup: '_setup',
  git: '_git'
}

const paths = {
  common: {
    libraryCopy: {
      lib: `${rootDir.src}/common/scripts/lib/**/!(_)*.js`,
      // アセットと同じ場所（ASSETS_DIR.COMMON の js/lib/）に出力する
      // dest: `${rootDir.htdocs}/${rootDir.assets.common}common/js/lib/`
      dest: `${rootDir.htdocs}/${rootDir.assets.common}js/lib/`
    }
  },
  templates: {
    src: `${rootDir.src}/templates/pages/**/*.{hbs,html}`,
    layouts: `${rootDir.src}/templates/layouts`,
    partials: {
      partials: `${rootDir.src}/templates/partials`,
      components: `${rootDir.src}/templates/components`
    },
    globals: webConfig,
    watch: [`${rootDir.src}/templates/**/*.{hbs,html}`, `${rootDir.src}/_modules/data/**/*.{json,yml}`],
    dest: `${rootDir.htdocs}`
  },
  stylesheets: {
    concat: 'app.css',
    main: {
      src: `${rootDir.src}/stylesheets/app.scss`,
      watch: [`${rootDir.src}/common/stylesheets/**/*.scss`, `${rootDir.src}/stylesheets/**/*.scss`],
      dest: `${rootDir.htdocs}/${rootDir.assets.main}css/`
    },
    purge: {
      main: {
        src: `${rootDir.htdocs}/${rootDir.assets.main}css/app.css`,
        dest: `${rootDir.htdocs}/**/*.html`
      }
    }
  },
  javascripts: {
    concat: 'app.js',
    main: {
      entries: `${rootDir.src}/javascripts`,
      src: `${rootDir.src}/javascripts/**/!(_)*.{js,jsx}`,
      watch: `${rootDir.src}/javascripts/**/!(_)*.{js,jsx}`,
      dest: `${rootDir.htdocs}/${rootDir.assets.main}js/`
    }
  },
  images: {
    main: {
      src: `${rootDir.src}/img/**/*.*`,
      watch: `${rootDir.src}/img/**/*.*`,
      dest: `${rootDir.htdocs}/${rootDir.assets.main}img/`
    }
  },
  modules: {
    data: {
      src: `${rootDir.src}/_modules/data`,
      watch: `${rootDir.src}/_modules/data/**/*.{json,yml}`
    },
    import: {
      src: `${rootDir.src}/_modules/import`,
      json: `${rootDir.src}/_modules/import/data.jsonc`
    },
    api: {
      port: 9000,
      src: `./${rootDir.src}/_modules/api/`,
      watch: `${rootDir.src}/_modules/api/**/*.json`,
      dest: '/api'
    },
    git: {
      port: 7005,
      src: `${rootDir.git}`,
      repository: {
        src: `${rootDir.setup}/git/repository/**/*`,
        dest: `${rootDir.git}/develop.git`
      },
      hidden: {
        src: `${rootDir.setup}/git/hidden/**/*`,
        dest: `${rootDir.src}/.git`
      }
    }
  }
}

//------------------------------------------------------
// console.log Color Settings
// console.log の色設定
//------------------------------------------------------

const logStyle = col => str => `\u001b[${col}m${str}\u001b[0m`

const typeface = {
  bold: logStyle('1'),
  strong: logStyle('2'),
  italic: logStyle('3'),
  underline: logStyle('4')
}

const colors = {
  black: logStyle('30'),
  red: logStyle('31'),
  green: logStyle('32'),
  yellow: logStyle('33'),
  blue: logStyle('34'),
  magenta: logStyle('35'),
  cyan: logStyle('36'),
  white: logStyle('37')
}

//------------------------------------------------------
// Comment information Settings
// コメント情報の設定
//------------------------------------------------------

const commentsCss = [
  '/* --------------------------------------------------------',
  ' Name:      <%= pkg.WEB_SITE_NAME %> - <%= filename %>',
  ' Author:    <%= pkg.WEB_AUTHOR %>',
  ' Info:      <%= pkg.WEB_SITE_NAME %>',
  '----------------------------------------------------------- */',
  ''
].join('\n')

const commentsJs = [
  '/*!',
  ' * <%= pkg.WEB_SITE_NAME %> - <%= filename %>',
  ' * --------------------',
  ' * @author <%= pkg.WEB_AUTHOR %>',
  ` * @link ${webConfig.WEB_SITE_URL}`,
  ' * --------------------',
  ' */',
  ''
].join('\n')

//------------------------------------------------------
// Handlebars Settings
// Handlebars 設定
//------------------------------------------------------

const handlebarsConfig = {
  data: paths.modules.data.src,
  globals: paths.templates.globals,
  layouts: paths.templates.layouts,
  partials: paths.templates.partials
}

// HTML Beautify 設定（production / staging のみ）
const htmlBeautifyConfig = {
  indent_size: 2,
  indent_char: ' ',
  preserve_newlines: true,
  max_preserve_newlines: 1,
  end_with_newline: true,
  wrap_line_length: 0,
  indent_inner_html: false,
  unformatted: ['pre', 'code', 'textarea']
}

// HTML Beautify 変換（gulp pipe 用）
const htmlBeautify = () => through2.obj((file, enc, cb) => {
  if (file.isBuffer()) {
    file.contents = Buffer.from(beautify.html(file.contents.toString(), htmlBeautifyConfig))
  }
  cb(null, file)
})

// 改行コードを CR+LF にそろえる（NIJ の納品ルール。HTML・CSS・JS）
const toCRLF = () => through2.obj((file, enc, cb) => {
  if (file.isBuffer()) {
    file.contents = Buffer.from(file.contents.toString().replace(/\r\n|\r|\n/g, '\r\n'))
  }
  cb(null, file)
})

//------------------------------------------------------
// Stylesheets Settings
// Stylesheets 設定
//------------------------------------------------------

const assetConfig = {
  images_path: `${rootDir.src}/img`,
  http_images_path: '../img',
  asset_host: (http_path, done) => {
    webConfig.ASSETS_HOST.length ? done(`${webConfig.ASSETS_HOST}`) : done('')
  },
  asset_cache_buster: (http_path, real_path, done) => {
    webConfig.CACHE_VERSION.length ? done(`v=${webConfig.CACHE_VERSION}`) : done('')
  }
}

// CSS を独自の囲み（.cpplus）の中だけに効かせる PostCSS プラグイン（2026年12月）
// CMS（UNITE）のテンプレートの共通 CSS と干渉しないように、囲みの指定が無いセレクタの前に :where(.cpplus) を付ける。
// :where() は詳細度が 0 なので、CSS の優先順位（見た目）は変わらない。SCSS は今までどおり書けばよい。
// - html / body / :root → 囲みそのもの（:where(.cpplus)）に付け替える
// - .cpplus / .page-〇〇 が入っているセレクタは、そのまま
const SCOPE = ':where(.cpplus)'
const scopeSelector = selector => {
  if (/\.cpplus(?![\w-])|\.page-[\w-]+|^:host/.test(selector)) return selector
  if (/^(html|body|:root)$/.test(selector)) return SCOPE
  return `${SCOPE} ${selector}`
}
const scopeCss = {
  postcssPlugin: 'scope-cpplus',
  OnceExit(root) {
    root.walkRules(rule => {
      // @keyframes の from / to / 50% はセレクタではない
      if (rule.parent.type === 'atrule' && /keyframes$/i.test(rule.parent.name)) return
      rule.selectors = [...new Set(rule.selectors.map(scopeSelector))]
    })
    // ブラウザ標準の body の余白だけは、囲みの外なので body で消す（ほかの指定は body に付けない）
    root.prepend({ selector: 'body', nodes: [] })
    root.first.append({ prop: 'margin', value: '0' })
  }
}

//------------------------------------------------------
// PostCSS Plugin Settings
// PostCSS プラグイン設定
//------------------------------------------------------

const postcssConfig = isProduction ? [
  sass({ functions: sassFunctions(assetConfig), indentWidth: 2, importer: [sassGlob] }),
  autoprefixer({ overrideBrowserslist: ['> 0%'] }),
  sorter({
    order: 'smacss',
    keepOverrides: true
  }),
  mqpacker,
  scopeCss,
  cssNano
] : [
  sass({ functions: sassFunctions(assetConfig), indentWidth: 2, importer: [sassGlob] }),
  autoprefixer({ overrideBrowserslist: ['> 0%'] }),
  sorter({
    order: 'smacss',
    keepOverrides: true
  }),
  mqpacker,
  scopeCss
]

const postcssOptions = {
  syntax: postcssScss
}

//------------------------------------------------------
// Javascripts Settings
// Javascripts 設定
//------------------------------------------------------

// Webpack Entries 設定
const defaultEntries = {}

// WEBPACK_ENTRIES が false のときの entry 一覧（ソート済み）。
// entry を渡さないと webpack-stream が gulp.src のストリーム到着順をそのまま
// エントリ順にするが、この順序はビルド毎に変わるため app.js の中身が毎回変化する。
// ここで明示的にソートした一覧を渡して出力を決定的にする。
const defaultEntryList = globSync(paths.javascripts.main.src)
  .sort()
  .map((file) => path.resolve(file))

if(webConfig.WEBPACK_ENTRIES) {
  globSync('**/*.js', {
    ignore: '**/_*.js',
    cwd: paths.javascripts.main.entries
  }).sort().map((key) => {
    defaultEntries[key] = path.resolve(paths.javascripts.main.entries, key)
  })
}

// Webpack Default 設定
const webpackDefault = merge(webpackConfig, {
  entry: webConfig.WEBPACK_ENTRIES ? defaultEntries : defaultEntryList,
  output: {
    filename: webConfig.WEBPACK_ENTRIES ? '[name]' : paths.javascripts.concat,
    sourceMapFilename: isProduction ? undefined : 'app.map'
  }
})

//------------------------------------------------------
// BrowserSync Settings
// BrowserSync 設定
//------------------------------------------------------

const browserSyncConfig = {
  server: {
    https: webConfig.HTTPS_SERVER,
    baseDir: rootDir.htdocs,
    // NIJ サイトは SSI 禁止のため、ローカルサーバーでも SSI を処理しない
    // middleware: [
    //   ssi({
    //     baseDir: path.join(`${rootDir.htdocs}`),
    //     ext: '.html'
    //   })
    // ]
  },
  reloadDelay: 120,
  online: true,
  notify: false,
  ghostMode: false,
  logPrefix: 'Local Web Server',
  logFileChanges: false,
  startPath: webConfig.CURRENT_DIR
}

const browserSyncCallbacks = (err, bs) => {
  // サーバー URL 取得
  const baseURL = bs.getOption('urls')
  const safeParse = value => {
    try {
      return typeof value === 'string' && value ? new URL(value) : null
    } catch (error) {
      return null
    }
  }
  const localURL = safeParse(baseURL.get('local', false))
  const externalURL = safeParse(baseURL.get('external', false)) || localURL

  // API サーバー起動のログ出力
  if (webConfig.LOCAL_SERVER.API) {
    console.log(`[${colors.green('API Mock Server')}] ${typeface.bold('Access URLs: ')}`)
    console.log(` ${typeface.strong('---------------------------------------')}`)
    console.log(`       Local: ${colors.magenta(`${localURL.protocol}//${localURL.hostname}:${paths.modules.api.port}${paths.modules.api.dest}/db`)}`)
    console.log(`    External: ${colors.magenta(`${externalURL.protocol}//${externalURL.hostname}:${paths.modules.api.port}${paths.modules.api.dest}/db`)}`)
    console.log(` ${typeface.strong('---------------------------------------')}`)
    console.log(`[${colors.green('API Mock Server')}] Serving files from: ${colors.magenta(`${rootDir.src}${paths.modules.api.dest}`)}`)
  }

  // Git サーバー起動＆ログ出力
  if (webConfig.LOCAL_SERVER.GIT) {
    const repos = new gitServer(path.resolve(__dirname, paths.modules.git.src), {
      autoCreate: true
    })
    const port = process.env.PORT || paths.modules.git.port
    repos.on('push', push => {
      console.log(`[${colors.yellow('Node Git Server')}] PUSH: ${colors.magenta(`${push.repo} / ${push.commit} ( ${push.branch} )`)}`)
      push.accept()
    })
    repos.on('fetch', fetch => {
      console.log(`[${colors.yellow('Node Git Server')}] FETCH: ${colors.magenta(`${fetch.repo} / ${fetch.commit}`)}`)
      fetch.accept()
    })
    repos.listen(port, () => {
      console.log(`[${colors.yellow('Node Git Server')}] ${typeface.bold('Repository Base URL: ')}`)
      console.log(` ${typeface.strong('---------------------------------------')}`)
      console.log(`       Local: ${colors.magenta(`${localURL.protocol}//${localURL.hostname}:${port}/develop`)}`)
      console.log(`    External: ${colors.magenta(`${externalURL.protocol}//${externalURL.hostname}:${port}/develop`)}`)
      console.log(` ${typeface.strong('---------------------------------------')}`)
      console.log(`[${colors.yellow('Node Git Server')}] Serving files from: ${colors.magenta(`${paths.modules.git.src}`)}`)
    })
  }
}

//------------------------------------------------------
// APIServer Settings
// APIServer 設定
//------------------------------------------------------

const apiServerConfig = {
  port: paths.modules.api.port,
  baseUrl: paths.modules.api.dest,
  static: paths.modules.api.src,
  verbosity: {
    level: 'error',
    urlTracing: false
  }
}

//------------------------------------------------------
// Plumber Settings
// Plumber でエラーが出た時に止めないようにする
//------------------------------------------------------

const plumberConfig = function(error) {
  console.log(error)
  this.emit('end')
}

//------------------------------------------------------
// Common Build Settings
// 共通ビルド設定
//------------------------------------------------------

// import settings
const importData = done => {
  const jsonData = parse(readFileSync(paths.modules.import.json).toString());
  if(jsonData) {
    let jsonDataPath;
    jsonData.forEach((page, i) => {
      if (page.TYPE === 'dir') {
        jsonDataPath = `${paths.modules.import.src}/${page.DATA}/**/*`
      } else {
        jsonDataPath = `${paths.modules.import.src}/${page.DATA}`
      }
      return src(jsonDataPath, { allowEmpty: true, encoding: false })
      .pipe(plumber(plumberConfig))
      .pipe(changed(page.OUTPUT, { hasChanged: compareContents }))
      .pipe(dest(`${rootDir.htdocs}/${page.OUTPUT}`))
    });
  }
  return done();
}

// library settings
const libraryCopy = () => {
  return src(paths.common.libraryCopy.lib)
  .pipe(plumber(plumberConfig))
  .pipe(changed(paths.common.libraryCopy.dest))
  .pipe(toCRLF())
  .pipe(dest(paths.common.libraryCopy.dest))
}

//------------------------------------------------------
// Build Settings
// ビルド設定
//------------------------------------------------------

// Templates Settings
const templates = () => {
  return src(paths.templates.src)
  .pipe(plumber(plumberConfig))
  .pipe(handlebars(handlebarsConfig))
  .pipe(gulpIf(isProduction, htmlBeautify()))
  .pipe(toCRLF())
  .pipe(dest(paths.templates.dest))
  .pipe(bs.stream())
}

// Stylesheets Settings
const stylesheets = () => {
  return src(paths.stylesheets.main.src, isProduction ? undefined : { sourcemaps: true })
  .pipe(plumber(plumberConfig))
  .pipe(postcss(postcssConfig, postcssOptions))
  .pipe(concat(paths.stylesheets.concat))
  .pipe(gulpIf(isProduction, header(commentsCss, { pkg: webConfig, filename: paths.stylesheets.concat })))
  .pipe(toCRLF())
  .pipe(dest(paths.stylesheets.main.dest, isProduction ? undefined : { sourcemaps: true }))
  .pipe(bs.stream())
}

// Javascripts Settings
const javascripts = () => {
  return src(paths.javascripts.main.src)
  .pipe(plumber(plumberConfig))
  .pipe(webpackStream(webpackDefault, webpack))
  .pipe(toCRLF())
  .pipe(dest(paths.javascripts.main.dest))
  .pipe(bs.stream())
}

// Images Settings
const images = () => {
  return src(paths.images.main.src, { encoding: false })
  .pipe(plumber(plumberConfig))
  .pipe(changed(paths.images.main.dest, { hasChanged: compareContents }))
  .pipe(dest(paths.images.main.dest))
}

// Purge CSS
const purgeCSSMain = () => {
  return src(paths.stylesheets.purge.main.src)
  .pipe(
    purgecss({
      content: [paths.stylesheets.purge.main.dest]
    })
  )
  .pipe(concat('app.purge.css'))
  .pipe(dest(paths.stylesheets.main.dest))
}

//------------------------------------------------------
// Local & API & Git server Settings
// ローカル & API & Git サーバー設定
//------------------------------------------------------

// browserSync init
const browserSyncInit = () => bs.init(null, browserSyncConfig, browserSyncCallbacks)

// apiServer init
let apiServer
const apiServerInit = () => apiServer = jsonServer.create(apiServerConfig)

// watch directory
const apiDirectory = () => src(paths.modules.api.watch).pipe(apiServer.pipe())

//------------------------------------------------------
// Other Settings
// その他設定
//------------------------------------------------------

// remove directory
const removeDirectory = done => deleteAsync([ rootDir.htdocs ], done);

// remove git directory
const removeGit = done => deleteAsync([ `${rootDir.git}`, `${rootDir.src}/.git` ], done);

// Git Repository
const repositoryCopy = () => {
  return src(paths.modules.git.repository.src)
  .pipe(plumber(plumberConfig))
  .pipe(dest(paths.modules.git.repository.dest))
}

// Git Repository ( hidden )
const repositoryHiddenCopy = () => {
  return src(paths.modules.git.hidden.src)
  .pipe(plumber(plumberConfig))
  .pipe(dest(paths.modules.git.hidden.dest))
}

//------------------------------------------------------
// Monitoring Task
// 監視タスク
//------------------------------------------------------

// watch templates
const watchTemplates = () => watch(paths.templates.watch, templates)

// watch stylesheets
const watchStylesheets = () => watch(paths.stylesheets.main.watch, stylesheets)

// watch javascripts
const watchJavascripts = () => watch(paths.javascripts.main.watch, javascripts)

// watch images
const watchImages = () => watch(paths.images.main.watch, images)

// watch api
const watchAPI = () => watch(paths.modules.api.watch, apiDirectory)

//------------------------------------------------------
// Declaring Each Task
// 各タスクの宣言
//------------------------------------------------------

// task setting
let buildTask, setupTask, taskDefault
// ビルドの最初に出力先（htdocs）を空にする。src に無いファイル（作業用の HTML、消した画像、昔のディレクトリなど）が
// 出力先に残って、そのまま納品されないようにするため（2026年12月）。.htaccess も importData で毎回作りなおされる
if(webConfig.PURGE_CSS) {
  buildTask = series(removeDirectory, importData, libraryCopy, templates, stylesheets, javascripts, images, purgeCSSMain)
} else {
  buildTask = series(removeDirectory, importData, libraryCopy, templates, stylesheets, javascripts, images)
}
const watchTask = parallel(browserSyncInit, watchTemplates, watchStylesheets, watchJavascripts, watchImages)

// clean task
const clean = series(removeDirectory)
// clean git task
const cleanGit = series(removeGit)
// imports task
const imports = series(importData)
// purgecss task
const purgeCSSMainTask = series(purgeCSSMain)

// setup task
if(webConfig.LOCAL_SERVER.GIT) {
  setupTask = parallel(repositoryCopy, repositoryHiddenCopy, buildTask)
} else {
  setupTask = buildTask
}

// default task
// 監視は変更したファイルしか書き直さないので、直前に stg / prod でビルドしていると、その中身のまま表示されてしまう。
// 起動時に、今の環境（yarn start は --env なし ＝ 開発）で1回ビルドしてから監視を始める
if (webConfig.LOCAL_SERVER.API) {
  taskDefault = series(buildTask, parallel(watchTask, apiServerInit, apiDirectory, watchAPI))
} else {
  taskDefault = series(buildTask, watchTask)
}

export {
  taskDefault as default,
  buildTask as build,
  clean,
  cleanGit,
  imports as import,
  purgeCSSMainTask as purgeCSS,
  setupTask as setup
}
