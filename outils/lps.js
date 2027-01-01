// Met à jour src/lps-2027.json depuis les données ouvertes de Parcoursup : node outils/lps.js
// Liste des licences portail santé (carte des formations 2027), puis une fiche par campus pour la date des portes ouvertes.
const {execFileSync,execFile}=require('child_process'),fs=require('fs'),path=require('path');
const API='https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-cartographie_formations_parcoursup/exports/json';
const FICHE='https://dossierappel.parcoursup.fr/Candidats/public/fiches/afficherFicheFormation?g_ta_cod=';
const opt={encoding:'utf8',maxBuffer:5e7};
const L=JSON.parse(execFileSync('curl',['-sf','-m','100','-G',API,'--data-urlencode','where=annee="2027" and nmc="L1-LPS"'],opt));
if(L.length<300)throw Error('liste trop courte : '+L.length);
const B={};
for(const r of L){const k=[r.gti,r.etab_nom,r.commune].join('|');(B[k]??={g:+r.gti,e:r.etab_nom,c:r.commune,r:r.region,m:[]}).m.push([r.nm.at(-1).replace(/^Licence Portail Santé - /,''),+r.gta])}
const out=Object.values(B).sort((a,b)=>a.r.localeCompare(b.r,'fr')||a.g-b.g||a.e.localeCompare(b.e,'fr'));
const jpo=b=>new Promise(ok=>execFile('curl',['-s','-m','40','--retry','2',FICHE+b.m[0][1]],opt,(x,h='')=>{
  const t=h.replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ');
  b.j=[...new Set([...t.matchAll(/Journées? Portes Ouvertes (?:\S+ )?(\d\d)\/(\d\d)\/2027/gi)].map(m=>`2027-${m[2]}-${m[1]}`))].sort();ok()}));
(async()=>{const q=[...out];await Promise.all([1,2,3,4].map(async()=>{while(q.length)await jpo(q.shift())}));
  for(const b of out)b.m.sort((a,z)=>a[0].localeCompare(z[0],'fr'));
  fs.writeFileSync(path.join(__dirname,'../src/lps-2027.json'),JSON.stringify({releve:new Date().toISOString().slice(0,10),campus:out},null,0).replace(/\{"g"/g,'\n{"g"')+'\n');
  console.log(L.length+' parcours, '+out.length+' campus, '+out.filter(b=>b.j.length).length+' avec portes ouvertes')})();
