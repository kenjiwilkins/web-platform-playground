await 0;
window.topLevelAwaitRan = true;
document.getElementById('support').textContent = '対応: main.js の top-level await が動きました';

const log = document.getElementById('log');
function print(msg) {
  console.log(msg);
  log.textContent += msg + '\n';
}
globalThis.print = print;

// 実際のアプリでは別ファイルにするモジュールを、ここでは文字列から作る
const mod = (code) => URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));

// ---- 言語ファイル ----
const messages = {
  ja: mod(`print('ja.js を実行'); export default { hello: 'こんにちは' };`),
  en: mod(`print('en.js を実行'); export default { hello: 'Hello' };`),
  fr: mod(`print('fr.js を実行'); export default { hello: 'Bonjour' };`),
};

// 言語を選ぶモジュール（i18n.js にあたる）。使う側は、選び終わった値を import するだけ
const i18n = (language, available = messages) => mod(`
  const files = ${JSON.stringify(available)};
  const lang = '${language}'.split('-')[0];
  export const selected = lang in files ? lang : 'en';
  export const t = (await import(files[selected])).default;
`);

// ---- 画面: 言語の選択と、読み込み中の表示 ----
// 読み込み中が見えるように、画面用の言語ファイルは 1 秒かけて読み込まれることにする
const slowFile = (hello) => mod(`
  await new Promise((resolve) => setTimeout(resolve, 1000));
  export default { hello: '${hello}' };
`);
const uiMessages = {
  ja: slowFile('こんにちは'),
  en: slowFile('Hello'),
  fr: slowFile('Bonjour'),
};

const select = document.getElementById('lang');
const statusLine = document.getElementById('status');
const statusText = document.getElementById('status-text');
const greeting = document.getElementById('greeting');
let latest = 0;

async function show(language) {
  const request = ++latest;
  const start = performance.now();
  statusLine.classList.add('busy');
  statusText.textContent = '読み込み中…';
  greeting.classList.add('stale');

  let selected, t;
  try {
    ({ selected, t } = await import(i18n(language, uiMessages)));
  } catch (error) {
    if (request !== latest) return;
    // 失敗を受け止めないと、読み込み中の表示のまま止まる
    statusLine.classList.remove('busy');
    statusText.textContent = `読み込みに失敗しました: ${error.message}`;
    return;
  }
  // 読み込み中に別の言語が選ばれていたら、古い結果は捨てる
  if (request !== latest) return;

  greeting.textContent = t.hello;
  greeting.lang = selected;
  greeting.classList.remove('stale');
  statusLine.classList.remove('busy');
  const note = selected === language.split('-')[0] ? '' : `（${language} はないので ${selected}）`;
  statusText.textContent = `${selected}.js を読み込みました${note}`;
  print(`画面: ${language} → ${selected}.js（${Math.round(performance.now() - start)}ms）`);
}

// 最初の言語はブラウザの設定で選ぶ。ここも top-level await
await show(navigator.language);
const initial = navigator.language.split('-')[0];
select.value = [...select.options].some((o) => o.value === initial) ? initial : 'en';
select.disabled = false;
// ユーザー操作のたびに選び直すので、ここからは関数の中で import() する
select.addEventListener('change', () => show(select.value));

// ---- ここから下は console で確かめる実験 ----
print('--- 1. ブラウザの言語で選ぶ');
const app = await import(mod(`
  import { selected, t } from '${i18n(navigator.language)}';
  export const result = { selected, hello: t.hello };
`));
print(`navigator.language = ${navigator.language} → ${app.result.selected}.js: ${app.result.hello}`);

print('--- 2. ほかの言語だった場合');
for (const language of ['ja-JP', 'fr-FR', 'de-DE']) {
  const { selected, t } = await import(i18n(language));
  print(`${language} → ${selected}.js: ${t.hello}`);
}

// ---- 未対応のときだけ代わりを読み込む ----
print('--- 3. 機能がないときだけ、代わりを読み込む');
const fallback = mod(`
  print('代わりのモジュールを実行');
  export const sum = (values) => values.reduce((a, b) => a + b, 0);
`);
const sumModule = (hasNative) => mod(`
  export const source = ${hasNative} ? 'Math.sumPrecise' : '代わりの実装';
  export const sum = ${hasNative}
    ? (values) => Math.sumPrecise(values)
    : (await import('${fallback}')).sum;
`);
const numbers = [1e20, 0.1, -1e20];
const supported = typeof Math.sumPrecise === 'function';
print(`このブラウザの Math.sumPrecise: ${supported ? 'あり' : 'なし'}`);
const cases = supported
  ? [['このブラウザ', true], ['ない場合を再現', false]]
  : [['このブラウザ', false]];
for (const [label, hasNative] of cases) {
  const { source, sum } = await import(sumModule(hasNative));
  print(`${label}: ${source} → sum([1e20, 0.1, -1e20]) = ${sum(numbers)}`);
}

// ---- 読み込みに失敗したら代わりを使う ----
print('--- 4. 読み込みに失敗したら、代わりを使う');
const primary = mod(`throw new Error('primary は使えない');`);
const backup = mod(`export const name = 'backup';`);
const loader = mod(`
  const lib = await import('${primary}').catch((error) => {
    print('失敗: ' + error.message);
    return import('${backup}');
  });
  export const name = lib.name;
`);
print(`使われたモジュール: ${(await import(loader)).name}`);
