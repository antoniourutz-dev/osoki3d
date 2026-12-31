// Modelo 3D, cámara y viaje guiado
{
const stage=$('stage');let R=null;
try{if(window.THREE)R=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch(e){}
if(!R){$('load').firstElementChild.dataset.t='nof';$('load').firstElementChild.textContent=t('nof');for(const k of['tools','north','osm'])$(k).hidden=true;fromHash()}else{
$('load').hidden=true;stage.prepend(R.domElement);const cv=R.domElement;cv.tabIndex=0;cv.setAttribute('aria-label','HUA Araba 3D');
R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const V3=THREE.Vector3,sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,3,1600);
sc.add(new THREE.HemisphereLight(0xffffff,0xb4cdea,1.95));
const sun=new THREE.DirectionalLight(0xffffff,1.35);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.15;
Object.assign(sun.shadow.camera,{left:-120,right:120,top:120,bottom:-120,near:10,far:520});sc.add(sun,sun.target);
const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,wrap=d=>((d+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
const calm=matchMedia('(prefers-reduced-motion:reduce)');
let bw=1,bh=1,drawn=false,dirty=true,ready=false,E=0,run=0,free=false,paused=false,route=null,pinZ=null,roll=0,trail=null,mark=0,W0=null,Z={},GATE={},SL={},st={focus:[],mode:''};
const C={th:.72,ph:1.14,r:260,x:-20,y:6,z:6},M4=new THREE.Matrix4();
const fit=(h,w)=>Math.max(h/2,w/2/(cam.aspect*Math.max(.6,1-64/bw)))/Math.tan(15*Math.PI/180);

// ---------- Texturas ----------
const txc={};function tex(e,h){const q=e+'_'+h;if(txc[q])return txc[q];const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
 if(e){g.fillStyle='#8cc6ea';g.fillRect(0,0,64,64);g.fillStyle='#d9eefb';for(let i=0;i<64;i+=8)g.fillRect(i,6,5,52);g.fillStyle='#f3f9fe';g.fillRect(0,58,64,6)}
 else{g.fillStyle='#e9f2fa';g.fillRect(0,0,64,64);g.fillStyle='#5aaee3';g.fillRect(4,18,26,26);g.fillRect(34,18,26,26);g.fillStyle='#a9d7f3';g.fillRect(4,18,26,8);g.fillRect(34,18,26,8)}
 const x=new THREE.CanvasTexture(c);x.wrapS=x.wrapT=THREE.RepeatWrapping;x.colorSpace=THREE.SRGBColorSpace;x.anisotropy=8;x.repeat.set(1/3.4,1/h);return txc[q]=x}
function decal(s){const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.font='700 104px "Atkinson Hyperlegible",Verdana,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#1b2760';g.fillText(s,128,70);const x=new THREE.CanvasTexture(c);x.colorSpace=THREE.SRGBColorSpace;x.anisotropy=8;return x}

// ---------- Txagorritxu: medidas (u,v) recuperadas del plano y contrastadas con OpenStreetMap ----------
const K=.1414,H=3.05,HE=4.67,GAP=10,n=13,W1=1/2.6/1.414/1.22;
const wing={A:[[104,-50],[325-n,-50],[325-n,-50+n],[325,-50+n],[325,50-n],[325-n,50-n],[325-n,50],[104,50]],
 B:[[-50,-104],[-50,-327+n],[-50+n,-327+n],[-50+n,-327],[50-n,-327],[50-n,-327+n],[50,-327+n],[50,-104]],
 C:[[50,104],[50,331-n],[50-n,331-n],[50-n,331],[-50+n,331],[-50+n,331-n],[-50,331-n],[-50,104]],
 D:[[-104,56],[-323,56],[-323,-91],[-119,-91],[-119,-50],[-104,-50]],D7:[[-104,56],[-297,56],[-297,-50],[-104,-50]],
 H:[[104,-50],[104,50],[50,104],[-50,104],[-104,50],[-104,-50],[-50,-104],[50,-104]],
 A8:[[77,-77],[104,-50],[104,50],[50,104],[-50,104],[-77,77]],B8:[[-77,77],[-104,50],[-104,-50],[-50,-104],[50,-104],[77,-77]],
 E:[[-678,-370],[-139,-370],[-139,-119],[-678,-119]],E0:[[-597,-370],[-139,-370],[-139,-119],[-597,-119]],
 'E-1':[[-725,-402],[-106,-402],[-106,-289],[-51,-289],[-51,-200],[-106,-200],[-106,-119],[-725,-119]],'E-2':[[-725,-402],[-106,-402],[-106,-119],[-725,-119]],
 O:[[-560,10],[-440,10],[-440,130],[-560,130]],L:[[50,-104],[104,-50],[190,-50],[192,-112],[102,-203],[50,-198]],
 P:[[104,50],[318,50],[324,168],[294,203],[349,247],[283,316],[229,268],[193,304],[50,314],[50,104]]};
const uv=(u,v)=>[u*K,-v*K];
const TAIL=[[900,390],[873,440],[848,470]],NTH=[[655,205],[718,248]];
const ceTx=[[75,690],[128,658],[192,735],[192,800],[228,890],[180,900]];
const SITES={
tx:{ids:()=>[...Object.keys(DATA).filter(k=>site(k)=='tx'),...[-2,-1,0,1,2,3,4,5,6,7].map(f=>'H'+f),'L0','P0'],shape:id=>(wing[id]||wing[id[0]]).map(p=>uv(...p)),
 h:id=>id[0]=='O'?5:id[0]=='E'?HE:H,glass:id=>id[0]=='E',base:(z,e)=>z.a=='O'?mix(-HE,0,e):z.a=='E'?z.f*HE+e*(z.f*(GAP-HE)-(HE-H)):z.f*H+e*z.f*(GAP-H),
 ctr:{A8:uv(38,-38),B8:uv(-38,38),'E-1':uv(-440,-260),P0:uv(230,215),L0:uv(120,-125)},lone:id=>id[1]=='7'||id=='E3',size:id=>id[0]=='E'?36:id[1]=='8'?13:23,
 off:{A:[6,0],B:[0,6],C:[0,-6],D:[-6,0]},north:[.707,-.707],view:{A:1.0,B:.5,C:2.2,D:3.75,E:-.4,H:.78,O:3.5,L:.78,P:1.9},
 over:e=>e?{r:fit(150,165),x:-20,y:30,z:4,ph:1.12}:{r:fit(88,184),x:-24,y:4,z:9,ph:1.1},th:.72,close:z=>z.a=='E'?[84,104]:[64,74],pull:z=>z.a=='E'?.95:.78,mid:[-22,6],
 c:[752,465],half:700,PX:(px,py)=>{const e=px-752,s=465-py;return[(e+s)*W1,-(s-e)*W1]},gy:x=>-HE*smooth((-12-x)/24),
 paint:(g,c,ln,po)=>{const J=[[770,40],[800,110],[835,155],[935,290],[1040,425],[1130,530],[1230,650],[1300,780]],B=[[1100,-130],[900,-20],[770,55],[640,78],[500,130],[400,205],[270,310],[185,400],[97,478],[40,590],[-10,740]],V=[[1062,450],[1008,490],[1003,525],[940,592],[870,650],[645,843],[605,825],[545,715],[450,500],[700,257],[790,252],[925,395],[985,352]],R=[[560,-60],[636,-25],[691,-2],[781,8],[871,-15],[951,-45],[1080,-90]];
  po([[610,300],[760,262],[900,385],[1005,480],[640,850],[520,720],[440,520]],c.p);po([[395,600],[430,535],[580,690],[535,735]],c.s);for(let i=0;i<13;i++){const a=i/13;ln([[400+a*150,592+a*140],[422+a*150,552+a*140]],1.2,c.w)}
  po([[880,480],[925,435],[978,488],[925,540]],c.g);ln([[1090,500],[960,625],[790,785],[740,900],[640,1060]],12,c.v);ln([[130,560],[200,700],[290,860],[350,1000],[380,1170]],24,c.v);ln(B,46,c.r);g.beginPath();g.arc(97,478,72,0,7);g.lineWidth=36;g.strokeStyle=c.r;g.stroke();ln(B,3,c.g);
  ln(J,38,c.y);ln(J,1.5,c.w,[9,9]);ln(V,15,c.v);ln([[925,395],[866,448],[862,500],[937,582]],13,c.v);ln(R,20,c.s);for(const d of[-4,4])ln(R.map(p=>[p[0],p[1]+d]),2,c.w);
  for(const p of[[[431,197],[520,150],[610,140],[655,205],[718,248],[795,273],[900,390],[925,420],[980,480],[890,565]],[[877,-27],[800,62],[790,150],[905,306],[985,412],[988,518]],[[800,62],[700,140],[655,205]],[[545,425],[690,295],[718,248]],[[375,595],[245,660],[265,715]]]){ln(p,5,c.p);ln(p,2,c.w,[6,6])}},
 ctx:[[[[475,300],[545,215],[600,315],[560,340],[520,295],[500,330]],7],[[[398,335],[430,312],[490,380],[455,408]],6],[[[415,820],[455,762],[530,840],[480,890]],6],[ceTx,28,'ce'],[[[880,750],[1020,620],[1190,780],[1040,900]],9],[[[855,85],[890,70],[945,115],[925,160],[870,150]],14],...[[975,155],[1035,165],[1090,235],[1130,340],[1165,425]].map(([x,y])=>[[[x-6,y-8],[x+18,y],[x-2,y+75],[x-28,y+68]],13])],
 trees:[[240,330,430,470,34],[520,165,640,250,14],[270,220,420,300,10],[690,150,800,235,14],[895,450,962,520,10],[800,170,880,250,8],[250,650,400,760,16],[870,640,960,700,5],[1060,40,1250,330,40],[640,900,760,1000,10],[420,440,520,480,5],[60,440,135,520,8],[930,-10,1050,60,10]],
 gates:{main:{t:'main1',z:'L0',p:uv(146,-158),d:[.7,.7]},er:{t:'er1',z:'E-1',p:uv(-399,-406),d:[0,1]},day:{t:'day1',z:'P0',p:uv(318,284),d:[.7,-.7]}},
 stops:{tram:[877,-27],bus:[1012,416],bei:[431,197],taxi:[947,519],car:[480,640]},
 walk:{main:{tram:[[877,-27],[800,62],[790,150],[905,306],[912,378],...TAIL.slice(1)],bus:[[1012,416],[985,412],[935,412],...TAIL.slice(1)],bei:[[431,197],[520,150],[610,140],...NTH,[795,273],...TAIL],taxi:[[947,519],[930,560],[880,520],[848,470]],car:[[480,640],[455,515],[560,412],[690,293],[718,262],[795,273],...TAIL]},
  day:{tram:[[877,-27],[800,62],[700,140],...NTH,[762,272]],bus:[[1012,416],[975,382],[900,385],[795,273],[762,272]],bei:[[431,197],[520,150],[610,140],...NTH,[762,272]],taxi:[[947,519],[925,420],[900,390],[795,273],[762,272]],car:[[480,640],[455,515],[560,412],[690,293],[718,262],[762,272]]},
  er:{tram:[[877,-27],[800,62],[790,150],[905,306],[985,412],[988,518],[930,580],[860,641],[768,722],[757,722]],bus:[[1012,416],[990,440],[988,518],[930,580],[860,641],[768,722],[757,722]],bei:[[431,197],[520,150],[610,140],...NTH,[795,273],[900,390],[975,480],[985,518],[930,580],[860,641],[768,722],[757,722]],taxi:[[947,519],[925,580],[860,641],[768,722],[757,722]],car:[[480,640],[540,730],[597,818],[645,832],[758,728],[757,722]]}},
 legs(zid,sv){const z=Z[zid],f=z.f,g=gateOf(zid,sv),v=this.view[z.a];if(z.a=='O')return[];
  if(g=='er')return[{p:()=>{const a=gp3(GATE.er);return[a.clone().add(new V3(0,0,9)),a,ctr(z)]},fo:[zid],cam:[74,96,.95,-.15]}];
  if(g=='day')return[{p:()=>{const a=gp3(GATE.day).setY(Z.P0.y+H+.6);return[a,new V3(190*K,a.y,-170*K),...(z.a=='P'?[]:[new V3(z.a=='A'?215*K:0,a.y,z.a=='A'?0:-215*K),ctr(z)])]},fo:[...new Set(['P0',zid])],cam:[74,96,.95,v]}];
  const hub=k=>new V3(0,k==8?Z.A8.y+H+.6:Z['H'+k].y+H+.6,0),o=[{p:()=>{const a=gp3(GATE.main).setY(Z.L0.y+H+.6);return[a.clone().add(new V3(5,0,5)),a,hub(0)]},fo:['H0','L0'],cam:[58,70,.92,.78]}];if(z.a=='L')return o;
  if(f)o.push({p:()=>[hub(0),hub(f)],fo:f==8?['A8','B8']:['H'+f],cam:[78,88,1.1,mix(.78,.78+wrap(v-.78),.55)]});
  const d=this.off[z.a]||[0,0];
  if(z.a!='H')o.push({p:()=>sv&&sv.m=='v'?[hub(f),hub(f).add(new V3(d[0]*1.5,0,d[1]*1.5))]:z.a=='E'?[hub(f),new V3(-85*K,hub(f).y,85*K),new V3(-165*K,z.y+z.h+.6,150*K),ctr(z)]:[hub(f),ctr(z)],fo:sv&&sv.m=='v'?[zid,'H'+f]:[zid],near:1});
  return o}}
};
// ---------- Santiago: medidas recuperadas de la segunda página del plano; escala y giro, de OpenStreetMap ----------
{const q=.19,HB=2.3,HC=3.45,G=8,w=(u,v)=>[(u-620)*q,-(v+130)*q],e1=[.982,.188],n1=[.188,-.982];
const PX=(px,py)=>{const a=px-596,b=py-477;return w(551+(a*e1[0]+b*e1[1])/.6,-121+(a*n1[0]+b*n1[1])/.6)};
const B=[[309,-283],[331,-283],[331,-269],[346,-269],[346,-283],[361,-283],[361,-239],[383,-239],[383,14],[319,14],[319,-233],[309,-233]],
 B8=[[325,-251],[364,-251],[364,-243],[373,-243],[373,-181],[364,-181],[364,-47],[383,-47],[383,10],[364,10],[364,-20],[328,-20],[325,-20]],
 Cc=[[383,-53],[525,-53],[525,-121],[599,-121],[599,-53],[741,-53],[741,-121],[830,-121],[830,13],[383,13]],C3=[[383,-38],[539,-38],[539,-105],[584,-105],[584,-38],[756,-38],[756,13],[383,13]],
 D=[[830,-120],[905,-120],[905,28],[890,45],[853,59],[853,13],[830,13]],D3=[[756,-105],[830,-105],[830,-120],[905,-120],[905,-45],[884,20],[853,52],[853,13],[756,13]],
 A=[[757,-301],[771,-301],[771,-315],[801,-315],[801,-300],[831,-300],[831,-196],[861,-196],[861,-300],[890,-300],[890,-315],[920,-315],[920,-300],[935,-300],[935,-151],[846,-151],[846,-137],[785,-137],[785,-152],[757,-152]];
const P={b:B,b8:B8,c:Cc,c3:C3,d:D,d3:D3,a:A,m:[[358,-303],[402,-303],[402,-285],[358,-285]],f:[[407,-227],[449,-227],[449,-197],[407,-197]]};
const IN=[[585,580],[590,560],[596,482]];
SITES.st={ids:()=>Object.keys(DATA).filter(k=>site(k)=='st'),shape:id=>(P[id]||P[id[0]]).map(p=>w(...p)),h:id=>id[0]=='m'?5:id[0]=='f'?3:'cd'.includes(id[0])?HC:HB,glass:()=>0,base:(z,e)=>loose(z.id)?0:mix(z.f*z.h,z.f*G,e),
 ctr:{c:w(562,-20),a:w(898,-226),b:w(351,-110),d:w(868,-45),d3:w(868,-45),c3:w(562,-20)},lone:id=>id=='b8'||id=='c3'||id=='d3'||id=='a7',size:()=>15,
 off:{a:[2,5],b:[-5,0],c:[0,5],d:[5,-1]},north:[-.188,-.982],view:{a:.5,b:-.3,c:.12,d:1.15,m:.1,f:.1},
 over:e=>e?{r:fit(120,150),x:2,y:24,z:2,ph:1.1}:{r:fit(58,132),x:2,y:4,z:5,ph:.98},th:.42,close:()=>[56,68],pull:()=>.85,mid:[2,4],
 c:[640,480],half:560,PX,gy:()=>0,
 paint:(g,c,ln,po)=>{g.fillStyle=c.s;g.fillRect(80,-80,1120,1120);
  po([[455,330],[640,318],[880,275],[985,690],[400,570]],c.p);po([[520,365],[640,328],[642,372],[600,372]],c.g);po([[760,318],[870,308],[885,380],[830,355],[760,335]],c.g);for(const r of[[518,520,530,560],[564,488,580,508],[562,530,576,554],[588,534,598,572]])po([[r[0],r[1]],[r[2],r[1]+2],[r[2],r[3]],[r[0],r[3]-2]],c.g);
  po([[755,335],[862,332],[868,378],[752,378]],c.v);
  const O=[[-100,480],[180,530],[395,569],[640,608],[960,665],[1300,718]],K1=[[390,20],[447,300],[440,345],[400,570],[345,820],[300,1040]],J=[[445,335],[600,320],[880,272],[1070,235],[1300,190]],L=[[850,20],[893,290],[940,470],[985,690],[1030,950]];
  ln([[-50,232],[200,275],[430,325]],22,c.v);ln([[905,390],[1060,362]],14,c.v);ln([[950,500],[1210,470]],14,c.v);ln(O,30,c.y);ln(K1,26,c.y);ln(J,28,c.y);ln(L,30,c.r);for(const p of[O,K1,J,L])ln(p,1.3,c.w,[9,9]);
  ln([[650,325],[648,372],[690,390],[790,402],[905,388]],10,c.v);ln([[826,402],[824,450],[797,618]],11,c.v);for(const p of[[[578,583],[596,482]],[[440,566],[640,593],[900,640]]]){ln(p,5,c.p);ln(p,2,c.w,[6,6])}},
 ctx:[[[[425,100],[655,95],[700,280],[560,305],[540,240],[455,235]],14],[[[725,195],[825,180],[838,262],[738,278]],15],[[[250,372],[385,395],[355,540],[228,515]],8],[[[20,262],[235,300],[205,515],[0,478]],13],[[[410,602],[640,640],[612,760],[385,720]],2.5],[[[660,645],[945,692],[960,790],[640,750]],2.5],[[[930,405],[1060,385],[1070,455],[945,475]],7],[[[958,520],[1190,495],[1210,670],[1000,640]],4],[[[912,215],[1035,185],[1048,220],[916,254]],12]],
 trees:[[530,340,630,365,7],[765,316,870,330,6],[518,525,530,555,3],[562,490,598,560,5],[470,560,900,562,0],[1060,60,1190,180,16]],
 row:[[455,560],[950,645],26],
 gates:{main:{t:'main1',z:'c0',p:w(562,-124),d:[0,1]},er:{t:'er1',z:'d0',p:w(908,-8),d:[1,0]}},
 stops:{tram:[305,990],bus:[920,662],taxi:[640,592]},
 walk:{main:{tram:[[305,990],[362,800],[388,690],[418,582],[470,570],...IN],bus:[[920,662],[905,642],[640,593],...IN],taxi:[[640,592],...IN]},
  er:{tram:[[305,990],[362,800],[388,690],[418,582],[470,570],[640,593],[790,618],[812,560],[826,455],[821,449]],bus:[[920,662],[905,642],[800,622],[812,560],[826,455],[821,449]],taxi:[[640,592],[790,618],[812,560],[826,455],[821,449]]},
  near:{tram:[[305,990],[362,800],[388,690],[418,582],[470,570],[585,580],[580,555]],bus:[[920,662],[905,642],[640,593],[585,580],[580,555]],taxi:[[640,592],[585,580],[580,555]]}},
 legs(zid,sv){const z=Z[zid],g=gateOf(zid,sv),v=this.view[z.a],pt=(u,vv,y)=>{const[x,zz]=w(u,vv);return new V3(x,y,zz)};
  if(g=='er')return[{p:()=>{const a=gp3(GATE.er).setY(Z.d0.y+HC+.6);return[a.clone().add(new V3(5,0,0)),a,ctr(z)]},fo:['d0'],near:1}];
  if(g=='near')return[{p:()=>{const[x,zz]=PX(580,555),c=ctr(z);return[new V3(x,1.1,zz),new V3(c.x,1.1,c.z+3),new V3(c.x,c.y,c.z)]},fo:[zid],near:1,flat:1}];
  const y0=()=>Z.c0.y+HC+.6,o=[{p:()=>{const a=gp3(GATE.main).setY(y0());return[a.clone().add(new V3(0,0,6)),a,pt(562,-20,y0())]},fo:['c0'],cam:[52,64,.95,.1],near:zid=='c0'}],p0=z.a+'0';
  if(z.a!='c')o.push({p:()=>z.a=='b'?[pt(562,-20,y0()),pt(395,-20,y0()),ctr(Z.b0)]:z.a=='a'?[pt(562,-20,y0()),pt(800,-20,y0()),pt(812,-135,y0()),ctr(Z.a0)]:[pt(562,-20,y0()),pt(820,-20,y0()),ctr(Z.d0)],fo:[...new Set(['c0',p0])],cam:[64,84,.95,mix(.1,v,.6)],near:z.f==0});
  if(z.f)o.push({p:()=>[ctr(Z[p0]),ctr(z)],fo:[zid],near:1});return o}}}
// ---------- Consultas Externas: huella de OpenStreetMap ----------
{const PX=(px,py)=>[(px-500)/6.5,(py-350)/6.5],G=8,F=[[335,167],[431,115],[524,258],[521,278],[545,290],[562,306],[571,328],[573,348],[570,374],[595,382],[658,540],[563,589],[453,398]],hx=PX(535,335);
SITES.ce={ids:()=>[9,8,7,6,5,4,3,2,1,0,-1,-2].map(f=>'K'+f),shape:()=>F.map(p=>PX(...p)),h:()=>H,glass:()=>0,base:(z,e)=>mix(z.f*H,z.f*G,e),
 ctr:{K:PX(450,250)},lone:()=>false,size:()=>12,off:{},north:[0,-1],view:{K:1.05},over:e=>e?{r:fit(122,104),x:0,y:28,z:0,ph:1.12}:{r:fit(74,112),x:3,y:9,z:1,ph:1.08},th:1.05,close:()=>[58,72],pull:()=>.3,mid:[0,0],
 c:[500,350],half:900,PX,gy:()=>0,
 paint:(g,c,ln,po)=>{const V=[[395,-120],[505,70],[640,300],[770,545],[905,790],[960,1000]],Q=[[560,-140],[640,80],[770,330],[905,600],[1000,850],[1050,1000]],B=[[330,-300],[180,120],[90,330],[110,560],[150,760],[210,1050]];
  po([[290,120],[450,50],[600,280],[760,540],[590,615],[540,590],[215,500],[285,240]],c.p);ln(Q,34,c.s);ln(B,90,c.r);ln(B,3,c.g);ln(V,22,c.v);
  po([[285,245],[360,265],[310,450],[508,510],[487,584],[237,515],[218,483]],c.s);for(let i=0;i<9;i++)ln([[282-i*7,262+i*25],[352-i*6,282+i*25]],1.4,c.w);for(let i=0;i<9;i++)ln([[262+i*27,480+i*8],[246+i*27,520+i*8]],1.4,c.w);
  ln([[320,258],[262,480],[498,548],[540,598],[600,605],[748,532]],12,c.v);
  po([[688,290],[703,288],[760,395],[746,403]],c.w);po([[731,262],[744,256],[802,365],[790,370]],c.w);
  for(const p of[[[470,85],[620,290],[760,560]],[[675,105],[928,-10]],[[668,112],[722,215],[595,285]],[[180,600],[440,680],[620,740],[1000,830]]]){ln(p,8,c.p);ln(p,3,c.w,[8,8])}
  po([[1000,65],[1240,-60],[1500,300],[1330,420]],c.s)},
 ctx:[[[[347,330],[378,319],[388,343],[380,352],[398,387],[430,371],[453,421],[408,445]],6],[[[1019,387],[1098,317],[1235,470],[1168,554]],6],[[[1330,-40],[1470,-190],[1560,-80],[1420,60]],30,'tx']],
 trees:[[260,195,290,235,4],[190,560,440,590,8],[560,640,820,700,16],[640,90,660,250,0],[790,90,1000,330,22],[800,390,1000,560,18],[200,630,430,820,18],[430,770,820,900,20],[760,380,800,470,5],[-150,150,20,520,16]],
 gates:{main:{t:'ceg',z:'K0',p:PX(577,342),d:[.9,.2]}},stops:{bei:[724,350],tx:[928,-10],car:[280,410]},
 walk:{main:{bei:[[724,350],[690,365],[620,330],[580,343]],tx:[[928,-10],[668,112],[722,215],[600,284],[582,340]],car:[[280,410],[262,480],[498,548],[545,612],[660,585],[690,545],[600,370],[580,345]]}},
 legs(zid,sv){const z=Z[zid],hub=k=>new V3(hx[0],Z['K'+k].y+H+.6,hx[1]),o=[{p:()=>{const a=gp3(GATE.main).setY(Z.K0.y+H+.6);return[a.clone().add(new V3(5,0,0)),a,hub(0)]},fo:['K0'],cam:[48,60,.95,1.2],near:z.f==0&&!sv}];
  if(z.f)o.push({p:()=>[hub(0),hub(z.f),...(sv?[ctr(z)]:[])],fo:[zid],near:1});else if(sv)o.push({p:()=>[hub(0),ctr(z)],fo:['K0'],near:1});return o}}}
T.es.ceg='Entrada';T.eu.ceg='Sarrera';

// ---------- Construcción de una sede (se hace la primera vez que se visita) ----------
const isDark=()=>{const c=getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g)||[255];return+c[0]<90};
const TS=2048,built={};
function paintGround(w){const s=w.cfg,g=w.gc.getContext('2d'),d=isDark(),k=TS/(2*s.half);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,TS,TS);g.setTransform(k,0,0,k,(s.half-s.c[0])*k,(s.half-s.c[1])*k);
 const c=d?{g:'#2c4a45',p:'#3d4a78',r:'#56628f',v:'#4a5684',w:'#8492c4',y:'#6a759f',s:'#33406f'}:{g:'#bfe0b2',p:'#f3efe2',r:'#f5c98c',v:'#fff',w:'#c9a27a',y:'#f6e59a',s:'#dfe4ee'};
 g.fillStyle=c.g;g.fillRect(s.c[0]-s.half,s.c[1]-s.half,2*s.half,2*s.half);g.lineCap=g.lineJoin='round';
 s.paint(g,c,(p,wd,cl,dash)=>{g.strokeStyle=cl;g.lineWidth=wd;g.setLineDash(dash||[]);g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke();g.setLineDash([])},(p,cl)=>{g.fillStyle=cl;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fill()});
 g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-in';const q=g.createRadialGradient(TS/2,TS/2,TS*.3,TS/2,TS/2,TS*.5);q.addColorStop(0,'#000');q.addColorStop(1,'transparent');g.fillStyle=q;g.fillRect(0,0,TS,TS);g.globalCompositeOperation='source-over';w.gtx.needsUpdate=true;dirty=true}
function extr(p,h){return new THREE.ExtrudeGeometry(new THREE.Shape(p.map(a=>new THREE.Vector2(a[0],-a[1]))),{depth:h,bevelEnabled:false}).rotateX(-Math.PI/2)}
const dtxt=(s,id)=>s.lone(id)?id[0].toUpperCase():id[0]=='K'?String(flr(id)):id[0].toUpperCase()+short(flr(id),site(id),id[0]);
function build(b){if(built[b])return built[b];const s=SITES[b],w={cfg:s,g:new THREE.Group(),land:null,site:new THREE.Group(),Z:{},meshes:[],GATE:{},SL:{},mats:[]};w.g.add(w.site);sc.add(w.g);
 for(const id of s.ids()){const a=id[0],f=flr(id),h=s.h(id),pts=s.shape(id),g=extr(pts,h-.08);
  const tp=new THREE.MeshLambertMaterial({color:loose(id)||a=='H'?'#fff':col(id),transparent:true}),side=new THREE.MeshLambertMaterial({map:tex(s.glass(id)?1:0,h),transparent:true}),m=new THREE.Mesh(g,[tp,side]);m.castShadow=m.receiveShadow=true;
  const ln=new THREE.LineSegments(new THREE.EdgesGeometry(g,20),new THREE.LineBasicMaterial({color:'#4c6796',transparent:true,opacity:.55}));m.add(ln);
  const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),cc=s.ctr[id]||s.ctr[a]||[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...zs)+Math.max(...zs))/2],c=new V3(cc[0],h,cc[1]);let dc=null;
  if(!loose(id)&&a!='H'){dc=new THREE.Mesh(new THREE.PlaneGeometry(1,.5),new THREE.MeshBasicMaterial({map:decal(dtxt(s,id)),transparent:true,depthWrite:false}));const q=s.size(id);dc.scale.set(q,q,1);dc.rotation.order='YXZ';dc.rotation.x=-Math.PI/2;dc.position.set(c.x,h+.05,c.z);dc.renderOrder=2;m.add(dc)}
  m.userData.id=id;w.g.add(m);w.meshes.push(m);const z=w.Z[id]={id,a,f,h,m,top:tp,side,ln,dc,c,y:0,lift:0,off:0,op:1,hot:0};z.y=s.base(z,0)}
 w.gc=document.createElement('canvas');w.gc.width=w.gc.height=TS;w.gtx=new THREE.CanvasTexture(w.gc);w.gtx.colorSpace=THREE.SRGBColorSpace;w.gtx.anisotropy=8;
 const gg=new THREE.PlaneGeometry(1,1,70,70),gp=gg.attributes.position,gu=gg.attributes.uv;for(let i=0;i<gp.count;i++){const[x,z]=s.PX(s.c[0]+(gu.getX(i)*2-1)*s.half,s.c[1]-(gu.getY(i)*2-1)*s.half);gp.setXYZ(i,x,s.gy(x)-.06,z)}gg.computeVertexNormals();
 const gm=new THREE.MeshLambertMaterial({map:w.gtx,transparent:true,side:THREE.DoubleSide}),bm=new THREE.MeshLambertMaterial({color:'#dfe8f3',transparent:true}),tm=new THREE.MeshLambertMaterial({color:'#6fae6a',transparent:true}),cm=[new THREE.MeshLambertMaterial({color:'#f4f7fb',transparent:true}),new THREE.MeshLambertMaterial({map:tex(0,H),transparent:true})];
 w.land=new THREE.Mesh(gg,gm);w.land.receiveShadow=true;w.land.renderOrder=-2;w.site.add(w.land);w.gm=gm;w.mats=[gm,bm,tm,...cm];w.jump=[];
 for(const[p,h,to]of s.ctx){const q=p.map(a=>s.PX(...a)),m=new THREE.Mesh(extr(q,h),to?cm:bm),cx=q.reduce((a,b)=>a+b[0],0)/q.length,cz=q.reduce((a,b)=>a+b[1],0)/q.length;m.position.y=s.gy(cx)-.1;m.castShadow=m.receiveShadow=true;w.site.add(m);if(to){m.userData.to=to;w.meshes.push(m);const el=document.createElement('div');el.className='lab tr go';el.innerHTML='<i></i>';el.onclick=()=>goSite(to);$('labs').append(el);w.jump.push({to,el,v:new V3(cx,m.position.y+h,cz)})}}
 const TR=[];let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;s.trees.forEach(([a,b,c,d,m])=>{for(let i=0;i<m;i++)TR.push([a+rnd()*(c-a),b+rnd()*(d-b),.75+rnd()*.6])});
 if(s.row){const[p,q,m]=s.row;for(let i=0;i<m;i++)for(const o of[-5,42])TR.push([mix(p[0],q[0],i/(m-1)),mix(p[1],q[1],i/(m-1))+o,.62])}
 w.trees=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.9,1),tm,TR.length);TR.forEach(([a,b,q],i)=>{const[x,z]=s.PX(a,b);M4.makeScale(q,q*1.25,q).setPosition(x,s.gy(x)+1.9*q,z);w.trees.setMatrixAt(i,M4)});w.trees.castShadow=true;w.site.add(w.trees);
 const lab=c=>{const e=document.createElement('div');e.className='lab'+c;e.innerHTML='<i></i>';e.hidden=true;$('labs').append(e);return e};
 for(const k in s.gates){const g=s.gates[k];w.GATE[k]={...g,el:lab(''),v:new V3(g.p[0],0,g.p[1])}}
 for(const k in s.stops){const[x,z]=s.PX(...s.stops[k]);w.SL[k]={el:lab(' tr'),v:new V3(x,s.gy(x)+1,z)}}
 paintGround(w);return built[b]=w}
function use(b){for(const k in built){const w=built[k];w.g.visible=k==b;if(k!=b){for(const o of[...Object.values(w.GATE),...Object.values(w.SL),...w.jump])o.el.hidden=true}}
 W0=build(b);W0.g.visible=true;Z=W0.Z;GATE=W0.GATE;SL=W0.SL;E=0;st={focus:[],mode:''};for(const k in Z){const z=Z[k];Object.assign(z,{lift:0,off:0,op:1,hot:0});z.y=W0.cfg.base(z,0)}dirty=true}
const thm=()=>setTimeout(()=>{for(const k in built)paintGround(built[k])},30);matchMedia('(prefers-color-scheme:dark)').addEventListener('change',thm);const moTheme=new MutationObserver(thm);moTheme.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
const ground=new THREE.Mesh(new THREE.CircleGeometry(170,64),new THREE.ShadowMaterial({opacity:.16,color:0x18245c}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;sc.add(ground);

// ---------- Vuelo ----------
function goal(z,s){let lift=0,off=0,op=1,hot=0;const on=s.focus.includes(z.id);
 if(s.focus.length){const fs=s.focus.map(flr),f0=Math.max(...fs),one=new Set(fs).size==1,lo=loose(z.id)&&!'LP'.includes(z.a);
  if(on){hot=1;off=s.mode=='find'&&z.f<8?1:0}else if(s.mode=='hint')op=.3;else if(lo)op=.25;
  else if(one&&z.f>f0){lift=s.mode=='floor'?30:20;op=s.mode=='tour'?.1:.13}else op=one&&z.f==f0?.8:.3}
 return{lift,off,op,hot}}
const CK=['th','ph','r','x','y','z'];
function spline(keys,p){let i=0;while(i<keys.length-2&&p>keys[i+1][0])i++;const[a,A]=keys[i],[b,B]=keys[i+1],h=b-a||1,u=Math.min(1,Math.max(0,(p-a)/h)),u2=u*u,u3=u2*u,o={};
 for(const k of CK){const tan=j=>j<=0||j>=keys.length-1?0:(keys[j+1][1][k]-keys[j-1][1][k])/(keys[j+1][0]-keys[j-1][0]);o[k]=(2*u3-3*u2+1)*A[k]+(u3-2*u2+u)*h*tan(i)+(-2*u3+3*u2)*B[k]+(u3-u2)*h*tan(i+1)}return o}
function fly({ms,keys,e,ew=[0,1],focus=[],mode='',fw=[0,1],on}){const id=++run,zs=Object.values(Z),s={focus,mode},A=zs.map(z=>({lift:z.lift,off:z.off,op:z.op,hot:z.hot})),B=zs.map(z=>goal(z,s)),e0=E,e1=e==null?E:e,cfg=W0.cfg;
 const K0=[[0,{...C}]];let prev=C;for(const[p,c]of keys){const o={...prev,...c};o.th=prev.th+wrap(o.th-prev.th);K0.push([p,o]);prev=o}
 st=s;free=false;paused=false;$('split').textContent=t(e1>.5?'join':'split');if(calm.matches)ms=0;
 return new Promise(done=>{let q=0,last=performance.now();(function step(now){if(id!=run)return done(false);const dt=Math.min(90,now-last);last=now;if(!paused)q=ms?Math.min(1,q+dt/ms):1;
  const ez=smooth((q-ew[0])/(ew[1]-ew[0])),fz=smooth((q-fw[0])/(fw[1]-fw[0]));E=mix(e0,e1,ez);
  zs.forEach((z,i)=>{for(const k of['lift','off','op','hot'])z[k]=mix(A[i][k],B[i][k],fz);z.y=cfg.base(z,E)+z.lift});
  if(!free){const th=C.th;Object.assign(C,spline(K0,q));roll=mix(roll,Math.max(-.07,Math.min(.07,(C.th-th)*2.2)),.12)}
  if(on)on(q,!free);if(q==1)roll=0;dirty=true;q<1?requestAnimationFrame(step):done(true)})(last)})}
const over=e=>W0.cfg.over(e);
const quiet=()=>{route=null;pinZ=null;trail=null;$('pin').hidden=true;$('tip').hidden=true;endTour()};
function home(){quiet();const th=W0.cfg.th,o=over(0);fly({ms:1900,keys:[[.5,{...o,r:o.r*1.12,ph:.95,th:mix(C.th,C.th+wrap(th-C.th),.5)}],[1,{...o,th}]],e:0,ew:[.1,.75],fw:[0,.5]})}
const calmDown=()=>{if(st.focus.length||E>.5)home()};
let swapN=0;
async function swap(b){if(W0==built[b])return true;const my=++swapN;quiet();const v=$('veil');run++;
 if(!calm.matches){v.textContent=pickL(BL[b]);v.classList.add('on');fly({ms:420,keys:[[1,{r:C.r*1.35,ph:Math.max(.5,C.ph-.25)}]]});await new Promise(r=>setTimeout(r,380));if(my!=swapN)return false}
 use(b);text();const o=over(0);Object.assign(C,{...o,r:o.r*1.7,ph:.62,th:W0.cfg.th+.75});dirty=true;v.classList.remove('on');return true}
async function goto(b){if(W0==built[b])return home();if(await swap(b))home()}
const ctr=z=>z.c.clone().add(z.m.position).setY(z.y+z.h+.6);
const closeUp=(z,k=1)=>{const[h,w]=W0.cfg.close(z),q=W0.cfg.pull(z),m=W0.cfg.mid;return{r:fit(h,w)*k,x:mix(m[0],z.c.x,q),z:mix(m[1],z.c.z,q),y:W0.cfg.base(z,loose(z.id)&&!'LP'.includes(z.a)?0:1)+z.h+2,ph:1.0,th:W0.cfg.view[z.a]}};
async function find(s){const b=site(s.z);if(W0!=built[b]){if(!await swap(b))return}else quiet();
 const sv=s.svc!=null?S[s.svc]:null,hall=sv&&sv.m=='v',id=hall?'H'+flr(s.z):s.z,z=Z[id];if(!z)return;const flat=loose(id)&&!'LP'.includes(z.a),fo=hall?[id,s.z]:[id],end=closeUp(z),o1=over(flat?0:1);if(flat)end.y=2;
 const th0=C.th,sw=wrap(end.th-th0),mid={...o1,r:o1.r*.86,ph:.86,th:th0+(Math.abs(sw)<.5?sw+.55:sw*.55),x:mix(o1.x,end.x,.4),z:mix(o1.z,end.z,.4),y:mix(o1.y,end.y,.4)};
 if(!await fly({ms:E>.5?2600:3400,keys:[[.46,mid],[.8,{...end,r:end.r*1.18,ph:.94,th:end.th-.14*Math.sign(sw||1)}],[1,end]],e:flat?0:1,ew:[.06,.55],focus:fo,mode:'find',fw:[.4,.9]}))return;
 showPin(z,sv);if(!flat){const l=W0.cfg.legs(s.z,sv);route=l.length&&s.z!='E-2'?()=>l.flatMap(x=>x.p()):null}}
function floor(f){quiet();const o=over(1),th=W0.cfg.th,zs=Object.keys(Z).filter(k=>flr(k)==f&&(!loose(k)||'LP'.includes(k[0]))),any=Z[zs[0]];if(!any)return;fly({ms:2200,keys:[[.5,{...o,ph:.8,th:C.th+wrap(th-C.th)*.5}],[1,{...o,r:o.r*.85,y:W0.cfg.base(any,1)+6,ph:.76,th}]],e:1,ew:[.05,.65],focus:zs,mode:'floor',fw:[.3,1]})}
function hint(ids){quiet();ids=[...new Set(ids)].filter(k=>Z[k]);const e=ids.length?1:E>.5?1:0;fly({ms:1100,keys:[[1,{...over(e)}]],e,focus:ids,mode:'hint'})}
function showPin(z,sv){const D=DATA[z.id]||[],nme=sv?nm(sv).replace(/ \(.*\)|:.*/,''):D.length==1&&D[0][2]!='i'?pickL(D[0]).replace(/ \(.*\)|:.*/,''):!D.length||loose(z.id)?place(z.id).split(',')[0]:'';
 const hd=loose(z.id)?'':z.a=='H'?(sv&&sv.m=='v'?sv.z[0]+' '+z.f:fl(z.f)):z.a=='K'?(sv&&sv.m=='u'?t('ceg'):fl(z.f,'ce')):z.a.toUpperCase()+' '+short(z.f,site(z.id),z.a);
 $('pin').firstElementChild.textContent=hd+(nme&&hd&&nme!=hd?' · '+nme:hd?'':nme);$('pin').hidden=false;pinZ=z;dirty=true}

// ---------- Recorridos y viaje guiado ----------
const gp3=g=>g.v.clone().setY(Z[g.z].y+1.3);
const walk=(g,o)=>()=>{const s=W0.cfg,p=s.walk[g][o].map(p=>{const[x,z]=s.PX(...p);return new V3(x,s.gy(x)+1.1,z)});if(GATE[g])p.push(gp3(GATE[g]));return p};
function along(p,s){const l=[];let tot=0;for(let i=1;i<p.length;i++){const d=p[i].distanceTo(p[i-1]);l.push(d);tot+=d}let d=Math.min(1,Math.max(0,s))*tot,k=0;while(k<l.length-1&&d>l[k]){d-=l[k];k++}return{v:p[k].clone().lerp(p[k+1],l[k]?Math.min(1,d/l[k]):1),tot}}
let T0=null,wait=0;
const mkB=(r,c)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,20,14),new THREE.MeshBasicMaterial({color:c,depthTest:false,transparent:true}));m.visible=false;sc.add(m);return m},halo=mkB(1.95,'#fff'),bead=mkB(1.35,'#c22a22');halo.renderOrder=10;bead.renderOrder=11;
function endTour(){if(!T0)return;T0=null;run++;clearTimeout(wait);$('play').hidden=true;$('tools').hidden=false;stage.classList.remove('touring');document.querySelectorAll('.steps li.on').forEach(e=>e.classList.remove('on'));dirty=true}
async function tour(){if(!sel||!sel.z)return;if(!await swap(site(sel.z)))return;quiet();const own=S.filter(x=>x.z==sel.z),sv=sel.svc!=null?S[sel.svc]:own.length==1?own[0]:null,P=plan(sel.z,sv);if(!P.length)return;
 const l=W0.cfg.legs(sel.z,sv);if(org!='door')l.unshift({p:walk(gateOf(sel.z,sv),org),out:1});T0={z:sel.z,sv,P,l,i:0,auto:!calm.matches};
 $('play').hidden=false;$('tools').hidden=true;stage.classList.add('touring');$('bars').innerHTML=P.map(()=>'<i></i>').join('');stepTo(0)}
function bar(i,p){[...$('bars').children].forEach((b,j)=>b.style.setProperty('--p',(j<i?100:j==i?p*100:0)+'%'))}
function ctl(){$('pp').textContent=T0.done?t('again'):t(paused||!T0.auto?'play':'pause');$('pv').disabled=T0.i==0;$('nx').disabled=!!T0.done}
async function stepTo(i){const G=T0;clearTimeout(wait);G.i=i;G.done=false;$('pin').hidden=true;route=null;const s=G.P[i],leg=G.l[Math.min(i,G.l.length-1)],z=Z[G.z];
 $('say').innerHTML=`${s.x}${s.n?`<small>${s.n}</small>`:''}`;document.querySelectorAll('.steps li').forEach((e,j)=>e.classList.toggle('on',j==i));document.querySelector('.steps li.on')?.scrollIntoView({block:'nearest'});paused=false;ctl();
 const last=i==G.P.length-1,out=leg.out,flat=out||leg.flat,e=flat?0:1,pts=leg.p;let key,ms=4200;
 if(out){ms=Math.min(9500,3500+along(pts(),1).tot*32);key={r:fit(46,62),ph:1.02}}
 else if(leg.cam&&!leg.near){const[h,w,ph,th]=leg.cam;key={r:fit(h,w),ph,th}}
 else{const c=closeUp(z,1.02);key={r:c.r,ph:c.ph,th:c.th};ms=4000+Math.abs(z.f)*(leg.p().length==2?120:0)}
 const c0={x:C.x,y:C.y,z:C.z},w=[i==0&&flat?.28:.06,.94];trail=pts;mark=0;
 const ok=await fly({ms,keys:out?[[.25,{...key,th:headTh(pts,.05)}],[.5,{...key,th:headTh(pts,.4)}],[.78,{...key,th:headTh(pts,.75)}],[1,{...key,r:key.r*.9,th:headTh(pts,.97)}]]:[[.4,{...key,r:key.r*1.16,ph:key.ph-.08,th:C.th+wrap(key.th-C.th)*.5}],[1,key]],e,ew:flat?[0,.25]:[0,.5],focus:out?[]:leg.fo,mode:out?'':leg.near?'find':'tour',fw:[0,.55],
  on:(q,cm)=>{const p=smooth((q-w[0])/(w[1]-w[0]));mark=p;const a=along(pts(),p).v;if(cm){const k=smooth(q/(out?.28:.4));C.x=mix(c0.x,a.x,k);C.y=mix(c0.y,a.y+(out?2:3),k);C.z=mix(c0.z,a.z,k)}bar(i,q)}});
 if(!ok||T0!=G)return;
 if(last){G.done=true;ctl();showPin(G.sv&&G.sv.m=='v'?Z['H'+z.f]:z,G.sv);const inn=G.l.filter(x=>!x.out);route=()=>inn.flatMap(l=>l.p());trail=null;$('say').insertAdjacentHTML('afterbegin',`<span style="color:#ffb3ac">${t('end')}. </span>`)}
 else if(G.auto)wait=setTimeout(()=>T0==G&&!paused&&stepTo(i+1),2300)}
function headTh(leg,s){const p=leg(),a=along(p,Math.max(0,s-.09)).v,b=along(p,Math.min(1,s+.12)).v;return Math.atan2(a.x-b.x,a.z-b.z)+.35}
$('nx').onclick=()=>{if(T0)T0.i<T0.P.length-1?stepTo(T0.i+1):endTour()};$('pv').onclick=()=>T0&&T0.i>0&&stepTo(T0.i-1);
$('px').onclick=()=>{endTour();trail=null;sel&&find(sel)};
$('pp').onclick=()=>{if(!T0)return;if(T0.done)return stepTo(0);if(!T0.auto||paused){const w=paused&&mark<1&&T0.auto;paused=false;T0.auto=!calm.matches||T0.auto;if(!w)stepTo(Math.min(T0.i+1,T0.P.length-1))}else{paused=true;clearTimeout(wait)}T0&&ctl()};
const ND=130,dots=new THREE.InstancedMesh(new THREE.SphereGeometry(.6,10,8),new THREE.MeshBasicMaterial({color:'#c22a22',depthTest:false,transparent:true}),ND);dots.renderOrder=9;dots.frustumCulled=false;dots.visible=false;sc.add(dots);
function flow(now){const src=route||trail;dots.visible=!!src;const tr=!!trail&&!route;bead.visible=halo.visible=tr;if(!src)return;const p=src(),tot=along(p,1).tot,gap=Math.max(2.6,tot/(ND-2)),ph=calm.matches||tr?0:(now/1000*7)%gap;
 for(let i=0;i<ND;i++){const d=i*gap+ph;if(d>tot)M4.makeScale(0,0,0);else{const s=tr&&d/tot>mark?.5:1;M4.makeScale(s,s,s).setPosition(along(p,d/tot).v)}dots.setMatrixAt(i,M4)}dots.instanceMatrix.needsUpdate=true;
 if(tr){const a=along(p,mark).v;bead.position.copy(a);halo.position.copy(a)}}

// ---------- Dibujo ----------
const W=new V3();
function put(el,v){W.copy(v).project(cam);const ok=W.z<1&&Math.abs(W.x)<1.1&&Math.abs(W.y)<1.1;el.hidden=!ok;if(ok)el.style.transform=`translate(${((W.x+1)/2*bw).toFixed(1)}px,${((1-W.y)/2*bh).toFixed(1)}px)`}
function text(){for(const k in GATE)GATE[k].el.firstElementChild.textContent=t(GATE[k].t);for(const k in SL)SL[k].el.firstElementChild.textContent=k=='car'?(L=='es'?'Aparcamiento':'Aparkalekua'):k=='bus'&&W0==built.tx?(L=='es'?'Autobús 7':'7. autobusa'):orgL(k);for(const j of W0.jump)j.el.firstElementChild.textContent=pickL(BL[j.to]);$('split').textContent=t(E>.5?'join':'split');
 if(sel&&sel.z&&!$('pin').hidden&&pinZ)showPin(pinZ,sel.svc!=null?S[sel.svc]:null);
 if(T0){const P=plan(T0.z,T0.sv);if(P.length==T0.P.length){T0.P=P;$('say').innerHTML=`${P[T0.i].x}${P[T0.i].n?`<small>${P[T0.i].n}</small>`:''}`;document.querySelectorAll('.steps li').forEach((e,j)=>e.classList.toggle('on',j==T0.i));ctl()}}dirty=true}
function frame(now){requestAnimationFrame(frame);if(!dirty&&!route)return;const was=dirty;dirty=false;const cfg=W0.cfg;
 const sp=Math.sin(C.ph),cx=Math.sin(C.th)*sp,cy=Math.cos(C.ph),cz=Math.cos(C.th)*sp;cam.position.set(C.x+cx*C.r,C.y+cy*C.r,C.z+cz*C.r);cam.up.set(0,1,0);cam.lookAt(C.x,C.y,C.z);if(roll)cam.rotateZ(roll);
 if(was){let lo=1e9;for(const k in Z){const z=Z[k],o=cfg.off[z.a]||[0,0],op=z.op;z.m.position.set(o[0]*z.off,z.y,o[1]*z.off);lo=Math.min(lo,z.y);
   z.top.opacity=z.side.opacity=op;z.top.depthWrite=z.side.depthWrite=op>.5;z.m.castShadow=op>.6;z.ln.material.color.set(z.hot>.5?'#c22a22':'#4c6796');z.ln.material.opacity=z.hot>.5?1:.2+.4*op;
   z.m.renderOrder=op>.97?0:1;if(z.dc){z.dc.visible=!(z==pinZ&&!$('pin').hidden);z.dc.material.opacity=Math.max(0,Math.min(1,(op-.45)/.3));z.dc.rotation.y=C.th}}
  const go=1-smooth(E*2.2);W0.site.visible=go>.01;W0.site.position.y=-26*E;for(const m of W0.mats)m.opacity=go;W0.gm.depthWrite=go>.6;W0.trees.castShadow=go>.6;ground.visible=E>.3;ground.position.y=lo-.1;ground.material.opacity=.16*smooth(E*2-.6);
  const o=over(1),sx=E>.5?o.x:mix(o.x,C.x,.8),sz=E>.5?o.z:mix(o.z,C.z,.8);sun.position.set(sx+Math.sin(C.th-.75)*130,190,sz+Math.cos(C.th-.75)*130);sun.target.position.set(sx,E*20,sz);
  const[nx,nz]=cfg.north;$('north').style.transform=`rotate(${Math.atan2(nx*Math.cos(C.th)-nz*Math.sin(C.th),-nx*Math.sin(C.th)-nz*Math.cos(C.th))*180/Math.PI}deg)`}
 flow(now);R.render(sc,cam);drawn=true;
 const foc=st.focus.length,cur1=foc?(T0?Z[T0.z]:pinZ&&!$('pin').hidden?pinZ:null):null,cg=T0?gateOf(T0.z,T0.sv):cur1&&cur1.a!='O'&&cur1.id!='E-2'?gateOf(cur1.id,sel&&sel.svc!=null?S[sel.svc]:null):'';
 for(const k in GATE){const g=GATE[k],fr=g.d[0]*cx+g.d[1]*cz,show=foc?cg==k&&fr>-.2:T0?cg==k:E<.5&&fr>.1;if(show)put(g.el,gp3(g).add(W.set(0,1.6,0)));else g.el.hidden=true}
 for(const k in SL){const show=E<.4&&(T0?k==org:bw>700&&!foc);if(show)put(SL[k].el,SL[k].v);else SL[k].el.hidden=true}
 for(const j of W0.jump){if(E<.4&&!T0&&!foc)put(j.el,j.v);else j.el.hidden=true}
 if(!$('pin').hidden&&pinZ){W.copy(pinZ.c).add(pinZ.m.position).setY(pinZ.y+pinZ.h+.4).project(cam);$('pin').style.transform=`translate(${((W.x+1)/2*bw).toFixed(1)}px,${((1-W.y)/2*bh).toFixed(1)}px)`}}
function size(){bw=stage.clientWidth;bh=stage.clientHeight;if(!bw||!bh)return;R.setSize(bw,bh,false);const old=cam.aspect;cam.aspect=bw/bh;cam.setViewOffset(bw,bh,bw>700?32:24,0,bw,bh);
 if(!ready){Object.assign(C,over(0));ready=true}else if(!st.focus.length&&!T0)C.r=over(E>.5).r;else if(cam.aspect<1.2)C.r*=old/cam.aspect;dirty=true}

// ---------- Ratón, dedos y teclado ----------
const P=new Map(),ray=new THREE.Raycaster(),mp=new THREE.Vector2();let mv=0,pd=0;
function hit(e){if(!drawn)return;const b=cv.getBoundingClientRect();mp.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(mp,cam);
 const h=ray.intersectObjects(W0.site.visible&&E<.2?[W0.land,...W0.meshes]:W0.meshes,false).filter(x=>x.object==W0.land||(x.object.userData.to?E<.4:Z[x.object.userData.id].op>.2));return h[0]&&h[0].object!=W0.land?h[0].object.userData:null}
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size==1)mv=0;pd=0;$('tip').hidden=true};
cv.onpointermove=e=>{const o=P.get(e.pointerId);
 if(!o){if(e.pointerType=='mouse'){const u=hit(e);cv.classList.toggle('hit',!!u);const tp=$('tip');tp.hidden=!u;if(u){const id=u.id,s=id&&S.filter(x=>x.z==id&&x.m!='u').map(nm).join(', ');tp.textContent=u.to?pickL(BL[u.to]):(loose(id)||id[0]=='H'||id[0]=='K'?place(id):id[0].toUpperCase()+' '+short(flr(id),site(id),id[0]))+(s&&id!='O0'?' · '+s:'');const b=stage.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;tp.style.transform=`translate(${x>b.width-280?Math.max(4,x-tp.offsetWidth-12):x+14}px,${y>b.height-110?y-tp.offsetHeight-12:y+16}px)`}}return}
 const dx=e.clientX-o[0],dy=e.clientY-o[1];mv+=Math.abs(dx)+Math.abs(dy);P.set(e.pointerId,[e.clientX,e.clientY]);
 if(P.size==1){if(mv>5){free=true;roll=0;C.th-=dx*.008;C.ph=Math.min(E<.3?1.42:1.5,Math.max(.25,C.ph-dy*.006));dirty=true}}
 else{const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom(pd/d);pd=d;mv=99}};
cv.onpointerup=e=>{const tap=P.size==1&&mv<=6;P.delete(e.pointerId);pd=0;if(tap){const u=hit(e);if(u)u.to?goSite(u.to):pickZone(u.id)}};
cv.onpointercancel=e=>{P.delete(e.pointerId);pd=0};cv.onpointerleave=()=>$('tip').hidden=true;
const zoom=k=>{free=true;C.r=Math.min(900,Math.max(45,C.r*k));dirty=true};
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.0012))},{passive:false});
const turn=d=>{const a=C.th;let q=0,l=performance.now();free=true;(function s(n){q=calm.matches?1:Math.min(1,q+(n-l)/450);l=n;C.th=mix(a,a+d,smooth(q));dirty=true;q<1&&requestAnimationFrame(s)})(l)};
cv.onkeydown=e=>{const k={ArrowLeft:()=>turn(-.4),ArrowRight:()=>turn(.4),ArrowUp:()=>{free=true;C.ph=Math.max(.25,C.ph-.1);dirty=true},ArrowDown:()=>{free=true;C.ph=Math.min(1.42,C.ph+.1);dirty=true},'+':()=>zoom(.85),'-':()=>zoom(1.18)}[e.key];if(k){e.preventDefault();k()}};
$('rl').onclick=()=>turn(-.785);$('rr').onclick=()=>turn(.785);$('zi').onclick=()=>zoom(.82);$('zo').onclick=()=>zoom(1.22);
$('split').onclick=()=>{const e=E>.5?0:1;quiet();if(sel){sel=null;setHash('');$('q').value='';paint()}fly({ms:1700,keys:[[1,{...over(e)}]],e})};
cv.addEventListener('webglcontextrestored',()=>dirty=true);
use(cur);const roStage=new ResizeObserver(size);roStage.observe(stage);
view3d={home,find,floor,hint,text,tour,site:goto,calm:calmDown,origin:()=>{if(T0){endTour();trail=null;find(sel)}dirty=true}};window.__v={get route(){return route},get T0(){return T0},C,get E(){return E},get Z(){return Z},SITES,build,use,get W0(){return W0},built};
size();text();requestAnimationFrame(frame);
document.fonts?.load('700 20px "Atkinson Hyperlegible"').then(()=>{for(const b in built){const w=built[b];for(const k in w.Z){const z=w.Z[k];if(z.dc){z.dc.material.map.dispose();z.dc.material.map=decal(dtxt(w.cfg,k))}}}dirty=true}).catch(()=>{});
if(sel)sel.floor!=null?floor(sel.floor):find(sel);else if(!fromHash()&&!calm.matches){const o=over(0),th=W0.cfg.th;Object.assign(C,{...o,r:o.r*1.5,ph:.8,th:th+.63});fly({ms:2600,keys:[[1,{...o,th}]],e:0})}
}
addEventListener('hashchange',fromHash);
}

