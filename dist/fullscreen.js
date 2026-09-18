(()=>{
  if(document.body.dataset.section==='home')return;
  const button=document.createElement('button');
  button.className='fullscreen-toggle';button.type='button';
  const header=document.querySelector('.topbar,.section-strip');
  if(!header)return;header.append(button);
  const active=()=>!!document.fullscreenElement||document.body.classList.contains('focus-mode');
  function sync(){const on=active();document.body.classList.toggle('expanded-lab',on);button.textContent=on?(document.fullscreenElement?'Exit full screen':'Exit expanded view'):'⛶ Full screen';button.setAttribute('aria-pressed',String(on));button.title=on?'Exit expanded view (Esc)':'Expand the simulation';}
  button.onclick=async()=>{if(document.fullscreenElement){await document.exitFullscreen();}else if(active()){document.body.classList.remove('focus-mode');}else{try{if(!document.documentElement.requestFullscreen)throw new Error('unsupported');await document.documentElement.requestFullscreen();}catch{document.body.classList.add('focus-mode');button.title='Expanded view: browser fullscreen is unavailable';}}sync();};
  document.addEventListener('fullscreenchange',sync);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.body.classList.remove('focus-mode');sync();}});
  sync();
})();
