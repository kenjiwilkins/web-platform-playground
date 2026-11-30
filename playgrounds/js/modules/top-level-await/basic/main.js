// この main.js は type="module" で実行されるので、関数の外で await を書ける
let loaded = false;
addEventListener('load', () => { loaded = true; });

await 0;
window.topLevelAwaitRan = true;
document.getElementById('support').textContent = '対応: main.js の top-level await が動きました';

const log = document.getElementById('log');
function print(msg) {
  console.log(msg);
  log.textContent += msg + '\n';
}

// 実験用のモジュールを文字列から作る。共通の道具は globalThis に置く
globalThis.print = print;
globalThis.sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mod = (code) => URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
const elapsed = (start) => `${Math.round(performance.now() - start)}ms`;

print('--- 1. import した側は待つ。兄弟のモジュールは待たない');
const slow = mod(`
  print('slow: 開始');
  await sleep(300);
  print('slow: 終了');
`);
const sync = mod(`print('sync: 実行');`);
await import(mod(`
  import '${slow}';
  import '${sync}';
  print('親: 実行（import は slow → sync の順）');
`));

print('--- 2. 兄弟どうしの await は並行して待つ（300ms + 300ms）');
const a = mod(`await sleep(300);`);
const b = mod(`await sleep(300); /* b */`);
let start = performance.now();
await import(mod(`import '${a}'; import '${b}';`));
print(`2 つの import: ${elapsed(start)}`);

print('--- 3. 同じファイルの中の await は直列');
start = performance.now();
await import(mod(`await sleep(300); await sleep(300);`));
print(`await 2 回: ${elapsed(start)}`);

print('--- 4. 評価中に 2 回 import しても、実行は 1 回');
const once = mod(`print('once: 実行'); await sleep(100); export const value = Math.random();`);
const [first, second] = await Promise.all([import(once), import(once)]);
print(`同じ値: ${first.value === second.value}`);

print('--- 5. await が reject すると、import した側は実行されない');
const broken = mod(`print('broken: 実行'); await Promise.reject(new Error('失敗'));`);
const parent = mod(`import '${broken}'; print('親: 実行');`);
for (const label of ['1 回目', '2 回目']) {
  try {
    await import(parent);
    print(`${label}: 成功`);
  } catch (error) {
    print(`${label}: import が失敗 "${error.message}"`);
  }
}

print('--- 6. 解決しない await は、import した側を待たせ続ける');
const never = mod(`await new Promise(() => {});`);
const waiting = mod(`import '${never}'; print('親: 実行');`);
const result = await Promise.race([
  import(waiting).then(() => 'import 完了'),
  sleep(500).then(() => '500ms たっても完了しない（エラーも出ない）'),
]);
print(result);

print('--- 7. モジュールでない文脈では書けない');
try {
  eval('await 1');
  print('eval: 実行できた');
} catch (error) {
  print(`eval('await 1'): ${error.name}`);
}

print('--- 8. ページの load は待ってくれる？');
print(`main.js がここまで待つ間に load は発火した: ${loaded}`);
