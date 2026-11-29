/* Randomization changes the unsaved creator form only. Section rolls leave other sections intact. */
const CREATOR122_TYPES={foal:[0,2],green:[3,5],developing:[6,9],schoolmaster:[8,18],breeding:[10,20]};
function creator122Controls(dialog){
 const form=dialog.querySelector('form'),all=()=>[...form.querySelectorAll('input[name],select[name]')];
 const get=name=>all().find(input=>input.name===name),set=(name,value)=>{const input=get(name);if(input)input.value=String(value);};
 const choose=items=>items[Math.floor(Math.random()*items.length)],integer=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1)),number=(lo,hi)=>Math.round((lo+Math.random()*(hi-lo))*10)/10;
 const pickSelect=input=>{const choices=[...input.options].filter(o=>!o.disabled);input.value=choose(choices).value;};
 const bar=document.createElement('div');bar.className='creator122-tools';
 bar.innerHTML='<label>Random horse type<select data-random122-type><option value="random">Surprise me</option><option value="foal">Foal / youngster · 0–2</option><option value="green">Green · 3–5</option><option value="developing">Developing · 6–9</option><option value="schoolmaster">Schoolmaster · 8–18</option><option value="breeding">Broodmare / stud · 10–20</option></select></label><button type="button" data-random122-all>Randomize whole horse</button><p class="small">Section buttons reroll only that section. Your notes stay as written.</p><p role="status" aria-live="polite" data-random122-status></p>';
 form.querySelector('header').after(bar);
 const announce=text=>{bar.querySelector('[data-random122-status]').textContent=text;dialog.querySelector('[data-creator-error]').textContent='';};
 function name(){const used=occupiedHorseNames();used.add(horseNameKey(get('name').value));set('name',generateHorseIdentity({used,recent:RECENT_HORSE_NAMES}).name);}
 const nameButton=document.createElement('button');nameButton.type='button';nameButton.dataset.random122Name='';nameButton.textContent='Random name';nameButton.onclick=()=>{name();announce('Name randomized. Other choices kept.');};get('name').parentElement.append(nameButton);
 let generatedType='';
 function profile(){
  const age=Number(get('age').value)||0,type=bar.querySelector('[data-random122-type]').value==='random'?generatedType:bar.querySelector('[data-random122-type]').value;
  const ceiling=age<3?0:age<=5?30:age<7?55:95;
  return {age,type,lo:age<3?0:type==='schoolmaster'?60:type==='developing'?35:5,hi:Math.min(ceiling,type==='green'?25:type==='developing'?60:95)};
 }
 function coat(){
  const breed=get('breed').value,age=Number(get('age').value)||0;
  // Reuse breed-aware coat generation and the creator's own genotype validator.
  for(let attempt=0;attempt<30;attempt++){
   const state=coat94Founder(breed,Math.floor(Math.random()*4294967296),age),patterns=coat94Patterns(state,age),ids=[...new Set(patterns.map(p=>p.id==='sabino_white'?'sabino':p.id).filter(id=>COAT94_PRIMITIVE_PATTERNS.includes(id)))];
   const input={primary:state.primary,shade:state.shade,expression:integer(0,2),patterns:ids,lpSubtype:patterns.find(p=>p.id==='leopard_complex')?.subtype||choose(Coat94.lpSubtypes)};
   if(!coat94ApplyEdit121({id:'creator122-validation',breed,age},input).ok)continue;
   set('primary',input.primary);set('shade',Coat94.shades[input.shade]);set('expression',Coat94.expressions[input.expression]);set('lpSubtype',input.lpSubtype);
   form.querySelectorAll('[name=pattern]').forEach(i=>{i.checked=ids.includes(i.value);});
   for(const key of ['faceMarking','leg:FR','leg:FL','leg:BR','leg:BL'])pickSelect(get(key));return;
  }
  // A simple solid coat is a valid fallback for any supported breed.
  set('primary',[...Coat94.primary.keys()][0]);set('shade','Medium');form.querySelectorAll('[name=pattern]').forEach(i=>{i.checked=false;});
 }
 function roll(section){
  const title=section.querySelector('summary').textContent,inputs=[...section.querySelectorAll('input[name],select[name]')],p=profile();
  if(title==='Identity'){
   name();pickSelect(get('breed'));pickSelect(get('gender'));
   const selected=bar.querySelector('[data-random122-type]').value,type=selected==='random'?choose(Object.keys(CREATOR122_TYPES)):selected,range=CREATOR122_TYPES[type];generatedType=type;
   set('age',integer(...range));if(type==='breeding')set('gender',choose(['Mare','Stallion']));
   const mature=parseFloat(heightFromBreed(get('breed').value))||16.1;
   const age=Number(get('age').value),fraction=age>=3?1:age<1?.6:age<2?.86:.96;
   const inches=Math.round(breed94Inches(String(mature))*fraction);
   set('height',parseFloat(breed94Hands(inches)));set('started',age<3?'Unstarted':'Ridden');set('bredBy','Unknown');return;
  }
  if(title==='Coat & markings'){coat();return;}
  if(title==='Scope & mature size'){
   const breed=get('breed').value,mature=parseFloat(heightFromBreed(breed))||16.1,range=Breed94.get(breed)?.jumpScope||[.8,1.3,1.7];
   set('matureHeight',mature);set('jumpScope',number(range[0],range[2]));return;
  }
  if(title==='Pedigree'){
   for(const role of ['sire','dam']){const candidates=app.horses.filter(h=>h.age>=p.age+3&&!h.deceased&&(role==='dam'?h.gender==='Mare':h.gender==='Stallion'));set('parent:'+role,candidates.length?choose(candidates).id:'');}return;
  }
  for(const input of inputs){
   const key=input.name;
   if(input.type==='checkbox'){input.checked=false;continue;}
   if(input.tagName==='SELECT'){pickSelect(input);continue;}
   if(input.type!=='number')continue;
   let lo=0,hi=Number(input.max)||100;
   if(key.startsWith('stat:skill:')){
    const d=key.split(':')[2],bands=AUCTION86_LEVELS[d];
    // Even an unusually gifted youngster receives age-appropriate current schooling.
    const nextBand=p.age<=5?'medium':p.age<7?'high':null;
    const threshold=nextBand&&bands?Math.min(...bands[nextBand].map(level=>requiredSkillBand(d,level)[0])):100;
    lo=Math.min(p.lo,p.hi);hi=Math.max(0,Math.min(p.hi,threshold-.5));lo=Math.min(lo,hi);
   }else if(key.startsWith('stat:potential:')){lo=p.type==='schoolmaster'?75:p.type==='developing'?60:40;hi=99;}
   else if(key.startsWith('movement:')){lo=45;hi=96;}
   else if(key.startsWith('stat:attribute:')){lo=p.age<3?1:4;hi=p.age<3?4:9;}
   else if(key.startsWith('stat:education:')){lo=p.age<3?0:25;hi=p.age<3?10:90;}
   else if(key.startsWith('stat:learned:')){const positive=/confidence|trust|relaxation|willingness|understanding|recovery/i.test(key);lo=positive?30:0;hi=positive?90:25;}
   else if(key==='stat:horse:behavior'){lo=p.age<3?0:200;hi=p.age<3?100:900;}
   else if(key==='stat:horse:fatigue'){hi=15;}
   else if(key==='soundnessRemainingMonths'){lo=36;hi=240;}
   else{lo=35;hi=Math.min(90,hi);}
   input.value=key==='soundnessRemainingMonths'?integer(lo,hi):number(lo,hi);
  }
  if(title==='Temperament & traits'){
   const selected=[];section.querySelectorAll('[name=trait]').forEach(input=>{if(Math.random()<.18&&!T2_EXCLUSIONS.some(pair=>pair.includes(input.value)&&selected.some(t=>pair.includes(t)))){input.checked=true;selected.push(input.value);}});
  }
  if(title==='Equipment'){
   // Optional equipment stays optional; random generation supplies a straightforward ridden set.
   for(const input of inputs)input.value='None';
   for(const slot of ['saddle','pad','bridle','bit']){const input=get('tack:'+slot);if(input)pickSelect(input);}
   if(['Neck Rope','Hackamore','None'].includes(get('tack:bridle')?.value))set('tack:bit','None');
  }
  if(title==='Health & care'){set('weightStatus','Moderate');set('mood',choose(['Motivated','Happy','Try-Hard','Neutral']));}
 }
 const sections=[...form.querySelectorAll('details')];
 for(const section of sections){
  const title=section.querySelector('summary').textContent,button=document.createElement('button');button.type='button';button.dataset.random122Section=title;button.textContent='Randomize section';button.onclick=()=>{roll(section);announce(title+' randomized. Other sections kept.');};section.querySelector('.creator121-grid').prepend(button);
 }
 bar.querySelector('[data-random122-all]').onclick=()=>{for(const section of sections)roll(section);const age=Number(get('age').value),fraction=age>=3?1:age<1?.6:age<2?.86:.96;set('height',parseFloat(breed94Hands(Math.round(breed94Inches(get('matureHeight').value)*fraction))));for(const input of all().filter(i=>i.name.startsWith('stat:skill:'))){const d=input.name.split(':')[2],potential=get('stat:potential:'+d);if(potential&&Number(potential.value)<Number(input.value))potential.value=input.value;}announce('Whole horse randomized. Review or edit any values before creating.');};
}
