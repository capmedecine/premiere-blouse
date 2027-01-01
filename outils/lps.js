// Met à jour src/lps-2027.json depuis les données ouvertes de Parcoursup : node outils/lps.js
// Liste des licences portail santé (carte des formations 2027), puis chaque fiche (environ une minute) : portes ouvertes, kiné, critères de sélection.
const {execFileSync,execFile}=require('child_process'),fs=require('fs'),path=require('path');
const API='https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-cartographie_formations_parcoursup/exports/json';
const FICHE='https://dossierappel.parcoursup.fr/Candidats/public/fiches/afficherFicheFormation?g_ta_cod=';
const opt={encoding:'utf8',maxBuffer:5e7};
const L=JSON.parse(execFileSync('curl',['-sf','-m','100','-G',API,'--data-urlencode','where=annee="2027" and nmc="L1-LPS"'],opt));
if(L.length<300)throw Error('liste trop courte : '+L.length);
const B={};
for(const r of L){const k=[r.gti,r.etab_nom,r.commune].join('|');(B[k]??={g:+r.gti,e:r.etab_nom,c:r.commune,r:r.region,m:[]}).m.push([r.nm.at(-1).replace(/^Licence Portail Santé - /,''),+r.gta])}
const out=Object.values(B).sort((a,b)=>a.r.localeCompare(b.r,'fr')||a.g-b.g||a.e.localeCompare(b.e,'fr'));
// une fiche : poids des notes (%), kiné accessible ou non, sciences et français classés « essentiels » ou non, portes ouvertes
const lire=t=>new Promise(ok=>execFile('curl',['-s','-m','40','--retry','2',FICHE+t],opt,(x,h='')=>{
  const l=h.replace(/<(script|style)[\s\S]*?<\/\1>/g,'').replace(/<[^>]+>/g,'\n').replace(/&nbsp;/g,' ').replace(/&#0?39;|&rsquo;/g,"'").replace(/&eacute;/g,'é').replace(/&egrave;/g,'è').replace(/&ccedil;/g,'ç').replace(/\s*\n\s*/g,'\n'),p=l.replace(/\s+/g,' ');
  const w=l.match(/Résultats scolaires\n(\d+) %/),sante=(l.match(/filières suivantes :\n([\s\S]*?)\nNombre de places/)||[])[1]||'';
  const n=(l.split('Vos résultats scolaires')[1]||'').split(/\n(?:Vos? |Les attendus nationaux)/)[0].split(/\d sur 4/).filter(c=>/\nEssentiel\n\s*$/.test(c)).join(' ');
  ok({i:/Licence Portail Santé/.test(p),d:[w?+w[1]:null,+/Kiné/.test(sante),+/math[ée]matiq|physique|SVT|scientifique|sciences de la vie|sciences dures/i.test(n.replace(/activités physiques/gi,'')),+/français|littéraire/i.test(n)],
    j:[...new Set([...p.matchAll(/Journées? Portes Ouvertes (?:\S+ )?(\d\d)\/(\d\d)\/2027/gi)].map(m=>`2027-${m[2]}-${m[1]}`))].sort()})}));
(async()=>{const q=out.flatMap(b=>b.m.map((m,i)=>[b,m,i]));let rate=0;await Promise.all([1,2,3,4,5,6].map(async()=>{while(q.length){const[b,m,i]=q.shift(),f=await lire(m[1]);if(!f.i)rate++;m.push(...f.d);if(!i)b.j=f.j}}));
  if(rate>5)throw Error(rate+' fiches illisibles : relancer plus tard');
  for(const b of out)b.m.sort((a,z)=>a[0].localeCompare(z[0],'fr'));
  fs.writeFileSync(path.join(__dirname,'../src/lps-2027.json'),JSON.stringify({releve:new Date().toISOString().slice(0,10),campus:out},null,0).replace(/\{"g"/g,'\n{"g"')+'\n');
  console.log(L.length+' parcours, '+out.length+' campus, '+out.filter(b=>b.j.length).length+' avec portes ouvertes')})();
