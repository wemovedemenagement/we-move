/* Local acceptance instrumentation only. Never loaded by the production app. */
(async()=>{
 const config=await(await fetch('/recette/config',{cache:'no-store'})).json();
 const blank=()=>({sessionId:config.sessionId,case:'particulier',stage:config.stages[0].id,startedAt:null,records:Object.fromEntries(config.cases.map(c=>[c.kind,Object.fromEntries(config.stages.map(s=>[s.id,{elapsedMs:0,pointerActions:0,keyboardActions:0,fieldChanges:0,reentries:0,blockages:0,completed:false}]))]))});
 const fields=['elapsedMs','pointerActions','keyboardActions','fieldChanges','reentries','blockages'];
 const read=()=>{try{
  const value=JSON.parse(localStorage.getItem(config.storageKey));
  if(value?.sessionId!==config.sessionId||!config.cases.some(c=>c.kind===value.case)||!config.stages.some(s=>s.id===value.stage)||!(value.startedAt===null||Number.isSafeInteger(value.startedAt)&&value.startedAt>0&&value.startedAt<=Date.now()))return blank();
  const clean=blank();clean.case=value.case;clean.stage=value.stage;clean.startedAt=value.startedAt;
  for(const c of config.cases)for(const s of config.stages){const source=value.records?.[c.kind]?.[s.id],target=clean.records[c.kind][s.id];if(!source||!fields.every(k=>Number.isFinite(source[k])&&source[k]>=0)||typeof source.completed!=='boolean')return blank();for(const key of fields)target[key]=source[key];target.completed=source.completed;}
  return clean;
 }catch{return blank();}};
 const write=value=>localStorage.setItem(config.storageKey,JSON.stringify(value));
 const row=value=>value.records[value.case][value.stage];
 const stop=value=>{if(value.startedAt!==null){row(value).elapsedMs+=Math.max(0,Date.now()-value.startedAt);value.startedAt=null;}};
 if(!location.pathname.startsWith('/recette')){
  const count=key=>{const value=read();if(value.startedAt===null)return;row(value)[key]++;write(value);};
  document.addEventListener('pointerdown',()=>count('pointerActions'),true);
  document.addEventListener('keydown',event=>{if(!event.repeat&&['Enter',' '].includes(event.key)&&event.target instanceof Element&&event.target.closest('button,a,[role="button"],input[type="checkbox"],input[type="radio"]'))count('keyboardActions');},true);
  document.addEventListener('change',event=>{if(event.target instanceof Element&&event.target.matches('input,select,textarea'))count('fieldChanges');},true);
  document.addEventListener('click',event=>{const link=event.target instanceof Element?event.target.closest('a'):null;if(link&&/^(https?:|mailto:|tel:)/i.test(link.getAttribute('href')||'')){event.preventDefault();alert('Contact ou lien externe désactivé dans cet exercice local.');}},true);
  return;
 }
 const $=id=>document.getElementById(id),format=ms=>{const seconds=Math.floor(ms/1000);return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');};
 for(const item of config.cases)$('case').add(new Option(item.kind==='particulier'?'Particulier · Paris → Versailles':'Entreprise · Montreuil → Nanterre',item.kind));
 for(const stage of config.stages)$('stage').add(new Option(stage.label,stage.id));
 const render=()=>{
  const value=read(),current=row(value);$('case').value=value.case;$('stage').value=value.stage;
  $('duration').textContent=format(current.elapsedMs+(value.startedAt===null?0:Math.max(0,Date.now()-value.startedAt)));$('interactions').textContent=current.pointerActions+current.keyboardActions;$('changes').textContent=current.fieldChanges;$('difficulties').textContent=current.reentries+current.blockages;
  $('start').disabled=value.startedAt!==null;$('pause').disabled=value.startedAt===null;$('finish').disabled=current.completed&&value.startedAt===null;
  $('start').textContent=current.elapsedMs>0?'Reprendre l’étape':'Démarrer l’étape';
  $('status').textContent=value.startedAt!==null?'Mesure en cours · travaillez dans l’onglet du CRM':current.completed?'Étape terminée par votre confirmation':'Mesure en pause · aucune action dans le CRM n’est comptée';
  $('results').replaceChildren(...config.stages.map(stage=>{const r=value.records[value.case][stage.id],tr=document.createElement('tr');for(const text of [stage.label,format(r.elapsedMs+(value.stage===stage.id&&value.startedAt!==null?Math.max(0,Date.now()-value.startedAt):0)),r.pointerActions+r.keyboardActions,r.completed?'Terminée':value.stage===stage.id&&value.startedAt!==null?'En cours':'À mesurer']){const td=document.createElement('td');td.textContent=text;tr.append(td);}return tr;}));
 };
 const change=callback=>{const value=read();callback(value);write(value);render();};
 $('case').addEventListener('change',()=>change(value=>{stop(value);value.case=$('case').value;}));$('stage').addEventListener('change',()=>change(value=>{stop(value);value.stage=$('stage').value;}));
 $('start').addEventListener('click',()=>change(value=>{if(value.startedAt===null){value.startedAt=Date.now();row(value).completed=false;}}));$('pause').addEventListener('click',()=>change(stop));$('finish').addEventListener('click',()=>change(value=>{stop(value);row(value).completed=true;}));
 $('reentry').addEventListener('click',()=>change(value=>{row(value).reentries++;}));$('blockage').addEventListener('click',()=>change(value=>{row(value).blockages++;}));
 $('export').addEventListener('click',()=>{
  const value=read();stop(value);write(value);render();
  const report={exportedAt:new Date().toISOString(),scope:config.scope,crmEntry:config.entry,mode:'recette locale à validation humaine',professionalValidation:'À confirmer séparément par le gérant.',measurementLimitations:['Temps déclaré par démarrage/pause, incluant attentes et changements d’onglet.','Interactions = pressions de pointeur et activations clavier dans le CRM.','Changements de champs distincts des ressaisies signalées manuellement.','Les reprises cumulent les mesures de la même étape.','Aucune comparaison PARC/SAFARI réalisée.'],privacy:'Aucun contenu des champs, nom de client, adresse, e-mail ou texte saisi collecté.',sessionId:value.sessionId,records:value.records};
  const href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=href;a.download='recette-we-move-'+config.date+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(href),1000);
 });
 if(!localStorage.getItem(config.storageKey))write(blank());addEventListener('storage',event=>{if(event.key===config.storageKey)render();});setInterval(render,1000);render();
})();
