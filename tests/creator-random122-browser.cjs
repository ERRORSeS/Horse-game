const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});try{
 const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(process.env.GAME_URL||'http://localhost:8134');await page.waitForFunction(()=>Save3.ready);
 await page.evaluate(()=>{changeTab('horses');renderHorses();});await page.locator('[data-create-horse121]').click();
 const snapshot=()=>page.evaluate(()=>Object.fromEntries([...document.querySelectorAll('#creator121 input[name],#creator121 select[name]')].map((i,n)=>[i.name+':'+n,i.type==='checkbox'?i.checked:i.value])));
 const before=await snapshot(),name=await page.locator('#creator121 [name=name]').inputValue();await page.locator('[data-random122-name]').click();const after=await snapshot();assert.notEqual(await page.locator('#creator121 [name=name]').inputValue(),name);for(const k of Object.keys(before))if(!k.startsWith('name:'))assert.equal(after[k],before[k],k);
 await page.locator('#creator121 [name=notes]').fill('Keep my handwritten notes.');
 await page.locator('#creator121 summary').filter({hasText:/^Movement quality$/}).click();const movementBefore=await snapshot();await page.locator('[data-random122-section="Movement quality"]').click();const movementAfter=await snapshot();assert(Object.keys(movementBefore).some(k=>k.startsWith('movement:')&&movementBefore[k]!==movementAfter[k]));for(const k of Object.keys(movementBefore))if(!k.startsWith('movement:'))assert.equal(movementAfter[k],movementBefore[k],k);
 const batch=await page.evaluate(()=>{
  const dialog=document.getElementById('creator121'),form=dialog.querySelector('form'),type=dialog.querySelector('[data-random122-type]'),button=dialog.querySelector('[data-random122-all]'),names=new Set(),breeds=new Set(),counts={},initial={count:app.horses.length,money:app.money},timing=performance.now();
  for(const [kind,range]of Object.entries(CREATOR122_TYPES)){
   type.value=kind;for(let i=0;i<25;i++){
    button.click();const data=new FormData(form),age=Number(data.get('age'));if(age<range[0]||age>range[1])throw Error('Age preset '+kind);
    const invalid=[...form.querySelectorAll('input,select')].filter(i=>!i.checkValidity());if(invalid.length)throw Error('Invalid randomized field '+invalid.map(i=>i.name+':'+i.value));
    const coat=coat94ApplyEdit121({id:'random122-test',breed:data.get('breed'),age},{primary:data.get('primary'),shade:Coat94.shades.indexOf(data.get('shade')),expression:Coat94.expressions.indexOf(data.get('expression')),patterns:data.getAll('pattern'),lpSubtype:data.get('lpSubtype')});if(!coat.ok)throw Error(coat.message);
    if(kind==='foal'&&(data.get('started')!=='Unstarted'||[...data].some(([k,v])=>k.startsWith('stat:skill:')&&Number(v)!==0)))throw Error('Foal schooling');
    if(kind==='breeding'&&data.get('gender')==='Gelding')throw Error('Breeding gelding');
    const traits=data.getAll('trait');if(T2_EXCLUSIONS.some(pair=>pair.every(t=>traits.includes(t))))throw Error('Conflicting traits');
    if(data.get('notes')!=='Keep my handwritten notes.')throw Error('Notes overwritten');
    names.add(data.get('name'));breeds.add(data.get('breed'));counts[kind]=(counts[kind]||0)+1;
   }
  }
  if(app.horses.length!==initial.count||app.money!==initial.money)throw Error('Randomization mutated career');
  return {names:names.size,breeds:breeds.size,counts,ms:performance.now()-timing};
 });assert(batch.names>100);assert(batch.breeds>10);
 await page.locator('[data-random122-type]').selectOption('schoolmaster');await page.locator('[data-random122-all]').click();const expected=await page.evaluate(()=>{const f=new FormData(document.querySelector('#creator121 form'));return {name:f.get('name'),age:Number(f.get('age')),breed:f.get('breed'),walk:Number(f.get('movement:walk')),money:app.money,count:app.horses.length};});
 await page.locator('#creator121 button[type=submit]').click();await page.locator('#creator121').waitFor({state:'detached'});const id=await page.evaluate(async e=>{const h=app.horses.find(h=>h.name===e.name);if(!h||h.age!==e.age||h.breed!==e.breed||h.movement100.walk!==e.walk||app.selectedHorseId!==h.id||app.money!==e.money||app.horses.length!==e.count+1)throw Error('Created horse differs from visible random choices');Save3.enqueue();await Save3.flush();return h.id;},expected);
 await page.reload();await page.waitForFunction(()=>Save3.ready);assert.deepEqual(await page.evaluate(id=>{const h=app.horses.find(h=>h.id===id);return {name:h.name,age:h.age,breed:h.breed,walk:h.movement100.walk};},id),{name:expected.name,age:expected.age,breed:expected.breed,walk:expected.walk});
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>{document.documentElement.dataset.theme='dark';creator121Open();});assert(await page.locator('[data-random122-all]').isVisible());assert(await page.locator('[data-random122-name]').isVisible());const dimensions=await page.locator('#creator121').evaluate(d=>({width:d.clientWidth,scroll:d.scrollWidth}));assert(dimensions.scroll<=dimensions.width+1);await page.locator('[data-cancel]').click();assert.deepEqual(errors,[]);console.log('PASS name/section isolation, 125 valid varied presets, healthy unstarted foals, trait and coat validation, no career mutations before create, native free creation and saved random values, dark mobile layout: '+JSON.stringify(batch));
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
