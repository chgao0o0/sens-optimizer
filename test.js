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

const Turn=require('./turn');
const close=(actual,expected)=>assert(Math.abs(actual-expected)<1e-9,`${actual} != ${expected}`);
const valorant=Turn.fromSensitivity(800,.07,.4);
close(valorant.half,20.410714285714285);
close(valorant.full,40.82142857142857);
assert.equal(valorant.edpi,320);
assert.equal(Turn.fromSensitivity(800,.005555,8,true).edpi,64);
for(const game of GAMES.filter(g=>g.id!=='custom')){
 assert(game.yaw>0);
 for(const dpi of [100,800,64000]){
  const distances=Turn.fromSensitivity(dpi,game.yaw,game.base,game.percent);
  close(distances.full,distances.half*2);
  close(Turn.fromDistance(dpi,game.yaw,180,distances.half,game.percent).sensitivity,game.base);
  close(Turn.fromDistance(dpi,game.yaw,360,distances.full,game.percent).sensitivity,game.base);
 }
}
close(Turn.fromSensitivity(800,.1,.4).full,28.575);
assert.throws(()=>Turn.fromSensitivity(99,.07,.4),/DPI/);
assert.throws(()=>Turn.fromSensitivity(64001,.07,.4),/DPI/);
assert.throws(()=>Turn.fromSensitivity(800,NaN,.4),/回転係数/);
assert.throws(()=>Turn.fromSensitivity(800,.07,0),/感度/);
assert.throws(()=>Turn.fromSensitivity(800,.07,Number.MAX_VALUE),/範囲/);
assert.throws(()=>Turn.fromDistance(800,.07,90,20),/180/);
assert.throws(()=>Turn.fromDistance(800,.07,180,0),/目標距離/);
console.log('PASS: hip-fire turn distances, sensitivity inverse, percent eDPI, validation');

const cs2=Turn.fromDistance(800,.022,360,valorant.full);
close(cs2.sensitivity,1.2727272727272727);
close(cs2.edpi,1018.1818181818181);
close(Turn.fromDistance(1600,.022,360,valorant.full).sensitivity,cs2.sensitivity/2);
const fortnite=Turn.fromDistance(800,.005555,360,valorant.full,true);
close(fortnite.edpi,800*fortnite.sensitivity/100);
close(Turn.fromSensitivity(800,.005555,fortnite.sensitivity,true).full,valorant.full);
close(Turn.fromDistance(800,.07,360,cs2.full).sensitivity,.4);
console.log('PASS: cross-game sensitivity at equal and different DPI');
