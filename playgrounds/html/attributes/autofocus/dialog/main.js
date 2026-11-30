const log = document.getElementById('log');
const support = document.getElementById('support');
function print(msg) {
  console.log(msg);
  log.textContent += msg + '\n';
}
const who = () => {
  const a = document.activeElement;
  return a === document.body ? 'body' : '#' + (a.id || a.tagName);
};

support.textContent =
  typeof HTMLDialogElement === 'function' && 'autofocus' in document.createElement('input')
    ? '対応: <dialog> と autofocus が使えます'
    : '未対応: <dialog> または autofocus が使えません';

const cases = [
  ['open-none', 'd-none', 'autofocus なし', 'showModal'],
  ['open-input', 'd-input', '入力欄に autofocus', 'showModal'],
  ['open-cancel', 'd-cancel', 'キャンセルに autofocus', 'showModal'],
  ['open-show', 'd-show', 'show()', 'show'],
];

for (const [btnId, dlgId, label, method] of cases) {
  const btn = document.getElementById(btnId);
  const dlg = document.getElementById(dlgId);
  btn.addEventListener('click', () => {
    dlg[method]();
    print(label + ': ' + method + '() の直後の activeElement=' + who());
  });
  dlg.addEventListener('close', () => {
    print(label + ': 閉じたあとの activeElement=' + who() + '（returnValue=' + JSON.stringify(dlg.returnValue) + '）');
  });
}
