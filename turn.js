const Turn=(()=>{
 const checkDpi=typeof module==='undefined'?validDpi:require('./games').validDpi;
 const positive=n=>Number.isFinite(n)&&n>0;

 function turnScale(dpi,yaw){
  if(!checkDpi(dpi))throw Error('DPIは100〜64000の整数で入力してください。');
  if(!positive(yaw)||yaw>360)throw Error('水平回転係数は0より大きく360以下で入力してください。');
  // DPI is counts per inch, and yaw is degrees per count at sensitivity 1.
  return dpi*yaw;
 }

 function fromSensitivity(dpi,yaw,sensitivity,percent=false){
  const scale=turnScale(dpi,yaw);
  if(!positive(sensitivity))throw Error('ゲーム内感度を0より大きい数で入力してください。');
  const full=360*2.54/(scale*sensitivity);
  const half=full/2;
  const edpi=dpi*(percent?sensitivity/100:sensitivity);
  if(![half,full,edpi].every(positive))throw Error('入力値が計算できる範囲を超えています。');
  return {half,full,edpi};
 }

 function fromDistance(dpi,yaw,angle,distance,percent=false){
  const scale=turnScale(dpi,yaw);
  if(angle!==180&&angle!==360)throw Error('180°または360°を選んでください。');
  if(!positive(distance))throw Error('目標距離を0より大きい数で入力してください。');
  const sensitivity=(angle*2.54/scale)/distance;
  if(!positive(sensitivity))throw Error('目標距離が計算できる範囲を超えています。');
  return {...fromSensitivity(dpi,yaw,sensitivity,percent),sensitivity};
 }

 return {fromSensitivity,fromDistance};
})();
if(typeof module!=='undefined')module.exports=Turn;
