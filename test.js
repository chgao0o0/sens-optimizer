const assert=require('node:assert/strict');
const E=require('./engine');
for(const method of ['gaa','psa']){
 const initial=E.create(method,.2,.47,.335,8,3);
 for(let mask=0;mask<256;mask++){
  let s=initial;
  for(let i=0;i<8&&!E.done(s);i++){
   const [a,b]=E.candidates(s);assert(a<b);
   const next=E.choose(s,mask&(1<<i)?'high':'low');
   assert(next.lo>=s.lo&&next.hi<=s.hi&&next.lo<next.hi);
   assert.deepEqual(E.undo(next),s);s=next;
  }
  assert(E.done(s));assert(E.result(s)>=s.lo&&E.result(s)<=s.hi);
 }
}
assert.deepEqual(E.candidates(E.create('gaa',.2,.47,.335,8,3)),[.29,.38]);
assert.throws(()=>E.create('gaa',.5,.2,.335,8,3));
console.log('PASS: 512 exploration paths, undo, range validation');
