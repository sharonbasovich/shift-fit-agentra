// Candidate agent: offline shift triage for small volunteer teams.
const roles = ['desk', 'stock', 'runner'];
function features(slot,p) {
  return [1, p.trained.includes(slot.role) ? 1 : 0,
    p.prefers.includes(slot.role) ? 1 : 0, Math.min(p.prior,4)/4,
    p.walkMinutes/30];
}
const scenarios = [
 ['desk',1,1,0,5,1],['desk',1,0,0,9,1],['desk',1,1,4,24,0],
 ['stock',1,1,1,6,1],['stock',1,0,4,25,0],['runner',1,1,1,12,1],
 ['runner',1,0,3,21,0],['desk',0,1,0,4,0],['stock',0,1,0,2,0],
 ['runner',1,0,0,8,1],['stock',1,0,2,29,0],['desk',1,1,2,10,1],
];
const logistic = x => 1/(1+Math.exp(-x));
export function trainSynthetic() {
  const w = [0,0,0,0,0];
  for(let epoch=0;epoch<320;epoch++) {
    const grad = [0,0,0,0,0];
    for(const [,trained,prefer,prior,walk,target] of scenarios){
      const x=[1,trained,prefer,prior/4,walk/30];
      const err=logistic(x.reduce((a,v,i)=>a+v*w[i],0))-target;
      x.forEach((v,i)=>grad[i]+=err*v);
    }
    grad.forEach((v,i)=>w[i]-=.4*(v/scenarios.length + (i ? .01*w[i] : 0)));
  }
  return w;
}
const w=trainSynthetic();
export function syntheticReadiness(slot,p){
  return logistic(features(slot,p).reduce((a,v,i)=>a+v*w[i],0));
}
export function choosePlan(slots,people,{reject=[]}={}) {
  if(!Array.isArray(slots)||!Array.isArray(people)||slots.length>8||people.length>10) throw new RangeError('Only small rosters supported');
  if(new Set(slots.map(s=>s.id)).size!==slots.length ||new Set(people.map(p=>p.id)).size!==people.length) throw new TypeError('IDs must be unique');
  if(slots.some(s=>!roles.includes(s.role)||!Number.isInteger(s.block)||s.block<0)||people.some(p=>!Number.isFinite(p.walkMinutes)||p.walkMinutes<0||p.walkMinutes>30||!Number.isInteger(p.prior)||p.prior<0||!Array.isArray(p.trained)||!Array.isArray(p.prefers)||!Array.isArray(p.blocks))) throw new TypeError('Invalid roster fields');
  const denied=new Set(reject.map(([s,p])=>JSON.stringify([s,p])));
  const memo=new Map();
  let expanded=0;
  function solve(i,used){
    if(i===slots.length)return {filled:0,score:0,assignment:[]};
    const key=i+':'+used;
    if(memo.has(key))return memo.get(key);
    expanded++;
    const slot=slots[i];
    const remainder=solve(i+1,used);
    let best={...remainder,assignment:[{slot:slot.id,person:null,readiness:null},...remainder.assignment]};
    people.forEach((p,j)=>{
      if(used&(1<<j)||!p.trained.includes(slot.role)||!p.blocks.includes(slot.block)||denied.has(JSON.stringify([slot.id,p.id])))return;
      const tail=solve(i+1,used|(1<<j)), score=syntheticReadiness(slot,p);
      const next={filled:tail.filled+1,score:tail.score+score,assignment:[{slot:slot.id,person:p.id,readiness:score},...tail.assignment]};
      if(next.filled>best.filled || next.filled===best.filled && next.score>best.score+1e-9)best=next;
    });
    memo.set(key,best);
    return best;
  }
  return {...solve(0,0),statesExpanded:expanded};
}
