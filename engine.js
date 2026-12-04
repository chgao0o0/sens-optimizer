// All search calculations are independent of the browser UI.
const Engine=(()=>{
 const round=(n,d)=>Number(n.toFixed(d));
 function create(method,lo,hi,base,max,digits){
  if(method==='psa'){lo=base*.5;hi=base*1.5;}
  lo=round(lo,digits);hi=round(hi,digits);
  if(!Number.isFinite(lo)||!Number.isFinite(hi)||lo<=0||hi<=lo||!Number.isInteger(max)||max<1||max>20)throw Error('感度の範囲と比較回数を確認してください。');
  return {method,lo,hi,max,digits,history:[],finished:false};
 }
 function candidates(s){const {lo,hi,digits}=s;const width=hi-lo;return s.method==='gaa'?[round(lo+width/3,digits),round(hi-width/3,digits)]:[lo,hi];}
 function result(s){return round((s.lo+s.hi)/2,s.digits);}
 function done(s){const [a,b]=candidates(s);return s.finished||s.history.length>=s.max||a>=b||(s.method==='gaa'&&(a<=s.lo||b>=s.hi))||(s.method==='psa'&&(result(s)<=s.lo||result(s)>=s.hi));}
 function choose(s,side){if(done(s)||!['low','high'].includes(side))return s;const [a,b]=candidates(s);const mid=result(s);return {...s,lo:side==='low'?s.lo:(s.method==='gaa'?a:mid),hi:side==='high'?s.hi:(s.method==='gaa'?b:mid),history:[...s.history,{lo:s.lo,hi:s.hi,a,b,side}]};}
 function undo(s){if(s.finished)return {...s,finished:false};if(!s.history.length)return s;const h=s.history.at(-1);return {...s,lo:h.lo,hi:h.hi,history:s.history.slice(0,-1)};}
 return {create,candidates,result,done,choose,undo};
})();
if(typeof module!=='undefined')module.exports=Engine;
