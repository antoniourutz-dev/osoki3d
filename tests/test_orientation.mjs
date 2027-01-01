import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const data=readFileSync('public/js/datos.js','utf8'),app=readFileSync('public/js/app.js','utf8');
function boot(hash=''){
 const elements=new Map(),e=id=>{if(!elements.has(id))elements.set(id,{value:'',innerHTML:'',classList:{toggle(){}},setAttribute(){},querySelectorAll:()=>[]});return elements.get(id)};
 const context=vm.createContext({document:{getElementById:e,documentElement:{},querySelectorAll:()=>[]},location:{hash,pathname:'/',search:''},history:{replaceState(a,b,x){context.location.hash=x.startsWith('#')?x:''}},localStorage:{getItem(){return null},setItem(){}},window:{},setTimeout,clearTimeout,console});
 vm.runInContext(data+'\n'+app,context);return {context,e,run:x=>vm.runInContext(x,context)};
}
let total=0;
for(const lang of ['es','eu']){
 const {run,e,context}=boot();run(`L='${lang}';setSite('ce');paint()`);
 for(const [name,z,mark,date] of [['Dermatología (consulta)','K5','d','2013'],['Admisión de Consultas Externas','K0','o','2011'],['Hematología (consulta)','K4','','2024']]){
  const args=JSON.stringify(name);run(`pickService(S.find(x=>x.site=='ce'&&x.es==${args}).i)`);
  assert.equal(run('sel.z'),z);assert.equal(run('S[sel.svc].m'),mark);const html=e('body').innerHTML;
  assert.ok(html.includes(date));assert.ok(html.includes(lang==='es'?'Consultas Externas':'Kanpo-kontsultak'));
  const h=context.location.hash;assert.ok(h.startsWith('#servicio-'));const b=boot(h);b.run(`L='${lang}';fromHash();paint()`);
  assert.equal(b.run('S[sel.svc].es'),name);assert.equal(b.context.location.hash,h);
  assert.ok(b.e('body').innerHTML.includes(date));assert.equal(run('routeZone(sel.z,S[sel.svc])'),mark?'K0':z);
  assert.equal(run('plan(sel.z,S[sel.svc]).length'),mark?1:2);
  assert.ok(run(`row([S[sel.svc]]).includes('${date}')`));
  if(mark){assert.match(html,lang==='es'?/No se ha verificado el destino interior/:/Barruko helmuga ez dago egiaztatuta/);assert.doesNotMatch(html,/<li data-step=\"1\">/)}
  for(const origin of ['bei','tram','tx','car']){run(`org='${origin}'`);assert.equal(run('plan(sel.z,S[sel.svc]).length'),mark?2:3)}run("org='door'");
  total++;
 }
 run("pickZone('K0')");assert.ok(e('body').innerHTML.includes(lang==='es'?'Plantas de referencia':'Erreferentziazko solairuak'));assert.ok(e('body').innerHTML.includes('2011'));assert.ok(e('body').innerHTML.includes('2013'));
 run("pickFloor(5)");assert.ok(e('body').innerHTML.includes('2013'));assert.ok(e('body').innerHTML.includes('2025'));
 // A future unknown-floor row must never be shown in a numbered floor list.
 run("S.push({site:'ce',z:'K0',es:'Servicio ficticio sin planta',eu:'Fikziozko zerbitzua',m:'u',i:S.length});pickFloor(0)");assert.ok(!e('body').innerHTML.includes('Servicio ficticio sin planta'));
 run("sel=null;view='grid';paint()");assert.ok(e('body').innerHTML.includes(lang==='es'?'Servicios sin planta asignada':'Solairurik esleitu gabeko zerbitzuak'));
 assert.ok(e('body').innerHTML.includes(lang==='es'?'Servicio ficticio sin planta':'Fikziozko zerbitzua'));
 for(const z of ['C6','c-1','K-1']){run(`pickZone('${z}')`);const b=boot(context.location.hash);assert.equal(b.run('fromHash()'),true);assert.equal(b.run('sel.z'),z)}
 // Every existing service link must round-trip exactly; duplicates within a zone are not silently accepted.
 const ids=run('S.filter(s=>s.m!=\'i\').map(s=>s.i)');for(const i of ids){run(`pickService(${i})`);let h=context.location.hash;run('sel=null;fromHash()');assert.equal(run('sel.svc'),i,h);total++}
 console.log('PASS',lang,ids.length,'service links and 3 orientation scenarios');
}
console.log('PASS',total,'cases, local JS/DOM simulation (not browser)');
