// Onglets, listes à dérouler, filtres. Sans ce fichier, tout le contenu reste lisible.
(()=>{const $$=(q,e=document)=>[...e.querySelectorAll(q)],panels=$$('.panel');
const montrer=id=>{const p=document.getElementById(id);if(!p||!p.classList.contains('panel'))return false;panels.forEach(x=>x.classList.toggle('on',x===p));
  $$('.sub a.b,.tb a.b,.pill a.b[href^="#"]').forEach(a=>{const on=a.hash==='#'+id;on?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current');if(on){const q=a.parentNode;q.scrollLeft=a.offsetLeft-q.offsetLeft-(q.clientWidth-a.offsetWidth)/2}});
  const px=$$('[data-pour]');if(px.length)px.forEach(x=>x.classList.toggle('off',x.dataset.pour!==id));return true};
const lire=()=>montrer(location.hash.slice(1))||(panels[0]&&montrer(panels[0].id));
// listes longues : les premières lignes, puis un bouton
const majs=new Map();
panels.filter(p=>p.dataset.lim).forEach(p=>{const n=+p.dataset.lim,L=()=>$$('tbody tr,.o',p).filter(x=>!x.classList.contains('off'));if(L().length<=n)return;
  const b=document.createElement('button');b.className='lk';b.type='button';let tout=false;const maj=()=>{const l=L();$$('tbody tr,.o',p).forEach(x=>x.classList.remove('cut'));if(!tout)l.slice(n).forEach(x=>x.classList.add('cut'));b.hidden=l.length<=n;b.textContent=tout?'Voir moins':`Tout voir (${l.length})`};
  b.onclick=()=>{tout=!tout;maj()};const t=p.querySelector('table')||$$('.o',p).pop();t.after(b);maj();majs.set(p,maj)});
document.addEventListener('click',e=>{const a=e.target.closest('a');if(a){if(a.hash&&a.pathname===location.pathname&&document.getElementById(a.hash.slice(1))?.classList.contains('panel')){e.preventDefault();history.pushState(null,'',a.hash);montrer(a.hash.slice(1))}return}
  const g=e.target.closest('[data-g]');if(g){const l=g.dataset.g||'t';$$('[data-g]').forEach(x=>x.setAttribute('aria-pressed',(x.dataset.g||'t')===l));
    $$('tbody').forEach(tb=>{const R=$$('tr[data-px]',tb);if(!R.length)return;R.forEach(r=>{const x=JSON.parse(r.dataset.px)[l];r.classList.toggle('off',!x);if(x){r.lastElementChild.textContent=x[0];r._o=r.dataset.k==="pays-slovaquie"?-1:x[1]}else r._o=1e9});R.sort((a,b)=>a._o-b._o).forEach(r=>tb.append(r));vide(tb)});majs.forEach(m=>m());return}
  const r=e.target.closest('tr[data-k]');if(r){const l=r.querySelector('a');l&&l.click()}});
const vide=tb=>{const t=tb.closest('table'),rien=!tb.querySelector('tr:not(.off)');t.classList.toggle('off',rien);let m=t.nextElementSibling;if(!m||!m.classList.contains('vide')){if(!rien)return;m=document.createElement('p');m.className='vide';m.style.marginTop='24px';m.textContent='Rien trouvé ici pour l’instant.';t.after(m)}m.classList.toggle('off',!rien)};
document.addEventListener('change',e=>{const s=e.target;if(s.id==='sel'&&s.value)location.href=s.value;
  if(/^sp-/.test(s.id)){$$('select[id^=sp-]').forEach(x=>x.value=s.value);panels.forEach(p=>{const tb=p.querySelector('tbody');if(!tb||!p.querySelector('select'))return;$$('tr',tb).forEach(r=>r.classList.toggle('off',!!s.value&&r.dataset.k!==s.value&&r.dataset.alt!==s.value));vide(tb)});majs.forEach(m=>m())}});
// licence portail santé : filtre par matière et par région
const fm=document.getElementById('fm'),fr=document.getElementById('fr-r');if(fm){const f=()=>{let n=0;$$('.rg').forEach(s=>{let ici=0;$$('.vl',s).forEach(d=>{let k=0;$$('.lb',d).forEach(b=>{let c=0;$$('.mt li',b).forEach(l=>{const ok=!fm.value||(l.dataset.m||'').split(' ').includes(fm.value);l.classList.toggle('off',!ok);c+=ok});b.classList.toggle('off',!c);k+=c});const ok=k&&(!fr.value||s.dataset.r===fr.value);d.classList.toggle('off',!ok);d.open=!!(ok&&(fm.value||fr.value));ici+=!!ok});s.classList.toggle('off',!ici);n+=ici});
  document.getElementById('fn').textContent=fm.value||fr.value?(n?n+(n>1?' résultats':' résultat'):'Rien trouvé avec ces choix.'):''};fm.onchange=fr.onchange=f;if(fm.value||fr.value)f()}
addEventListener('popstate',lire);lire()})();
