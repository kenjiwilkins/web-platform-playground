const log = document.getElementById('log');
const support = document.getElementById('support');
function print(msg) {
  console.log(msg);
  log.textContent += msg + '\n';
}
support.textContent = CSS.supports('box-sizing', 'border-box')
  ? '対応: box-sizing: border-box が使えます'
  : '未対応: box-sizing は使えません';

const $ = (id) => document.getElementById(id);
const size = (el) => {
  const r = el.getBoundingClientRect();
  return `${Math.round(r.width)} x ${Math.round(r.height)}`;
};

print('--- 1. 描画される大きさ（border の外側まで）');
for (const id of ['content', 'border']) {
  const el = $(id);
  print(`${id}-box: ${size(el)} / getComputedStyle().width = ${getComputedStyle(el).width} / offsetWidth = ${el.offsetWidth}`);
}

print('--- 2. 50% + 50%（親 300px）');
for (const id of ['row-content', 'row-border']) {
  const [a, b] = $(id).children;
  print(`${id}: 子の幅 ${a.offsetWidth}px、${a.offsetTop === b.offsetTop ? '横に並ぶ' : '折り返して縦に並ぶ'}`);
}

print('--- 3. フォーム部品（width: 200px）');
for (const el of $('controls').children) {
  const name = el.type && el.localName === 'input' ? `input[type=${el.type}]` : el.localName;
  print(`${name}: box-sizing = ${getComputedStyle(el).boxSizing}, 描画される幅 = ${el.offsetWidth}px`);
}

print('--- 4. 継承');
print(`子の box-sizing = ${getComputedStyle($('child')).boxSizing}, 幅 = ${$('child').offsetWidth}px`);

print('--- 5. width: 20px, padding: 20px, border: 5px（border-box）');
print(`描画される大きさ = ${size($('tiny'))}`);

print('--- 6. max-width: 150px');
for (const id of ['max-content', 'max-border']) print(`${id}: 幅 ${$(id).offsetWidth}px`);

print('--- padding-box という値');
print(`CSS.supports('box-sizing', 'padding-box') = ${CSS.supports('box-sizing', 'padding-box')}`);

function measureFixed(label) {
  for (const id of ['fix-content', 'fix-border']) {
    const el = $(id);
    const over = el.scrollHeight > el.clientHeight;
    print(`${label} ${id}: 高さ ${el.offsetHeight}px、scrollHeight ${el.scrollHeight} / clientHeight ${el.clientHeight}${over ? '（はみ出す）' : ''}`);
  }
}
print('--- 7. 高さ固定');
measureFixed('通常');
$('enlarge').addEventListener('click', () => {
  for (const id of ['fix-content', 'fix-border']) $(id).classList.toggle('large');
  measureFixed($('fix-border').classList.contains('large') ? '2 倍' : '通常');
});
