// Contrôle de dist/ : liens internes, ancres, images, textes vides, titres. Échoue si quelque chose est cassé.
const fs=require('fs'),path=require('path'),base=(process.env.SITE_BASE??require('./config.json').dossier).replace(/\/$/,''),F=[],B=[];
const go=d=>fs.readdirSync(d,{withFileTypes:true}).forEach(e=>e.isDirectory()?go(d+'/'+e.name):/html$/.test(e.name)&&!/^google[0-9a-f]+\.html$/.test(e.name)&&F.push(d+'/'+e.name));go('dist');
const T={},lu={};const doc=f=>lu[f]??=fs.readFileSync(f,'utf8');
for(const f of F){const h=doc(f),t=h.match(/<title>(.*?)<\/title>/)[1],x=h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g,'');
  if(T[t])B.push(`${f} : même titre que ${T[t]}`);T[t]=f;
  if(/undefined|NaN|\[object|null</.test(x))B.push(`${f} : texte « ${x.match(/.{30}(undefined|NaN|\[object|null<).{10}/)?.[0]} »`);
  if(/data-(go|t|s|x|z|pt|ot|l)="/.test(x))B.push(`${f} : bouton de maquette restant ${x.match(/data-(go|t|s|x|z|pt|ot|l)="[^"]*"/)[0]}`);
  if((x.match(/<h1/g)||[]).length!==1)B.push(`${f} : ${(x.match(/<h1/g)||[]).length} h1`);
  const ids=[...x.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);if(new Set(ids).size!==ids.length)B.push(`${f} : id en double ${ids.find((a,i)=>ids.indexOf(a)!==i)}`);
  for(const[,u]of x.matchAll(/(?:href|src)="([^"]+)"/g)){if(/^(https?:|data:|mailto:)/.test(u))continue;let[p,a]=u.split('#');p=p.split('?')[0];if(p&&!p.startsWith(base+'/')){B.push(`${f} : ${u}`);continue}
    const g=p?path.join('dist',p.slice(base.length),p.endsWith('/')?'index.html':''):f;if(!fs.existsSync(g))B.push(`${f} : lien cassé ${u}`);else if(a&&!doc(g).includes(`id="${a}"`))B.push(`${f} : ancre absente ${u}`)}}
console.log(F.length+' fichiers, '+B.length+' problèmes');B.slice(0,25).forEach(b=>console.log(b));process.exit(B.length?1:0);
