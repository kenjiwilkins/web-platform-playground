const log = document.getElementById('log');
const support = document.getElementById('support');
const slot = document.getElementById('slot');
const tpl = document.getElementById('tpl');
let count = 0;

function print(msg) {
  console.log(msg);
  log.textContent += msg + '\n';
}
const who = () => {
  const a = document.activeElement;
  return a === document.body ? 'body（どこにもフォーカスなし）' : '#' + (a.id || a.tagName);
};

support.textContent =
  'autofocus' in document.createElement('input')
    ? '対応: autofocus プロパティがあります'
    : '未対応: autofocus プロパティがありません';

document.getElementById('open').addEventListener('click', () => {
  count++;
  slot.replaceChildren(tpl.content.cloneNode(true));
  print(count + ' 回目: フォームを追加');
  print('  追加の直後: ' + who());
  requestAnimationFrame(() =>
    requestAnimationFrame(() => print('  描画のあと: ' + who()))
  );
  setTimeout(() => print('  500ms 後: ' + who()), 500);
});
