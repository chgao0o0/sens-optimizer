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

const {GAMES,gamePreset,validDpi}=require('./games');
assert.deepEqual(gamePreset(GAMES[0],800),{low:.1,high:.6,base:.3});
assert.deepEqual(gamePreset(GAMES[0],1600),{low:.05,high:.3,base:.15});
assert.deepEqual(gamePreset(GAMES[0],400),{low:.2,high:1.2,base:.6});
assert.deepEqual(gamePreset(GAMES.at(-1),1600),gamePreset(GAMES.at(-1),800));
assert.equal(validDpi(0),false);assert.throws(()=>gamePreset(GAMES[0],0));
for(const game of GAMES)for(const dpi of [100,400,800,1600,3200,64000]){const p=gamePreset(game,dpi);assert(p.low>0&&p.high>p.low);for(const method of ['gaa','psa'])E.create(method,p.low,p.high,p.base,8,game.digits);}
console.log('PASS: DPI presets');

for(const game of GAMES)for(const dpi of [400,800,1600,3200])for(const method of ['gaa','psa']){const p=gamePreset(game,dpi);for(let mask=0;mask<256;mask++){let s=E.create(method,p.low,p.high,p.base,8,game.digits);while(!E.done(s)){const [a,b]=E.candidates(s);assert(a<b);assert.equal(a,Number(a.toFixed(game.digits)));assert.equal(b,Number(b.toFixed(game.digits)));const n=E.choose(s,mask&(1<<s.history.length)?'high':'low');assert.deepEqual(E.undo(n),s);s=n;}assert.equal(E.result(s),Number(E.result(s).toFixed(game.digits)));}}
console.log('PASS: game precision and exploration paths');
