/* Structured cloning captures one atomic snapshot; JSON encoding happens off the UI thread. */
function serializeAppStateInBackground({storage=false}={}){
 if(typeof Worker==='undefined')return Promise.resolve(serializeAppState());
 mgCleanupAssignments();mgState();
 return new Promise((resolve,reject)=>{
  let worker;
  try{worker=new Worker(new URL('save-serialize-worker.js?v=123',document.baseURI));}catch(error){resolve(serializeAppState());return;}
  let timeout,settled=false;
  const visibilityChanged=()=>watchdog();
  const finish=(error,payload)=>{if(settled)return;settled=true;clearTimeout(timeout);document.removeEventListener('visibilitychange',visibilityChanged);worker.terminate();if(error)reject(Error(error));else resolve(payload);};
  const watchdog=()=>{if(settled)return;clearTimeout(timeout);timeout=setTimeout(()=>{if(document.visibilityState==='hidden'){watchdog();return;}finish('Preparing the save timed out. Retry saving or export your progress.');},30000);};
  // Background suspension is not stalled serialization. Give resumed workers a fresh budget.
  document.addEventListener('visibilitychange',visibilityChanged);watchdog();
  worker.onmessage=({data})=>{if(data.type==='save-progress123'){watchdog();return;}finish(data.error,storage?data:data.payload);};
  worker.onerror=event=>{event.preventDefault();finish(event.message||'Preparing the save failed.');};
  try{
   const meets=app.career?.meets,ids=meets?Object.keys(meets):[];
   if(storage&&ids.length>256){
    // Post every chunk in this same task: mutations cannot interleave with the snapshot.
    // The worker serializes/releases batches instead of retaining a second whole ledger.
    worker.postMessage({type:'snapshot-start123',storage,state:{...app,career:{...app.career,meets:null}}});
    for(let i=0;i<ids.length;i+=64)worker.postMessage({type:'snapshot-meets123',entries:ids.slice(i,i+64).map(id=>[id,meets[id]])});
    worker.postMessage({type:'snapshot-end123'});
   }else worker.postMessage(storage?{storage:true,state:app}:app);
  }catch(error){finish(error.message);}
 });
}

// Avoid starting a large autosave snapshot in the middle of a burst of player input.
let saveLastInputAt=0;
for(const event of ['pointerdown','keydown','input','change'])document.addEventListener(event,()=>saveLastInputAt=performance.now(),true);
function scheduleAutomaticSave(callback,{queuedAt=performance.now()}={}){
 let cancelled=false,timer=null,idle=null;
 const blocked=()=>typeof timeSkipTask!=='undefined'&&timeSkipTask||(performance.now()-queuedAt<5000&&(performance.now()-saveLastInputAt<1000||globalThis.navigator?.scheduling?.isInputPending?.({includeContinuous:true})));
 const run=()=>{if(cancelled)return;if(blocked()){timer=setTimeout(run,100);return;}if(typeof requestIdleCallback==='function')idle=requestIdleCallback(()=>{idle=null;if(blocked())timer=setTimeout(run,100);else if(!cancelled)callback();},{timeout:2000});else callback();};
 timer=setTimeout(run,600);
 return ()=>{cancelled=true;if(timer!==null)clearTimeout(timer);if(idle!==null&&typeof cancelIdleCallback==='function')cancelIdleCallback(idle);};
}
