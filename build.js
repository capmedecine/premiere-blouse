// Fabrique tout le site dans dist/ : node build.js
// Aucune dépendance. SITE_URL et SITE_BASE remplacent l'adresse et le dossier de config.json (GitHub Pages les fournit).
const fs=require('fs'),path=require('path'),S=require('./src/site.js'),LPS=require('./src/lps.js'),MAT=require('./src/matieres.js'),C=require('./config.json');
const {V,EU,AR,P,W,pk,px,calc,short,cityOf}=S,O='dist';
const base=(process.env.SITE_BASE??C.dossier).replace(/\/$/,''),site=(process.env.SITE_URL||C.adresse+C.dossier).replace(/\/$/,'');
const slug=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const strip=h=>h.replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim(),esc=t=>strip(t).replace(/&(?!\w+;)/g,'&amp;').replace(/"/g,'&quot;');

// ---------- articles : un fichier par article, le plus récent en premier
const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
for(const f of fs.readdirSync('articles').filter(f=>/^\d{4}-\d\d-\d\d-.+\.html$/.test(f)).sort().reverse()){
  const [tete,...reste]=fs.readFileSync('articles/'+f,'utf8').split(/\n---\n/),h={},s=[];
  for(const l of tete.split('\n')){const i=l.indexOf(':'),k=l.slice(0,i).trim(),v=l.slice(i+1).trim();if(k==='source'){const[a,b]=v.split(' | ');s.push([a,b])}else if(k)h[k]=v}
  for(const k of['titre','date','photo','resume'])if(!h[k])throw Error(`${f} : il manque « ${k} »`);
  if(!V.some(v=>v.k===h.photo))throw Error(`${f} : photo « ${h.photo} » inconnue`);
  const[a,m,j]=h.date.split('-').map(Number);AR.push({k:f.slice(11,-5),t:h.titre,iso:h.date,d:`${j===1?'1er':j} ${MOIS[m-1]} ${a}`,im:h.photo,x:h.resume,b:reste.join('\n---\n').trim(),s,p:+h.ordre||9});
}
AR.sort((a,b)=>b.iso.localeCompare(a.iso)||a.p-b.p);

// ---------- adresses
const urlVille=(k,i)=>{const v=V.find(v=>v.k===k);return`/villes/${k}/${+i?slug(short(v.F[i]))+'/':''}`};
const url=(k,i,o)=>(k.startsWith('actu-')?`/actus/${k.slice(5)}/`:k.startsWith('pays-')?`/europe/${k.slice(5)}/`:V.some(v=>v.k===k)?urlVille(k,i):{carte:'/',actu:'/actus/'}[k]||`/${k}/`)+(o?'#'+o:'');
const attr=(t,n)=>(t.match(new RegExp(`data-${n}="([^"]*)"`))||[])[1];
// les boutons de la maquette deviennent de vrais liens
const liens=h=>h
  .replace(/<tr (data-k="[^"]+"[^>]*)>([\s\S]*?)<button>([\s\S]*?)<\/button>/g,(m,a,mid,t)=>`<tr ${a}>${mid}<a class="b" href="@${url(attr(a,'k'),attr(a,'i'),attr(a,'o'))}">${t}</a>`)
  .replace(/<button class="card" data-k="([^"]+)">([\s\S]*?)<\/button>/g,(m,k,t)=>`<a class="card" href="@${url(k)}">${t}</a>`)
  .replace(/<button class="back" data-go="([^"]+)">([\s\S]*?)<\/button>/g,(m,k,t)=>`<a class="back" href="@${url(k)}">${t}</a>`)
  .replace(/<button data-k="([^"]+)">([\s\S]*?)<\/button>/g,(m,k,t)=>`<a class="b" href="@${url(k)}">${t}</a>`)
  .replace(/href="#(actu-[a-z0-9-]+|methode|prepas|options|europe|classement|licence-portail-sante)"/g,(m,k)=>`href="@${url(k)}"`)
  .replace(/<button class="lk" id="m[opeo]">[\s\S]*?<\/button>/g,'')
  .replace(/(src|href)="img\//g,'$1="@/img/')
  .replace(/href="##/g,'href="#');
// groupe d'onglets : tous les panneaux sont dans la page, app.js n'en montre qu'un
const onglets=(h,a,ids)=>h.replace(new RegExp(`<button (?:role="tab" )?data-${a}="([^"]*)" aria-(?:pressed|selected)="\\w+">([\\s\\S]*?)</button>`,'g'),(m,v,t)=>`<a class="b" href="##${ids[v]}"${v===Object.keys(ids)[0]?' aria-current="true"':''}>${t}</a>`).replace(/ role="tablist"/,'');
const sec=(id,on,h,x='')=>`<section class="panel${on?' on':''}" id="${id}"${x}>${h}</section>`;
const couper=(h,re)=>{const m=h.match(re);if(!m)throw Error('coupe '+re);const i=m.index+m[0].length;return[h.slice(0,i),h.slice(i)]};
const FIN='</div></div>';
// une page à onglets : la même fonction de rendu, appelée une fois par état
const page=(route,cle,etats,ids,re,lim)=>{let tete='',corps='';etats.forEach((e,i)=>{S.set({all:true,[cle]:e});const[a,b]=couper(P[route](),re);if(!i)tete=a;const c=b.replace(/<\/div><\/div>$/,'');corps+=sec(ids[e],!i,c.replace(/id="sp"|for="sp"/g,m=>m.replace('sp',`sp-${ids[e]}`)),lim&&lim[e]?` data-lim="${lim[e]}"`:'')});return liens(onglets(tete,{lvl:'l',ot:'ot',pt:'pt',zone:'z'}[cle],ids)+corps+FIN)};

const icone='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#2b2270"/><path d="M16 8v16M8 16h16" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>');
const NAV=[['/','Carte','ca'],['/classement/','Classement'],['/options/','Options'],['/prepas/','Prépas'],['/europe/','Europe'],['/actus/','Actus'],['/methode/','Méthode','me']];
// espace insécable avant ? ! : ; dans les textes, pour que le signe ne tombe pas seul à la ligne
const insec=h=>h.replace(/>[^<]+/g,t=>t.replace(/ ([?!:;»])/g,'\u00a0$1').replace(/« /g,'«\u00a0'));
const pages=[],ver=Date.now().toString(36);
const ecrire=(u,{titre,desc,corps,nav,classe,img,ld=[],date,index=true})=>{
  const robots=C.visible_sur_google&&index?'':'<meta name="robots" content="noindex">',full=site+u,t=u==='/'?titre:`${titre} | ${C.nom}`,im=site+(img||'/img/apercu-6.jpg');
  const json=ld.map(x=>`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org',...x}).replace(/</g,'\\u003c')}</script>`).join('');
  const h=`<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(t)}</title><meta name="description" content="${esc(desc)}">${robots}
<meta name="theme-color" content="#2b2270"><link rel="canonical" href="${full}"><link rel="icon" href="${icone}">
<meta property="og:type" content="${date?'article':'website'}"><meta property="og:site_name" content="${C.nom}"><meta property="og:locale" content="fr_FR"><meta property="og:title" content="${esc(titre)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${full}"><meta property="og:image" content="${im}"><meta name="twitter:card" content="summary_large_image">
<script>document.documentElement.className='js'</script>
<link rel="preload" href="@/fonts/newsreader-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="@/fonts.css"><link rel="stylesheet" href="@/style.css?v=${ver}"><script src="@/app.js?v=${ver}" defer></script>${json}</head>
<body${classe?` class="${classe}"`:''}><a class="skip" href="#v">Aller au contenu</a>
<header><div class="in"><a class="logo" href="@/">${C.nom}</a><nav aria-label="Menu">${NAV.map(([a,b,c])=>`<a${c?` class="${c}"`:''} href="@${a}"${a===nav?' aria-current="page"':''}>${b}</a>`).join('')}</nav></div></header>
<main id="v" tabindex="-1">${insec(corps)}</main>
<footer><div class="in"><span>${C.nom}</span><a href="@/methode/">Méthode, sources et crédits photos</a><a href="@/mentions-legales/">Mentions légales</a></div></footer>
</body></html>`.replace(/(href|src|content)="@/g,`$1="${base}`);
  const f=path.join(O,u.endsWith('/')?u+'index.html':u);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,h);if(index)pages.push([u,date]);
};
const fil=(...l)=>({'@type':'BreadcrumbList',itemListElement:l.map(([n,u],i)=>({'@type':'ListItem',position:i+1,name:n,item:site+u}))});

fs.rmSync(O,{recursive:true,force:true});fs.cpSync('static',O,{recursive:true});

// ---------- accueil
const svg=n=>fs.readFileSync(`src/carte-${n}.svg`,'utf8').replace(/href="@/g,'href="@');
ecrire('/',{titre:'Facs de médecine : tes chances ville par ville',desc:"Carte des facs de médecine en France : chances d'entrer en PASS, options, licences LAS, prix des prépas et tutorats, loyers. Et les études en Europe.",nav:'/',classe:'peach',ld:[{'@type':'WebSite',name:C.nom,url:site+'/',inLanguage:'fr'}],
  corps:liens(P.carte()).replace(/<svg id="fr"[\s\S]*?<\/svg>/,()=>svg('des')+svg('mob')).replace(/<option value="([^"]+)">/g,(m,k)=>`<option value="${base}/villes/${k}/">`)+`<div class="ruban" aria-hidden="true"></div><div class="in toutes"><a class="an" href="@/licence-portail-sante/"><span><b>Tu passes le bac en 2027 ?</b>Le PASS disparaît. Regarde quelles matières la licence portail santé propose dans chaque ville.</span><i aria-hidden="true">→</i></a><h2>Étudier la médecine, ville par ville</h2><ul>${V.slice().sort((a,b)=>a.n.localeCompare(b.n,'fr')).map(v=>`<li><a href="@/villes/${v.k}/"><img src="@/img/t/${v.k}.webp" alt="" loading="lazy" width="320" height="220"><span><b>${v.n==='Paris et sa région'?'Paris':v.n}</b>${v.t==null?'Pas de PASS':v.t+' % en PASS'}</span></a></li>`).join('')}</ul></div>`});

// ---------- villes et campus
const LIB={essentiel:'essentiel',lps:'licence-portail-sante',profils:'profils',options:'options',las:'las',prepas:'prepas',proches:'autour'};
for(const v of V)for(let i=0;i<Math.max(1,v.F.length);i++){
  const d=v.F[i],T=['essentiel','lps','profils','options','las','prepas','proches'].filter(t=>d||/lps|las|prepas|proches/.test(t)).filter(t=>v.p!=='o'||t!=='proches'),ids=Object.fromEntries(T.map(t=>[t,LIB[t]]));
  S.set({cur:v,tab:i,sub:T[0],all:true});
  let h=P.ville();const at=h.indexOf('<div class="in"><div class="pan"');
  h=onglets(h.slice(0,at),'s',ids).replace(/<button data-t="(\d+)" aria-pressed="(\w+)">([\s\S]*?)<\/button>/g,(m,n,p,t)=>`<a class="b" href="@${urlVille(v.k,n)}"${p==='true'?' aria-current="page"':''}>${t}</a>`)
    +T.map((t,n)=>sec(LIB[t],!n,`<div class="in"><div class="pan">${W[t](v,d)}</div></div>`,{options:' data-lim="6"',las:' data-lim="7"'}[t]||'')).join('');
  const nom=v.n==='Paris et sa région'?'Paris':v.n==='Corse'?'Corse':v.n,lieu=i||/Paris|Antilles/.test(v.n)?short(d):nom;
  // titre : « LPS 2027 » d'abord, c'est ce que cherchent les futurs bacheliers ; 60 caractères avec le nom du site si possible
  const ou=!i&&/Antilles/.test(v.n)?'aux Antilles':v.n==='Corse'?'en Corse':/Guyane|Guadeloupe|Martinique/.test(lieu)?'en '+lieu:!i&&/Paris/.test(v.n)?'à Paris':('à '+lieu).replace(/^à Le /,'au ');
  const titre=`Médecine ${ou} : LPS 2027 et ${d?'chances':'loyer'}`,L=LPS.deVille(v,d,i).b,nl=L.reduce((s,b)=>s+b.m.length,0);
  const desc=`${nl?`Licence portail santé ${ou} en 2027 : ${nl>1?nl+' choix de matières':'une matière'}.`:`Étudier la médecine ${ou} : licence portail santé 2027.`} ${d?`En 2025, ${d.t} % des candidats pouvaient entrer en PASS.`:"En 2025, l'entrée se faisait par la LAS."} Prépas, tutorat, loyer.`;
  ecrire(urlVille(v.k,i),{titre,desc,corps:liens(h),nav:'/',img:`/img/${v.k}.webp`,ld:[fil([C.nom,'/'],[v.n,urlVille(v.k,0)],...(i?[[short(d),urlVille(v.k,i)]]:[]))]});
}

// ---------- licence portail santé, ville par ville
ecrire('/licence-portail-sante/',{titre:'Licence portail santé 2027 : la liste par ville',desc:`Les ${LPS.total.p} choix de licence portail santé (LPS) sur Parcoursup 2027, ville par ville : matières, campus, portes ouvertes et lien vers chaque fiche.`,nav:'',corps:liens(LPS.page(S.th,MAT.pastilles())),ld:[fil([C.nom,'/'],['Licence portail santé','/licence-portail-sante/'])]});

for(const m of MAT.M)ecrire(MAT.url(m),{titre:`Licence portail santé ${m.t} : les facs 2027`,desc:`Licence portail santé ${m.t} : les ${m.f.length} choix sur Parcoursup 2027, ville par ville, avec le poids des notes, l'accès kiné et les portes ouvertes.`,nav:'',corps:liens(MAT.corps(m,(k,i)=>'@'+urlVille(k,i))),ld:[fil([C.nom,'/'],['Licence portail santé','/licence-portail-sante/'],[m.n,MAT.url(m)])]});

// ---------- classement, options, prépas, méthode
ecrire('/classement/',{titre:'Classement des facs de médecine selon l’accès en PASS',desc:"Les 27 facs de médecine classées par la part des candidats qui pouvaient entrer en PASS en 2025, avec le nombre de places et de vœux.",nav:'/classement/',corps:page('classement','lvl',[0,1,2],{0:'accessibles',1:'intermediaires',2:'difficiles'},/<div class="pill" role="group" aria-label="Niveau">[\s\S]*?<\/div>/)});
ecrire('/options/',{titre:'PASS et LAS : quelle option choisir ?',desc:"Droit, psychologie, STAPS, physique-chimie : les chances d'entrer en PASS ou en LAS selon la matière, et comment bien choisir.",nav:'/options/',corps:page('options','ot',[0,1,2],{0:'pass',1:'las',2:'choisir'},/<div class="sub">[\s\S]*?<\/div>/)});
ecrire('/prepas/',{titre:'Prix des prépas médecine et des tutorats',desc:"Prix des prépas PASS ville par ville, avec ou sans stage d'août, prix des tutorats étudiants et questions à poser avant de signer.",nav:'/prepas/',
  corps:page('prepas','pt',[0,1,2,3],{0:'avec-stage',1:'annee-seule',2:'tutorats',3:'choisir'},/<div class="sub">[\s\S]*?<\/div>/,{0:10,1:10,2:10}).replace(/<tr data-k="tours"([^>]*)>(?=(?:(?!<\/tr>)[\s\S])*Tours et Orléans)/g,'<tr data-k="tours" data-alt="orleans"$1>')});
ecrire('/methode/',{titre:'Méthode, sources et crédits photos',desc:"D'où viennent les chiffres du site, ce qu'ils disent et ce qu'ils ne disent pas.",nav:'/methode/',corps:liens(P.methode())});

// ---------- Europe
for(const x of['m','d']){
  S.set({ex:x});
  let h=page('europe','zone',[0,1],{0:'union-europeenne',1:'revenir'},/<div class="sub">[\s\S]*?<\/div>/,{0:8});
  h=h.replace(/<button data-x="(\w)" aria-pressed="(\w+)">([\s\S]*?)<\/button>/g,(m,k,p,t)=>`<a class="b" href="@/europe/${k==='d'?'dentaire/':''}"${p==='true'?' aria-current="page"':''}>${t}</a>`).replace(/ id="te"/g,'')
    .replace(/<tr data-k="(pays-[^"]+)">/g,(m,k)=>{const c=EU.find(c=>pk(c)===k),j={};for(const l of['','f','e']){const r=calc(c,x,l);if(r.it.length)j[l||'t']=[px(r.lo,r.hi,1),r.lo??1e6]}return`<tr data-k="${k}" data-px='${JSON.stringify(j).replace(/'/g,'&#39;')}'>`});
  if(x==='d')h=h.replace('<h1>Partir étudier en Europe</h1>','<h1>Études dentaires en Europe</h1>').replace(/href="@(\/europe\/[a-z-]+\/)">/g,(m,u)=>u==='/europe/dentaire/'?m:`href="@${u}#dentaire">`);
  ecrire(x==='m'?'/europe/':'/europe/dentaire/',{titre:x==='m'?'Études de médecine en Europe : pays et prix':'Études dentaires en Europe : pays et prix',desc:`${x==='m'?'Étudier la médecine':'Devenir dentiste en étudiant'} en Europe : prix par an, langue des cours, conditions d'entrée et reconnaissance du diplôme, pays par pays.`,nav:'/europe/',corps:h});
}
for(const c of EU){
  const T=['m','d'].filter(x=>c[x]),ids={m:'medecine',d:'dentaire'};let tete='',corps='',prix='';
  T.forEach((x,i)=>{S.set({pc:c,ex:x});const h=P.pays(),at=h.indexOf('<div class="in"><div class="pan"');prix+=`<div class="px${i?' off':''}" data-pour="${ids[x]}">${h.match(/<div class="px">([\s\S]*?)<\/div>/)[1]}</div>`;if(!i)tete=h.slice(0,at);corps+=sec(ids[x],!i,h.slice(at))});
  tete=tete.replace(/<div class="px">[\s\S]*?<\/div>/,()=>prix);
  const r=calc(c,T[0],''),dans={Portugal:'au Portugal',Chypre:'à Chypre',Malte:'à Malte'}[c.n]||'en '+c.n;
  ecrire(`/europe/${pk(c).slice(5)}/`,{titre:`Étudier la médecine ${dans} : prix et entrée`,desc:`Médecine${c.d?' et dentaire':''} ${dans} : ${r.lo==null?'facs, langue des cours et conditions d’entrée':r.lo===0?'université publique presque gratuite':'à partir de '+px(r.lo,r.lo)+' par an'}. Entrée : ${c.e.charAt(0).toLowerCase()+c.e.slice(1)}.`,nav:'/europe/',img:`/img/${pk(c)}.webp`,corps:liens(onglets(tete,'x',Object.fromEntries(T.map(x=>[x,ids[x]])))+corps),ld:[fil([C.nom,'/'],['Europe','/europe/'],[c.n,`/europe/${pk(c).slice(5)}/`])]});
}

// ---------- actualités
ecrire('/actus/',{titre:'Actualités des études de santé',desc:'Réforme, Parcoursup, prépas : ce qui bouge dans les études de santé, expliqué simplement.',nav:'/actus/',corps:liens(P.actu())});
for(const a of AR){S.set({ac:a});ecrire(`/actus/${a.k}/`,{titre:a.t,desc:a.x,nav:'/actus/',img:`/img/${a.im}.webp`,date:a.iso,corps:liens(P.article()),ld:[{'@type':'Article',headline:strip(a.t),description:strip(a.x),datePublished:a.iso,image:`${site}/img/${a.im}.webp`,inLanguage:'fr',mainEntityOfPage:`${site}/actus/${a.k}/`,author:{'@type':'Organization',name:C.nom},publisher:{'@type':'Organization',name:C.nom}},fil([C.nom,'/'],['Actualités','/actus/'],[strip(a.t),`/actus/${a.k}/`])]})}

// ---------- pages hors index
ecrire('/mentions-legales/',{titre:'Mentions légales',desc:'Mentions légales du site.',nav:'',index:false,corps:`<div class="in"><div class="pg"><h1>Mentions légales</h1><div class="qa">${fs.readFileSync('src/mentions-legales.html','utf8')}</div></div></div>`});
ecrire('/404.html',{titre:'Page introuvable',desc:"Cette page n'existe pas.",nav:'',index:false,corps:'<div class="in"><div class="pg"><h1>Page introuvable</h1><p>Le lien est cassé ou la page a changé d\'adresse.</p><p style="margin-top:20px"><a href="@/">Revenir à la carte</a></p></div></div>'});
fs.writeFileSync(O+'/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(([u,d])=>`<url><loc>${site+u}</loc>${d?`<lastmod>${d}</lastmod>`:''}</url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(O+'/robots.txt',`User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);
fs.writeFileSync(O+'/.nojekyll','');
console.log(pages.length+' pages, '+AR.length+' articles');
// Preuve de propriété pour Google Search Console : ne pas supprimer
fs.writeFileSync(path.join(O,'googledaed910e6aae98b8.html'),'google-site-verification: googledaed910e6aae98b8.html');
