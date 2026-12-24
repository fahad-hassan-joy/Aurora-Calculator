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
