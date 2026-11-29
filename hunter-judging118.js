/* Small, centred judging variation is fixed to the actual round and combination. */
function hunter118Criteria(show,entry,criteria){
 const key=String(show.id||show.eventId||'hunter-round')+'|'+String(entry.id||entry.horseId||'combination')+'|hunter118',roll=label=>c7Random(key,label);
 const impression=2.8*(roll('round:a')+roll('round:b')-1);
 return criteria.map((criterion,index)=>({...criterion,score:Math.round(clamp(criterion.score+impression+.6*(roll('criterion:'+index+':a')+roll('criterion:'+index+':b')-1),0,100)*10)/10}));
}
