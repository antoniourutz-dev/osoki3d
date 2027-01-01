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
// Cada textura es un tramo de fachada de una planta: ancho en metros del modelo (P) por la altura de la planta
const TXP={w:7,s:6,c:9,k:9,y:5,m:4,d:6,g:7,l:5,b:9},txc={};
function tex(e,h){const q=e+'_'+h;if(txc[q])return txc[q];const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d'),r=(cl,x,y,w,hh)=>{g.fillStyle=cl;g.fillRect(x,y,w,hh)};
 const pane=(x,y,w,hh,a,b)=>{const q=g.createLinearGradient(x,y,x+w*.6,y+hh);q.addColorStop(0,b);q.addColorStop(.55,a);q.addColorStop(1,a);g.fillStyle=q;g.fillRect(x,y,w,hh)};
 if(e=='w'){r('#eef2f8',0,0,512,256);r('#dfe6f0',0,0,512,10);r('#dbe3ee',0,62,512,6);for(let i=0;i<4;i++){const x=i*128+5;pane(x,68,118,112,'#4f87b9','#a9cfe9');if(i%3!=1)r('#e8eef6',x,68,118,i==2?56:26);r('#f8fafd',x+56,68,6,112)}r('#cdd7e5',0,180,512,8)}
 else if(e=='s'){r('#f2ebdd',0,0,512,256);r('#e2d8c4',0,0,512,8);for(let i=0;i<4;i++){const x=i*128+28;r('#fffaf0',x-8,46,88,150);pane(x,54,72,132,'#5a86ab','#b2cfe2');r('#fffaf0',x+33,54,6,132);r('#fffaf0',x,96,72,6);if(i%2)r('#f0ead9',x,54,72,42);r('#d3c8b2',x-12,194,96,10)}}
 else if(e=='c'||e=='k'){r('#fbfcfe',0,0,512,256);g.fillStyle='#e6ebf3';for(let y=0;y<256;y+=32)g.fillRect(0,y,512,2);if(e=='c')for(let i=0;i<4;i++){pane(i*128,74,76,112,'#2c4d74','#6f9cc2');r('#dfe5ee',i*128+36,74,4,112);r('#aeb9c9',i*128+76,74,52,112);r('#c3ccd9',i*128+100,74,3,112)}else for(let i=0;i<16;i++)r('#a8b4c6',i*32+8,46,12,120)}
 else if(e=='y'){const q=g.createLinearGradient(0,0,0,256);q.addColorStop(0,'#3a659f');q.addColorStop(1,'#234778');g.fillStyle=q;g.fillRect(0,0,512,256);for(let i=0;i<8;i++){pane(i*64+3,6,58,240,'#2a5189','#5d8fc6');r('#16335c',i*64,0,3,256)}r('#1b3a66',0,246,512,10)}
 else if(e=='m'){r('#a3adba',0,0,512,256);g.fillStyle='#8792a1';for(let y=0;y<256;y+=12)for(let x=(y/12%2)*6;x<512;x+=12){g.beginPath();g.arc(x+3,y+5,3.4,0,7);g.fill()}for(let i=0;i<4;i++)r('#d4dae2',i*128,0,5,256);r('#d4dae2',0,0,512,5);r('#d4dae2',0,126,512,4)}
 else if(e=='d'){r('#31465f',0,0,512,256);for(let i=0;i<6;i++)pane(i*86+4,14,78,226,'#3b5876','#7fa3bf');r('#d5dce6',0,0,512,14)}
 else if(e=='g'){r('#a5d2e2',0,0,512,256);for(let i=0;i<4;i++){pane(i*128+3,8,122,236,'#8cc3d9','#d6eef6');r('#eef8fb',i*128+30,150,60,40)}g.fillStyle='#f4fbfd';for(let i=0;i<8;i++)g.fillRect(i*64,0,3,256);r('#5e7f90',0,244,512,12);r('#e9f5f9',0,120,512,3)}
 else if(e=='l'){r('#8f98a4',0,0,512,256);for(let y=0;y<256;y+=16){r('#b7bfc9',0,y,512,7)}for(let i=0;i<4;i++)r('#79838f',i*128,0,5,256)}
 else{r('#d3dbe7',0,0,512,256);for(let i=0;i<4;i++)r('#9fb0c6',i*128+30,40,66,40)}
 const x=new THREE.CanvasTexture(c);x.wrapS=x.wrapT=THREE.RepeatWrapping;x.colorSpace=THREE.SRGBColorSpace;x.anisotropy=8;x.repeat.set(1/TXP[e],1/h);return txc[q]=x}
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
// Coordenadas leídas en OpenStreetMap a escala 18 (A) y 19 (B: norte de Txagorritxu, D: Consultas Externas, E1 y E2: Santiago), pasadas a las de cada plano
const cv2=(x0,y0,k,X,Y)=>(x,y)=>[X+(x-x0)/k,Y+(y-y0)/k],A=cv2(616,331,.671,97,478),B=cv2(174,673,1.342,429,193),D=cv2(879,364,.671,335,167),E1=cv2(828,541,.671,920,662),E2=cv2(1272,157,.671,920,662);
const pts=(f,a)=>{const o=[];for(let i=0;i<a.length;i+=2)o.push(f(a[i],a[i+1]));return o},T2C=([x,y])=>[2*x+195,2*y-1215],C2T=([x,y])=>[(x-195)/2,(y+1215)/2],W2T=([x,z])=>[752+(x+z)/(2*W1),465-(x-z)/(2*W1)];
const RAIL=pts(B,[280,65,340,165,395,265,420,320,470,370,540,401,620,409,690,396,770,369,860,334,960,293,1060,246,1200,188,1527,62]);
const TRP=pts(B,[1420,102,1200,188,1060,246,960,293,860,334,805,355.500]);
const PLT={tram:[pts(B,[707,375,860,317,863,328,710,387]),pts(B,[719,405,872,346,876,357,723,416])],bei:[pts(B,[177,530,243,488,249,498,183,540]),pts(B,[139,693,195,647,206,660,150,705])],ce:[pts(D,[1117,452,1129,445,1165,516,1153,523]),pts(D,[1145,428,1155,422,1191,495,1181,500])],ang:[pts(E2,[937,607,948,600,991,657,980,665])]};
function roads(c,ln,l){for(const[p,w]of l)ln(p,w+9,c.p);for(const[p,w,k]of l)ln(p,w,c[k||'r']);for(const[p,w,k]of l)if(!k&&w>20)ln(p,1.4,c.w,[9,9])}
function zebra(ln,c,[x0,y0],[x1,y1],w){const n=Math.max(3,Math.round(Math.hypot(x1-x0,y1-y0)/5)),dx=(x1-x0)/n,dy=(y1-y0)/n,l=Math.hypot(dx,dy),px=-dy/l*w/2,py=dx/l*w/2;for(let i=0;i<n;i+=1){const x=x0+dx*(i+.5),y=y0+dy*(i+.5);ln([[x-px,y-py],[x+px,y+py]],2.4,c.w)}}
const offs=(p,d)=>p.map((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[q[0]-(b[1]-a[1])/l*d,q[1]+(b[0]-a[0])/l*d]});
function rails(ln,c,p,off){const o=p.map((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[-(b[1]-a[1])/l,(b[0]-a[0])/l]});for(const d of off)ln(p.map((q,i)=>[q[0]+o[i][0]*d,q[1]+o[i][1]*d]),1.3,c.k)}
function bays(g,ln,c,p,q,n,w){const l=Math.hypot(q[0]-p[0],q[1]-p[1]),nx=-(q[1]-p[1])/l*w,ny=(q[0]-p[0])/l*w;for(let i=0;i<=n;i++){const x=mix(p[0],q[0],i/n),y=mix(p[1],q[1],i/n);ln([[x-nx,y-ny],[x+nx,y+ny]],1,c.w)}}
const ring=(g,c,[x,y],r,w)=>{g.setLineDash([]);g.fillStyle=c.g2;g.beginPath();g.arc(x,y,r,0,7);g.fill();for(const[lw,cl]of[[w+9,c.p],[w,c.r]]){g.lineWidth=lw;g.strokeStyle=cl;g.beginPath();g.arc(x,y,r,0,7);g.stroke()}};
function paintTx(g,c,ln,po){
 po([[610,300],[760,262],[900,385],[1005,480],[640,850],[520,720],[440,520]],c.p);po([[880,480],[925,435],[978,488],[925,540]],c.g2);
 ln(RAIL,24,c.g2);
 roads(c,ln,[[pts(A,[628,398,660,455,700,530,740,600,790,700,800,735]),14,'v'],[pts(B,[640,530,720,465,870,400,1110,300,1527,130]),12,'v'],[pts(A,[1290,345,1190,430,1120,490,1070,550,1040,640,1010,770,1000,880]),18],[pts(A,[545,200,700,130,820,50,860,20]),16],[pts(A,[450,0,500,100,545,200,570,270]),16],[pts(A,[545,308,480,335,420,350,300,380,160,435]),16],[pts(A,[505,510,420,600,340,690,250,800]),15],[pts(A,[515,560,522,640,545,720,560,820]),15]]);
 ln(pts(A,[672,405,720,490,760,570,790,640,850,745,880,800]),32,c.p);ln(pts(A,[672,405,720,490,760,570,790,640,850,745,880,800]),23,c.b);
 roads(c,ln,[[pts(A,[655,275,690,225,760,165,830,110,900,70,950,48,985,30]),23],[pts(A,[668,290,702,250,770,190,840,135,900,95,955,74,990,50]),23],[pts(A,[565,378,520,470,478,580,450,690,430,800,405,920]),23],[pts(A,[592,392,545,490,505,590,475,690,455,800,430,920]),23],
  [pts(B,[612,322,700,310,830,250,960,195,1090,140,1230,90,1400,30,1600,-40]),22],[pts(B,[628,395,700,360,800,325,900,285,1040,225,1200,160,1400,85,1600,15]),22],[pts(B,[415,310,395,235,350,130,300,30,270,-60]),17],[pts(B,[485,268,410,170,330,60,290,0,250,-70]),17],[pts(A,[1050,45,1085,90,1150,160,1215,235,1270,295,1330,365,1385,420,1415,455,1440,500,1425,600,1392,700,1360,800]),36]]);
 ring(g,c,A(616,331),84,25);ring(g,c,B(508,412),78,24);
 rails(ln,c,RAIL,[-7.5,-4,4,7.5]);
 const V=[[1062,450],[1008,490],[1003,525],[940,592],[870,650],[645,843],[605,825],[545,715],[450,500],[700,257],[790,252],[925,395],[985,352]];ln(V,14,c.v);ln([[925,395],[866,448],[862,500],[937,582]],12,c.v);
 po([[372,600],[453,540],[592,680],[508,760]],c.s);for(const[a,b]of[[[392,597],[522,734]],[[418,576],[549,707]],[[443,556],[574,686]]])bays(g,ln,c,a,b,18,8);
 for(const[a,b,w]of[[A(676,232),A(700,255),13],[A(648,285),A(690,300),12],[A(1203,240),A(1232,215),13],[A(1072,100),A(1100,76),13],[B(655,300),B(662,330),11],[B(668,360),B(677,392),11],[A(552,398),A(610,408),12],[A(712,452),A(735,440),14]])zebra(ln,c,a,b,w);
 for(const p of[[[431,197],[520,150],[610,140],[655,205],[718,248],[795,273],[900,390],[925,420],[980,480],[890,565]],[[877,-27],[800,62],[790,150],[905,306],[985,412],[988,518]],[[800,62],[700,140],[655,205]],[[545,425],[690,295],[718,248]],[[375,595],[245,660],[265,715]],pts(A,[700,420,722,452,700,472,690,480]),pts(A,[840,150,780,208,716,268,692,335,690,400,722,452])])ln(p,6,c.p)}
const CEF=[[335,167],[431,115],[524,258],[521,278],[545,290],[562,306],[571,328],[573,348],[570,374],[595,382],[658,540],[563,589]];
const inP=(p,[x,y])=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!=(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])r=!r;return r};
const TAIL=[[900,390],[873,440],[848,470]],NTH=[[655,205],[718,248]];
const ceTx=CEF.map(C2T);
const SITES={
tx:{ids:()=>[...Object.keys(DATA).filter(k=>site(k)=='tx'),...[-2,-1,0,1,2,3,4,5,6,7].map(f=>'H'+f),'L0','P0'],shape:id=>(wing[id]||wing[id[0]]).map(p=>uv(...p)),
 h:id=>id[0]=='O'?5:id[0]=='E'?HE:H,skin:id=>id=='E-1'?'m':id=='E0'?'d':id=='E3'?'l':'EO'.includes(id[0])?'g':'LP'.includes(id[0])?'d':flr(id)<0?'b':'w',tops:['A7','B7','C7','D7','A8','B8','E3'],mu:1.17,inside:id=>insTx(id),base:(z,e)=>z.a=='O'?mix(-HE,0,e):z.a=='E'?z.f*HE+e*(z.f*(GAP-HE)-(HE-H)):z.f*H+e*z.f*(GAP-H),
 ctr:{A8:uv(38,-38),B8:uv(-38,38),'E-1':uv(-440,-260),P0:uv(230,215),L0:uv(120,-125)},lone:id=>id[1]=='7'||id=='E3',size:id=>id[0]=='E'?36:id[1]=='8'?13:23,
 off:{A:[6,0],B:[0,6],C:[0,-6],D:[-6,0]},north:[.707,-.707],view:{A:1.0,B:.5,C:2.2,D:3.75,E:-.4,H:.78,O:3.5,L:.78,P:1.9},
 over:e=>e?{r:fit(150,165),x:-20,y:30,z:4,ph:1.12}:{r:fit(88,184),x:-24,y:4,z:9,ph:1.1},th:.72,close:z=>z.a=='E'?[84,104]:[64,74],pull:z=>z.a=='E'?.95:.78,mid:[-22,6],
 c:[752,440],half:900,PX:(px,py)=>{const e=px-752,s=465-py;return[(e+s)*W1,-(s-e)*W1]},gy:x=>-HE*smooth((-12-x)/24),
 paint:paintTx,
 ctx:[[[[475,300],[545,215],[600,315],[560,340],[520,295],[500,330]],7],[[[398,335],[430,312],[490,380],[455,408]],6],[[[415,820],[455,762],[530,840],[480,890]],6],[ceTx,30,'ce',1],[[[880,750],[1020,620],[1190,780],[1040,900]],9],[[[855,85],[890,70],[945,115],[925,160],[870,150]],14],...[[975,155],[1035,165],[1090,235],[1130,340],[1165,425]].map(([x,y])=>[[[x-6,y-8],[x+18,y],[x-2,y+75],[x-28,y+68]],13])],
 trees:[[240,330,430,470,34],[520,165,640,250,14],[270,220,420,300,10],[690,150,800,235,14],[895,450,962,520,10],[800,170,880,250,8],[250,650,400,760,16],[870,640,960,700,5],[1090,40,1330,300,46],[640,900,760,1000,10],[60,440,135,520,7],[640,-35,715,30,8],[1000,-180,1250,-90,14]],
 rows:[[A(700,232),A(945,62),16],[A(560,430),A(450,740),15],[B(720,335),B(1400,58),18],[A(735,255),A(880,130),11],[A(1120,95),A(1330,330),16],[A(700,520),A(790,680),9],[A(745,520),A(830,680),8],[A(1270,370),A(1090,540),13]],
 gates:{main:{t:'main1',z:'L0',p:uv(146,-158),d:[.7,.7]},er:{t:'er1',z:'E-1',p:uv(-399,-406),d:[0,1]},day:{t:'day1',z:'P0',p:uv(318,284),d:[.7,-.7]}},
 stops:{tram:[884,-46],bus:[1012,416],bei:[431,197],taxi:[947,519],car:[480,640],b22:[967,275]},
 walk:{main:{tram:[[884,-46],[800,62],[790,150],[905,306],[912,378],...TAIL.slice(1)],bus:[[1012,416],[985,412],[935,412],...TAIL.slice(1)],bei:[[431,197],[520,150],[610,140],...NTH,[795,273],...TAIL],taxi:[[947,519],[930,560],[880,520],[848,470]],car:[[480,640],[455,515],[560,412],[690,293],[718,262],[795,273],...TAIL]},
  day:{tram:[[884,-46],[800,62],[700,140],...NTH,[762,272]],bus:[[1012,416],[975,382],[900,385],[795,273],[762,272]],bei:[[431,197],[520,150],[610,140],...NTH,[762,272]],taxi:[[947,519],[925,420],[900,390],[795,273],[762,272]],car:[[480,640],[455,515],[560,412],[690,293],[718,262],[762,272]]},
  er:{tram:[[884,-46],[800,62],[790,150],[905,306],[985,412],[988,518],[930,580],[860,641],[768,722],[757,722]],bus:[[1012,416],[990,440],[988,518],[930,580],[860,641],[768,722],[757,722]],bei:[[431,197],[520,150],[610,140],...NTH,[795,273],[900,390],[975,480],[985,518],[930,580],[860,641],[768,722],[757,722]],taxi:[[947,519],[925,580],[860,641],[768,722],[757,722]],car:[[480,640],[540,730],[597,818],[645,832],[758,728],[757,722]]}},
 fur(F){for(const p of PLT.tram)F.plat(p,.32);for(const p of PLT.bei)F.plat(p,.3);
  F.shelter(B(760,352),B(860,314),9);F.shelter(B(775,386),B(870,349),9);F.tram('tram',offs(TRP,5.7));F.tram(null,offs(pts(B,[690,396,765,371]),5.7));
  F.shelter(B(200,515),B(240,489),7);F.shelter(B(162,685),B(198,655),7);F.bus('bei',[A(700,262),A(745,212),A(800,166),A(846,130)],'bei',15);F.bus(null,[B(330,455),B(238,509)],'bei',15);
  F.shelter([1003,424],[1015,437],4.5);F.pole('bus',[996,417]);F.bus('bus',[[900,265],[950,325],[1000,378],[1022,402]],'bus',10.5);F.shelter([975,268],[987,282],4.5);F.pole('bus',[963,257]);
  F.taxis([[928,503],[962,537]],5);F.pole('taxi',[955,515]);F.taxi('taxi',[[1062,450],[1008,490],[985,512],[960,530]]);
  for(const[a,b]of[[[392,597],[522,734]],[[418,576],[549,707]],[[443,556],[574,686]]])F.park(a,b,18);F.pole('car',[452,545]);F.car('car',[[450,500],[430,540],[436,572],[470,612]]);
  F.canopy('main',15,4.6);F.canopy('er',20,5,'#c22a22');F.canopy('day',9,3.4);F.amb([[768,745],[745,765]]);F.people(['main',12],['er',5],['day',4],['bus',4],['tram',5],['bei',4])},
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
const IN=[[585,580],[590,560],[596,482]],ANG=[E2(948,615),E2(925,598),E2(880,560),E2(858,520),E2(866,440),E2(884,350),[362,800],[388,690],[418,582]],W20=[E1(327,460),[300,552],[392,585],[418,582]],SAN=[E1(705,280),[600,300],[475,312],[455,330],[432,480],[418,556]];
SITES.st={ids:()=>Object.keys(DATA).filter(k=>site(k)=='st'),shape:id=>(P[id]||P[id[0]]).map(p=>w(...p)),h:id=>id[0]=='m'?5:id[0]=='f'?3:'cd'.includes(id[0])?HC:HB,skin:id=>id[0]=='f'?'d':flr(id)<0?'b':'s',tops:['a7','b8','c3','d3','m0','f0'],mu:1.165,base:(z,e)=>loose(z.id)?0:mix(z.f*z.h,z.f*G,e),
 ctr:{c:w(562,-20),a:w(898,-226),b:w(351,-110),d:w(868,-45),d3:w(868,-45),c3:w(562,-20)},lone:id=>id=='b8'||id=='c3'||id=='d3'||id=='a7',size:()=>15,
 off:{a:[2,5],b:[-5,0],c:[0,5],d:[5,-1]},north:[-.188,-.982],view:{a:.5,b:-.3,c:.12,d:1.15,m:.1,f:.1},
 over:e=>e?{r:fit(120,150),x:2,y:24,z:2,ph:1.1}:{r:fit(58,132),x:2,y:4,z:5,ph:.98},th:.42,close:()=>[56,68],pull:()=>.85,mid:[2,4],
 c:[600,720],half:960,PX,gy:()=>0,
 paint:(g,c,ln,po)=>{g.fillStyle=c.s;g.fillRect(-400,-300,2100,2100);
  po([[455,330],[640,318],[880,275],[985,690],[400,570]],c.p);po([[520,365],[640,328],[642,372],[600,372]],c.g);po([[760,318],[870,308],[885,380],[830,355],[760,335]],c.g);for(const r of[[518,520,530,560],[564,488,580,508],[562,530,576,554],[588,534,598,572]])po([[r[0],r[1]],[r[2],r[1]+2],[r[2],r[3]],[r[0],r[3]-2]],c.g);
  po([[755,335],[862,332],[868,378],[752,378]],c.s);bays(g,ln,c,[762,346],[860,343],14,6);bays(g,ln,c,[760,368],[864,368],14,6);
  const O=[[-300,440],[-100,480],[180,530],[395,569],[640,608],[960,665],[1300,718],[1600,770]],K1=[[340,-250],[390,20],[447,300],[440,345],...pts(E2,[905,130,890,220,865,350,850,440,835,520,832,565])],J=[[445,335],[600,320],[880,272],[1070,235],[1300,190],[1600,130]],L=[...pts(E1,[790,60]),[850,20],[893,290],[940,470],...pts(E2,[1310,165,1330,260,1390,480,1440,690,1490,880])],T=pts(E2,[280,325,520,356,600,356,655,331,692,350,832,492,850,540,875,580,925,606,960,642,1060,762,1190,920,1290,1040]);
  const pz=(f,...a)=>po(pts(f,a),c.g2);pz(E2,1012,275,1058,280,1040,355,1000,345);pz(E2,1085,258,1115,258,1105,360,1072,350);pz(E2,1310,285,1345,390,1285,390,1300,290);pz(E2,525,155,560,150,650,250,640,320);
  roads(c,ln,[[[[-50,232],[200,275],[430,325]],16],[[[905,390],[1060,362],[1320,340]],14],[[[950,500],[1210,470],[1500,500]],14,'v'],[pts(E2,[270,110,640,155,890,205]),14,'v'],[pts(E2,[930,205,1100,228,1310,255]),14,'v'],[pts(E2,[855,492,1120,532,1400,592,1700,650]),15],[pts(E2,[1000,215,990,300,975,360,950,480]),13,'v'],[pts(E2,[1190,258,1160,350,1130,520]),13,'v'],[pts(E2,[690,50,665,330,625,560,585,760]),14,'v'],[pts(E2,[280,480,520,518,620,545]),13,'v'],[pts(E2,[832,570,1000,620,1200,660,1527,702]),17],[pts(E2,[832,570,640,650,460,722,200,680]),19],[pts(E2,[1330,262,1290,282,1240,480,1190,740]),20],[pts(E2,[970,370,1160,390,1290,412,1527,372]),14],[O,24],[K1,25],[J,25],[L,28]]);
  ln(T,26,c.v);rails(ln,c,T,[-7,-3.6,3.6,7]);
  for(const[a,b,w]of[[[425,566],[427,592],12],[[388,560],[419,560],12],[[588,583],[584,614],12],[[905,640],[902,672],12],[[430,325],[462,322],12],[E2(822,535),E2(852,540),12]])zebra(ln,c,a,b,w);
  ln([[650,325],[648,372],[690,390],[790,402],[905,388]],10,c.v);ln([[826,402],[824,450],[797,618]],11,c.v);for(const p of[[[578,583],[596,482]],[[440,566],[640,593],[900,640]]])ln(p,6,c.p)},
 ctx:[[[[425,100],[655,95],[700,280],[560,305],[540,240],[455,235]],14],[[[725,195],[825,180],[838,262],[738,278]],15],[[[250,372],[385,395],[355,540],[228,515]],8],[[[20,262],[235,300],[205,515],[0,478]],13],[[[410,602],[640,640],[612,760],[385,720]],2.5],[[[660,645],[945,692],[960,790],[640,750]],2.5],[[[930,405],[1060,385],[1070,455],[945,475]],7],[[[958,520],[1190,495],[1210,670],[1000,640]],4],[[[912,215],[1035,185],[1048,220],[916,254]],12],
  [pts(E2,[905,228,985,240,940,438,868,430]),3],[pts(E2,[700,172,872,204,822,475,690,335]),3],[pts(E2,[935,190,935,215,1290,248,1296,225]),3],[pts(E2,[918,520,1022,536,1012,604,928,590]),5],[pts(E2,[1080,560,1190,585,1175,640,1052,615]),3],[pts(E2,[870,625,905,622,1010,745,960,840,890,840]),3],[pts(E2,[1010,640,1185,672,1160,800,1090,745]),3],[pts(E2,[1350,275,1470,300,1500,370,1385,392]),3],[pts(E2,[700,365,820,490,810,560,640,630,650,560]),3],[pts(E2,[1210,300,1275,290,1230,470,1150,455]),3],[pts(E2,[1400,420,1520,400,1560,650,1450,660]),3]],
 trees:[[530,340,630,365,7],[765,316,870,330,6],[518,525,530,555,3],[562,490,598,560,5],[1060,60,1190,180,16]],
 rows:[[[455,555],[950,640],26],[[455,597],[950,682],26],[E2(1012,285),E2(1000,340),4],[E2(560,160),E2(645,262),9],[E2(900,470),E2(1100,512),9]],
 gates:{main:{t:'main1',z:'c0',p:w(562,-124),d:[0,1]},er:{t:'er1',z:'d0',p:w(908,-8),d:[1,0]}},
 stops:{tram:E2(964,634),bus:[920,662],taxi:[640,592],b20:E1(327,452),san:E1(705,272),paz:E1(434,630)},
 walk:{main:{tram:[...ANG,[470,570],...IN],bus:[[920,662],[905,642],[640,593],...IN],b20:[...W20,[470,570],...IN],san:[...SAN,[470,570],...IN],taxi:[[640,592],...IN]},
  er:{tram:[...ANG,[470,570],[640,593],[790,618],[812,560],[826,455],[821,449]],bus:[[920,662],[905,642],[800,622],[812,560],[826,455],[821,449]],b20:[...W20,[470,570],[640,593],[790,618],[812,560],[826,455],[821,449]],san:[...SAN,[470,570],[640,593],[790,618],[812,560],[826,455],[821,449]],taxi:[[640,592],[790,618],[812,560],[826,455],[821,449]]},
  near:{tram:[...ANG,[470,570],[585,580],[580,555]],bus:[[920,662],[905,642],[640,593],[585,580],[580,555]],b20:[...W20,[470,570],[585,580],[580,555]],san:[...SAN,[470,570],[585,580],[580,555]],taxi:[[640,592],[585,580],[580,555]]}},
 fur(F){for(const p of PLT.ang)F.plat(p,.32);F.shelter(E2(948,612),E2(975,648),6);F.pole('tram',E2(985,668));F.tram('tram',offs(pts(E2,[692,350,760,419,832,492,850,540,875,580,925,606,955,637]),-5.3));
  F.shelter([905,676],[930,680],4.5);F.pole('bus',[895,674]);F.bus('bus',[[640,602],[760,622],[850,640],[905,650]],'bus',10.5);
  F.shelter(E1(318,461),E1(338,465),4.5);F.pole('bus',E1(345,467));F.bus('b20',[[-40,484],[60,502],[120,513],[166,521]],'bus',10.5);F.shelter(E1(695,268),E1(715,264),4.5);F.pole('bus',E1(688,269));F.bus('san',[[900,262],[840,274],[780,284],[745,291]],'bus',10.5);
  F.shelter(E1(430,640),E1(426,662),4.5);F.pole('bus',E1(434,622));
  F.taxis([[600,590],[680,603]],5);F.pole('taxi',[640,583]);F.taxi('taxi',[[440,577],[520,590],[580,598],[628,606]]);F.park([762,346],[860,343],14);F.park([760,368],[864,368],14);
  F.canopy('main',11,3.6);F.canopy('er',8,3.6,'#c22a22');F.people(['main',9],['er',4],['taxi',3],['bus',4],['tram',5])},
 legs(zid,sv){const z=Z[zid],g=gateOf(zid,sv),v=this.view[z.a],pt=(u,vv,y)=>{const[x,zz]=w(u,vv);return new V3(x,y,zz)};
  if(g=='er')return[{p:()=>{const a=gp3(GATE.er).setY(Z.d0.y+HC+.6);return[a.clone().add(new V3(5,0,0)),a,ctr(z)]},fo:['d0'],near:1}];
  if(g=='near')return[{p:()=>{const[x,zz]=PX(580,555),c=ctr(z);return[new V3(x,1.1,zz),new V3(c.x,1.1,c.z+3),new V3(c.x,c.y,c.z)]},fo:[zid],near:1,flat:1}];
  const y0=()=>Z.c0.y+HC+.6,o=[{p:()=>{const a=gp3(GATE.main).setY(y0());return[a.clone().add(new V3(0,0,6)),a,pt(562,-20,y0())]},fo:['c0'],cam:[52,64,.95,.1],near:zid=='c0'}],p0=z.a+'0';
  if(z.a!='c')o.push({p:()=>z.a=='b'?[pt(562,-20,y0()),pt(395,-20,y0()),ctr(Z.b0)]:z.a=='a'?[pt(562,-20,y0()),pt(800,-20,y0()),pt(812,-135,y0()),ctr(Z.a0)]:[pt(562,-20,y0()),pt(820,-20,y0()),ctr(Z.d0)],fo:[...new Set(['c0',p0])],cam:[64,84,.95,mix(.1,v,.6)],near:z.f==0});
  if(z.f)o.push({p:()=>[ctr(Z[p0]),ctr(z)],fo:[zid],near:1});return o}}}
// ---------- Consultas Externas: huella de OpenStreetMap ----------
// l(u,v): u = a lo largo del edificio (0 = noroeste, 480), v = a lo ancho (0 = fachada trasera, 109 = calle). Interior: planta tipo de la presentación de 2011
{const PX=(px,py)=>[(px-500)/6.5,(py-350)/6.5],G=8,l=(u,v)=>PX(335+u*.475+v*.879,167+u*.879-v*.476),arc=(r,a0,a1,n,cu=240,cv=60)=>Array.from({length:n+1},(_,i)=>{const a=mix(a0,a1,i/n);return l(cu+Math.sin(a)*r,cv+Math.cos(a)*r)});
const txW=id=>(wing[id]||wing[id[0]]).map(p=>PX(...T2C(W2T(uv(...p)))));
SITES.ce={ids:()=>[9,8,7,6,5,4,3,2,1,0,-1,-2].map(f=>'K'+f),shape:()=>[l(0,0),l(0,109),l(480,109),l(480,0)],h:()=>H,skin:id=>flr(id)<0?'b':id=='K9'?'k':'c',tops:['K9'],mu:1.2,base:(z,e)=>mix(z.f*H,z.f*G,e),
 parts:id=>[{p:arc(73,-.835,.835,14),k:flr(id)<0?'b':'y'},...(flr(id)<0?[]:[{p:[l(263,1),l(258,-4),l(240,-8),l(222,-4),l(217,1)],k:'d'}])],
 ctr:{K:l(240,92)},tag:()=>l(70,54),lone:()=>false,size:()=>10,off:{},north:[0,-1],view:{K:1.05},over:e=>e?{r:fit(122,104),x:0,y:28,z:0,ph:1.12}:{r:fit(74,112),x:5,y:10,z:0,ph:1.08},th:1.05,close:()=>[50,80],pull:()=>.3,mid:[0,0],
 c:[1100,-380],half:1560,ts:2560,PX,gy:()=>0,
 paint:(g,c,ln,po)=>{g.save();g.transform(2,0,0,2,195,-1215);paintTx(g,c,ln,po);g.restore();
  po(pts(D,[866,372,955,300,1012,300,1120,560,1160,600,1120,640,1040,668,985,645,800,586,843,412]),c.p);po(pts(D,[845,414,896,430,854,560,994,596,980,645,800,580]),c.s);
  bays(g,ln,c,D(858,425),D(813,572),18,17);bays(g,ln,c,D(887,436),D(848,560),15,12);bays(g,ln,c,D(835,583),D(975,622),17,17);
  ln(pts(D,[812,582,1000,630,1050,660,1120,640,1165,612]),12,c.v);for(const p of[pts(D,[975,275,1010,330,1060,440,1095,520]),pts(D,[1060,440,1050,452,1040,468]),pts(D,[1060,440,1135,398,1125,360]),pts(D,[1138,398,1175,470,1240,600,1290,690])])ln(p,9,c.p);
  zebra(ln,c,D(1062,443),D(1078,434),14);zebra(ln,c,D(1096,424),D(1118,411),14)},
 ctx:[[[[347,330],[378,319],[388,343],[380,352],[398,387],[430,371],[453,421],[408,445]],6],...['A','B','C','D','H'].map(a=>[wing[a].map(p=>T2C(W2T(uv(...p)))),a=='H'?26:23.5,'tx',a=='H']),[wing.E.map(p=>T2C(W2T(uv(...p)))),17,'tx'],[wing.O.map(p=>T2C(W2T(uv(...p)))),5,'tx'],[pts((x,y)=>T2C(A(x,y)),[845,520,900,560,870,605,828,582]),6],[pts((x,y)=>T2C(A(x,y)),[905,625,935,585,975,612,950,655]),5],[pts((x,y)=>T2C(A(x,y)),[868,225,920,152,942,170,922,268]),6],[pts((x,y)=>T2C(A(x,y)),[818,240,850,218,880,262,855,285]),5]],
 trees:[[190,560,440,590,8],[760,480,900,760,12],[640,-700,1050,-300,60],[200,640,430,820,16],[430,790,700,960,14],[-150,150,20,520,14],[1050,350,1300,560,10]],
 rows:[[D(1022,268),D(1108,440),11],[D(1130,530),D(1190,640),7],[D(1000,298),D(1090,476),9],[D(1100,520),D(1150,610),5],[D(800,240),D(690,470),14],[D(1215,260),D(1270,420),7]],
 gates:{main:{t:'ceg',z:'K0',p:l(240,136),d:[.88,-.476]}},stops:{bei:[724,352],tram:T2C([884,-46]),car:D(841,528)},
 walk:{main:{bei:[[724,352],D(1118,411),D(1062,443),[600,322],[580,330]],tram:[...[[884,-46],[800,62],[740,76],[700,60]].map(T2C),...pts((x,y)=>T2C(A(x,y)),[960,100,860,140,780,208,716,268,692,335,690,400,716,448]),D(1138,398),D(1062,443),[600,322],[580,330]],tx:[[928,-10],[800,80],[722,215],D(1138,398),D(1062,443),[600,322],[580,330]],car:[D(841,528),D(812,582),D(1000,630),D(1050,660),D(1115,640),D(1095,560),D(1052,470),[582,340]]}},
 fur(F){for(const p of PLT.ce)F.plat(p,.32);for(const p of PLT.tram)F.plat(p.map(T2C),.32);const b=(x,y)=>T2C(B(x,y));
  F.shelter(D(1131,464),D(1149,500),7);F.shelter(D(1159,441),D(1177,477),7);F.bus('bei',pts(D,[1008,246,1060,330,1100,376,1132,439,1149,473]),'bei',15);F.pole('bei',D(1120,448));F.bus(null,[D(1192,533),D(1164,478)],'bei',15);
  F.shelter(b(760,352),b(860,314),9);F.shelter(b(775,386),b(870,349),9);F.tram('tram',offs(TRP.map(T2C),11.4));
  F.park(D(858,425),D(813,572),18);F.park(D(887,436),D(848,560),15);F.park(D(835,583),D(975,622),17);F.pole('car',D(860,420));F.car('car',[D(1165,612),D(1110,645),D(1050,662),D(1000,632),D(900,605),D(840,590)]);
  F.arch(l,arc);F.people(['main',12],['bei',5],['tram',4])},
 inside:id=>flr(id)>=-1&&flr(id)<9&&{w:480/6.5,d:125/6.5,at:l(240,54.5),ry:Math.atan2(.879,-.475),t:insideTex},
 legs(zid,sv){const z=Z[zid],hy=k=>Z['K'+k].y+H+.6,q=(u,v,k)=>{const[x,zz]=l(u,v);return new V3(x,hy(k),zz)},o=[{p:()=>{const a=gp3(GATE.main).setY(hy(0));return[a.clone().add(new V3(5,0,-2.6)),a,q(240,88,0),...(z.f?[q(206,72,0),q(240,42,0)]:[])]},fo:['K0'],cam:[48,60,.95,1.2],near:z.f==0}];
  if(z.f)o.push({p:()=>[q(240,42,0),q(240,42,z.f),q(206,60,z.f),q(240,88,z.f)],fo:[zid],near:1});return o}}}
T.es.ceg='Entrada';T.eu.ceg='Sarrera';

// ---------- Construcción de una sede (se hace la primera vez que se visita) ----------
const isDark=()=>{const c=getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g)||[255];return+c[0]<90};
const built={};
function paintGround(w){const s=w.cfg,g=w.gc.getContext('2d'),d=isDark(),TS=s.ts||2048,k=TS/(2*s.half);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,TS,TS);g.setTransform(k,0,0,k,(s.half-s.c[0])*k,(s.half-s.c[1])*k);
 const c=d?{g:'#2c4a45',g2:'#365a50',p:'#3d4a78',r:'#56628f',v:'#4a5684',w:'#a9b4dc',s:'#33406f',b:'#5f5a86',k:'#b9c2e0'}:{g:'#c6e2b8',g2:'#aed39c',p:'#f3eee1',r:'#c3cad8',v:'#e4e7ee',w:'#fff',s:'#d3d9e4',b:'#dcc6c2',k:'#737e93'};
 g.fillStyle=c.g;g.fillRect(s.c[0]-s.half,s.c[1]-s.half,2*s.half,2*s.half);g.lineCap=g.lineJoin='round';
 s.paint(g,c,(p,wd,cl,dash)=>{g.strokeStyle=cl;g.lineWidth=wd;g.setLineDash(dash||[]);g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke();g.setLineDash([])},(p,cl)=>{g.fillStyle=cl;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fill()});
 g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-in';const q=g.createRadialGradient(TS/2,TS/2,TS*.42,TS/2,TS/2,TS*.5);q.addColorStop(0,'#000');q.addColorStop(1,'transparent');g.fillStyle=q;g.fillRect(0,0,TS,TS);g.globalCompositeOperation='source-over';w.gtx.needsUpdate=true;dirty=true}
function extr(p,h){return new THREE.ExtrudeGeometry(new THREE.Shape(p.map(a=>new THREE.Vector2(a[0],-a[1]))),{depth:h,bevelEnabled:false,UVGenerator:SUV}).rotateX(-Math.PI/2)}
// La fachada se mide a lo largo de cada pared, para que las ventanas no se deformen en los muros en diagonal
const SUV={generateTopUV:(g,v,a,b,c)=>[a,b,c].map(i=>new THREE.Vector2(v[i*3],v[i*3+1])),generateSideWallUV:(g,v,a,b,c,d)=>{const dx=v[b*3]-v[a*3],dy=v[b*3+1]-v[a*3+1],l=Math.hypot(dx,dy)||1,u=i=>(v[i*3]*dx+v[i*3+1]*dy)/l;return[a,b,c,d].map(i=>new THREE.Vector2(u(i),v[i*3+2]))}};
const inset=(p,d)=>{const n=p.length,ar=p.reduce((s,a,i)=>{const b=p[(i+1)%n];return s+a[0]*b[1]-b[0]*a[1]},0)>0?1:-1;return p.map((q,i)=>{const a=p[(i+n-1)%n],b=p[(i+1)%n],e=(m,k)=>{const l=Math.hypot(k[0]-m[0],k[1]-m[1])||1;return[-(k[1]-m[1])/l*ar,(k[0]-m[0])/l*ar]},u=e(a,q),w=e(q,b),dt=1+u[0]*w[0]+u[1]*w[1];return[q[0]+(u[0]+w[0])*d/dt,q[1]+(u[1]+w[1])*d/dt]})};
function rimG(p,h,d){const S=new THREE.Shape(p.map(a=>new THREE.Vector2(a[0],-a[1])));S.holes.push(new THREE.Path(inset(p,d).map(a=>new THREE.Vector2(a[0],-a[1]))));return new THREE.ExtrudeGeometry(S,{depth:h,bevelEnabled:false}).rotateX(-Math.PI/2)}
// Interior de Consultas Externas: planta tipo del proyecto (2011), vista desde la calle
let insT=null;function insideTex(){if(insT)return insT;const c=document.createElement('canvas');c.width=1920;c.height=500;const g=c.getContext('2d'),k=4,o=8,R=(u,v,w,h,f,st)=>{if(f){g.fillStyle=f;g.fillRect(u*k,(v+o)*k,w*k,h*k)}if(st){g.strokeStyle=st;g.lineWidth=2.5;g.strokeRect(u*k,(v+o)*k,w*k,h*k)}},n='#1b2760',q='rgba(27,39,96,.55)',W='rgba(255,255,255,.72)';
 R(24,31,153,46,W);R(303,31,153,46,W);R(177,36,126,73,'rgba(255,255,255,.88)');g.fillStyle='rgba(255,255,255,.88)';g.beginPath();g.arc(240*k,(60+o)*k,71*k,.72,Math.PI-.72);g.fill();
 for(const x of[24,303])for(let i=0;i<8;i++)for(const y of[0,77]){R(x+i*19.1,y,19.1,y?32:31,'rgba(255,255,255,.28)',q);R(x+i*19.1+4,y?95:6,9,5,q)}
 for(const x of[34,72,110,148,315,353,391,429])for(const y of[38,66])for(let i=0;i<5;i++)R(x+i*4.6,y,3.6,4,'#6f86b8');
 for(const x of[0,456]){R(x,0,24,36,W,q);for(let i=0;i<7;i++)R(x+3,4+i*4.2,18,.6,q)}
 R(178,0,38,36,'#dbe8fb',n);R(217,18,36,18,'#fff',n);for(let i=0;i<3;i++)R(219+i*11.6,20,9.6,14,'#1b2760');R(222,-6,31,22,W,q);for(let i=0;i<7;i++)R(226+i*3.4,-3,.6,16,q);R(264,0,38,36,'#fdf4ae',n);R(268,24,28,5,n);
 for(const y of[52,64]){R(211,y,58,9,'#c9d4ea',n);for(let i=0;i<14;i++)R(213+i*4,y,.8,9,n)}
 g.fillStyle='#fff';for(let i=0;i<3;i++){const x=(223.8+i*11.6)*k,y=(27+o)*k;g.beginPath();g.moveTo(x-9,y-4);g.lineTo(x,y-18);g.lineTo(x+9,y-4);g.moveTo(x-9,y+4);g.lineTo(x,y+18);g.lineTo(x+9,y+4);g.fill()}
 g.fillStyle=n;g.font='700 58px "Atkinson Hyperlegible",Verdana,sans-serif';g.textAlign='center';g.fillText('WC',197*k,(24+o)*k);g.font='700 64px "Atkinson Hyperlegible",Verdana,sans-serif';g.fillText('i',283*k,(18+o)*k);
 insT=new THREE.CanvasTexture(c);insT.colorSpace=THREE.SRGBColorSpace;insT.anisotropy=8;return insT}
// Interior de Txagorritxu: esquema de un ala y del vestíbulo, a partir de los planos de noviembre de 2009
const inC={};function wardTex(){if(inC.w)return inC.w;const k=5,c=document.createElement('canvas');c.width=221*k;c.height=100*k;const g=c.getContext('2d'),q='rgba(27,39,96,.6)',R=(x,y,w,h,f,s)=>{if(f){g.fillStyle=f;g.fillRect(x*k,y*k,w*k,h*k)}if(s){g.strokeStyle=s;g.lineWidth=2.5;g.strokeRect(x*k,y*k,w*k,h*k)}};
 R(2,43,217,14,'rgba(255,255,255,.88)');for(let i=0;i<10;i++)for(const t of[0,1]){const x=3+i*20,y=t?57:3;R(x,y,20,40,'rgba(255,255,255,.3)',q);R(x+(i%2?1:11),t?58:33,8,9,'rgba(255,255,255,.75)',q);for(const b of[0,1])R(x+(i%2?4:3),(t?72:7)+b*11,12,7,'rgba(255,255,255,.85)',q)}
 R(205,14,13,24,'rgba(255,255,255,.8)',q);for(let i=0;i<6;i++)R(206,17+i*3.4,11,.6,q);return inC.w=mkT(c)}
function hubTex(){if(inC.h)return inC.h;const k=5,c=document.createElement('canvas');c.width=c.height=208*k;const g=c.getContext('2d'),n='#1b2760',R=(x,y,w,h,f,s)=>{if(f){g.fillStyle=f;g.fillRect(x*k,y*k,w*k,h*k)}if(s){g.strokeStyle=s;g.lineWidth=3;g.strokeRect(x*k,y*k,w*k,h*k)}};
 const rot=(x,y,a,f)=>{g.save();g.translate((104+x)*k,(104+y)*k);g.rotate(a);f();g.restore()};
 rot(0,0,-.72,()=>{R(-32,-13,64,26,'#dfe8f6',n);for(let i=0;i<5;i++){R(-30+i*12.2,-11,10.6,22,n);g.fillStyle='#fff';const x=(-24.7+i*12.2)*k;g.beginPath();g.moveTo(x-10,-6);g.lineTo(x,-24);g.lineTo(x+10,-6);g.moveTo(x-10,6);g.lineTo(x,24);g.lineTo(x+10,6);g.fill()}});
 rot(52,-52,-Math.PI/4,()=>{R(-22,-15,44,30,'#fdf4ae',n);for(let i=0;i<9;i++)R(-19+i*4.6,-12,.9,24,n)});
 for(const[x,y,a]of[[-38,-44,.78],[-30,52,-.78],[-52,30,-.78]])rot(x,y,a,()=>{for(let i=0;i<5;i++)R(-13+i*5.4,-2.4,4.4,4.8,'#6f86b8')});return inC.h=mkT(c)}
const mkT=c=>{const x=new THREE.CanvasTexture(c);x.colorSpace=THREE.SRGBColorSpace;x.anisotropy=8;return x};
const insTx=id=>{const a=id[0],f=flr(id),L=221*K,W=100*K,m=214.5*K;return a=='H'?f>=0&&{w:208*K,d:208*K,at:[0,0],ry:0,t:hubTex}:f<0||f>7?null:a=='A'?{w:L,d:W,at:[m,0],ry:0,t:wardTex}:a=='B'?{w:L,d:W,at:[0,m],ry:-Math.PI/2,t:wardTex}:a=='C'?{w:L,d:W,at:[0,-m],ry:Math.PI/2,t:wardTex}:null};
// ---------- Paradas, vehículos y accesos ----------
const MC={tram:'#2f8f3e',bei:'#0f7c86',bus:'#1d5fa8',taxi:'#33405f',car:'#4a5b93'};
function furniture(w,s){const M={},mat=(c,o=1)=>{const k=c+o;if(M[k])return M[k];const m=new THREE.MeshLambertMaterial({color:c,transparent:true});m.userData.o=o;w.mats.push(m);return M[k]=m};
 const at=p=>{const[x,z]=s.PX(...p);return new V3(x,s.gy(x),z)},ry=(a,b)=>Math.atan2(-(b.z-a.z),b.x-a.x),box=(g,c,x,y,z,a,b,d,o)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(a,b,d),mat(c,o));m.position.set(x,y,z);m.castShadow=b>.3&&!o;m.receiveShadow=true;g.add(m);return m};
 const grp=(p,q)=>{const a=at(p),b=at(q||[p[0]+1,p[1]]),g=new THREE.Group();g.position.copy(a);g.rotation.y=ry(a,b);w.site.add(g);return g};
 const prof=(L,h,cut,W,c)=>{const S=new THREE.Shape([[-L/2,.35],[L/2,.35],[L/2,1.2],[L/2-cut,h],[-L/2+cut,h],[-L/2,1.2]].map(a=>new THREE.Vector2(...a)));const m=new THREE.Mesh(new THREE.ExtrudeGeometry(S,{depth:W,bevelEnabled:false}).translate(0,0,-W/2),mat(c));m.castShadow=true;return m};
 function vehicle(k,path,kind,L,h,cut,W){const g=new THREE.Group(),c=MC[kind];g.add(prof(L,h,cut,W,'#f8fafc'));
  const S=new THREE.Shape([[-L/2+.12,h*.42],[L/2-.12,h*.42],[L/2-cut*.85,h*.82],[-L/2+cut*.85,h*.82]].map(a=>new THREE.Vector2(...a)));g.add(new THREE.Mesh(new THREE.ExtrudeGeometry(S,{depth:W+.08,bevelEnabled:false}).translate(0,0,-W/2-.04),mat('#22314d')));
  box(g,c,0,h*.27,0,L-.3,h*.13,W+.1);box(g,'#b9c4d4',0,h+.12,0,L*.55,.26,W*.6);const n=L>12?3:0;for(let i=1;i<n;i++)box(g,'#9aa6ba',-L/2+L*i/n,h*.52,0,.35,h*.86,W+.12);for(const x of L>12?[-.4,-.13,.13,.4]:[-.32,.32])box(g,'#1c2540',x*L,.3,0,1.1,.6,W-.1);
  place(g,path);w.site.add(g);if(k)w.veh[k]={g,path:path.map(p=>at(p)),L};return g}
 const place=(g,path)=>{const a=at(path[path.length-2]),b=at(path[path.length-1]);g.position.copy(b);g.rotation.y=ry(a,b)};
 const cars=[],CC=['#f4f6f9','#dfe4ec','#9aa6b8','#5b6b86','#2f3b57','#b4483f','#3f6ea8','#e9e4d6'];let sd=11;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
 const one=(k,path,c,taxi)=>{const g=new THREE.Group();box(g,c,0,.62,0,3.8,.68,1.6);box(g,'#2b3a58',-.15,1.14,0,2.1,.42,1.42);box(g,c,-.15,1.4,0,1.8,.12,1.36);if(taxi)box(g,'#2f8f3e',-.1,1.55,0,.55,.22,.8);place(g,path);w.site.add(g);if(k)w.veh[k]={g,path:path.map(p=>at(p)),L:4}};
 const F={plat(p,h){const q=p.map(a=>s.PX(...a)),m=new THREE.Mesh(extr(q,h),mat('#e9e4d8'));m.position.y=Math.max(...q.map(a=>s.gy(a[0])));m.receiveShadow=true;w.site.add(m);const e=new THREE.Mesh(rimG(q,h+.04,.28),mat('#f2c230'));e.position.y=m.position.y;w.site.add(e)},
  shelter(p,q,L){const c=[(p[0]+q[0])/2,(p[1]+q[1])/2],g=grp(c,[c[0]+q[0]-p[0],c[1]+q[1]-p[1]]);box(g,'#33415f',0,3,0,L,.18,2);box(g,'#a9cfe4',0,1.75,-.85,L-.3,2,.08,.55);for(const x of[-L/2+.3,L/2-.3])box(g,'#33415f',x,1.6,-.85,.16,3,.16);box(g,'#8a6f52',0,.85,-.45,L*.6,.12,.5)},
  pole(k,p){const g=grp(p),t=k;box(g,'#4c5a78',0,1.9,0,.16,3.8,.16);box(g,MC[t],0,3.6,0,1.25,1.25,.2);box(g,MC[t],0,3.6,0,.2,1.25,1.25)},
  tram(k,path){vehicle(k,path,'tram',30,3.1,1.5,2.3)},bus(k,path,kind,L){vehicle(k,path,kind,L,2.8,.35,2.2)},
  taxi(k,path){one(k,path,'#fff',1)},car(k,path){one(k,path,'#c22a22')},amb(path){const g=new THREE.Group();box(g,'#fff',-.4,1.45,0,4,1.9,1.9);box(g,'#fff',2.1,1,0,1.4,1.2,1.8);box(g,'#f2c230',-.4,1.1,0,4.05,.35,1.95);box(g,'#c22a22',-.4,1.75,0,1.1,.28,1.98);box(g,'#c22a22',-.4,1.75,0,.28,1.0,1.98);box(g,'#3f7fd0',1.1,2.5,0,.3,.2,1.4);place(g,path);w.site.add(g)},
  taxis([p,q],n){for(let i=0;i<n;i++)if(i!=2){const a=[mix(p[0],q[0],i/(n-1)),mix(p[1],q[1],i/(n-1))];one(null,[p,a.map((v,j)=>v+(q[j]-p[j])*.001)],'#fff',1)}},
  park(p,q,n){const a=at(p),b=at(q),r=ry(a,b)+Math.PI/2;for(let i=0;i<n;i++)if(rnd()<.68){const v=at([mix(p[0],q[0],(i+.5)/n),mix(p[1],q[1],(i+.5)/n)]);cars.push([v,r+(rnd()<.5?Math.PI:0),CC[rnd()*8|0]])}},
  canopy(k,W,d,c='#fff'){const g=s.gates[k],z=w.Z[g.z],a=Math.atan2(g.d[0],g.d[1]),G=new THREE.Group(),b=(cl,x,y,zz,A,B,D)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(A,B,D),zmat(z,cl));m.position.set(x,y,zz);m.castShadow=true;G.add(m)};b(c,0,2.75,d/2-.4,W,.35,d);b('#33415f',0,2.5,d/2-.4,W-.4,.12,d-.4);b('#2b4a72',0,1.2,.06,W*.55,2.3,.2);b('#dff0fa',0,1.2,.18,.12,2.3,.1);for(const x of[-W/2+.5,W/2-.5])b('#c5cfde',x,1.3,d-1,.28,2.6,.28);G.position.set(g.p[0],0,g.p[1]);G.rotation.y=a;z.m.add(G)},
  arch(l,arc){const z=w.Z.K0,o=arc(87,-.72,.72,18),i=arc(72,.72,-.72,18),m=new THREE.Mesh(extr([...o,...i],.55),zmat(z,'#f7f9fc'));m.position.y=2.3;m.castShadow=true;z.m.add(m);const v=new THREE.Mesh(extr([...arc(75,-.3,.3,6),...arc(72,.3,-.3,6)],2.2),zmat(z,'#cfe6f4'));z.m.add(v);for(const a of[-.6,-.36,.36,.6]){const[x,y]=arc(84,a,a,1)[0],c=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,2.4,10),zmat(z,'#dfe6ef'));c.position.set(x,1.2,y);z.m.add(c)}},
  people(...L){const P=[];for(const[k,n]of L){const g=s.gates[k],c=g?new V3(g.p[0]+g.d[0]*5,s.gy(g.p[0]),g.p[1]+g.d[1]*5):at(s.stops[k]);if(g)c.y=s.gy(c.x);for(let i=0;i<n;i++){const r=g?1.5+rnd()*5:.6+rnd()*2.6,t=rnd()*6.28;P.push([c.x+Math.cos(t)*r,g?c.y:c.y+.3,c.z+Math.sin(t)*r,['#2f3b57','#b4483f','#3f6ea8','#e2a33c','#4d8a63','#8a5a83'][rnd()*6|0]])}}
   const a=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.3,.75,3,8),mat('#ffffff'),P.length),b=new THREE.InstancedMesh(new THREE.SphereGeometry(.24,8,8),mat('#e8bf9c'),P.length),K=new THREE.Color();P.forEach(([x,y,z,c],i)=>{M4.makeTranslation(x,y+.68,z);a.setMatrixAt(i,M4);a.setColorAt(i,K.set(c));M4.makeTranslation(x,y+1.52,z);b.setMatrixAt(i,M4)});a.castShadow=true;w.site.add(a,b)}};
 s.fur(F);if(cars.length){const K=new THREE.Color(),Q=new THREE.Quaternion(),Y=new V3(0,1,0),U=new V3(1,1,1),a=new THREE.InstancedMesh(new THREE.BoxGeometry(3.7,.7,1.6),mat('#fefefe'),cars.length),b=new THREE.InstancedMesh(new THREE.BoxGeometry(2,.42,1.42),mat('#2b3a58'),cars.length),d=new THREE.InstancedMesh(new THREE.BoxGeometry(1.75,.12,1.36),mat('#fefefe'),cars.length);cars.forEach(([v,r,c],i)=>{Q.setFromAxisAngle(Y,r);a.setMatrixAt(i,M4.compose(new V3(v.x,v.y+.62,v.z),Q,U));a.setColorAt(i,K.set(c));b.setMatrixAt(i,M4.compose(new V3(v.x,v.y+1.14,v.z),Q,U));d.setMatrixAt(i,M4.compose(new V3(v.x,v.y+1.42,v.z),Q,U));d.setColorAt(i,K.set(c))});a.castShadow=true;w.site.add(a,b,d)}}
const zmat=(z,c)=>z.mt[c]||(z.mt[c]=new THREE.MeshLambertMaterial({color:c,transparent:true}));
const dtxt=(s,id)=>s.lone(id)?id[0].toUpperCase():id[0]=='K'?String(flr(id)):id[0].toUpperCase()+short(flr(id),site(id),id[0]);
function build(b){if(built[b])return built[b];const s=SITES[b],w={cfg:s,g:new THREE.Group(),land:null,site:new THREE.Group(),veh:{},Z:{},meshes:[],GATE:{},SL:{},mats:[]};w.g.add(w.site);sc.add(w.g);
 for(const id of s.ids()){const a=id[0],f=flr(id),h=s.h(id),pts=s.shape(id),g=extr(pts,h-.08);
  const tp=new THREE.MeshLambertMaterial({color:loose(id)||a=='H'?'#fff':col(id),transparent:true}),side=new THREE.MeshLambertMaterial({map:tex(s.skin(id),h),transparent:true}),m=new THREE.Mesh(g,[tp,side]);m.castShadow=m.receiveShadow=true;
  const ln=new THREE.LineSegments(new THREE.EdgesGeometry(g,20),new THREE.LineBasicMaterial({color:'#4c6796',transparent:true,opacity:.55}));m.add(ln);
  const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),cc=s.ctr[id]||s.ctr[a]||[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...zs)+Math.max(...zs))/2],c=new V3(cc[0],h,cc[1]);let dc=null;
  if(!loose(id)&&a!='H'){dc=new THREE.Mesh(new THREE.PlaneGeometry(1,.5),new THREE.MeshBasicMaterial({map:decal(dtxt(s,id)),transparent:true,depthWrite:false}));const q=s.size(id);dc.scale.set(q,q,1);dc.rotation.order='YXZ';dc.rotation.x=-Math.PI/2;const tg=s.tag?s.tag(id):[c.x,c.z];dc.position.set(tg[0],h+.07,tg[1]);dc.renderOrder=2;m.add(dc)}
  m.userData.id=id;w.g.add(m);w.meshes.push(m);const z=w.Z[id]={id,a,f,h,m,top:tp,side,ln,dc,c,y:0,lift:0,off:0,op:1,hot:0,mt:{},ins:null};z.y=s.base(z,0);
  for(const q of s.parts?s.parts(id):[]){const pm=new THREE.Mesh(extr(q.p,h-.08),[tp,z.mt['#'+q.k]=new THREE.MeshLambertMaterial({map:tex(q.k,h),transparent:true})]);pm.castShadow=pm.receiveShadow=true;pm.userData.id=id;pm.add(new THREE.LineSegments(new THREE.EdgesGeometry(pm.geometry,40),ln.material));m.add(pm);w.meshes.push(pm)}
  const I=s.inside&&s.inside(id);if(I){z.ins=new THREE.Mesh(new THREE.PlaneGeometry(I.w,I.d),new THREE.MeshBasicMaterial({map:I.t(),transparent:true,depthWrite:false}));z.ins.rotation.order='YXZ';z.ins.rotation.set(-Math.PI/2,I.ry,0);z.ins.position.set(I.at[0],h+.03,I.at[1]);z.ins.renderOrder=1;m.add(z.ins)}
  if(s.tops.includes(id)){const r=new THREE.Mesh(rimG(pts,.55,.45),zmat(z,'#e8edf5'));r.position.y=h-.08;r.castShadow=true;m.add(r);const X=[Math.min(...xs),Math.max(...xs)],Y=[Math.min(...zs),Math.max(...zs)],pp=inset(pts,1.6);let k=0;for(const[u,v]of[[.2,.25],[.8,.3],[.3,.8],[.75,.78],[.5,.12],[.12,.55],[.88,.55]]){const x=mix(X[0],X[1],u),y=mix(Y[0],Y[1],v),d=1.5+k%2*.7;if(k<4&&[[-d,-d],[d,-d],[d,d],[-d,d]].every(e=>inP(pp,[x+e[0],y+e[1]]))&&Math.hypot(x-(s.tag?s.tag(id)[0]:c.x),y-(s.tag?s.tag(id)[1]:c.z))>s.size(id)*.42+d){const b=new THREE.Mesh(new THREE.BoxGeometry(2.6+k%2*1.2,1.1+k%3*.4,2.2),zmat(z,'#c9d2df'));b.position.set(x,h+.5,y);b.castShadow=true;m.add(b);k++}}}}
 w.gc=document.createElement('canvas');w.gc.width=w.gc.height=s.ts||2048;w.gtx=new THREE.CanvasTexture(w.gc);w.gtx.colorSpace=THREE.SRGBColorSpace;w.gtx.anisotropy=8;
 const gg=new THREE.PlaneGeometry(1,1,70,70),gp=gg.attributes.position,gu=gg.attributes.uv;for(let i=0;i<gp.count;i++){const[x,z]=s.PX(s.c[0]+(gu.getX(i)*2-1)*s.half,s.c[1]-(gu.getY(i)*2-1)*s.half);gp.setXYZ(i,x,s.gy(x)-.06,z)}gg.computeVertexNormals();
 const gm=new THREE.MeshLambertMaterial({map:w.gtx,transparent:true,side:THREE.DoubleSide}),bm=new THREE.MeshLambertMaterial({color:'#dfe8f3',transparent:true}),tm=new THREE.MeshLambertMaterial({color:'#fff',transparent:true}),km=new THREE.MeshLambertMaterial({color:'#8d7257',transparent:true}),cm=[new THREE.MeshLambertMaterial({color:'#f4f7fb',transparent:true}),new THREE.MeshLambertMaterial({map:tex(b=='tx'?'c':'w',H),transparent:true})];
 w.land=new THREE.Mesh(gg,gm);w.land.receiveShadow=true;w.land.renderOrder=-2;w.site.add(w.land);w.gm=gm;w.mats=[gm,bm,tm,km,...cm];w.jump=[];
 for(const[p,h,to,lb]of s.ctx){const q=p.map(a=>s.PX(...a)),m=new THREE.Mesh(extr(q,h),to?cm:bm),cx=q.reduce((a,b)=>a+b[0],0)/q.length,cz=q.reduce((a,b)=>a+b[1],0)/q.length;m.position.y=s.gy(cx)-.1;m.castShadow=m.receiveShadow=true;w.site.add(m);if(to){m.userData.to=to;w.meshes.push(m);if(!lb)continue;const el=document.createElement('div');el.className='lab tr go';el.innerHTML='<i></i>';el.onclick=()=>goSite(to);$('labs').append(el);w.jump.push({to,el,v:new V3(cx,m.position.y+h,cz)})}}
 const TR=[];let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;const solid=[...s.ctx.map(c=>c[0]),...Object.values(PLT).flat()];s.trees.forEach(([a,b,c,d,m])=>{for(let i=0;i<m;i++)TR.push([a+rnd()*(c-a),b+rnd()*(d-b),.7+rnd()*.6])});
 for(const[p,q,m]of s.rows)for(let i=0;i<m;i++)TR.push([mix(p[0],q[0],i/(m-1)),mix(p[1],q[1],i/(m-1)),.55+rnd()*.12]);
 for(let i=TR.length;i--;)if(solid.some(p=>inP(p,TR[i])))TR.splice(i,1);
 const tk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.22,.3,1.9,6),km,TR.length),K0=new THREE.Color();w.trees=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.9,1),tm,TR.length);TR.forEach(([a,b,q],i)=>{const[x,z]=s.PX(a,b),y=s.gy(x);M4.makeScale(q,q*1.15,q).setPosition(x,y+2.9*q,z);w.trees.setMatrixAt(i,M4);w.trees.setColorAt(i,K0.setHSL(.29+rnd()*.06,.32+rnd()*.1,.48+rnd()*.1));M4.makeScale(q,q,q).setPosition(x,y+.8*q,z);tk.setMatrixAt(i,M4)});w.site.add(tk);
 w.trees.castShadow=true;w.site.add(w.trees);
 const lab=c=>{const e=document.createElement('div');e.className='lab'+c;e.innerHTML='<i></i>';e.hidden=true;$('labs').append(e);return e};furniture(w,s);
 for(const k in s.gates){const g=s.gates[k];w.GATE[k]={...g,el:lab(''),v:new V3(g.p[0],0,g.p[1])}}
 for(const k in s.stops){const[x,z]=s.PX(...s.stops[k]);const el=lab(' tr '+pt(k,b));el.onclick=()=>pickStop(k);w.SL[k]={el,v:new V3(x,s.gy(x)+3.2,z)}}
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
let stopV=null;const quiet=()=>{stopV=null;route=null;pinZ=null;trail=null;$('pin').hidden=true;$('tip').hidden=true;endTour()};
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
 const sv=s.svc!=null?S[s.svc]:null,hall=sv&&sv.m=='v',id=hall?'H'+flr(s.z):sv&&ceUncertain(sv)?'K0':s.z,z=Z[id];if(!z)return;const flat=loose(id)&&!'LP'.includes(z.a),fo=hall?[id,s.z]:[id],end=closeUp(z),o1=over(flat?0:1);if(flat)end.y=2;
 const th0=C.th,sw=wrap(end.th-th0),mid={...o1,r:o1.r*.86,ph:.86,th:th0+(Math.abs(sw)<.5?sw+.55:sw*.55),x:mix(o1.x,end.x,.4),z:mix(o1.z,end.z,.4),y:mix(o1.y,end.y,.4)};
 if(!await fly({ms:E>.5?2600:3400,keys:[[.46,mid],[.8,{...end,r:end.r*1.18,ph:.94,th:end.th-.14*Math.sign(sw||1)}],[1,end]],e:flat?0:1,ew:[.06,.55],focus:fo,mode:'find',fw:[.4,.9]}))return;
 showPin(z,sv);if(!flat){const l=W0.cfg.legs(routeZone(s.z,sv),sv);route=l.length&&s.z!='E-2'&&!(site(s.z)=='ce'&&!sv&&s.z!='K0')?()=>l.flatMap(x=>x.p()):null}}
function floor(f){quiet();const o=over(1),th=W0.cfg.th,zs=Object.keys(Z).filter(k=>flr(k)==f&&(!loose(k)||'LP'.includes(k[0]))),any=Z[zs[0]];if(!any)return;fly({ms:2200,keys:[[.5,{...o,ph:.8,th:C.th+wrap(th-C.th)*.5}],[1,{...o,r:o.r*.85,y:W0.cfg.base(any,1)+6,ph:.76,th}]],e:1,ew:[.05,.65],focus:zs,mode:'floor',fw:[.3,1]})}
async function stop(k){const b=cur;if(W0!=built[b]){if(!await swap(b))return}else quiet();const q=SL[k];if(!q)return;const p=W0.cfg.walk.main[k];stopV=k;route=p&&!calm.matches?walk('main',k):null;const m=q.v,g=gp3(GATE.main),dx=g.x-m.x,dz=g.z-m.z,l=Math.hypot(dx,dz)||1,a=Math.atan2(-dx,-dz)+.45,u=Math.min(7,l*.15),end={x:m.x+dx/l*u,y:m.y,z:m.z+dz/l*u,r:fit(34,54),ph:k=='san'?.42:1.0,th:a};
 const o=over(0);await fly({ms:2600,keys:[[.5,{...o,r:Math.max(o.r*.8,end.r*1.5),ph:.9,th:C.th+wrap(a-C.th)*.5,x:mix(o.x,end.x,.55),z:mix(o.z,end.z,.55)}],[1,end]],e:0,ew:[0,.4],on:q=>drive(k,q/.95)})}
function drive(k,q){const v=W0.veh[k];if(!v)return;q=Math.min(1,Math.max(0,q));const e=1-(1-q)*(1-q),a=along(v.path,e).v,b=along(v.path,Math.max(0,e-.02)).v;if(e<.02)b.copy(v.path[0]).add(v.path[0]).sub(v.path[1]);v.g.position.copy(a);v.g.rotation.y=Math.atan2(-(a.z-b.z),a.x-b.x)}
function dist(b,g,k){const s=SITES[b],p=s.walk[g]&&s.walk[g][k];if(!p)return 0;let d=0;const q=p.map(a=>s.PX(...a));for(let i=1;i<q.length;i++)d+=Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]);return Math.max(10,Math.round(d*s.mu/10)*10)}
function hint(ids){quiet();ids=[...new Set(ids)].filter(k=>Z[k]);const e=ids.length?1:E>.5?1:0;fly({ms:1100,keys:[[1,{...over(e)}]],e,focus:ids,mode:'hint'})}
function showPin(z,sv){const D=DATA[z.id]||[],nme=sv?nm(sv).replace(/ \(.*\)|:.*/,''):D.length==1&&D[0][2]!='i'?pickL(D[0]).replace(/ \(.*\)|:.*/,''):!D.length||loose(z.id)?place(z.id).split(',')[0]:'';
 const hd=loose(z.id)?'':z.a=='H'?(sv&&sv.m=='v'?sv.z[0]+' '+z.f:fl(z.f)):z.a=='K'?(sv&&sv.m=='u'?t('ceg'):fl(z.f,'ce')):z.a.toUpperCase()+' '+short(z.f,site(z.id),z.a);
 $('pin').firstElementChild.textContent=ceUncertain(sv)?t('ceEnd'):hd+(nme&&hd&&nme!=hd?' · '+nme:hd?'':nme);$('pin').hidden=false;pinZ=z;dirty=true}

// ---------- Recorridos y viaje guiado ----------
const gp3=g=>g.v.clone().setY(Z[g.z].y+1.3);
const walk=(g,o)=>()=>{const s=W0.cfg,p=s.walk[g][o].map(p=>{const[x,z]=s.PX(...p);return new V3(x,s.gy(x)+1.1,z)});if(GATE[g])p.push(gp3(GATE[g]));return p};
function along(p,s){const l=[];let tot=0;for(let i=1;i<p.length;i++){const d=p[i].distanceTo(p[i-1]);l.push(d);tot+=d}let d=Math.min(1,Math.max(0,s))*tot,k=0;while(k<l.length-1&&d>l[k]){d-=l[k];k++}return{v:p[k].clone().lerp(p[k+1],l[k]?Math.min(1,d/l[k]):1),tot}}
let T0=null,wait=0;
const mkB=(r,c)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,20,14),new THREE.MeshBasicMaterial({color:c,depthTest:false,transparent:true}));m.visible=false;sc.add(m);return m},halo=mkB(1.95,'#fff'),bead=mkB(1.35,'#c22a22');halo.renderOrder=10;bead.renderOrder=11;
function endTour(){if(!T0)return;T0=null;run++;clearTimeout(wait);$('play').hidden=true;$('tools').hidden=false;stage.classList.remove('touring');document.querySelectorAll('.steps li.on').forEach(e=>e.classList.remove('on'));dirty=true}
async function tour(){if(!sel||!sel.z)return;if(!await swap(site(sel.z)))return;quiet();const own=S.filter(x=>x.z==sel.z),sv=sel.svc!=null?S[sel.svc]:own.length==1?own[0]:null,P=plan(sel.z,sv);if(!P.length)return;
 const dest=routeZone(sel.z,sv),l=W0.cfg.legs(dest,sv);if(org!='door')l.unshift({p:walk(gateOf(sel.z,sv),org),out:1});T0={z:dest,originalZ:sel.z,sv,P,l,i:0,auto:!calm.matches};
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
  on:(q,cm)=>{const p=smooth((q-w[0])/(w[1]-w[0]));mark=p;const a=along(pts(),p).v;if(cm){const k=smooth(q/(out?.28:.4));C.x=mix(c0.x,a.x,k);C.y=mix(c0.y,a.y+(out?2:3),k);C.z=mix(c0.z,a.z,k)}if(out)drive(org,q/.27);bar(i,q)}});
 if(!ok||T0!=G)return;
 if(last){G.done=true;ctl();showPin(G.sv&&G.sv.m=='v'?Z['H'+z.f]:z,G.sv);if(ceEntranceOnly(G.originalZ,G.sv))$('pin').firstElementChild.textContent=t('ceEnd');const inn=G.l.filter(x=>!x.out);route=()=>inn.flatMap(l=>l.p());trail=null;$('say').insertAdjacentHTML('afterbegin',`<span style="color:#ffb3ac">${t(ceEntranceOnly(G.originalZ,G.sv)?'ceEnd':'end')}. </span>`)}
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
const W=new V3(),small0=()=>bw<700;
function put(el,v){W.copy(v).project(cam);const ok=W.z<1&&Math.abs(W.x)<1.1&&Math.abs(W.y)<1.1;el.hidden=!ok;if(ok)el.style.transform=`translate(${((W.x+1)/2*bw).toFixed(1)}px,${((1-W.y)/2*bh).toFixed(1)}px)`}
function text(){for(const k in GATE)GATE[k].el.firstElementChild.textContent=t(GATE[k].t);for(const k in SL){const p=stopOf(k,Object.keys(built).find(b=>built[b]==W0)),nw=p.t=='car'||p.t=='taxi'?'':p.t=='tram'||p.t=='bei'?`<b>${pickL(p.n)}</b>`:'',e=SL[k].el;e.firstElementChild.innerHTML=ico(p.t)+(p.t=='car'||p.t=='taxi'?`<b>${pickL(ORG[p.t]==null?p.n:p.t=='car'?p.n:ORG.taxi)}</b>`:nw)+lns(p).map(x=>`<em>${x}</em>`).join('');SL[k].w=40+(nw||'car taxi'.includes(p.t)?e.textContent.length*7:0)+lns(p).length*26+(p.t=='car'||p.t=='taxi'?20:0);e.setAttribute('aria-label',pickL(p.n)+' '+lns(p).join(', '))}for(const j of W0.jump)j.el.firstElementChild.textContent=pickL(BL[j.to]);$('split').textContent=t(E>.5?'join':'split');
 if(sel&&sel.z&&!$('pin').hidden&&pinZ){showPin(pinZ,sel.svc!=null?S[sel.svc]:null);if(T0&&T0.done&&ceEntranceOnly(T0.originalZ,T0.sv))$('pin').firstElementChild.textContent=t('ceEnd')}
 if(T0){const P=plan(T0.originalZ,T0.sv);if(P.length==T0.P.length){T0.P=P;$('say').innerHTML=`${P[T0.i].x}${P[T0.i].n?`<small>${P[T0.i].n}</small>`:''}`;document.querySelectorAll('.steps li').forEach((e,j)=>e.classList.toggle('on',j==T0.i));ctl()}}dirty=true}
function frame(now){requestAnimationFrame(frame);if(!dirty&&!route)return;const was=dirty;dirty=false;const cfg=W0.cfg;
 const sp=Math.sin(C.ph),cx=Math.sin(C.th)*sp,cy=Math.cos(C.ph),cz=Math.cos(C.th)*sp;cam.position.set(C.x+cx*C.r,C.y+cy*C.r,C.z+cz*C.r);cam.up.set(0,1,0);cam.lookAt(C.x,C.y,C.z);if(roll)cam.rotateZ(roll);
 if(was){let lo=1e9;for(const k in Z){const z=Z[k],o=cfg.off[z.a]||[0,0],op=z.op;z.m.position.set(o[0]*z.off,z.y,o[1]*z.off);lo=Math.min(lo,z.y);
   z.top.opacity=z.side.opacity=op;z.top.depthWrite=z.side.depthWrite=op>.5;z.m.castShadow=op>.6;if(z.sh!=(op>.6)){z.sh=op>.6;z.m.traverse(o=>{if(o.isMesh&&o.userData.cs==null)o.userData.cs=o.castShadow||o==z.m;if(o.isMesh)o.castShadow=o.userData.cs&&z.sh})}z.ln.material.color.set(z.hot>.5?'#c22a22':'#4c6796');z.ln.material.opacity=z.hot>.5?1:.2+.4*op;
   z.m.renderOrder=op>.97?0:1;for(const k in z.mt){const q=z.mt[k];q.opacity=op;q.depthWrite=op>.5}if(z.ins){const v=smooth((E-.45)/.45)*Math.max(0,(op-.35)/.65)*(z.a=='K'||z.a=='H'?1:z.hot);z.ins.visible=v>.02;z.ins.material.opacity=v}if(z.dc){z.dc.visible=!(z==pinZ&&!$('pin').hidden);z.dc.material.opacity=Math.max(0,Math.min(1,(op-.45)/.3));z.dc.rotation.y=C.th}}
  const go=1-smooth(E*2.2);W0.site.visible=go>.01;W0.site.position.y=-26*E;for(const m of W0.mats)m.opacity=go*(m.userData.o||1);W0.gm.depthWrite=go>.6;W0.trees.castShadow=go>.6;ground.visible=E>.3;ground.position.y=lo-.1;ground.material.opacity=.16*smooth(E*2-.6);
  const o=over(1),sx=E>.5?o.x:mix(o.x,C.x,.8),sz=E>.5?o.z:mix(o.z,C.z,.8);sun.position.set(sx+Math.sin(C.th-.75)*130,190,sz+Math.cos(C.th-.75)*130);sun.target.position.set(sx,E*20,sz);
  const[nx,nz]=cfg.north;$('north').style.transform=`rotate(${Math.atan2(nx*Math.cos(C.th)-nz*Math.sin(C.th),-nx*Math.sin(C.th)-nz*Math.cos(C.th))*180/Math.PI}deg)`}
 flow(now);R.render(sc,cam);drawn=true;
 const foc=st.focus.length,cur1=foc?(T0?Z[T0.z]:pinZ&&!$('pin').hidden?pinZ:null):null,cg=T0?gateOf(T0.z,T0.sv):cur1&&cur1.a!='O'&&cur1.id!='E-2'?gateOf(cur1.id,sel&&sel.svc!=null?S[sel.svc]:null):'';
 const small=small0(),seen=[[bw-(small?52:68),bh*(small?0:.12),bw,bh*.88],small?[0,0,140,84]:[0,0,66,66]],box=(el,v,wd,min)=>{W.copy(v).project(cam);const x=(W.x+1)/2*bw,y=(1-W.y)/2*bh;if(W.z>=1||x<-20||x>bw+20||y<10||y>bh+30){el.hidden=true;return}const hit=q=>seen.some(r=>x-q/2<r[2]&&x+q/2>r[0]&&y-42<r[3]&&y>r[1]);let q=wd,m=min&&(small||hit(wd));if(m)q=34;if(min&&hit(q)||min===0&&hit(q)&&el.className.includes('go')){el.hidden=true;return}el.classList.toggle('min',!!m);const sh=Math.round(Math.max(0,q/2+4-x)-Math.max(0,x+q/2+4-bw+(y<bh*.88&&y>bh*(small?0:.12)?(small?52:68):0)));if(el._s!=sh){el._s=sh;el.firstElementChild.style.marginLeft=sh+'px'}seen.push([x-q/2,y-42,x+q/2,y]);put(el,v)};
 for(const k in GATE){const g=GATE[k],fr=g.d[0]*cx+g.d[1]*cz,show=foc?cg==k&&fr>-.2:T0?cg==k:E<.5&&fr>.1;if(show)box(g.el,gp3(g).add(W.set(0,1.6,0)),t(g.t).length*8+20);else g.el.hidden=true}
 for(const j of W0.jump){if(E<.4&&!T0&&!foc)box(j.el,j.v,pickL(BL[j.to]).length*8+26,0);else j.el.hidden=true}
 for(const k in SL){const e=SL[k].el,on=stopV==k||T0&&k==org;e.classList.toggle('on',on);if(on&&E<.4)box(e,SL[k].v,SL[k].w,0)}
 for(const k in SL){if(stopV==k||T0&&k==org){if(E>=.4)SL[k].el.hidden=true;continue}if(E<.4&&!T0&&!foc&&!stopV)box(SL[k].el,SL[k].v,SL[k].w,1);else SL[k].el.hidden=true}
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
view3d={home,find,floor,hint,stop,dist,text,tour,site:goto,calm:calmDown,origin:()=>{if(T0){endTour();trail=null;find(sel)}dirty=true}};window.__v={get route(){return route},get T0(){return T0},C,get E(){return E},get Z(){return Z},SITES,build,use,get W0(){return W0},built};
size();text();requestAnimationFrame(frame);
document.fonts?.load('700 20px "Atkinson Hyperlegible"').then(()=>{for(const b in built){const w=built[b];for(const k in w.Z){const z=w.Z[k];if(z.dc){z.dc.material.map.dispose();z.dc.material.map=decal(dtxt(w.cfg,k))}}}dirty=true}).catch(()=>{});
if(sel){sel.stop?stop(sel.stop):sel.floor!=null?floor(sel.floor):find(sel);paint()}else if(!fromHash()&&!calm.matches){const o=over(0),th=W0.cfg.th;Object.assign(C,{...o,r:o.r*1.5,ph:.8,th:th+.63});fly({ms:2600,keys:[[1,{...o,th}]],e:0})}
}
addEventListener('hashchange',fromHash);
}

