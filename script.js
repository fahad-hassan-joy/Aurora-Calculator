'use strict';
const $ = id => document.getElementById(id);
const load = (k,d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k,v) => { try { localStorage.setItem(k,JSON.stringify(v)); } catch {} };
let expr='', ans=0, degrees=true, done=false, history=load('aurora-history',[]), memory=Number(load('aurora-memory',0)), precision=Number(load('aurora-precision',12)), grouping=load('aurora-grouping',true);

function tokenize(s){
  const re=/\d+(?:\.\d*)?(?:e[+-]?\d+)?|\.\d+(?:e[+-]?\d+)?|asin|acos|atan|sin|cos|tan|log|ln|Ans|mod|π|√|∛|[()+\-−×÷*/^!%]|[a-zA-Z]+/gy;
  const out=[]; let p=0;
  while(p<s.length){if(/\s/.test(s[p])){p++;continue;} re.lastIndex=p; const m=re.exec(s); if(!m) throw Error('Invalid character'); out.push(m[0]); p=re.lastIndex;}
  return out;
}
function evaluate(source){
 const t=tokenize(source), fn={
  sin:x=>Math.sin(rad(x)),cos:x=>Math.cos(rad(x)),tan:x=>Math.abs(Math.cos(rad(x)))<1e-12?NaN:Math.tan(rad(x)),
  asin:x=>unrad(Math.asin(x)),acos:x=>unrad(Math.acos(x)),atan:x=>unrad(Math.atan(x)),
  ln:Math.log,log:Math.log10,'√':Math.sqrt,'∛':Math.cbrt,abs:Math.abs, floor:Math.floor,ceil:Math.ceil
 };
 let i=0; const eat=x=>t[i]===x?(i++,true):false, fail=()=>{throw Error('Check the expression');};
 const rad=x=>degrees?x*Math.PI/180:x, unrad=x=>degrees?x*180/Math.PI:x;
 const factorial=n=>{if(n<0||n>170||!Number.isInteger(n))fail();let r=1;for(let j=2;j<=n;j++)r*=j;return r;};
 function sum(){let v=term();for(;;){if(eat('+'))v+=term();else if(eat('−')||eat('-'))v-=term();else return v;}}
 function term(){let v=unary();for(;;){if(eat('×')||eat('*'))v*=unary();else if(eat('÷')||eat('/'))v/=unary();else if(eat('mod'))v%=unary();else if(t[i]&&(t[i] in fn||['(','π','e','Ans'].includes(t[i])))v*=unary();else return v;}}
 function unary(){if(eat('−')||eat('-'))return -unary();if(eat('+'))return unary();return power();}
 function power(){let v=postfix();if(eat('^'))v=v**unary();return v;}
 function postfix(){let v=atom();for(;;){if(eat('!'))v=factorial(v);else if(eat('%'))v/=100;else return v;}}
 function atom(){let x=t[i++];if(x==='('){let v=sum();if(!eat(')'))fail();return v;}if(x in fn){if(!eat('('))fail();let v=sum();if(!eat(')'))fail();return fn[x](v);}if(x==='π')return Math.PI;if(x==='e')return Math.E;if(x==='Ans')return ans;if(x==='Infinity')fail();if(x&&/^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(x))return Number(x);fail();}
 const v=sum();if(i<t.length)fail();if(!Number.isFinite(v))throw Error('Result is not defined');return v;
}
function format(v){if(!Number.isFinite(v))return 'Error';let n=Number(v.toPrecision(precision));return grouping?n.toLocaleString(undefined,{maximumSignificantDigits:precision}):String(n);}
function show(){ $('expr').textContent=expr||'0';try{$('out').textContent=expr?format(evaluate(expr)):'';}catch{$('out').textContent='';}}
function flash(el,cls){el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);}
function press(k){
 if(k==='AC'){expr='';done=false;}
 else if(k==='⌫'){expr=expr.replace(/(asin\(|acos\(|atan\(|sin\(|cos\(|tan\(|log\(|ln\(|abs\(|floor\(|ceil\(|√\(|∛\(|Ans|mod|.)$/,'');done=false;}
 else if(k==='=')return solve();
 else{if(done){expr=/^[+−×÷^!%]|^mod/.test(k)?'Ans':'';done=false;}expr+=k;}
 show();
}
function solve(){if(!expr)return;try{let v=evaluate(expr),r=format(v);history.unshift({e:expr.replaceAll('Ans',String(ans)),r,raw:v,time:new Date().toISOString()});history=history.slice(0,100);ans=v;done=true;save('aurora-history',history);$('expr').textContent=expr+' =';$('out').textContent=r;flash($('out'),'pop');}catch(e){$('out').textContent=e.message;flash(document.querySelector('.screen'),'shake');}}
function addKey(box,label,value=label,cls=''){let b=document.createElement('button');b.textContent=label;if(cls)b.className=cls;else if('÷×−+'.includes(label))b.className='op';if(label==='=')b.className='eq';b.addEventListener('click',()=>press(value));$(box).append(b);}
['AC','⌫','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','Ans','0','.','='].forEach(k=>addKey('keys',k));
[['sin','sin('],['cos','cos('],['tan','tan('],['(','('],[')',')'],['sin⁻¹','asin('],['cos⁻¹','acos('],['tan⁻¹','atan('],['x²','^2'],['xʸ','^'],['ln','ln('],['log','log('],['√','√('],['∛','∛('],['n!','!'],['π','π'],['e','e'],['mod','mod'],['abs','abs('],['floor','floor('],['ceil','ceil(']].forEach(([l,v])=>addKey('scikeys',l,v));
function open(tab){['calc','conv','hist'].forEach(id=>$(id).hidden=id!==tab);document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab));if(tab==='hist')drawHistory();}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>open(b.dataset.tab));
$('sci').onclick=()=>{$('scikeys').classList.toggle('open');$('sci').classList.toggle('on');$('sci').setAttribute('aria-expanded',$('scikeys').classList.contains('open'));};
$('deg').onclick=()=>{degrees=!degrees;$('deg').textContent=degrees?'DEG':'RAD';$('angleLabel').textContent=degrees?'DEG':'RAD';if(!done)show();};
$('copy').onclick=async()=>{let v=$('out').textContent;if(!v)return;try{await navigator.clipboard.writeText(v);$('copy').textContent='Copied!';setTimeout(()=>$('copy').textContent='Copy',1000);}catch{$('copy').textContent='Unavailable';}};
$('backspace').onclick=()=>press('⌫');$('sign').onclick=()=>{if(!expr)return;expr=`−(${expr})`;done=false;show();};
function updateMemoryLabel(){$('memoryLabel').textContent=memory!==0?'M':' ';}updateMemoryLabel();
document.querySelectorAll('[data-memory]').forEach(b=>b.onclick=()=>{let op=b.dataset.memory;try{if(op==='MC')memory=0;else if(op==='MR'){expr+=String(memory);done=false;show();}else{let v=expr?evaluate(expr):ans;if(op==='MS')memory=v;if(op==='M+')memory+=v;if(op==='M-')memory-=v;}save('aurora-memory',memory);updateMemoryLabel();}catch{$('out').textContent='Enter a valid value first';}});
$('clearMemory').onclick=()=>{memory=0;save('aurora-memory',0);updateMemoryLabel();};
$('settingsToggle').onclick=()=>$('settings').hidden=!$('settings').hidden;
$('precision').value=String(precision);$('precision').onchange=()=>{precision=Number($('precision').value);save('aurora-precision',precision);show();};
$('grouping').checked=grouping;$('grouping').onchange=()=>{grouping=$('grouping').checked;save('aurora-grouping',grouping);show();};
addEventListener('keydown',e=>{if($('calc').hidden||e.ctrlKey||e.metaKey||e.altKey||['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName))return;let map={'*':'×','/':'÷','-':'−','Enter':'=','=':'=','Backspace':'⌫','Escape':'AC'};let k=map[e.key]||(/^[\d.+()^!%]$/.test(e.key)&&e.key);if(k){e.preventDefault();press(k);}});
function drawHistory(){$('list').replaceChildren();if(!history.length){let li=document.createElement('li');li.textContent='No calculations yet. Solve an expression to save it here.';$('list').append(li);return;}history.forEach(h=>{let li=document.createElement('li'),b=document.createElement('button'),time=document.createElement('small');b.textContent=`${h.e} = ${h.r}`;time.textContent=h.time?new Date(h.time).toLocaleString():'';b.onclick=()=>{expr=h.e;done=false;show();open('calc');};li.append(b,time);$('list').append(li);});}
$('wipe').onclick=()=>{if(!history.length)return;if(confirm('Clear all calculation history?')){history=[];save('aurora-history',history);drawHistory();}};
$('exportHistory').onclick=()=>{if(!history.length)return;let rows=[['Expression','Result','Date'],...history.map(h=>[h.e,h.r,h.time||''])];let csv=rows.map(r=>r.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\n');download('aurora-history.csv',csv,'text/csv');};
function download(name,content,type){let a=document.createElement('a'),u=URL.createObjectURL(new Blob([content],{type}));a.href=u;a.download=name;a.click();URL.revokeObjectURL(u);}
const themes=[['#7c5cff','#ff4fa3','#2ee6d6','#0d0b26'],['#ff7a18','#ff2d6f','#ffd23f','#210a16'],['#00b894','#0984e3','#a3ff5c','#04141c'],['#4c8dff','#a78bfa','#67e8f9','#081426']];
let theme=load('aurora-theme',0);function paint(){['a','b','c','bg'].forEach((n,i)=>document.documentElement.style.setProperty('--'+n,themes[theme][i]));}
$('theme').onclick=()=>{theme=(theme+1)%themes.length;save('aurora-theme',theme);paint();};paint();
const units={
 Length:{Metre:1,Kilometre:1000,Centimetre:.01,Millimetre:.001,Mile:1609.344,Yard:.9144,Foot:.3048,Inch:.0254},
 Weight:{Kilogram:1,Gram:.001,Milligram:.000001,Tonne:1000,Pound:.45359237,Ounce:.028349523125},
 Area:{'Square metre':1,'Square kilometre':1e6,'Square centimetre':.0001,'Square foot':.09290304,Acre:4046.8564224,Hectare:10000},
 Data:{Byte:1,KB:1024,MB:1048576,GB:1073741824,TB:1099511627776},
 Temperature:{Celsius:1,Fahrenheit:1,Kelvin:1},
 Volume:{Litre:1,Millilitre:.001,'Cubic metre':1000,Gallon:3.785411784,'US cup':.2365882365},
 Speed:{'Metre/second':1,'Kilometre/hour':1/3.6,'Mile/hour':.44704,Knot:.514444},
 Time:{Second:1,Millisecond:.001,Minute:60,Hour:3600,Day:86400,Week:604800}
};
const options=(el,items)=>{el.replaceChildren(...items.map(x=>{let o=document.createElement('option');o.textContent=x;return o;}));};
function convert(){let c=$('cat').value,f=$('from').value,to=$('to').value;if($('val').value==='')return $('converted').textContent='';let v=Number($('val').value);if(!Number.isFinite(v))return $('converted').textContent='Invalid value';if(c==='Temperature'){v=f==='Fahrenheit'?(v-32)*5/9:f==='Kelvin'?v-273.15:v;v=to==='Fahrenheit'?v*9/5+32:to==='Kelvin'?v+273.15:v;}else v=v*units[c][f]/units[c][to];$('converted').textContent=`${format(v)} ${to}`;}
function fill(){let list=Object.keys(units[$('cat').value]);options($('from'),list);options($('to'),list);$('to').selectedIndex=Math.min(1,list.length-1);convert();}
options($('cat'),Object.keys(units));$('cat').onchange=fill;$('val').oninput=$('from').onchange=$('to').onchange=convert;fill();
$('swap').onclick=()=>{let f=$('from').value;$('from').value=$('to').value;$('to').value=f;convert();};
$('copyConversion').onclick=async()=>{try{await navigator.clipboard.writeText($('converted').textContent);$('copyConversion').textContent='Copied!';setTimeout(()=>$('copyConversion').textContent='Copy conversion',1000);}catch{}};
// Register the optional offline app shell when hosted on HTTPS or localhost.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
