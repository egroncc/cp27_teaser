import { readFileSync } from 'node:fs'
import path from 'path'
import { globSync, hasMagic } from 'glob'

// glob v9 以降はコールバック形式が廃止され、第 3 引数の関数は黙って無視される。
// 以前の書き方（glob(base, opts, cb)）では done() が呼ばれず、SCSS 側で
// @import 'components/**/*' のような glob パターンが永久に解決できなかった。
//
// - globSync を使って同期的に done() を呼ぶ
// - 結果は sort する（glob v9 以降は並び順が保証されないため。
//   ここは partial を連結して 1 枚の CSS にする箇所なので、順序が変わると
//   カスケードが変わってビルド毎に CSS が変化してしまう）
// - Windows ではパターン内のバックスラッシュがエスケープ扱いになるので
//   スラッシュへ正規化してから glob に渡す
export default (url, parent, done) => {
  const base = path.join(path.dirname(parent), url).replace(/\\/g, '/')
  if (hasMagic(base)) {
    const files = globSync(base, { nodir: true }).sort()
    const contents = files.map(cur => readFileSync(cur, 'utf8'))
    done({ contents: contents.join('\n') })
  } else {
    done({ file: url })
  }
}
