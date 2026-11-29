function coat94Options(values,selected){return values.map(([id,label])=>`<option value="${csEscape(String(id))}"${String(id)===String(selected)?' selected':''}>${csEscape(label)}</option>`).join('');}
function coat94Edit(h,input){
 if(!app.settings.horseStatEditor85||!app.horses.some(row=>row===h&&row.owner==='Your Stable'&&!row.isLeased))return {ok:false,message:'Enable the existing Horse Stat Editor to edit an owned horse’s coat.'};
 return coat94ApplyEdit121(h,input,true);
}
function coat94ApplyEdit121(h,input,save=false){
 const primary=Coat94.primary.get(input.primary),shade=Number(input.shade),expression=Number(input.expression),selected=input.patterns.filter(id=>id!=='none');
 if(!primary||![0,1,2].includes(shade)||![0,1,2].includes(expression)||selected.some(id=>!COAT94_PRIMITIVE_PATTERNS.includes(id)))return {ok:false,message:'Choose a supported primary, shade and pattern.'};
 const random=coat94Rng(h.id+':coat-edit94'),genes=coat94GenesFromPrimary(primary,random),appearance={...primary.visual,primaryHint:primary.id};
 const locus={progressive_grey:['grey','G'],tobiano:['tobiano','TO'],frame_overo:['frame','O'],splashed_white:['splash','SW1'],leopard_complex:['lp','LP']};
 for(const id of selected){if(locus[id])genes[locus[id][0]]=locus[id][1]+'/N';else if(id==='classic_roan'||id==='sabino'||id==='dominant_white'){if(!coat94KitAdd(genes,id==='classic_roan'?'RN':id==='sabino'?'SB1':coat94Profile(h.breed).whiteAllele))return {ok:false,message:'This combination requires more than two KIT alleles. Choose a compatible pair.'};}else appearance[id]=true;}
 if(selected.includes('flaxen')&&primary.base!=='chestnut')return {ok:false,message:'Flaxen is visually expressed on a chestnut background.'};
 if(selected.includes('leopard_complex')){const homo=['Snowcap','Fewspot Leopard','Near Fewspot'].includes(input.lpSubtype),patn=['Leopard','Near Leopard','Fewspot Leopard','Near Fewspot'].includes(input.lpSubtype);genes.lp=homo?'LP/LP':'LP/N';genes.patn1=patn?'PATN1/N':'N/N';}
 const check=coat94Validate(genes);if(!check.valid)return {ok:false,message:check.errors.join('; ')};
 const state={v:1,origin:'edited',breed:h.breed,seed:HorseHealth.hash(h.id+':edited94'),genes,appearance,primary:primary.id,shade,expressionSeed:HorseHealth.hash(h.id+':expression94'),expressionOverrides:Object.fromEntries(selected.map(id=>[id,expression])),lpSubtype:input.lpSubtype};
 coat94Freeze(state,coat94Age(h));coat94Apply(h,state);if(save)saveGame(false);return {ok:true,message:'Coat saved.'};
}
/* Read saved data for every breed without generating new potential during rendering. */
function coat94PotentialMarkup114(h){
 const a=breed94Athlete(h)||{},age=coat94Age(h),knownAge=Number.isFinite(age),values=Object.fromEntries(DISCIPLINES.map(d=>[d,a.potential?.[d]??h.potential?.[d]??h.careerBreedPotential?.caps?.[d]??h.breedPotentialProfile?.caps?.[d]]));
 const number=value=>Number.isFinite(value)?String(Math.round(value*10)/10)+'/100':'Not recorded';
 const potential=Object.entries(values).map(([d,value])=>csEscape(cap(d))+': '+number(value)).join(' · ');
 const savedScope=Number.isFinite(a.jumpScope),estimated=Number.isFinite(values.jumping)?SHOW_LEVELS.jumping.filter(level=>values.jumping>=requiredSkillBand('jumping',level)[0]).at(-1):null;
 const scope=savedScope?a.jumpScope.toFixed(2)+' m':estimated?csEscape(estimated)+' m (estimated from saved potential)':'Not recorded';
 const height=a.projectedMatureHeight||h.projectedMatureHeight||(knownAge&&age>=3?h.height:null);
 const nonridden=a.ridden===false||Breed94.get(h.breed)?.ridden===false;
 const limit=nonridden?'This breed is not used for ridden activities.':!knownAge?'Age not recorded.':age<3?'Too young for ridden work.':age<=5?'Low schooling levels only.':age<7?'Low and medium schooling levels.':'Any schooling band, within this horse’s current training and potential.';
 return `<details data-athletic-potential114><summary>Individual athletic potential · ${csEscape(a.category||'Recorded potential')}</summary><p>${potential}</p><p>Individual jumping scope: ${scope} · Projected mature height: ${csEscape(height||'Not recorded')}. Current schooling, fitness and eligibility still apply.</p><p data-potential-age114>Age: ${knownAge?(Math.floor(age*10)/10)+' years':'Not recorded'} · ${limit}</p><p>Breed references and rarity weights are fictional game balance estimates.</p></details>`;
}
function coat94Markup(h){
 const state=coat94Ensure(h)||coat94Legacy(h),view=coat94Describe(state,coat94Age(h)),athlete=h.athleticPotential94,breed=Breed94.get(h.breed);
 const patterns=view.patterns||[],primary=Coat94.primary.get(state.primary),family=primary?.family||'Bay',editable=app.settings.horseStatEditor85&&h.owner==='Your Stable'&&!h.isLeased;
 let html=`<details class="box" data-ui-key="coat94:${csEscape(h.id)}" data-coat94><summary>Coat &amp; genetics · ${csEscape(view.name||h.coat)}</summary><p>Primary: ${csEscape(view.underlying)} · Shade: ${csEscape(view.shade)}</p><p>Secondary: ${csEscape(view.secondary||'None')}</p>${patterns.map(p=>`<p>${csEscape(p.subtype||Coat94.patterns.get(p.id).name)} · ${Coat94.expressions[p.expression]} expression${p.stage?' · '+csEscape(p.stage):''}</p>`).join('')}<details><summary>Recorded coat genes</summary><p>${csEscape(view.geneticStatus)}</p>${Object.entries(state.genes||{}).map(([key,pair])=>`<p>${csEscape(key)}: ${csEscape(pair)}</p>`).join('')}<p>Shade, fading, flaxen, sooty and other complex appearance traits are not represented as invented single-gene mutations.</p></details>`;
 if(breed)html+=`<p>${csEscape(breed.category)} · ${csEscape(breed.classification)} · Mature range ${csEscape(breed.height.join('–'))} hh · ${csEscape(breed.specialties.join(', '))}</p>`;
 html+=coat94PotentialMarkup114(h);
 if(editable){const active=new Set(patterns.map(p=>p.id)),defaultExpr=patterns.find(p=>p.id!=='progressive_grey')?.expression??1;
 html+=`<details><summary>Edit coat · existing roleplay editor</summary><label>Primary color family<select data-coat94-family>${coat94Options([...new Set([...Coat94.primary.values()].map(p=>p.family))].map(f=>[f,f]),family)}</select></label><label>Primary subtype<select data-coat94-primary>${coat94Options([...Coat94.primary.values()].filter(p=>p.family===family).map(p=>[p.id,p.name]),state.primary)}</select></label><label>Shade<select data-coat94-shade>${coat94Options(Coat94.shades.map((s,i)=>[i,s]),state.shade??1)}</select></label><label>Secondary patterns (multiple compatible choices)<select data-coat94-patterns multiple size="6">${['none',...COAT94_PRIMITIVE_PATTERNS].map(id=>`<option value="${id}"${active.has(id)||!active.size&&id==='none'?' selected':''}>${csEscape(Coat94.patterns.get(id).name)}</option>`).join('')}</select></label><label>Leopard subtype<select data-coat94-lp>${coat94Options(Coat94.lpSubtypes.map(s=>[s,s]),patterns.find(p=>p.id==='leopard_complex')?.subtype||'Spotted Blanket')}</select></label><label>Expression<select data-coat94-expression>${coat94Options(Coat94.expressions.map((s,i)=>[i,s]),defaultExpr)}</select></label><p>Grey expression follows age. Editing affects body-coat information only. Founder breed probabilities apply to generation; inherited genes are preserved.</p><button type="button" data-coat94-apply>Apply coat</button><p role="status" data-coat94-status></p></details>`;
 }
 return html+'</details>';
}
const COAT94_CARD=createHorseCard;
createHorseCard=function(h,...args){coat94Ensure(h);if(h.athleticPotential94&&Number.isFinite(breed94Inches(h.athleticPotential94.projectedMatureHeight))&&breed94Inches(h.athleticPotential94.projectedMatureHeight)>0)breed94Growth(h);const node=COAT94_CARD(h,...args),box=document.createElement('div');box.innerHTML=coat94Markup(h);node.appendChild(box);
 const family=box.querySelector('[data-coat94-family]');if(family)family.onchange=()=>{box.querySelector('[data-coat94-primary]').innerHTML=coat94Options([...Coat94.primary.values()].filter(p=>p.family===family.value).map(p=>[p.id,p.name]),'');};
 const apply=box.querySelector('[data-coat94-apply]');if(apply)apply.onclick=()=>{const result=coat94Edit(h,{primary:box.querySelector('[data-coat94-primary]').value,shade:box.querySelector('[data-coat94-shade]').value,expression:box.querySelector('[data-coat94-expression]').value,lpSubtype:box.querySelector('[data-coat94-lp]').value,patterns:[...box.querySelector('[data-coat94-patterns]').selectedOptions].map(o=>o.value)});box.querySelector('[data-coat94-status]').textContent=result.message;if(result.ok)render();};
 return node;};
const COAT94_SALES=renderSales;
renderSales=function(...args){for(const h of [...csHorses(),...(app.npcStuds||[])])coat94Ensure(h);const out=COAT94_SALES(...args);coat94SalesBreedFilter();return out;};

function coat94SalesBreedFilter(){
 const panel=document.getElementById('sales'),bar=panel?.querySelector('.sales-filter-bar');if(!bar)return;
 const label=document.createElement('label');label.innerHTML='Breed<select data-breed94-filter>'+coat94Options([['All breeds','All breeds'],...coat94Registry().map(b=>[b,b])],app.careSalesBreed94||'All breeds')+'</select>';bar.appendChild(label);
 const select=label.querySelector('select');const apply=()=>{const chosen=app.careSalesBreed94||'All breeds';for(const card of panel.querySelectorAll('.sales-horse-card')){const id=card.querySelector('[data-cs-inquire]')?.dataset.csInquire,l=HorseSales.state(app).listings.find(l=>l.id===id);if(l&&chosen!=='All breeds'&&l.horse.breed!==chosen&&!String(l.horse.breed).includes(chosen+' '))card.remove();}};
 select.onchange=()=>{app.careSalesBreed94=select.value;saveGame(false);renderSales();};apply();
}
