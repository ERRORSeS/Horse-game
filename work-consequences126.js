/* Fictional training consequences; no extra hourly simulation or daily work quota. */
autoTrainingStaminaReason=function(){return '';};
function work126Aid(h,context='flatwork',override=null){return !['groundwork','lunging','Hand Work'].includes(context)&&['Draw Reins','Side Reins'].includes(eqSetup(h,override).trainingAid)?eqSetup(h,override).trainingAid:'';}
const WORK126_EQUIPMENT=equipmentModifiers;
equipmentModifiers=function(h,context='flatwork',override=null){const m=WORK126_EQUIPMENT(h,context,override),aid=work126Aid(h,context,override);if(aid){m.learn=Math.min(-8,m.learn-8);m.fail+=4;m.resistance+=4;m.comfort=Math.max(0,m.comfort-8);m.sources.push({item:aid,kind:'learn',value:-8});}const risk=work126Risk(h);if(risk>1&&!['groundwork','lunging','Hand Work'].includes(context)){m.fail+=(risk-1)*3;m.effectiveControl=Math.max(0,m.effectiveControl-5*(risk-1));}return m;};
function work126Confidence(h,amount){const learned=rrHorse(h).learned;for(const key of ['Flatwork Confidence','Jump Confidence','Rider Trust in Aids'])if(Number.isFinite(learned[key]))learned[key]=clamp(learned[key]-amount,0,100);h.confidenceFlat=clamp((h.confidenceFlat??50)-amount,0,100);h.confidenceJump=clamp((h.confidenceJump??50)-amount,0,100);}
function work126Risk(h){const kinds=(h.congenital126||[]).map(c=>c.kind);return kinds.includes('vision')?2.5:kinds.includes('limb')?2:kinds.includes('lameness')?1.8:1;}
const WORK126_ATTEMPT=t2attempt;
t2attempt=function(h,s,...args){const before=s.attempts||0,elapsed=s.elapsed||0,r=WORK126_ATTEMPT(h,s,...args);if((s.attempts||0)<=before)return r;
 const e=t2exercise(s.exerciseId),ridden=e.category!=='Groundwork',aid=work126Aid(h,t2equipmentContext(e,s)),minutes=Math.max(0,(s.elapsed||0)-elapsed),notes=[];
 if(ridden&&aid){work126Confidence(h,.35);s.tension=clamp((s.tension||0)+2,0,100);notes.push(aid+': sustained contact pressure reduced confidence and relaxation.');}
 if((h.fatigue||0)>=70){const loss=h.fatigue>=90?.6:.2;work126Confidence(h,loss);if(h.fatigue>=90)h.mood='No energy';notes.push(h.fatigue>=90?'Exhaustion reduced confidence and performance.':'Tired work reduced confidence.');}
 if(ridden&&work126Risk(h)>1){h.fatigue=clamp((h.fatigue||0)+1,0,100);work126Confidence(h,.15);notes.push('Recorded lasting condition increases fatigue and fall risk.');}
 if(ridden&&isPregnantMare(h)){const exposure=h.pregnancyWork126 ||= {units:0,sessions:0};exposure.units+=minutes*Math.max(1,e.intensity||1)*(h.pregnancyDays>=210?2:1);notes.push('Pregnancy work recorded for fictional game risk.');}
 if(notes.length){r.text=(r.text||'')+' '+notes.join(' ');r.workConsequences126=notes;}
 return r;
};
const WORK126_FINISH=t2finish;
t2finish=function(h,s,...args){const finished=s.finished,report=WORK126_FINISH(h,s,...args);if(!finished&&(s.attempts||s.riddenMinutes>0)){const state=autoTrainingStamina(h,s.createdHour),extra=Math.max(0,state.used-state.limit);if(extra){h.fatigue=clamp((h.fatigue||0)+Math.min(15,3+extra*2),0,100);work126Confidence(h,Math.min(3,extra*.5));if(h.fatigue>=90)h.mood='No energy';report.notes ||= [];report.notes.push('Work beyond the preferred daily workload increased fatigue and reduced confidence.');}report.fatigue=[s.startFatigue,h.fatigue||0];report.mood=[s.startMood,h.mood];}return report;};
const WORK126_FALL=t2xFallChance;
t2xFallChance=function(h,...args){const chance=WORK126_FALL(h,...args);return !rrEnabled()&&chance>0?Math.min(40,chance*work126Risk(h)):chance;};
// Pregnancy-work outcomes are fictional game balance, not a real-world causal model.
function work126FoalCondition(h,exposure){const chance=Math.min(.20,Math.max(0,exposure?.units||0)/10000);if(!chance)return;const seed=HorseHealth.hash(h.id+'|pregnancy-work126');if(HorseHealth.roll(seed,'outcome')>=chance)return;const kinds=['vision','lameness','limb'],kind=kinds[Math.min(2,Math.floor(HorseHealth.roll(seed,'condition')*3))];h.congenital126=[{kind,label:({vision:'Congenital blindness',lameness:'Persistent congenital lameness',limb:'Congenital limb condition'})[kind],lifelong:true,source:'Fictional pregnancy-work game outcome'}];}
const WORK126_BIRTH=processPregnancy;
processPregnancy=function(mare,newborns,...args){const start=newborns.length,exposure=mare.pregnancyWork126,out=WORK126_BIRTH(mare,newborns,...args);for(const h of newborns.slice(start))work126FoalCondition(h,exposure);if(!isPregnantMare(mare))delete mare.pregnancyWork126;return out;};
const WORK126_CARD=createHorseCard;
createHorseCard=function(h,...args){const node=WORK126_CARD(h,...args);if(h.congenital126?.length){const details=document.createElement('details');details.innerHTML='<summary>Lasting conditions</summary>'+h.congenital126.map(c=>'<p>'+csEscape(c.label)+' · lifelong. Ridden work has increased fatigue and fall risk.</p>').join('')+'<p class="small">Fictional game conditions. Normal age, education and active-treatment rules still apply.</p>';node.append(details);}return node;};
const WORK126_MARK=markTrainingSession;
markTrainingSession=function(h,count=1,context='groundwork',...args){const before=h.trainingSessionsSinceReset||0,out=WORK126_MARK(h,count,context,...args),units=Math.max(0,(h.trainingSessionsSinceReset||0)-before);if(units){h.fatigue=clamp((h.fatigue||0)+units*3,0,100);const excess=Math.max(0,(h.trainingSessionsSinceReset||0)-preferredTrainingSessionLimit(h));if(excess)work126Confidence(h,Math.min(3,excess*.5));if(h.fatigue>=90)h.mood='No energy';if(work126Aid(h,context))work126Confidence(h,.35*units);if(isPregnantMare(h)&&!['groundwork','lunging','Hand Work'].includes(context)){const exposure=h.pregnancyWork126 ||= {units:0};exposure.units+=10*units*(h.pregnancyDays>=210?2:1);}}return out;};
const WORK126_RIDER_PROFILE=tb51FallProfile;
tb51FallProfile=function(h,...args){const profile=WORK126_RIDER_PROFILE(h,...args);return {...profile,chance:Math.min(60,profile.chance*work126Risk(h))};};
const WORK126_HORSE_PROFILE=tb51HorseFallProfile;
tb51HorseFallProfile=function(s,...args){const profile=WORK126_HORSE_PROFILE(s,...args),h=app.horses.find(h=>h.id===s.horseId),risk=work126Risk(h||{});return {...profile,chance:Math.min(35,profile.chance*risk),rotationalChance:profile.rotationalChance?Math.min(60,profile.rotationalChance*(risk>1?1.5:1)):0};};
const WORK126_PASTURE_WEIGHT=pastureEventWeight;
pastureEventWeight=function(e,c){const weight=WORK126_PASTURE_WEIGHT(e,c);return weight*(e.category==='Positive'?1.5:e.category==='Negative'?.75:1);};
const WORK126_PASTURE_FIGHT=pastureFightRisk;
pastureFightRisk=function(...args){return WORK126_PASTURE_FIGHT(...args)*.7;};

const WORK126_HEALTH_MARKUP=csHealthMarkup;
csHealthMarkup=function(h,...args){return WORK126_HEALTH_MARKUP(h,...args)+(h.congenital126?.length?'<p><strong>Lasting game conditions:</strong> '+h.congenital126.map(c=>csEscape(c.label)).join('; ')+'. Ridden work has elevated fatigue and fall risk.</p>':'');};
