/* One age authority for manual edits, including legacy saves. */
function horseSetAge121(h,value){
 const age=Number(value);if(!Number.isInteger(age)||age<0||age>40)throw Error('Age must be a whole number from 0 to 40.');
 h.age=age;h.birthYear=app.year-age;h.ageMonths=age*12;h.birthDate={year:h.birthYear,month:app.month,day:app.day||1};
 if(h.coatGenetics94)h.coatGenetics94.bornHour=pastureCalendarHour(h.birthYear,app.month,app.day||1,0);
 return h;
}
const CREATOR121_LOAD=hydrateFromSave;
hydrateFromSave=function(data,...args){
 // Repair before other loaders calculate growth or eligibility from stale birth dates.
 for(const h of data?.horses||[])if(h.owner==='Your Stable'&&!h.isLeased&&Number.isInteger(h.age)){
 const year=Number(data.year);if(Number.isFinite(year)){
 const expected=year-h.age;
 if(h.birthYear!==expected||h.birthDate&&h.birthDate.year!==expected){h.birthYear=expected;h.ageMonths=h.age*12;h.birthDate={year:expected,month:data.month||1,day:data.day||1};if(h.coatGenetics94)h.coatGenetics94.bornHour=((expected*12+(data.month||1)-1)*30+(data.day||1)-1)*24;}
 }}
 return CREATOR121_LOAD(data,...args);
};
function creator121Open(){
 document.getElementById('creator121')?.remove();
 const h=baseHorse('untrained','player');t2horse(h);rrHorse(h);movement100(h);
 h.preexistingHealthProcessed=true;h.medicalConditions=[];h.legacyMedicalRecords=[];h.prescriptions=[];h.retiredForever=false;h.retiredToBreeding=false;h.deceased=false;
 const dialog=document.createElement('dialog');dialog.id='creator121';dialog.className='creator121';
 const esc=v=>csEscape(String(v??'')),options=(items,value)=>items.map(v=>`<option value="${esc(v)}"${v===value?' selected':''}>${esc(v)}</option>`).join('');
 const field=(key,label,value,type='text',extra='')=>`<label>${esc(label)}<input name="${esc(key)}" type="${type}" value="${esc(value)}" ${extra}></label>`;
 const select=(key,label,items,value)=>`<label>${esc(label)}<select name="${key}">${options(items,value)}</select></label>`;
 const section=(title,body,open=false)=>`<details${open?' open':''}><summary>${title}</summary><div class="creator121-grid">${body}</div></details>`;
 const numeric=(key,label,value,max=100)=>field(key,label,value,'number',`min="0" max="${max}" step="any" required`);
 const fields=horseEditor85Fields(h).filter(f=>f.category!=='identity');
 dialog.innerHTML=`<form><header><p class="stable-eyebrow">Your stable · Free creation</p><h2>Create a horse</h2><p>Choose your horse’s details. Open a section to fine-tune it; closed sections keep their values.</p></header>`+
 section('Identity',field('name','Name',h.name,'text','required maxlength="80"')+select('breed','Breed',BREEDS,h.breed)+select('gender','Sex',['Mare','Stallion','Gelding'],h.gender)+field('age','Age (whole years)',6,'number','min="0" max="40" step="1" required')+field('height','Height (hands)',parseFloat(h.height)||16.1,'number','min="5" max="22" step="0.1" required')+field('bredBy','Breeder',h.bredBy||'Your Stable')+field('notes','Profile notes','')+select('started','Ridden education',['Unstarted','Ridden'],'Unstarted'),true)+
 section('Coat & markings',`<label>Primary coat<select name="primary">${[...Coat94.primary.values()].map(p=>`<option value="${esc(p.id)}">${esc(p.name||p.id)}</option>`).join('')}</select></label>`+select('shade','Shade',Coat94.shades,'Medium')+select('expression','Pattern expression',Coat94.expressions,'Medium')+select('lpSubtype','Leopard subtype',Coat94.lpSubtypes,'Blanket')+select('faceMarking','Face marking',['None',...FACE_MARKINGS],h.faceMarking)+['FR','FL','BR','BL'].map(k=>select('leg:'+k,{FR:'Front right',FL:'Front left',BR:'Back right',BL:'Back left'}[k],SOCKS,'None')).join('')+`<fieldset><legend>Coat patterns</legend>${COAT94_PRIMITIVE_PATTERNS.map(id=>`<label class="creator121-check"><input type="checkbox" name="pattern" value="${id}">${esc(Coat94.patterns.get(id)?.name||id)}</label>`).join('')}</fieldset>`)+
 section('Temperament & traits',select('personality','Personality',PERSONALITIES,h.personality)+select('trainingPreference','Training preference',['Low','Medium','High'],h.trainingPreference)+numeric('social','Sociability',h.social)+numeric('qualityOfLife','Quality of life',h.qualityOfLife)+`<fieldset><legend>Personality traits</legend>${[...new Set(T2_TRAIT_RULES.map(r=>r[0]))].map(t=>`<label class="creator121-check"><input type="checkbox" name="trait" value="${esc(t)}">${esc(t)}</label>`).join('')}</fieldset>`)+
 section('Scope & mature size',field('jumpScope','Jumping scope (metres)',1.3,'number','min="0" max="2" step="0.01" required')+field('matureHeight','Projected mature height (hands)',16.1,'number','min="5" max="22" step="0.1" required')+'<p>Current schooling and age still determine which classes this horse can enter.</p>')+
 section('Movement quality',MOVEMENT100_KEYS.map(k=>numeric('movement:'+k,k,h.movement100[k])).join(''))+
 [...new Set(fields.map(f=>f.category))].map(cat=>section({technical:'Current schooling · technical skills',riding:'Riding attributes',learned:'Learned behaviors (including avoidance)',natural:'Natural temperament',other:'Behavior, confidence & condition',education:'Aid education',potential:'Athletic potential'}[cat]||cat,fields.filter(f=>f.category===cat).map(f=>numeric('stat:'+f.id,f.label,Number(f.get()||0),f.max)).join(''))).join('')+
 section('Pedigree', ['sire','dam'].map(role=>`<label>${role==='sire'?'Sire':'Dam'}<select name="parent:${role}"><option value="">Unknown</option>${app.horses.filter(p=>role==='dam'?p.gender==='Mare':p.gender!=='Mare').map(p=>`<option value="${esc(p.id)}">${esc(p.name)} · ${esc(p.breed)}</option>`).join('')}</select></label>`).join(''))+
 section('Equipment', [...new Set(MG_CATALOG.filter(t=>t.slot!=='supply').map(t=>t.slot))].map(slot=>select('tack:'+slot,slot,['None',...MG_CATALOG.filter(t=>t.slot===slot).map(t=>t.name)],'None')).join(''))+
 section('Lifelong conditions', ['vision','lameness','limb'].map(kind=>`<label class="creator121-check"><input type="checkbox" name="lifelong127" value="${kind}">${{vision:'Blindness / vision disability',lameness:'Chronic lameness',limb:'Permanent limb condition'}[kind]}</label>`).join('')+select('workLimit127','Permitted workload',['Light work only','Groundwork only'],'Light work only')+'<p>These lasting conditions limit serious training and ridden competition. Automatic trainers select suitable gentle groundwork instead.</p>')+
 section('Health & care',select('weightStatus','Body condition',WEIGHTS,'Moderate')+select('mood','Mood',['Motivated','Happy','Try-Hard','Neutral','Unhappy'],'Neutral')+select('healthGenetics','Health genetics',['Low','Medium','High'],h.healthGenetics)+select('conformation','Conformation',CONFORMATION,h.conformation)+numeric('soundnessRemainingMonths','Remaining soundness (months)',h.soundnessRemainingMonths||120,480)+numeric('hoofCare','Hoof care',100)+numeric('stallCleanliness','Stall cleanliness',100)+numeric('turnoutQuality','Turnout quality',100)+`<p>Height uses hands: the decimal digit must be 0–3 (for example, 16.2).</p><p>Starts with the lifelong conditions selected above, if any, and no active treatment or invented competition history.</p>`)+
 `<p role="alert" data-creator-error></p><footer><span>Free · $0</span><button type="button" data-cancel>Cancel</button><button type="submit">Create & open profile</button></footer></form>`;
 document.body.append(dialog);
 dialog.querySelector('[data-cancel]').onclick=()=>dialog.close();dialog.onclose=()=>dialog.remove();
 dialog.querySelectorAll('[name=trait]').forEach(input=>input.onchange=()=>{if(input.checked)for(const pair of T2_EXCLUSIONS.filter(p=>p.includes(input.value)))dialog.querySelectorAll('[name=trait]').forEach(other=>{if(other!==input&&pair.includes(other.value))other.checked=false;});});
 dialog.querySelector('form').onsubmit=e=>{e.preventDefault();const form=e.target;if(!form.reportValidity())return;const d=new FormData(form),get=k=>d.get(k);
 try{
 for(const key of ['height','matureHeight']){const inches=Math.round((Number(get(key))%1)*10);if(inches>3)throw Error('Use a height in hands with 0–3 inches, such as 16.2.');}
 h.name=get('name').trim();if(!h.name)throw Error('Enter a horse name.');h.breed=get('breed');h.gender=get('gender');h.height=String(get('height'));delete h.athleticPotential94;applyBreedPotential(h);horseSetAge121(h,Number(get('age')));
 for(const key of ['bredBy','notes','personality','trainingPreference','healthGenetics','conformation','weightStatus','mood'])h[key]=get(key);
 for(const key of ['height','social','qualityOfLife','soundnessRemainingMonths','hoofCare','stallCleanliness','turnoutQuality'])h[key]=key==='height'?String(get(key)):Number(get(key));
 for(const f of fields)f.set(Number(get('stat:'+f.id)));
 h.training2.traits=d.getAll('trait');for(const key of MOVEMENT100_KEYS)h.movement100[key]=Number(get('movement:'+key));h.movement100.origin='created';
 const result=coat94ApplyEdit121(h,{primary:get('primary'),shade:Coat94.shades.indexOf(get('shade')),expression:Coat94.expressions.indexOf(get('expression')),patterns:d.getAll('pattern'),lpSubtype:get('lpSubtype')});if(!result.ok)throw Error(result.message);
 horseSetAge121(h,h.age);h.faceMarking=get('faceMarking');h.legMarkings=Object.fromEntries(['FR','FL','BR','BL'].map(k=>[k,get('leg:'+k)]));h.socks=socksFromLegMarkings(h.legMarkings);
 // Explicit potential remains authoritative after save/load and breed recalculation.
 if(h.athleticPotential94){h.athleticPotential94.potential={...h.potential};h.athleticPotential94.projectedMatureHeight=String(get('matureHeight'));}
 h.requiresBreakingIn=get('started')==='Unstarted';h.manualRidabilityOverride=!h.requiresBreakingIn;h.ridingEducationOverride=!h.requiresBreakingIn;
 h.pedigree={sire:null,dam:null,sireSire:null,sireDam:null,damSire:null,damDam:null};for(const role of ['sire','dam']){const parent=app.horses.find(p=>p.id===get('parent:'+role));if(parent){h[role+'Id']=parent.id;h.pedigree[role]=parent.name;h.pedigree[role+'Sire']=parent.pedigree?.sire||null;h.pedigree[role+'Dam']=parent.pedigree?.dam||null;}}
 h.tack=Object.fromEntries([...new Set(MG_CATALOG.filter(t=>t.slot!=='supply').map(t=>t.slot))].map(slot=>[slot,get('tack:'+slot)]));h.equipmentRefs={};
 h.athleticPotential94 ||= {v:1,breed:h.breed,ridden:true,category:'Custom',target:'jumping',bonus:0,potential:{...h.potential},subskills:{},source:'Horse creator',inherited:false};
 if(h.athleticPotential94){h.athleticPotential94.breed=h.breed;h.athleticPotential94.jumpScope=Number(get('jumpScope'));h.athleticPotential94.projectedMatureHeight=String(get('matureHeight'));}
 h.creatorScope121=Number(get('jumpScope'));h.creatorMatureHeight121=String(get('matureHeight'));
 h.congenital126=d.getAll('lifelong127').map(kind=>({kind,label:({vision:'Congenital blindness',lameness:'Persistent congenital lameness',limb:'Permanent limb condition'})[kind],lifelong:true,workLimit127:get('workLimit127')==='Groundwork only'?'ground':'light',source:'Horse creator'}));
 h.owner='Your Stable';h.isLeased=false;mgSizing(h);h.creator121=true;app.horses.push(h);for(const [slot,name]of Object.entries(h.tack)){if(name!=='None'){const item=mgNewItem(name);mgState().items.push(item);mgAssign(item,h,slot);}}app.selectedHorseId=h.id;saveGame(false);dialog.close();changeTab('horses');renderHorses();
 }catch(error){dialog.querySelector('[data-creator-error]').textContent=error.message;}
 };
 creator122Controls(dialog);
 dialog.showModal();
}
const CREATOR121_HORSES=renderHorses;
renderHorses=function(...args){const out=CREATOR121_HORSES(...args),panel=document.getElementById('horses');if(panel&&!panel.querySelector('[data-create-horse121]')){const button=document.createElement('button');button.type='button';button.dataset.createHorse121='';button.textContent='+ Create a horse · Free';button.onclick=creator121Open;panel.prepend(button);}return out;};
const CREATOR121_CARD=createHorseCard;
createHorseCard=function(h,...args){const node=CREATOR121_CARD(h,...args);if(h.owner==='Your Stable'&&!h.isLeased){const details=document.createElement('details');details.innerHTML=`<summary>Edit age</summary><label>Age in whole years<input type="number" min="0" max="40" step="1" value="${Number(h.age)||0}" required></label><button type="button">Save age</button><p role="status"></p>`;details.querySelector('button').onclick=()=>{try{const input=details.querySelector('input');if(!input.reportValidity())return;horseSetAge121(h,Number(input.value));saveGame(false);renderHorses();}catch(e){details.querySelector('p').textContent=e.message;}};node.append(details);}return node;};
