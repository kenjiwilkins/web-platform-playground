## 試したこと

値はアプリ内ブラウザ（Chromium 系）で測った。幅は `offsetWidth`（border の外側まで）。

1. **同じ `width: 200px; padding: 20px; border: 10px`**
   - `content-box`（初期値）は幅 **260px**、`border-box` は幅 **200px**。
   - `getComputedStyle().width` は**どちらも `200px`**。描画される大きさは、この値だけでは分からない。
2. **幅 50% を 2 つ並べる**（親 300px、子に `padding: 8px; border: 2px`）
   - `content-box` は 1 つ 170px になり、折り返して縦に並んだ。`border-box` は 150px で横に並んだ。
3. **フォーム部品の初期値**（`width: 200px` を指定）
   - `border-box`: `input[type=search]`、`input[type=submit]`、`button`、`select`（どれも 200px）。
   - `content-box`: `input[type=text]`（208px）、`textarea`（206px）。
4. **継承**
   - 親が `border-box` でも、子は `content-box`。`width: 100px` の子は 124px になった。
5. **padding と border が `width` より大きい**（`border-box` で `width: 20px; padding: 20px; border: 5px`）
   - 20px には縮まず、**50 x 50px**（padding + border）になった。内容の領域が 0 で止まる。
6. **`max-width: 150px`**
   - `content-box` は 200px（150 + padding 40 + border 10）、`border-box` は 150px。
7. `CSS.supports('box-sizing', 'padding-box')` は `false`。

## ハマりどころ

- `border-box` が含むのは padding と border まで。margin は含まない。
- `box-sizing` は継承されない。ページ全体を `border-box` にしたいなら、`*, *::before, *::after` のように全要素に指定する。
- フォーム部品は初期値がそろっていない。同じ `width` でも、テキスト入力と `button` で幅がずれる。
- `max-width` / `min-width` も `box-sizing` と同じ基準になる。`content-box` のままだと、`max-width` を超えて見える。

## アクセシビリティの注意

- **高さを固定すると、文字を大きくしたときにはみ出す。`border-box` では内容に使える高さがさらに小さい。**
  `height: 48px; padding: 12px; border: 2px` で `font-size` を 2 倍にすると、`border-box` の箱は
  `scrollHeight` 60 / `clientHeight` 44 になりはみ出した。`content-box` の箱（描画される高さ 76px）は収まった。
  文字の入る箱は、`height` ではなく `min-height` にするのが無難（`min-height` の挙動は、この Playground では試していない）。
- 未確認: ブラウザの文字サイズ設定やズームでの崩れ方（試したのは CSS の `font-size` の変更だけ）、Firefox / Safari でのフォーム部品の初期値と実測値。
