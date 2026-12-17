const $ = id => document.getElementById(id);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
let expr = '', ans = 0, degrees = true, done = false, history = load('calc-history', []);

function evaluate(text) {
  const t = text.match(/\d*\.?\d+\.?|asin|acos|atan|sin|cos|tan|log|ln|Ans|mod|\S/g) || [];
  let i = 0;
  const eat = x => t[i] === x && ++i;
  const fail = () => { throw Error('Check the expression'); };
  const rad = x => degrees ? x * Math.PI / 180 : x;
  const unrad = x => degrees ? x * 180 / Math.PI : x;
  const zero = x => Math.abs(x) < 1e-12 ? 0 : x;
  const fn = {
    sin: x => zero(Math.sin(rad(x))), cos: x => zero(Math.cos(rad(x))),
    tan: x => zero(Math.cos(rad(x))) ? zero(Math.tan(rad(x))) : NaN,
    asin: x => unrad(Math.asin(x)), acos: x => unrad(Math.acos(x)), atan: x => unrad(Math.atan(x)),
    ln: Math.log, log: Math.log10, '√': Math.sqrt, '∛': Math.cbrt
  };
  function sum() {
    let v = term();
    for (;;) { if (eat('+')) v += term(); else if (eat('−')) v -= term(); else return v; }
  }
  function term() {
    let v = unary();
    for (;;) {
      if (eat('×')) v *= unary();
      else if (eat('÷')) v /= unary();
      else if (eat('mod')) v %= unary();
      else if (t[i] && (t[i] in fn || ['(', 'π', 'e', 'Ans'].includes(t[i]))) v *= unary();
      else return v;
    }
  }
  function unary() { return eat('−') ? -unary() : power(); }
  function power() { const v = postfix(); return eat('^') ? v ** unary() : v; }
  function postfix() {
    let v = atom();
    for (;;) { if (eat('!')) v = factorial(v); else if (eat('%')) v /= 100; else return v; }
  }
  function group() { const v = sum(); if (!eat(')') && i < t.length) fail(); return v; }
  function atom() {
    const x = t[i++];
    if (x === '(') return group();
    if (x in fn) return eat('(') ? fn[x](group()) : fail();
    if (x === 'π') return Math.PI;
    if (x === 'e') return Math.E;
    if (x === 'Ans') return ans;
    return /^[\d.]+$/.test(x) && !isNaN(x) ? Number(x) : fail();
  }
  function factorial(n) {
    if (n < 0 || n > 170 || !Number.isInteger(n)) fail();
    let r = 1; for (let k = 2; k <= n; k++) r *= k; return r;
  }
  const v = sum();
  if (i < t.length) fail();
  if (!Number.isFinite(v)) throw Error('Not defined');
  return v;
}
const format = v => String(Number(v.toPrecision(12)));
const replay = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };

function show() {
  $('expr').textContent = expr || '0';
  try { $('out').textContent = expr ? format(evaluate(expr)) : ''; } catch { $('out').textContent = ''; }
}
function press(k) {
  if (k === 'AC') expr = '';
  else if (k === '⌫') expr = expr.replace(/(asin\(|acos\(|atan\(|sin\(|cos\(|tan\(|log\(|ln\(|√\(|∛\(|Ans|mod|.)$/, '');
  else if (k === '=') return solve();
  else {
    if (done) expr = /^([+−×÷^!%]|mod|\^2)/.test(k) ? 'Ans' : '';
    expr += k;
  }
  done = false;
  show();
}
function solve() {
  if (!expr) return;
  try {
    const v = evaluate(expr), r = format(v);
    history = [{ e: expr.replaceAll('Ans', format(ans)), r }, ...history].slice(0, 30);
    ans = v; done = true;
    save('calc-history', history);
    $('expr').textContent = expr + ' =';
    $('out').textContent = r;
    replay($('out'), 'pop');
  } catch (err) {
    $('out').textContent = err.message;
    replay(document.querySelector('.screen'), 'shake');
  }
}

function key(box, label, value = label) {
  const b = document.createElement('button');
  b.textContent = label;
  if ('÷×−+'.includes(label)) b.className = 'op';
  if (label === '=') b.className = 'eq';
  b.onclick = () => press(value);
  $(box).append(b);
}
['AC', '⌫', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', 'Ans', '0', '.', '='].forEach(k => key('keys', k));
[['sin', 'sin('], ['cos', 'cos('], ['tan', 'tan('], ['(', '('], [')', ')'],
 ['sin⁻¹', 'asin('], ['cos⁻¹', 'acos('], ['tan⁻¹', 'atan('], ['x²', '^2'], ['xʸ', '^'],
 ['ln', 'ln('], ['log', 'log('], ['√', '√('], ['∛', '∛('], ['n!', '!'],
 ['π', 'π'], ['e', 'e'], ['mod', 'mod']].forEach(([l, v]) => key('scikeys', l, v));

addEventListener('keydown', e => {
  if ($('calc').hidden || e.ctrlKey || e.metaKey) return;
  const map = { '*': '×', '/': '÷', '-': '−', Enter: '=', '=': '=', Backspace: '⌫', Escape: 'AC' };
  const k = map[e.key] || (/^[\d.+()^!%]$/.test(e.key) && e.key);
  if (k) { e.preventDefault(); press(k); }
});

function drawHistory() {
  $('list').innerHTML = history.length ? '' : '<li>No calculations yet. Press = to save one here.</li>';
  history.forEach(h => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.textContent = `${h.e} = ${h.r}`;
    b.onclick = () => { expr = h.e; done = false; show(); open('calc'); };
    li.append(b); $('list').append(li);
  });
}
function open(tab) {
  ['calc', 'conv', 'hist'].forEach(id => $(id).hidden = id !== tab);
  document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  if (tab === 'hist') drawHistory();
}
document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => open(b.dataset.tab));
$('wipe').onclick = () => { history = []; save('calc-history', history); drawHistory(); };
$('sci').onclick = () => $('sci').classList.toggle('on', $('scikeys').classList.toggle('open'));
$('deg').onclick = () => { degrees = !degrees; $('deg').textContent = degrees ? 'DEG' : 'RAD'; if (!done) show(); };
$('copy').onclick = () => navigator.clipboard?.writeText($('out').textContent)
  .then(() => { $('copy').textContent = 'Copied'; setTimeout(() => $('copy').textContent = 'Copy', 1200); });

const themes = [['#7c5cff', '#ff4fa3', '#2ee6d6', '#0d0b26'], ['#ff7a18', '#ff2d6f', '#ffd23f', '#210a16'], ['#00b894', '#0984e3', '#a3ff5c', '#04141c']];
let theme = load('calc-theme', 0);
const paint = () => ['a', 'b', 'c', 'bg'].forEach((n, i) => document.documentElement.style.setProperty('--' + n, themes[theme][i]));
$('theme').onclick = () => { theme = (theme + 1) % themes.length; save('calc-theme', theme); paint(); };
paint();

const units = {
  Length: { Metre: 1, Kilometre: 1000, Centimetre: .01, Mile: 1609.344, Foot: .3048, Inch: .0254 },
  Weight: { Kilogram: 1, Gram: .001, Pound: .45359237, Ounce: .028349523125 },
  Area: { 'Square metre': 1, 'Square foot': .09290304, Acre: 4046.8564224, Hectare: 10000 },
  Data: { MB: 1, KB: 1 / 1024, GB: 1024, TB: 1048576 },
  Temperature: { Celsius: 1, Fahrenheit: 1, Kelvin: 1 }
};
const options = (el, list) => el.innerHTML = list.map(x => `<option>${x}</option>`).join('');
function convert() {
  const c = $('cat').value, f = $('from').value, to = $('to').value;
  if ($('val').value === '') return $('converted').textContent = '';
  let v = Number($('val').value);
  if (c === 'Temperature') {
    v = f === 'Fahrenheit' ? (v - 32) * 5 / 9 : f === 'Kelvin' ? v - 273.15 : v;
    v = to === 'Fahrenheit' ? v * 9 / 5 + 32 : to === 'Kelvin' ? v + 273.15 : v;
  } else v = v * units[c][f] / units[c][to];
  $('converted').textContent = `${format(v)} ${to}`;
}
function fill() {
  const list = Object.keys(units[$('cat').value]);
  options($('from'), list); options($('to'), list);
  $('to').selectedIndex = 1;
  convert();
}
options($('cat'), Object.keys(units));
$('cat').onchange = fill;
$('val').oninput = $('from').onchange = $('to').onchange = convert;
fill();
