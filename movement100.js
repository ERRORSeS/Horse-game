/* Innate aptitude is recorded separately from existing, trainable dressage skills. */
const MOVEMENT100_KEYS=['walk','trot','canter','elasticity','balance','impulsion','expression'];
function performance100Roll(seed,key){return HorseHealth.roll(HorseHealth.hash(String(seed)),key);}
function movement100(h,origin='legacy',parents=null){
 if(h.movement100?.version===1&&MOVEMENT100_KEYS.every(k=>Number.isFinite(h.movement100[k])&&h.movement100[k]>=0&&h.movement100[k]<=100))return h.movement100;
 const saved=h.movement100?.version===1?{...h.movement100}:null;
 const roll=k=>performance100Roll(h.id+'|movement100',k),profile=typeof Breed94!=='undefined'?Breed94.get(h.breed):null,potential=Number(h.potential?.dressage??profile?.reference.dressage??70),gaits=Number(h.stats?.dressage?.Gaits??h.skills?.dressage??potential),specialized=potential>=80&&(profile?.reference.dressage>=90||/Dutch Warmblood|Hanoverian|Oldenburg|Andalusian|Lipizzaner|Lusitano/.test(h.breed||''));
 let values={},category='Derived from saved horse';
 if(parents?.some(Boolean)){
  const known=parents.filter(Boolean),a=movement100(known[0]),b=movement100(known[1]||known[0]);
  for(const key of MOVEMENT100_KEYS){const mean=(a[key]+b[key])/2,weight=.45+roll(key+':parent-weight')*.1,variation=(roll(key+':variation')+roll(key+':variation-second')-1)*4;values[key]=clamp(clamp(a[key]*weight+b[key]*(1-weight)+variation,mean-6,mean+6),0,100);}
  category='Inherited individual movement';
 }
 else if(origin==='founder'){
  const weights=specialized?[6,24,40,22,8]:potential<60?[13,40,32,12,3]:[10,35,35,15,5],centres=[45,61,73,84,93],names=['Below-average','Ordinary','Good','Very good','Exceptional'];let n=roll('category')*100,index=0;while(index<4&&(n-=weights[index])>=0)index++;category=names[index];
  for(const key of MOVEMENT100_KEYS)values[key]=clamp(centres[index]+(roll(key)+roll(key+':second')-1)*17+(specialized?2:0),25,99);
 }else{const base=clamp(65+(potential-65)*.24+(gaits-60)*.10,60,85);for(const key of MOVEMENT100_KEYS)values[key]=clamp(base+(roll(key)-.5)*12,50,93);}
 if(origin==='founder'&&/Andalusian|Lipizzaner|Lusitano/.test(h.breed||''))values.balance=Math.min(99,values.balance+4);
 h.movement100={version:1,origin:saved?.origin||(parents?'inherited':origin),category:saved?.category||category,...Object.fromEntries(MOVEMENT100_KEYS.map(k=>[k,Number.isFinite(saved?.[k])?clamp(saved[k],0,100):Math.round(values[k]*10)/10]))};return h.movement100;
}
const MOVEMENT100_BASE=baseHorse;
baseHorse=function(...args){const h=MOVEMENT100_BASE(...args);movement100(h,'founder');return h;};
const MOVEMENT100_NPC=careerNpcHorse;
careerNpcHorse=function(...args){const h=MOVEMENT100_NPC(...args);movement100(h,'founder');return h;};
const MOVEMENT100_BIRTH=processPregnancy;
function movement125RecordParent(h){return h?{id:h.id,name:h.name,movement100:HorseHealth.copy(movement100(h))}:null;}
function movement125Parent(id,name){
 const pools=[app.horses,app.npcStuds,app.npcSales,Object.values(app.career?.npcArchive85||{})];
 for(const pool of pools){const parent=(pool||[]).find(h=>id?h.id===id:name&&h.name===name);if(parent)return parent;}return null;
}
processPregnancy=function(mare,newborns,...args){
 const start=newborns.length,embryo=mare.pregnantEmbryo;
 const dam=mare.movementParents125?.dam||(embryo?(movement125Parent(embryo.donorId,embryo.donor)||null):mare);
 const sire=mare.movementParents125?.sire||movement125Parent(embryo?.sireId,embryo?.sire||mare.pregnantBy);
 const out=MOVEMENT100_BIRTH(mare,newborns,...args);
 for(const h of newborns.slice(start)){delete h.movement100;movement100(h,'inherited',[dam,sire]);h.movement100.inheritance125={version:1,damId:dam?.id||null,sireId:sire?.id||null};}if(!mare.pregnantBy&&!mare.pregnantEmbryo)delete mare.movementParents125;return out;
};
// Movement is innate aptitude. Mood, personality, care and experience already have
// their own conformation components and must not replace this movement mark.
conformationMovementScore=function(h){const m=movement100(h);return clamp(MOVEMENT100_KEYS.reduce((sum,key)=>sum+m[key],0)/MOVEMENT100_KEYS.length/10,1,10);};
function performance100Horse(entry){
 const actual=(app.horses||[]).find(h=>h.id===entry.horseId)||npc85Registry().horses.get(entry.horseId);
 const h=actual||(entry.performanceHorse100 ||= {id:entry.horseId||entry.id,breed:entry.horse?.breed||'Cross-Breed',age:entry.horseAge||10,skills:{dressage:entry.skills?.discipline??50,jumping:entry.skills?.form??entry.skills?.discipline??50,eventing:entry.skills?.discipline??50},potential:{dressage:entry.skills?.discipline??60},personality:entry.personality,focus:Number(entry.attributes?.Focus??5)*10,fatigue:0});
 movement100(h);if(h.stats)return h;
 const stats=Object.fromEntries(Object.entries(EXERCISE_MENU).filter(([d])=>['dressage','jumping','eventing'].includes(d)).map(([d,keys])=>[d,Object.fromEntries(keys.map(k=>[k,h.skills?.[d]??entry.skills?.discipline??50]))]));
 return {...h,stats,training2:h.training2||{attributes:entry.attributes||{},traits:entry.traits||[],familiarity:{}},riderBehavior:h.riderBehavior||rrHorse({...h})};
}
function performance100Rider(show,entry){return entry.riderAbilities||(entry.player?(show.rpg?.riderProfile?.abilities||rrSettings().abilities):Object.fromEntries(RR_ABILITIES.map(k=>[k,careerRosterIndex().byId.get(entry.riderId)?.skill??entry.skills?.discipline??50])));}
function performance100Average(values,fallback=60){const good=values.filter(Number.isFinite);return good.length?good.reduce((a,b)=>a+b,0)/good.length:fallback;}
function movement100Label(value){return value<52?'Below-average':value<68?'Ordinary':value<80?'Good':value<90?'Very good':'Exceptional';}
// Profiling found repeated Unicode normalization while building real NPC fields. Cache only this pure string result.
const PERFORMANCE100_NAME_KEY=horseNameKey,PERFORMANCE100_NAMES=new Map();
horseNameKey=function(name){if(typeof name!=='string')return PERFORMANCE100_NAME_KEY(name);if(PERFORMANCE100_NAMES.has(name))return PERFORMANCE100_NAMES.get(name);const key=PERFORMANCE100_NAME_KEY(name);if(PERFORMANCE100_NAMES.size>=65536)PERFORMANCE100_NAMES.delete(PERFORMANCE100_NAMES.keys().next().value);PERFORMANCE100_NAMES.set(name,key);return key;};
