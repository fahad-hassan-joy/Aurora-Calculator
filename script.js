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
