/* Match the save codec's existing reference compaction on an isolated snapshot. */
async function saveLegacySnapshot123(data){
 const state=data.storage===true&&data.state?data.state:data,storage=data.storage===true&&!!data.state;
 try{
  const owned=new Set((state.horses||[]).map(h=>h.id));
  for(const contract of state.auctions3?.contracts||[])if(contract.delivered&&owned.has(contract.horse?.id))contract.horse={id:contract.horse.id};
  const collections=[...(state.auctions3?.collections||[]),...(state.auctions3?.deferredCollections87||[])],current=new Set(collections.flatMap(c=>c.lots).map(l=>l.horseId));
  for(const rider of state.career?.npcs||[])if(rider.horses?.some(h=>current.has(h.id)))rider.horses=rider.horses.map(h=>current.has(h.id)?{id:h.id}:h);
  const payload=JSON.stringify(state);
  if(storage&&payload.length>=4000000&&typeof CompressionStream!=='undefined'&&typeof DecompressionStream!=='undefined'){
   const payloadGzip=await new Response(new Blob([payload]).stream().pipeThrough(new CompressionStream('gzip'))).blob();
   self.postMessage({payload:null,payloadEncoding:'gzip',payloadGzip});
  }else self.postMessage({payload});
 }catch(error){self.postMessage({error:error.message});}
};

// A large career ledger is encoded and compressed in batches. No full ledger tree
// or full uncompressed JSON string is retained in the save worker.
let stream123=null,queue123=Promise.resolve();
function beginSnapshot123(data){
 const state=data.state,owned=new Set((state.horses||[]).map(h=>h.id));
 for(const contract of state.auctions3?.contracts||[])if(contract.delivered&&owned.has(contract.horse?.id))contract.horse={id:contract.horse.id};
 const current=new Set([...(state.auctions3?.collections||[]),...(state.auctions3?.deferredCollections87||[])].flatMap(c=>c.lots||[]).map(l=>l.horseId));
 for(const rider of state.career?.npcs||[])if(rider.horses?.some(h=>current.has(h.id)))rider.horses=rider.horses.map(h=>current.has(h.id)?{id:h.id}:h);
 const career={...state.career};delete career.meets;delete state.career;
 const root=JSON.stringify(state),world=JSON.stringify(career),compressed=data.storage&&typeof CompressionStream!=='undefined'&&typeof DecompressionStream!=='undefined';
 const encoder=new TextEncoder(),codec=compressed?new CompressionStream('gzip'):null;
 stream123={first:true,parts:compressed?null:[],encoder,writer:codec?.writable.getWriter(),blob:codec?new Response(codec.readable).blob():null};
 return root.slice(0,-1)+',"career":'+world.slice(0,-1)+(world==='{}'?'':',')+'"meets":{';
}
async function writeSnapshot123(text){
 if(!stream123.writer){stream123.parts.push(text);return;}
 // Bounded temporary encoded buffers; avoid Blob([fullJSON]) copies.
 for(let i=0;i<text.length;){let end=Math.min(text.length,i+131072);const last=text.charCodeAt(end-1);if(end<text.length&&last>=0xD800&&last<=0xDBFF)end--;await stream123.writer.write(stream123.encoder.encode(text.slice(i,end)));i=end;}
}
self.onmessage=({data})=>{
 if(!data.type?.startsWith('snapshot-')){saveLegacySnapshot123(data);return;}
 try{
  let text='';
  if(data.type==='snapshot-start123')text=beginSnapshot123(data);
  else if(data.type==='snapshot-meets123'){
   text=data.entries.map(([id,meet])=>{const prefix=stream123.first?'':',';stream123.first=false;return prefix+JSON.stringify(id)+':'+JSON.stringify(meet);}).join('');
  }else if(data.type==='snapshot-end123')text='}}}';
  const end=data.type==='snapshot-end123';
  queue123=queue123.then(async()=>{
   await writeSnapshot123(text);self.postMessage({type:'save-progress123'});
   if(end){
    if(stream123.writer){await stream123.writer.close();self.postMessage({payload:null,payloadEncoding:'gzip',payloadGzip:await stream123.blob});}
    else self.postMessage({payload:stream123.parts.join('')});stream123=null;
   }
  }).catch(error=>{self.postMessage({error:error.message});});
 }catch(error){self.postMessage({error:error.message});}
};
