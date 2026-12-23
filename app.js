const $=id=>document.getElementById(id);let method='gaa',state,activeGame,activeDpi;
const game=()=>GAMES.find(g=>g.id===$('game').value);
for(const id of ['game','turnGame'])for(const g of GAMES){const o=document.createElement('option');o.value=g.id;o.textContent=g.name;$(id).append(o);}

let turnOpened=false;
function showPanel(panel){
 const turn=panel==='turn';
 $('exploration').hidden=turn;
 $('turnCalculator').hidden=!turn;
 for(const id of ['gaa','psa','turn'])$(id).setAttribute('aria-pressed',String(id===panel));
}
function openTurn(sourceGame,sourceDpi,sourceSensitivity){
 if(sourceGame||!turnOpened){
  $('turnGame').value=(sourceGame||game()).id;
  $('turnDpi').value=sourceGame?sourceDpi:$('dpi').value;
  $('turnSensitivity').value=sourceSensitivity??'';
 }
 if(sourceGame)$('turnMode').value='forward';
 turnOpened=true;
 showPanel('turn');
 renderTurn();
}
function renderTurn(){
 const selected=GAMES.find(g=>g.id===$('turnGame').value);
 const reverse=$('turnMode').value==='reverse';
 $('turnSensitivityLabel').hidden=reverse;
 $('turnAngleLabel').hidden=$('turnDistanceLabel').hidden=$('turnSensitivityResult').hidden=!reverse;
 $('turnYawLabel').hidden=selected.yaw!==undefined;
 $('turnNote').textContent=selected.turnNote||'';
 $('turnError').textContent='';
 for(const id of ['turnHalf','turnFull','turnEdpi','turnEstimated'])$(id).textContent='—';

 const dpi=$('turnDpi').valueAsNumber;
 const yaw=selected.yaw??$('turnYaw').valueAsNumber;
 try{
  const values=reverse
   ?Turn.fromDistance(dpi,yaw,Number($('turnAngle').value),$('turnDistance').valueAsNumber,selected.percent)
   :Turn.fromSensitivity(dpi,yaw,$('turnSensitivity').valueAsNumber,selected.percent);
  const format=(n,d)=>n<.5*10**(-d)?n.toExponential(3):n.toLocaleString('ja-JP',{useGrouping:false,maximumFractionDigits:d});
  $('turnHalf').textContent=format(values.half,3)+' cm';
  $('turnFull').textContent=format(values.full,3)+' cm';
  $('turnEdpi').textContent=format(values.edpi,3);
  if(reverse)$('turnEstimated').textContent=format(values.sensitivity,6)+(selected.percent?'%':'');
 }catch(e){$('turnError').textContent=e.message;}
}
for(const id of ['turnMode','turnGame','turnAngle'])$(id).addEventListener('change',renderTurn);
for(const id of ['turnDpi','turnSensitivity','turnDistance','turnYaw'])$(id).addEventListener('input',renderTurn);
$('turn').onclick=()=>openTurn();
$('turnFromResult').onclick=()=>{
 if(state&&Engine.done(state)){
  openTurn(activeGame,activeDpi,fmt(Engine.result(state)));
  $('turn').focus();
 }
};
function defaults(){try{const g=game(),p=gamePreset(g,Number($('dpi').value));for(const key of ['low','high','base']){const input=$(key);input.step=String(10**(-g.digits));input.min=input.step;input.value=p[key].toFixed(g.digits);}$('precision').textContent='入力単位：'+(10**(-g.digits)).toFixed(g.digits);$('error').textContent='';return true;}catch(e){$('error').textContent=e.message;return false;}}
function resetSession(){state=undefined;$('work').hidden=true;$('start').textContent='開始';$('status').textContent='';}
function start(){resetSession();try{const g=game(),dpi=Number($('dpi').value);if(!validDpi(dpi))throw Error('DPIは100〜64000の整数で入力してください。');for(const key of (method==='gaa'?['low','high']:['base'])){const input=$(key);if(!input.value.trim()||!input.checkValidity()||Number(input.value)<=0)throw Error('感度は表示された入力単位に合わせて入力してください。');}const next=Engine.create(method,Number($('low').value),Number($('high').value),Number($('base').value),Number($('rounds').value),g.digits);state=next;activeGame=g;activeDpi=dpi;$('work').hidden=false;$('start').textContent='リセットして開始';$('error').textContent='';$('status').textContent='';render();}catch(e){$('error').textContent=e.message;}}
function switchMethod(m){method=m;$('gaa').setAttribute('aria-pressed',m==='gaa');$('psa').setAttribute('aria-pressed',m==='psa');$('lowLabel').hidden=m!=='gaa';$('highLabel').hidden=m!=='gaa';$('baseLabel').hidden=m!=='psa';$('rounds').value=m==='gaa'?8:7;$('hint').textContent=m==='gaa'?'範囲を三分割して、良い方に絞ります。':'基準感度の0.5倍と1.5倍から開始し、選択した側の半分に絞ります。';resetSession();}
function openMethod(next){if(method!==next)switchMethod(next);showPanel(next);}
function fmt(n){return n.toFixed(state.digits);}
function render(){if(!state)return;const done=Engine.done(state),[a,b]=Engine.candidates(state);$('step').textContent=done?'完了 · '+state.history.length+'回':'比較 '+(state.history.length+1)+' / '+state.max;$('range').textContent=fmt(state.lo)+' ～ '+fmt(state.hi);$('progress').max=state.max;$('progress').value=state.history.length;$('a').textContent=fmt(a);$('b').textContent=fmt(b);$('choices').hidden=done;$('instruction').hidden=done;$('result').hidden=!done;$('value').textContent=fmt(Engine.result(state));$('undo').disabled=!state.history.length&&!state.finished;$('finish').disabled=done;$('export').disabled=!done;$('history').replaceChildren();state.history.forEach((h,i)=>{const tr=document.createElement('tr');for(const v of [i+1,fmt(h.a),fmt(h.b),h.side==='low'?'LOW':'HIGH']){const td=document.createElement('td');td.textContent=v;tr.append(td);}$('history').append(tr);});}
function choose(side){if(!state)return;state=Engine.choose(state,side);render();}
async function copy(t){try{await navigator.clipboard.writeText(t);$('status').textContent='コピーしました。';}catch{window.prompt('コピーしてください。',t);}}
$('gaa').onclick=()=>openMethod('gaa');$('psa').onclick=()=>openMethod('psa');$('game').onchange=$('dpi').onchange=()=>{resetSession();defaults();};for(const id of ['low','high','base','rounds'])$(id).oninput=resetSession;$('start').onclick=start;$('chooseLow').onclick=()=>choose('low');$('chooseHigh').onclick=()=>choose('high');$('copyA').onclick=()=>copy($('a').textContent);$('copyB').onclick=()=>copy($('b').textContent);$('copyResult').onclick=()=>copy($('value').textContent);$('undo').onclick=()=>{state=Engine.undo(state);render();};$('finish').onclick=()=>{state={...state,finished:true};render();};$('share').onclick=()=>{if(location.protocol==='file:'){$('status').textContent='公開サイトでURLを共有できます。';return;}copy(location.href);};$('export').onclick=()=>{if(!Engine.done(state))return;const rows=[['Game',activeGame.name],['DPI',activeDpi],['Method',state.method],['Result',fmt(Engine.result(state))],['Range',fmt(state.lo),fmt(state.hi)],['Rounds',state.history.length],[],['Round','LOW','HIGH','Selected'],...state.history.map((h,i)=>[i+1,fmt(h.a),fmt(h.b),h.side])];const csv=rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');const url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='sens-result.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};defaults();switchMethod('gaa');
if(location.hash==='#turn')openTurn();
