/* Explicit lifelong work allowances are distinct from temporary treatment. */
function disability127Limit(h){const conditions=h?.congenital126||[];return conditions.some(c=>c.workLimit127==='ground')?'ground':conditions.some(c=>c.workLimit127==='light')?'light':'';}
function disability127Reason(h,e){const limit=disability127Limit(h);if(!limit)return '';if(!e)return 'Choose a suitable light exercise.';if(e.intensity>1||e.category==='Jumping'||limit==='ground'&&e.category!=='Groundwork')return limit==='ground'?'This lifelong condition permits gentle groundwork only.':'This lifelong condition permits light work only; serious training and jumping are unavailable.';return '';}
const DISABILITY127_ELIGIBILITY=t2eligibility;
t2eligibility=function(h,e,...args){return disability127Reason(h,e)||DISABILITY127_ELIGIBILITY(h,e,...args);};
const DISABILITY127_COMPETE=canCompeteUnderSaddle;
canCompeteUnderSaddle=function(h,...args){return !disability127Limit(h)&&DISABILITY127_COMPETE(h,...args);};
const DISABILITY127_CAREER=careerEligibility;
careerEligibility=function(event,rider,h,...args){return disability127Limit(h)?'This lifelong condition does not permit ridden competition.':DISABILITY127_CAREER(event,rider,h,...args);};
const DISABILITY127_RIDE=canRideUnderSaddle;
canRideUnderSaddle=function(h,...args){return disability127Limit(h)!=='ground'&&DISABILITY127_RIDE(h,...args);};
const DISABILITY127_NORMAL=applyNormalTrainingSession;
applyNormalTrainingSession=function(h,...args){if(disability127Limit(h)){csNotice({message:'Choose a gentle exercise in the training panel. This horse has a lifelong workload restriction.'});return false;}return DISABILITY127_NORMAL(h,...args);};
const DISABILITY127_FINISH=t2finish;
t2finish=function(h,s,...args){const finished=s.finished,report=DISABILITY127_FINISH(h,s,...args);if(!finished&&disability127Limit(h)&&(s.attempts||s.riddenMinutes>0)){const day=Math.floor(s.createdHour/24);h.lightExerciseDays ||= [];if(!h.lightExerciseDays.includes(day))h.lightExerciseDays.push(day);h.lightExerciseDays=h.lightExerciseDays.filter(d=>d>=day-100);}return report;};
const DISABILITY127_CARD=createHorseCard;
createHorseCard=function(h,...args){const node=DISABILITY127_CARD(h,...args),limit=disability127Limit(h);if(limit){const p=document.createElement('p');p.className='small';p.textContent='Lifelong workload allowance: '+(limit==='ground'?'gentle groundwork only':'light work only')+'. Serious training and ridden competition are unavailable. Automatic trainers adapt the session.';node.append(p);}return node;};
function activity127Recent(h){const hour=careNow(),last=h.lastActualTrainingHour127??(h.training2?.history?.at(-1)?.duration>0?h.training2.history.at(-1).time:undefined);return Number.isFinite(last)&&last<=hour&&hour-last<=24;}
function activity127OveractiveCause(h){if(h.pastureMoodUntil>careNow()&&h.pastureMood==='Overly-Active')return 'pasture';const a=moodCareAlignment(h);return a.overlyActiveFeed||a.oldFeedTooYoung?'feed':a.turnoutLow?'turnout':'';}
function activity127RefreshMood(h,report,hour){if(report?.time!==hour||!(report.duration>0)||!activity127Recent(h))return;const cause=activity127OveractiveCause(h);if(h.mood==='Overly-Active'&&!cause){h.mood=(h.fatigue||0)>=70?'No energy':'Neutral';h.lastMoodReason='Completed training recorded; previous inactivity mood cleared.';}else if(h.mood==='Overly-Active')h.lastMoodReason='Completed training recorded. Overly-Active remains because of '+(cause==='feed'?'a current feed mismatch.':cause==='turnout'?'insufficient turnout; training does not replace turnout.':'a current pasture event.');if(report.mood)report.mood[1]=h.mood;}
const ACTIVITY127_FINISH=t2finish;
t2finish=function(h,s,...args){const finished=s.finished,report=ACTIVITY127_FINISH(h,s,...args);if(!finished&&(s.attempts||s.riddenMinutes>0))h.lastActualTrainingHour127=s.createdHour;return report;};
const ACTIVITY127_DISTRIBUTION=careMoodDistribution;
careMoodDistribution=function(h,...args){const p=ACTIVITY127_DISTRIBUTION(h,...args);if(p['Overly-Active']&&activity127Recent(h)&&!activity127OveractiveCause(h)){p.Neutral=(p.Neutral||0)+p['Overly-Active'];delete p['Overly-Active'];}return p;};
const ACTIVITY127_MOOD=mgResolveMood;
mgResolveMood=function(h,...args){const mood=ACTIVITY127_MOOD(h,...args);if(mood==='Overly-Active'&&activity127Recent(h)&&!activity127OveractiveCause(h)){h.lastMoodReason='Recent completed training recorded; no current inactivity cause.';return (h.fatigue||0)>=70?'No energy':'Neutral';}return mood;};
