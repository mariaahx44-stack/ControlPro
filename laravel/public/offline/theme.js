(()=>{
 const key='controlpro-appearance';let current='light';
 try{if(localStorage.getItem(key)==='dark')current='dark'}catch{}
 function apply(){
  document.documentElement.dataset.theme=current;
  document.querySelector('meta[name="color-scheme"]')?.setAttribute('content',current);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',current==='dark'?'#211829':'#63446f');
  document.querySelectorAll('[data-theme-toggle]').forEach(b=>{b.textContent=current==='dark'?'☀ Modo claro':'☾ Modo oscuro';b.setAttribute('aria-pressed',String(current==='dark'));});
 }
 window.ControlProTheme={dark:()=>current==='dark'};
 apply();
 document.addEventListener('click',e=>{if(!e.target.closest?.('[data-theme-toggle]'))return;current=current==='dark'?'light':'dark';try{localStorage.setItem(key,current)}catch{}apply()});
})();
