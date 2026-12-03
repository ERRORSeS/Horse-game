/* One-time registry actions never rewrite a horse's recurring schedule. */
function conformationBulk124(action,typeKey){
 const month=currentMonthIndex(),type=CONFORMATION_SHOW_TYPES.find(t=>t.key===typeKey);
 if(!['register','scratch'].includes(action))return {ok:false,message:'Choose a conformation action.'};
 if(action==='register'&&(!type||type.specialMonth&&type.specialMonth!==app.month))return {ok:false,message:'Choose a show available this month.'};
 let registered=0,scratched=0,skipped=0;
 for(const h of app.horses){
  const pending=Array.isArray(h.pendingConformationShows)?h.pendingConformationShows:[];
  const kept=pending.filter(entry=>entry.monthIndex!==month);
  scratched+=pending.length-kept.length;h.pendingConformationShows=kept;
  h.conformationOverrideMonth124=month;
  if(action==='register'){
   if(h.deceased||h.retiredForever||!['Mare','Stallion'].includes(h.gender)||!pregnancyStage(h).canCompete){skipped++;continue;}
   registerConformationShow(h,type.key);registered++;
  }
 }
 const message=action==='scratch'?`Scratched ${scratched} conformation entries for all horses this month. Future entries and recurring schedules are unchanged and resume when next due.`:`Registered ${registered} horse(s) for ${type.label} this month; ${skipped} ineligible horse(s) skipped. Recurring schedules are unchanged.`;
 pushReport(message);saveGame(false);return {ok:true,message,registered,scratched,skipped};
}
const BULK124_AUTO=processAutoConformation;
processAutoConformation=function(h,...args){if(h.conformationOverrideMonth124===currentMonthIndex())return;return BULK124_AUTO(h,...args);};
const BULK124_REGISTRIES=renderRegistries;
renderRegistries=function(...args){
 const out=BULK124_REGISTRIES(...args),panel=document.getElementById('registries');if(!panel)return out;
 const section=document.createElement('details');section.className='box';section.dataset.uiKey='conformation-bulk124';
 const types=CONFORMATION_SHOW_TYPES.filter(t=>!t.specialMonth||t.specialMonth===app.month);
 section.innerHTML='<summary>Conformation shows · All horses</summary><p>Apply a one-time choice for this month without changing individual automatic schedules. Normal show eligibility still applies.</p><label>Show choice<select data-conformation-bulk124-type>'+types.map(t=>`<option value="${csEscape(t.key)}">${csEscape(t.label)}</option>`).join('')+'</select></label><button type="button" data-conformation-bulk124-register>Register all to selected show</button><button type="button" data-conformation-bulk124-scratch>Don&#39;t show all horses</button><p class="small">Register all replaces this month’s entries. Don&#39;t show all horses scratches only this month’s pending conformation entries. Future entries are kept. Automatic registration is suppressed for the rest of this month, then your existing schedules resume.</p><p role="status" data-conformation-bulk124-status></p>';
 const select=section.querySelector('select'),button=section.querySelector('[data-conformation-bulk124-register]');
 const selectionKey='registries|bulk124|type';if(types.some(t=>t.key===app.uiSelections?.[selectionKey]))select.value=app.uiSelections[selectionKey];
 const label=()=>{(app.uiSelections ||= {})[selectionKey]=select.value;button.textContent='Register all to '+(types.find(t=>t.key===select.value)?.label||'selected show');};select.onchange=label;label();
 const run=action=>{const result=conformationBulk124(action,select.value);renderRegistries();const live=panel.querySelector('[data-ui-key="conformation-bulk124"]');if(live){live.open=true;live.querySelector('[role=status]').textContent=result.message;}};
 button.onclick=()=>run('register');section.querySelector('[data-conformation-bulk124-scratch]').onclick=()=>run('scratch');
 panel.querySelector('h2')?.after(section);return out;
};
