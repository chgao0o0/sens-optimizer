// Editable hip-fire starting suggestions at 800 DPI; not optimal ranges.
const GAMES=[
 {id:'valorant',name:'VALORANT',low:.1,high:.6,base:.3,digits:3},
 {id:'apex',name:'Apex Legends',low:.5,high:3,base:1.5,digits:2},
 {id:'cs2',name:'Counter-Strike 2',low:.5,high:3,base:1.5,digits:3},
 {id:'ow2',name:'Overwatch 2',low:2,high:10,base:5,digits:2},
 {id:'cod',name:'Call of Duty / Warzone',low:2,high:10,base:5,digits:2},
 {id:'fortnite',name:'Fortnite（%）',low:2,high:15,base:6,digits:1},
 {id:'r6',name:'Rainbow Six Siege',low:2,high:20,base:10,digits:0},
 {id:'tf2',name:'Team Fortress 2',low:.5,high:3,base:1.5,digits:3},
 {id:'custom',name:'その他 / カスタム',low:.2,high:1,base:.6,digits:4}
];
const REFERENCE_DPI=800;
function validDpi(dpi){return Number.isInteger(dpi)&&dpi>=100&&dpi<=64000;}
function gamePreset(game,dpi){
 if(!validDpi(dpi))throw Error('DPIは100〜64000の整数で入力してください。');
 const factor=game.id==='custom'?1:REFERENCE_DPI/dpi;
 const unit=10**(-game.digits);
 const round=v=>Math.max(unit,Number((v*factor).toFixed(game.digits)));
 const low=round(game.low),high=Math.max(round(game.high),Number((low+unit).toFixed(game.digits)));
 return {low,high,base:Math.max(round(game.base),game.digits===0?2:2*unit)};
}
if(typeof module!=='undefined')module.exports={GAMES,gamePreset,validDpi};
