/* Shared display controls and a device-local experiment notebook. */
(()=>{'use strict';
const levels={low:{ratio:1,shadows:false},balanced:{ratio:1.5,shadows:true},ultra:{ratio:2,shadows:true}};
let quality='balanced';try{const saved=localStorage.getItem('fieldwork.quality');if(levels[saved])quality=saved;}catch{}
const renderers=new Set();
function apply(renderer){const setting=levels[quality];renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,setting.ratio));renderer.shadowMap.enabled=setting.shadows;renderer.shadowMap.needsUpdate=true;}
window.FieldworkGraphics={
 attach(renderer){renderers.add(renderer);apply(renderer);},
 budget(low,balanced,ultra){return quality==='low'?low:quality==='ultra'?ultra:balanced;},
 quality:()=>quality
};
function ready(){
 const viewport=document.querySelector('.sim-viewport,#stage');if(!viewport)return;
 const bar=document.createElement('div');bar.className='expedition-tools';
 bar.innerHTML='<span class="expedition-label"><i></i> EXPEDITION EDITION</span><label>Render quality <select id="fw-quality" aria-label="Render quality"><option value="low">Low · faster</option><option value="balanced">Balanced</option><option value="ultra">Ultra · sharper</option></select></label><button id="fw-save" type="button">＋ Record observation</button><button id="fw-notes" type="button">Field notebook <span id="fw-count">0</span></button>';
 viewport.before(bar);
 const select=bar.querySelector('select');select.value=quality;
 select.addEventListener('change',()=>{quality=select.value;try{localStorage.setItem('fieldwork.quality',quality);}catch{}renderers.forEach(apply);window.dispatchEvent(new Event('resize'));});
 const dialog=document.createElement('dialog');dialog.className='field-notebook';dialog.setAttribute('aria-labelledby','fw-notebook-title');
 dialog.innerHTML='<div class="notebook-heading"><div><span class="eyebrow">PREDICT · EXPERIMENT · COMPARE</span><h2 id="fw-notebook-title">Your field notebook</h2></div><button id="fw-close" type="button" aria-label="Close notebook">×</button></div><p>Capture the current readings and conditions, then change one variable and compare. Saved on this device; these are observations, not replays.</p><label for="fw-thought">What do you predict or notice?</label><textarea id="fw-thought" maxlength="500" rows="3" placeholder="I think stronger wind will…"></textarea><div class="notebook-actions"><button id="fw-capture" class="primary" type="button">Record current experiment</button><button id="fw-export" type="button">Export observations</button></div><p id="fw-feedback" role="status"></p><div id="fw-entries"></div>';
 document.body.append(dialog);
 const $=id=>document.getElementById(id),key='fieldwork.notebook.v1';let entries=[];
 try{const data=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(data))entries=data.filter(e=>e&&typeof e.lab==='string'&&typeof e.date==='string'&&Array.isArray(e.readings)&&Array.isArray(e.conditions)).slice(0,24);}catch{}
 const names={drone:'Drone flight',rover:'Lunar expedition',football:'Football trajectory',valley:'Valley walk'};
 function updateCount(){$('fw-count').textContent=entries.length;}
 function persist(){try{localStorage.setItem(key,JSON.stringify(entries));return true;}catch{return false;}}
 function draw(){
  const target=$('fw-entries');target.replaceChildren();
  if(!entries.length){const p=document.createElement('p');p.className='notebook-empty';p.textContent='Your next discovery starts here. Record a baseline, change one condition, and record again.';target.append(p);}
  entries.forEach((entry,index)=>{
   const card=document.createElement('article');card.className='notebook-entry';
   const head=document.createElement('div');head.className='notebook-entry-head';
   const title=document.createElement('strong');title.textContent=entry.lab;
   const date=document.createElement('time');date.textContent=new Date(entry.date).toLocaleString();
   const remove=document.createElement('button');remove.type='button';remove.textContent='Remove';remove.setAttribute('aria-label','Remove observation '+(index+1));remove.onclick=()=>{entries.splice(index,1);persist();draw();updateCount();};
   head.append(title,date,remove);card.append(head);
   if(entry.note){const note=document.createElement('p');note.textContent=entry.note;card.append(note);}
   const readings=document.createElement('div');readings.className='notebook-readings';entry.readings.slice(0,12).forEach(value=>{const span=document.createElement('span');span.textContent=String(value);readings.append(span);});card.append(readings);
   const details=document.createElement('details'),summary=document.createElement('summary'),conditions=document.createElement('p');summary.textContent='Experiment conditions';conditions.textContent=entry.conditions.slice(0,40).join(' · ');details.append(summary,conditions);card.append(details);target.append(card);
  });
 }
 function open(){draw();if(!dialog.open)dialog.showModal();$('fw-thought').focus();}
 $('fw-save').onclick=open;$('fw-notes').onclick=open;$('fw-close').onclick=()=>dialog.close();
 dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
 $('fw-capture').onclick=()=>{
  const readings=[...document.querySelectorAll('.telemetry>div,.instrument-row>div')].map(el=>{const title=el.querySelector('span')?.textContent.trim()||'',value=el.querySelector('strong')?.textContent.trim()||'',unit=el.querySelector(':scope > small')?.textContent.trim()||'';return title+': '+value+(unit?' '+unit:'');});
  const conditions=[...document.querySelectorAll('input[type="range"],input[type="checkbox"],select')].filter(el=>el.id&&!el.closest('.field-notebook')).map(el=>{
   const labelNode=el.labels?.[0],copy=labelNode?.cloneNode(true);copy?.querySelectorAll('input,select,textarea,output').forEach(node=>node.remove());
   const raw=copy?.textContent||el.getAttribute('aria-label')||el.id.replace(/[-_]/g,' ');const label=raw.replace(/\s+/g,' ').trim().slice(0,85);
   const value=el.type==='checkbox'?(el.checked?'on':'off'):el.tagName==='SELECT'?el.selectedOptions[0]?.textContent:labelNode?.querySelector('output')?.textContent||el.value;return label+': '+value;
  });
  entries.unshift({lab:names[document.body.dataset.section]||'Fieldwork',date:new Date().toISOString(),note:$('fw-thought').value.trim(),readings,conditions});entries=entries.slice(0,24);
  const saved=persist();$('fw-thought').value='';$('fw-feedback').textContent=saved?'Observation saved. Change one condition and compare your next result.':'Saved for this visit. Device storage is unavailable; export to keep your observations.';draw();updateCount();
 };
 $('fw-export').onclick=()=>{
  if(!entries.length){$('fw-feedback').textContent='Record an observation before exporting.';return;}
  const quote=value=>'"'+String(value).replaceAll('"','""')+'"';
  const csv=[['Experiment','Recorded at','Notes','Readings','Conditions'],...entries.map(e=>[e.lab,e.date,e.note,e.readings.join(' | '),e.conditions.join(' | ')])].map(row=>row.map(quote).join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='fieldwork-observations.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 };
 updateCount();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);else ready();
})();
