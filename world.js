/* Лісові скарби: світ із кубиків на three.js. Усі блоки, текстури 16×16 і звірята створюються кодом.
   World.init(canvas) -> World.update(dt,t,raw); World.view(name,opts); World.label(i) */
const World=(()=>{
const T3=THREE,D=8,TAU=Math.PI*2;let rs=7;
const R=()=>(rs=(rs*16807)%2147483647)/2147483647,rr=(a,b)=>a+R()*(b-a),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ss=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)},lerp=(a,b,t)=>a+(b-a)*t;
const C=h=>new T3.Color(h),V3=(x,y,z)=>new T3.Vector3(x,y,z);
/* ---------- небо й світло чотирьох частин ---------- */
const E=[
{top:'#4a93ea',hor:'#b9e2ff',sun:'#fff4d6',si:2.7,dir:[.5,.75,.5],hs:'#e2f0ff',hg:'#8a9a6a',hi:1.75,fog:'#b9e2ff',fd:.0075,star:0},
{top:'#4aa6de',hor:'#cdf0f5',sun:'#fffbe8',si:2.6,dir:[.3,.75,.6],hs:'#e4f6ff',hg:'#7f9a80',hi:1.8,fog:'#cdf0f5',fd:.008,star:0},
{top:'#e08a4a',hor:'#ffdf9e',sun:'#ffd9a0',si:2.9,dir:[.65,.55,.5],hs:'#ffe9cc',hg:'#a07850',hi:1.5,fog:'#ffd492',fd:.009,star:0},
{top:'#0d1440',hor:'#4a4a92',sun:'#b4c4ff',si:1.7,dir:[-.4,.75,.5],hs:'#bcc6ff',hg:'#5a62a0',hi:2.35,fog:'#3c3f88',fd:.0085,star:1}];
const K=['top','hor','sun','hs','hg','fog'];E.forEach(e=>{K.forEach(k=>e[k]=C(e[k]));e.dir=V3(...e.dir).normalize()});
const zx=z=>(z*6+2)*D,zoneF=x=>clamp((x/D-2)/6,0,3);
const blend=x=>{const f=zoneF(x),i=Math.min(2,f|0);return[E[i],E[i+1],ss(.3,.7,f-i)]};
/* ---------- шум ---------- */
const NT=Float32Array.from({length:65536},R);
const N=(x,y)=>{const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);const g=(i,j)=>NT[(i&255)+((j&255)<<8)];return(g(a,b)*(1-u)+g(a+1,b)*u)*(1-v)+(g(a,b+1)*(1-u)+g(a+1,b+1)*u)*v};
const F=(x,y,o=3)=>{let s=0,a=.5,t=0;for(;o--;a/=2,x=x*2+17,y=y*2+31){s+=N(x,y)*a;t+=a}return s/t};
/* ---------- атлас: 16×16 плиток по 16 пікселів ---------- */
const TI={};let tn=0;const atlas=document.createElement('canvas');atlas.width=atlas.height=256;const ag=atlas.getContext('2d',{willReadFrequently:true});
const tile=(name,f)=>{const i=tn++,X=i%16*16,Y=(i>>4)*16;TI[name]=i;const p=(x,y,c)=>{if(c){ag.fillStyle=c;ag.fillRect(X+(x&15),Y+(y&15),1,1)}};f(p)};
const pick=a=>a[R()*a.length|0],each=f=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++)f(x,y)};
/* крапчастий блок: кольори з палітри, зібрані дрібними плямами */
const speck=(p,pal,k=.6)=>{const s=rr(0,200);each((x,y)=>p(x,y,pal[clamp(Math.floor((N(x*k+s,y*k+s)*.65+R()*.35)*pal.length),0,pal.length-1)]))};
const GP=[['#5a9c34','#67ad3c','#74bb46','#83c850'],['#4a9250','#57a35b','#66b267','#7cc276'],['#a8862c','#ba9633','#cca63c','#dab84c'],['#2a5f62','#326d6d','#3b7b78','#478a84']];
const PP=[['#a88450','#b6915b','#c39f68','#cfad78'],['#a3936c','#b09f78','#bcac86','#c8ba96'],['#8f6238','#9d6f42','#ab7c4d','#b98b5b'],['#6c6a8c','#787698','#8482a4','#9290b0']];
const DP=['#6b4a2e','#775335','#845d3c','#926a46'];
const textures=()=>{rs=11;
tile('dirt',p=>speck(p,DP));tile('stone',p=>{speck(p,['#7a7f88','#868b94','#9297a0','#9ea3ab'],.35);for(let i=0;i<5;i++){const x=R()*16|0,y=R()*16|0;for(let k=0;k<4;k++)p(x+k,y+(k>>1),'#696e78')}});
tile('sand',p=>speck(p,['#dcc88a','#e4d298','#ecdca6','#f3e6b6']));tile('snow',p=>speck(p,['#e6f0fa','#f0f6fd','#f8fbff','#ffffff'],.3));
GP.forEach((g,z)=>{tile('gt'+z,p=>speck(p,g,.8));tile('gs'+z,p=>{speck(p,DP);for(let x=0;x<16;x++){const h=3+(R()*3.4|0);for(let y=0;y<h;y++)p(x,y,y==h-1?g[0]:pick(g))}});tile('pt'+z,p=>{speck(p,PP[z],.7);for(let i=0;i<7;i++){const x=R()*15|0,y=R()*15|0;p(x,y,PP[z][3]);p(x+1,y,PP[z][3]);p(x,y+1,PP[z][0]);p(x+1,y+1,PP[z][0])}});tile('ps'+z,p=>{speck(p,DP);for(let x=0;x<16;x++)for(let y=0;y<2+R()*2;y++)p(x,y,pick(PP[z]))})});
const log=(n,a,q)=>{tile(n,p=>{for(let x=0;x<16;x++){let c=pick(a);for(let y=0;y<16;y++){if(R()<.22)c=pick(a);p(x,y,c)}}});tile(n+'t',p=>each((x,y)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5))|0;p(x,y,d>6?a[1]:q[d&1])}))};
log('oak',['#5b4026','#694b2e','#775737','#4e3620'],['#c09a62','#a88350']);log('pine',['#4a3426','#573e2e','#3f2c20','#644a38'],['#a88458','#8f6e48']);
log('birch',['#e8e6dc','#f2f0e8','#dedbd0','#f7f6f0'],['#d8c48e','#c4ae78']);{const i=TI.birch,X=i%16*16,Y=(i>>4)*16;ag.fillStyle='#38332e';for(const[x,y,w]of[[1,2,4],[9,4,5],[4,7,3],[12,9,3],[2,11,5],[8,14,4]])ag.fillRect(X+x,Y+y,w,1);for(const[x,y]of[[2,3],[11,5],[4,12]])ag.fillRect(X+x,Y+y,2,1)}
const leaf=(n,a)=>tile(n,p=>{each((x,y)=>p(x,y,a[0]));for(let i=0;i<52;i++){const x=R()*16|0,y=R()*16|0,c=a[1+(R()*(a.length-1)|0)];p(x,y,c);p(x+1,y,c);if(R()<.6)p(x,y+1,c)}});
leaf('l0',['#2f6a1f','#3f8428','#4c9630','#5caa3a']);leaf('l1',['#5a8a2c','#78ab3a','#8cbd48','#a2d05a']);leaf('l2',['#a8480f','#cf6318','#e27a22','#f09434']);leaf('l3',['#8f2412','#b5331a','#cf4522','#e25c30']);leaf('l4',['#b8841a','#d8a026','#e8b536','#f5cb52']);leaf('l5',['#1f4a34','#2a5e40','#34704c','#40825a']);leaf('l6',['#1f4d5c','#2c6674','#3a7d88','#4c949a']);
tile('cap',p=>{speck(p,['#c22a20','#cf3428','#da4032'],.5);for(const[x,y,w]of[[2,2,3],[10,1,3],[6,7,4],[13,9,2],[1,11,3],[9,13,3]])for(let i=0;i<w;i++)for(let j=0;j<w-1;j++)p(x+i,y+j,'#fff4e4')});tile('stem',p=>speck(p,['#e6dac0','#efe5ce','#f7f0de'],.4));
tile('lamp',p=>each((x,y)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));p(x,y,d>7?'#8a5a24':d>5?'#ffb838':d>2.6?'#ffd86a':'#fff3b8')}));
tile('plank',p=>each((x,y)=>p(x,y,y%4==3||(x+(y>>2)*7)%16==0?'#7a5226':pick(['#b07c40','#bb8748','#a87438']))));
/* рослини: прозорі хрестики */
for(let z=0;z<4;z++){tile('tg'+z,p=>{for(let i=0;i<9;i++){let x=1+R()*14|0,h=5+R()*9|0;for(let y=0;y<h;y++){if(y>h*.6&&R()<.4)x+=R()<.5?1:-1;p(clamp(x,0,15),15-y,GP[z][Math.min(3,y*4/h|0)])}}})}
const flw=(n,c,m)=>tile(n,p=>{for(let y=8;y<16;y++)p(7,y,'#3f7d2a');p(6,12,'#4f9434');p(5,11,'#4f9434');p(8,13,'#4f9434');p(9,12,'#4f9434');for(const[x,y]of[[6,3],[7,3],[8,3],[5,4],[9,4],[5,5],[9,5],[5,6],[9,6],[6,7],[7,7],[8,7]])p(x,y,c);for(const[x,y]of[[6,4],[7,4],[8,4],[6,5],[8,5],[6,6],[7,6],[8,6]])p(x,y,(x+y)%2?c:m);p(7,5,m)});
flw('f0','#ffffff','#ffd23a');flw('f1','#ff6a5a','#ffd23a');flw('f2','#ffd83a','#e08a1c');flw('f3','#7ab0ff','#ffffff');flw('f4','#e08aff','#fff2a0');
const mus=(n,c,s)=>tile(n,p=>{for(let y=10;y<16;y++)for(let x=7;x<9;x++)p(x,y,x==7?'#fff4e0':'#dccbab');for(let y=5;y<11;y++)for(let x=3;x<13;x++)if(!(y==5&&(x<5||x>10)||y==6&&(x<4||x>11)||y==10&&x>4&&x<11))p(x,y,c);if(s)for(const[x,y]of[[5,6],[6,6],[9,7],[10,7],[4,9],[7,9],[11,9]])p(x,y,'#fff')});mus('m0','#d8372a',1);mus('m1','#b0743c',0)};
const atlasTex=()=>{const m=[atlas];for(let i=1;i<5;i++){const c=document.createElement('canvas');c.width=c.height=256>>i;const g=c.getContext('2d');g.drawImage(m[i-1],0,0,c.width,c.height);m.push(c)}const t=new T3.CanvasTexture(atlas);t.mipmaps=m;t.generateMipmaps=false;t.colorSpace=T3.SRGBColorSpace;t.magFilter=T3.NearestFilter;t.minFilter=T3.NearestMipmapLinearFilter;t.flipY=false;return t};
/* блоки: [верх, бік, низ] */
const BL=[null],B={};const blk=(n,t,s=t,b=s)=>{B[n]=BL.length;BL.push([t,s,b])};
blk('dirt','dirt');blk('stone','stone');blk('sand','sand');blk('snow','snow');for(let z=0;z<4;z++){blk('g'+z,'gt'+z,'gs'+z,'dirt');blk('p'+z,'pt'+z,'ps'+z,'dirt')}
for(const n of['oak','birch','pine'])blk(n,n+'t',n);for(let i=0;i<7;i++)blk('l'+i,'l'+i);blk('cap','cap');blk('stem','stem');blk('lamp','lamp');blk('plank','plank');blk('snowy','snow','stone');
/* ---------- рельєф: сітка блоків ---------- */
const X0=-56,Z0=-60,Y0=-5,NX=288,NY=34,NZ=92,vox=new Uint8Array(NX*NY*NZ),hm=new Int8Array(NX*NZ);
const at=(x,y,z)=>x<0||z<0||y<0||x>=NX||z>=NZ||y>=NY?0:vox[(z*NX+x)*NY+y];
const put=(x,y,z,b,over)=>{x-=X0;y-=Y0;z-=Z0;if(x<0||z<0||y<0||x>=NX||z>=NZ||y>=NY)return;const i=(z*NX+x)*NY+y;if(over||!vox[i])vox[i]=b};
const zc=x=>2*Math.cos(Math.PI*x/D),pd=(x,z)=>Math.abs(z-zc(x));
const lake=(x,z)=>ss(33,41,x+N(z*.2,3)*5)*(1-ss(80,88,x+N(z*.2,9)*5))*ss(-11,-15,z)*(1-ss(-42,-48,z));
const height=(x,z)=>{const d=pd(x,z);if(d<3.2)return 0;if(lake(x,z)>.35)return-3;let h=(F(x*.07+9,z*.07+4)-.38)*7*ss(3,11,d);h+=ss(-14,-52,z)*(1+F(x*.05,z*.05)*7);if(z>9)h=Math.min(h,.4)-ss(10,24,z)*3;else h=Math.max(0,h);const l=lake(x,z);return Math.round(lerp(h,0,clamp(l*4)))};
const zoneAt=(x,z)=>{const f=zoneF(x),i=Math.min(2,f|0);return i+(f-i>.5+(N(x*.35,z*.35)-.5)*.32?1:0)};
const H=(x,z)=>{x=Math.floor(x)-X0;z=Math.floor(z)-Z0;return x<0||z<0||x>=NX||z>=NZ?0:hm[z*NX+x]};
/* край плитки не повинен захоплювати сусідню: тримаємо координату в межах своєї */
const clip=s=>{s.vertexShader='attribute vec2 tl;varying vec2 vT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvT=tl;');s.fragmentShader='varying vec2 vT;\n'+s.fragmentShader.replace('#include <map_fragment>','vec2 q0=floor(vT+.5);diffuseColor*=texture2D(map,(q0+clamp(vMapUv*16.-q0,.02,.98))/16.);')};
/* ---------- перетворення блоків на полігони: лише видимі грані, з м'якою тінню в кутках ---------- */
const FC=[[[0,1,0],[[0,1,1],[1,1,1],[1,1,0],[0,1,0]],0],[[0,-1,0],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],2],[[1,0,0],[[1,0,1],[1,0,0],[1,1,0],[1,1,1]],1],[[-1,0,0],[[0,0,0],[0,0,1],[0,1,1],[0,1,0]],1],[[0,0,1],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],1],[[0,0,-1],[[1,0,0],[0,0,0],[0,1,0],[1,1,0]],1]];
const UV=[[0,1],[1,1],[1,0],[0,0]],AO=[.5,.68,.84,1];
const mk=()=>({p:[],n:[],u:[],c:[],s:[],t:[],i:[]});
const quad=(o,v,n,t,c,sw)=>{const b=o.p.length/3,tx=t%16,ty=t>>4;v.forEach((q,k)=>{o.p.push(...q);o.n.push(...n);o.u.push((tx+.002+UV[k][0]*.996)/16,(ty+.002+UV[k][1]*.996)/16);const a=c[k]??c[0];o.c.push(a,a,a);o.s.push(sw&&k>1?1:0);o.t.push(tx,ty)});c.length>3&&c[0]+c[2]<c[1]+c[3]?o.i.push(b+1,b+2,b+3,b+1,b+3,b):o.i.push(b,b+1,b+2,b,b+2,b+3)};
const geom=o=>{const g=new T3.BufferGeometry,a=(k,v,n)=>g.setAttribute(k,new T3.Float32BufferAttribute(v,n));a('position',o.p,3);a('normal',o.n,3);a('uv',o.u,2);a('color',o.c,3);a('sw',o.s,1);if(o.t.length)a('tl',o.t,2);g.setIndex(o.i);g.computeBoundingSphere();return g};
const mesh=(get,x0,x1,ny,nz,S,ox,oy,oz)=>{const o=mk();for(let z=0;z<nz;z++)for(let x=x0;x<x1;x++)for(let y=0;y<ny;y++){const b=get(x,y,z);if(!b)continue;for(const[n,vs,w]of FC){if(n[1]<0&&y==0||n[2]<0&&z<nz-30&&y<4)continue;const nx=x+n[0],yy=y+n[1],zz=z+n[2];if(get(nx,yy,zz))continue;if(zz<0||zz>=nz||nx<0)continue;
const a=n[0]?1:0,e=n[2]?1:2;/* дві осі площини грані */const ao=vs.map(v=>{const q=[nx,yy,zz],r=[nx,yy,zz],k=[nx,yy,zz],d1=v[a]*2-1,d2=v[e]*2-1;q[a]+=d1;r[e]+=d2;k[a]+=d1;k[e]+=d2;const A=get(...q)?1:0,Bq=get(...r)?1:0,Ck=get(...k)?1:0;return AO[A&&Bq?0:3-A-Bq-Ck]*(b==B.lamp?2.3:1)});
quad(o,vs.map(v=>[(x+v[0])*S+ox,(y+v[1])*S+oy,(z+v[2])*S+oz]),n,TI[BL[b][w]],ao)}}return o};
/* ---------- дерева ---------- */
const blob=(x,y,z,r,h,b)=>{for(let i=-r;i<=r;i++)for(let k=-r;k<=r;k++)for(let j=0;j<h;j++){const q=j==h-1&&h>2||j==0&&h>3?r-1:r;if(Math.abs(i)>q||Math.abs(k)>q||Math.abs(i)==q&&Math.abs(k)==q&&(q==r?R()<.75:R()<.4))continue;put(x+i,y+j,z+k,typeof b=='function'?b():b)}};
const trees={oak(x,y,z,lf){const h=4+(R()*3|0),r=R()<.35?3:2;for(let i=0;i<h+1;i++)put(x,y+i,z,B.oak,1);blob(x,y+h-1,z,r,r+2,lf)},
birch(x,y,z,lf){const h=6+(R()*3|0);for(let i=0;i<h+1;i++)put(x,y+i,z,B.birch,1);blob(x,y+h-3,z,2,3,lf);blob(x,y+h,z,1,3,lf)},
pine(x,y,z,lf){const h=9+(R()*4|0);for(let i=0;i<h;i++)put(x,y+i,z,B.pine,1);for(let i=2;i<h+2;i++){const t=(h+1-i)/(h-1),r=i>h?0:Math.max(1,Math.round(t*3.1)-(i%2));for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(Math.abs(a)+Math.abs(b)<=r*1.45)put(x+a,y+i,z+b,lf)}},
mush(x,y,z){const h=4+(R()*3|0);for(let i=0;i<h;i++)put(x,y+i,z,B.stem,1);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){if(Math.abs(a)<2&&Math.abs(b)<2)put(x+a,y+h,z+b,B.cap);else if(Math.abs(a)+Math.abs(b)<4)put(x+a,y+h-1,z+b,B.cap)}}};
const plants=[];
const grow=()=>{for(let k=0;k<NZ;k++)for(let i=0;i<NX;i++){const x=i+X0,z=k+Z0,h=height(x+.5,z+.5),q=zoneAt(x,z),l=lake(x+.5,z+.5);hm[k*NX+i]=h;const path=pd(x+.5,z+.5)<1.55+(N(x*.7,z*.7)-.5)*.7;for(let y=Y0;y<h;y++)put(x,y,z,y<h-3?B.stone:y<h-1?B.dirt:l>.05&&h<1?B.sand:path?B['p'+q]:B['g'+q])}
rs=78;const used=[];const free=(x,z,d)=>!used.some(u=>Math.abs(u[0]-x)<d&&Math.abs(u[1]-z)<d);
const tree=(x,z,d)=>{x=Math.round(x);z=Math.round(z);if(pd(x,z)<4||lake(x,z)>.02||x<X0+4||x>X0+NX-5||z<Z0+4||!free(x,z,d))return;used.push([x,z]);const q=zoneAt(x,z),y=H(x,z),u=R();
if(q==0)u<.86?trees.oak(x,y,z,B.l0):trees.birch(x,y,z,B.l1);else if(q==1)u<.8?trees.birch(x,y,z,B.l1):trees.pine(x,y,z,B.l5);else if(q==2)u<.24?trees.mush(x,y,z):trees.oak(x,y,z,pick([B.l2,B.l3,B.l4,B.l2]));else trees.pine(x,y,z,u<.65?B.l6:B.l5)};
for(let x=X0+4;x<X0+NX-4;x+=6.5)tree(x+rr(-2,2),rr(-12,-8),4);for(let i=0;i<330;i++)tree(rr(X0,X0+NX),-14-Math.pow(R(),.8)*40,4);
/* валуни та ліхтарі */
for(let i=0;i<46;i++){const x=rr(X0,X0+NX)|0,z=rr(-9,9)|0;if(pd(x,z)<3.4||lake(x,z)>.02||!free(x,z,3))continue;const y=H(x,z);put(x,y,z,B.stone);if(R()<.5)put(x+1,H(x+1,z),z,B.stone);if(R()<.4)put(x,y+1,z,B.stone)}
for(let i=14;i<21;i++){const x=i*D+D/2-(i<15?-2:0),z=Math.round(zc(x)-4);const y=H(x,z);put(x,y,z,B.pine,1);put(x,y+1,z,B.pine,1);put(x,y+2,z,B.lamp,1);lamps.push([x+.5,y+2.5,z+.5])}
/* трава, квіти, гриби */
rs=90;for(let k=30;k<NZ-2;k++)for(let i=1;i<NX-1;i++){const x=i+X0,z=k+Z0,h=hm[k*NX+i];if(at(i,h-Y0,k))continue;const b=at(i,h-Y0-1,k),q=[0,1,2,3].find(v=>b==B['g'+v]);if(q===undefined)continue;const n=N(x*.3,z*.3),u=R();let t='';if(u<.1+n*.32)t='tg'+q;else if(u>.965-(z>-9?.035:0))t=q==2?(R()<.6?'m0':'m1'):pick([['f0','f1','f2','f3'],['f0','f3','f2'],['f2'],['f3','f4','f4']][q]);if(t)plants.push([x+.5+rr(-.15,.15),h,z+.5+rr(-.15,.15),t,rr(.8,1.1)])}};
const lamps=[];
/* ---------- звірята з кубиків ---------- */
const PX=.08;let AM,BM;const vox3=new T3.BoxGeometry(1,1,1);
class Box{constructor(){this.o=mk()}
/* x центр, y низ, z центр; розміри в пікселях; c колір; r нахил навколо z */
b(x,y,z,w,h,d,c,r=0,rx=0){const q=vox3.attributes,k=C(c),b=this.o.p.length/3,ds=[w,h,d],m=new T3.Matrix4().makeRotationFromEuler(new T3.Euler(rx,0,r)),v=V3(),n=V3();for(let i=0;i<24;i++){n.fromBufferAttribute(q.normal,i);v.fromBufferAttribute(q.position,i);const a=n.x?[2,1]:n.y?[0,2]:[0,1],uv=[v.getComponent(a[0])*ds[a[0]]/16+x*.13,v.getComponent(a[1])*ds[a[1]]/16+y*.17];v.set(v.x*w,v.y*h,v.z*d);if(r||rx){v.applyMatrix4(m);n.applyMatrix4(m)}this.o.p.push((x+v.x)*PX,(y+h/2+v.y)*PX,(z+v.z)*PX);this.o.n.push(n.x,n.y,n.z);this.o.u.push(...uv);this.o.c.push(k.r,k.g,k.b);this.o.s.push(0)}for(const i of vox3.index.array)this.o.i.push(b+i);return this}
/* дзеркально з обох боків */
m(x,...a){const r=a[6]||0;this.b(-x,...a.slice(0,6),-r,a[7]||0);return this.b(x,...a)}
mesh(mat=AM){const g=new T3.Mesh(geom(this.o),mat);g.castShadow=g.receiveShadow=true;return g}}
const DK='#1b1614',SPEC=[
{c:'#c9bcae',l:'#fff8ee',n:'#e88a92',mz:[5,3,1]},{c:'#6a4a32',l:'#f0d6ae',mz:[4,3,3],s:.9},{c:'#cf5f1e',l:'#fff0dc',mz:[5,3,1]},{c:'#9aa2ab',l:'#eceff1',mz:[4,3,2],n:'#e88a92',s:.88},{c:'#5fb03e',l:'#d8ee9c',s:.92},
{c:'#e8762a',l:'#fffaf2',mz:[4,3,3],leg:'#3a2a26'},{c:'#f4f4f0',l:'#ffffff',mz:[4,3,3],body:'#6f737a',leg:'#33363b'},{c:'#8f5f38',l:'#f2dcb2'},{c:'#8b9096',l:'#f2f4f4',mz:[4,3,2],leg:'#33363b'},{c:'#80502c',l:'#d2a274',mz:[6,4,2],s:1.12},
{c:'#c27e3e',l:'#fbead0',mz:[4,4,3],leg:'#7a4a24'},{c:'#7a4a2a',l:'#c4966a',mz:[6,4,1.5]},{c:'#7a8792',l:'#f0f3f5',mz:[4,3,3],s:1.05},{c:'#735445',l:'#8f6c5a',mz:[6,4,2.5],leg:'#46332a'},{c:'#86b84e',l:'#d8e8a0',s:.95},
{c:'#2a2e36',l:'#fbf9f4',s:.94},{c:'#7a4f30',l:'#ecd4b0',mz:[6,4,1.5]},{c:'#d8a45c',l:'#fff6e4',mz:[5,3,1.5]},{c:'#8a6cb0',l:'#d2bee6',mz:[4,2.5,1],s:.92},{c:'#6d4524',l:'#ac8256',mz:[6,6,4.5],s:1.14}];
const makeAnimal=i=>{const S=SPEC[i],g=new T3.Group,h=new Box,b=new Box,e=new Box,t=new Box,hd=new T3.Group,c=S.c,l=S.l,bc=S.body||c,leg=S.leg||c,pt=(x,y,w,hh,k,z=5.05)=>h.b(x,y,z,w,hh,.3,k),pm=(x,...a)=>{pt(-x,...a);pt(x,...a)};
const bird=i==7||i==15;
/* тіло, живіт, ноги */
b.b(0,3,0,9,8,7,bc);b.b(0,3.6,3.55,6,6,.3,i==14?'#d8c878':l);if(i!=18)b.m(2.4,0,.4,3.4,3.2,4.4,bird?'#f0a02c':leg);else b.m(2,1.6,0,1.6,1.6,1.6,'#5a4478');
/* голова: куб 12×11×10 */
h.b(0,0,0,12,11,10,c);
let ex=3.4,ey=4.6,z=5;
if(S.mz){const[w,q,d]=S.mz;h.b(0,1,5+d/2,w,q,d,i==9||i==11||i==13||i==16||i==19?l:l);z=5+d;h.b(0,q-.4,z+.15,i==9||i==19?2.6:2,1.5,.8,S.n||DK)}
if(![4,7,14,15].includes(i))pm(4.9,2.6,1.6,1.2,i==18?'#e58ac0':'#f0a08c',5.12);
switch(i){
case 0:h.m(2.8,11,-1,2.8,9,1.6,c,-.12);h.m(2.86,12,-.1,1.5,6.6,.3,'#eaa7a0',-.12);h.b(0,.2,5.7,1.8,1.1,.5,'#fff');t.b(0,-1,-2,4,4,3,'#fff');break;
case 1:pt(0,1,10.6,7,l,4.95);h.m(4.8,9,2,2.6,2.6,1,l);rs=41;for(let a=0;a<70;a++){const x=rr(-5.4,5.4),y=rr(3,11),q=rr(-5,3.4),top=R()<.4,X=top?x:R()<.5?x:Math.sign(x)*6,Z=top?q:Math.abs(X)==6?q-1.6:-5;h.b(X,top?10.6:y,Z,1,top?2.6:1.2,Z==-5?3:1,R()<.45?'#ead0a2':'#3f2a1c');if(a<34)b.b(Math.sign(x)*rr(1,4.4),rr(4,10),-3.9,1,1.2,2.6,R()<.45?'#ead0a2':'#3f2a1c')}break;
case 2:h.m(4,10.6,-.5,2.6,3,1.4,c);h.m(4,13.4,-.5,1,1.8,.8,'#6a2c10');pm(3,.4,4,3,l);[[0,0,-3,4,4],[0,2,-6,5,6],[0,7,-6.500,6,6],[0,12,-5,5,4],[0,14,-2.600,4,3]].forEach(([x,y,Z,w,q],k)=>t.b(x+2,y,Z,w,q,4,k%2?'#e27a34':c));break;
case 3:h.m(6,8,-1,6,6,1.4,c);h.m(6,9,-.2,4,4,.3,'#eab0a8');[[0,0,-3],[1,0,-5],[2.4,1,-7],[4,2.600,-8]].forEach(q=>t.b(...q,1.2,1.2,2.6,'#e2a29c'));break;
case 4:h.m(3.4,10.4,1.6,4,3.6,4,c);pt(0,1.6,9,.9,'#2f5a1e');pm(4.8,2.4,.9,.9,'#2f5a1e');pt(0,-.02,12,1.6,l);b.b(0,9,-3.500,3,1.500,.6,'#4a9430');ey=11.2;z=4;break;
case 5:h.m(4,10.8,-.6,3.6,2,1.6,c);h.m(4,12.6,-.6,2.2,2,1.6,'#3a2a26');h.m(4,11,.3,1.6,1.8,.3,l);pm(4,.2,4,3.6,l);[[0,0,-3,3.4,3.4],[1,1,-6,5,5],[2.4,4,-8.5,4.600,5]].forEach((q,k)=>t.b(q[0],q[1],q[2],q[3],q[4],4.4,k==2?l:c));break;
case 6:h.m(3.6,3,0,2.8,8.15,10.3,'#25272c');h.m(5,10.4,-1,2.6,2.4,1.4,'#25272c');t.b(0,0,-2.6,3,2.6,4,'#6f737a');break;
case 7:h.m(4.6,10.8,.5,2.4,2.600,2,'#6f4526');pm(3,3.6,5,5.4,l);pm(3,4.200,4,4,'#f7b62c',5.2);h.b(0,2.2,5.9,1.8,2.4,1.8,'#f0932c');for(const[x,y]of[[-2,5],[1,5],[-.5,7],[2,8],[-2,9]])b.b(x,y-1,3.75,1,1,.2,'#9a6c40');ex=3;ey=4.900;break;
case 8:pm(3.6,3.6,4.600,3.6,'#26282c');pm(3.6,7.4,4,1.2,l);h.m(4.6,10.6,-.6,3,2.4,1.4,c);h.m(4.6,11,.2,1.4,1.2,.3,'#33363b');[0,1,2,3,4].forEach(k=>t.b(k*.8,k*1.5,-2.6-k*1.8,4,4,2,k%2?'#2c2f34':c));break;
case 9:h.m(4.7,10.2,-.4,3.600,3,1.8,c);h.m(4.7,10.6,.6,1.8,1.6,.3,l);t.b(0,1,-1,3,3,2,c);break;
case 10:h.m(7.4,7.4,-1,4,2.600,1.4,c,.3);h.m(7.4,7.9,-.2,2.4,1.2,.3,'#eab8a0',.3);h.m(3,11,-1,1.1,5,1.1,'#a07848');h.m(4.6,13,-1,2.6,1.1,1.1,'#a07848');h.m(5.4,14,-1,1.1,2.600,1.1,'#d8b888');h.m(3,16,-1,1.1,1.4,1.1,'#d8b888');for(const[x,y,q]of[[4.55,8,1],[4.55,6,-1.6],[4.55,9,-2],[4.55,5,2]])b.m(x,y,q,.2,1.2,1.2,l);t.b(0,1,-1,2.6,3,1.600,l);break;
case 11:h.m(5,10.2,-.6,2.4,2,1.4,c);h.b(0,-.3,6.2,2.2,1.7,.5,'#fffbe8');t.b(1.5,-2.600,-5,6.5,1.4,8.500,'#4c3629',0,.1);for(let k=0;k<4;k++)t.b(1.5,-1.35,-2-k*2,6.6,.4,.6,'#6b4f3c');break;
case 12:h.m(3.9,10.8,-.6,3.6,2,1.6,c);h.m(3.9,12.6,-.6,2,1.8,1.600,'#4f5a64');h.m(3.9,11,.3,1.6,1.8,.3,'#e0c0b8');pm(4.2,.2,3.6,3.8,l);pm(3.4,8.2,2.4,.9,l);[[0,0,-3,3.4,3.4],[1,1,-6,4.600,4.600],[2,3.600,-8.400,4,4]].forEach((q,k)=>t.b(q[0],q[1],q[2],q[3],q[4],4,k==2?l:c));break;
case 13:h.b(0,1.4,z+.4,5,3.400,.8,'#d89a88');h.m(1.1,2.4,z+.85,.9,1.2,.2,'#5a2c24');h.m(3.6,1.4,6.6,.9,2.6,.9,'#fffbe8');h.m(4.6,10.6,-.4,2.6,2.6,1.4,c);h.b(0,10.8,-1.500,2,1.6,7,'#46332a');t.b(0,1.5,-1,1,1,2.600,c);break;
case 14:b.b(0,2.400,-3.4,15,10,4,'#8a6a34');b.b(0,3.6,-5.600,9,7.6,1.4,'#a8843e');for(const[x,y]of[[-2.6,4.6],[2,4.6],[-2.600,8],[2,8]])b.b(x,y,-6.4,3,2.4,.4,'#6b4e22');pt(0,2,5,.8,'#4a6a24');pm(3,2.6,.9,.8,'#4a6a24');pm(4.8,2.8,1.6,1.1,'#f0a08c');h.b(0,10.6,0,8,.6,7,'#76a842');break;
case 15:h.b(0,8,0,12.300,3.300,10.3,'#dc3024');h.b(0,11,-1,4,2.6,9,'#dc3024');h.b(0,13,-3,3,2,6,'#dc3024');pm(4,1,4.4,3,l);h.b(0,2.6,8.4,1.8,1.8,7,'#9aa4ae');pm(3.4,4.1,3,3.6,'#ffffff',5);t.b(0,-2.400,-1.6,4,5,1.4,c);break;
case 16:h.m(5.6,8,-.6,1.8,2.2,1.6,c);pt(0,0,9,3.600,l);h.m(5,2.4,5.4,3.400,.35,.3,'#fff');h.m(5,3.600,5.4,3.400,.35,.3,'#fff');[[0,0,-3,4,4],[.6,-.6,-6,3.4,3.400],[1.4,-1,-9,2.4,2.600]].forEach(q=>t.b(...q.slice(0,5),4,c));break;
case 17:h.m(4,10.8,-.6,3.200,2,1.5,c);h.m(4,12.6,-.6,1.6,1.6,1.4,c);h.m(4,14,-.6,.8,2.4,.8,'#33251a');pm(4.6,.2,2.8,3.4,l);for(const[x,y]of[[-3,9.4],[0,9],[3,9.4],[0,7.4]])pt(x,y,1.2,1,'#7a5226');for(const[x,y,q]of[[4.55,8,1],[4.55,5.6,-1.6],[4.55,9,-2]])b.m(x,y,q,.2,1.3,1.3,'#7a5226');t.b(0,0,-1.600,2.6,3,3,'#4a3420');break;
case 18:h.m(4,10.8,-1,4,5,1.4,c);h.m(4.2,15.6,-1,2.4,2,1.4,c);h.m(4,11,-.2,2.2,4.400,.3,'#e8a4c4');h.m(1.2,.2,5.9,.7,1.1,.5,'#fff');break;
case 19:h.m(7.200,6.4,-1,3.400,2.400,1.4,c,.3);h.m(5.600,11,-1.5,5,1.4,1.4,'#d0ac74');h.m(9.400,11.600,-1.5,5.6,3.400,1.4,'#d0ac74');for(let k=0;k<3;k++)h.m(7.4+k*2,14.6,-1.5,1.1,2.4-(k==1?-.8:0),1.200,'#e4c894');ey=7;h.b(0,1.600,z+.1,4,.6,.4,'#5a3a20');t.b(0,1,-1,2,2.6,1.6,c);break}
/* рот */
if(S.mz&&i!=13&&i!=19)h.b(0,.95,z+.05,2.2,.55,.25,'#4a2620');
/* очі окремо, щоб кліпали */
const eg=new T3.Group,zz=i==4?3.75:i==7?5.4:5.25;eg.position.y=(ey+1.3)*PX;e.m(ex,-1.4,zz,2,i==7?2.6:3,.3,i==8||i==6?'#ffffff':'#15110f');if(i==8||i==6)e.m(ex,-1,zz+.12,1.2,2,.3,'#15110f');e.m(ex,0,zz+.2,.9,1,.25,'#ffffff');eg.add(e.mesh(BM));
hd.add(h.mesh(),eg);hd.position.y=11*PX;g.add(hd,b.mesh());
const tg=new T3.Group;tg.position.set([2,5,12,16].includes(i)?4.5*PX:0,4*PX,-3.4*PX);if(t.o.p.length)tg.add(t.mesh());g.add(tg);
const arms=[-1,1].map(s=>{const a=new Box,G=new T3.Group;if(i==18){const w='#6b5290';a.b(s*3,-4,0,6,7,.8,w).b(s*8,-2.600,0,4,6,.8,w).b(s*11.500,-.6,0,3,4,.8,w).b(s*6.500,2.8,0,13,1,1.1,'#4f3a70')}else if(bird){a.b(s*.9,-7,0,1.8,7.600,5,i==7?'#6f4526':c);if(i==15)for(const y of[-6,-3.6,-1.2])a.b(s*1.7,y,0,.4,1,4,'#fff')}else{a.b(s*1,-4.600,0,2.600,5.4,3.200,bc);a.b(s*1,-6.8,0,2.8,2.400,3.400,leg)}G.add(a.mesh());G.position.set(s*4.5*PX,10*PX,0);g.add(G);G.userData.s=s;return G});
const k=1.42*(S.s||1);g.userData={i,k,hd,ey:eg,arms,tg,mood:'',mt:0,ph:i*1.37,bat:i==18,pop:1};return g};
/* ---------- скриня ---------- */
const W1='#9a6230',W2='#7c4a20',Y='#f0b83a';
const makeChest=()=>{const g=new T3.Group,b=new Box,l=new Box,o=new Box;for(let i=0;i<4;i++)b.b(0,i*2,0,14,2,10,i%2?W1:W2);b.m(5.6,0,0,1.6,8.2,10.4,Y);b.b(0,7.4,0,14.300,.9,10.300,Y);b.b(0,8.05,0,12,.3,8,'#2a1408');
l.b(0,0,5,14,3,10,W1).b(0,3,5,14,1.6,7.6,W2).m(5.6,0,5,1.6,4.900,10.4,Y).b(0,-1.6,10.2,2.600,3.4,.8,Y).b(0,-.9,10.7,.9,1.2,.3,'#2a1408');
rs=5;for(let i=0;i<60;i++){const x=rr(-5,5),z=rr(-3.2,3.2),q=1-Math.hypot(x/6,z/4);o.b(x,8+q*2.4*R(),z,1.500,.7,1.500,i%4?'#ffcf48':'#ffe68a')}for(const[c,x,z]of[['#f0385c',-2.6,1.4],['#26b878',2.400,1.8],['#4a8aff',.2,-.4],['#d8a0ff',3.6,-1]])o.b(x,9.8,z,1.8,1.8,1.8,c,.4,.4);
const L=new T3.Group;L.add(l.mesh());L.position.set(0,8.2*PX,-5*PX);g.add(b.mesh(),L,o.mesh(BM));const gl=glow('#ffd45a',2.6);gl.position.y=1;gl.material.opacity=0;g.add(gl);g.userData={L,gl,open:0,to:0};return g};
let glowT;const glow=(c,s)=>{const q=new T3.Sprite(new T3.SpriteMaterial({map:glowT,color:c,transparent:true,depthWrite:false,blending:T3.AdditiveBlending,fog:false}));q.scale.setScalar(s);return q};
/* ---------- світ ---------- */
let scene,cam,ren,sunL,hemi,sky,mount,water,an=[],ch=[],heroes=[],bigC,guide,ring,birds=[],flies=[],clouds=[],leaves,fire,ok=false,size=[844,400,1];const U={t:{value:0}};
const FX=zx(3)+27;
const P=i=>{const x=((i/5|0)*6+i%5)*D;return[x,0,zc(x)]};
const init=canvas=>{ren=new T3.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});ren.shadowMap.enabled=true;ren.shadowMap.type=T3.PCFShadowMap;
scene=new T3.Scene;scene.fog=new T3.FogExp2('#b9e2ff',.008);cam=new T3.PerspectiveCamera(40,2,.3,420);
hemi=new T3.HemisphereLight('#fff','#555',1);sunL=new T3.DirectionalLight('#fff',3);sunL.castShadow=true;sunL.shadow.mapSize.set(1536,1536);Object.assign(sunL.shadow.camera,{left:-28,right:28,top:24,bottom:-18,near:1,far:120});sunL.shadow.bias=-.0008;sunL.shadow.normalBias=.04;scene.add(hemi,sunL,sunL.target);
textures();const tx=atlasTex(),WM=new T3.MeshLambertMaterial({map:tx,vertexColors:true}),PM=new T3.MeshLambertMaterial({map:tx,vertexColors:true,alphaTest:.5,side:T3.DoubleSide});
WM.onBeforeCompile=clip;PM.onBeforeCompile=s=>{clip(s);s.uniforms.uT=U.t;s.vertexShader='uniform float uT;attribute float sw;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=sw*sin(uT*1.6+position.x*.5+position.z*.3)*.09;');s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};
/* хутро: дрібне піксельне зерно */
{const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d');rs=21;each((x,y)=>{const v=pick([226,236,246,255]);g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,y,1,1)});const t=new T3.CanvasTexture(c);t.wrapS=t.wrapT=T3.RepeatWrapping;t.colorSpace=T3.SRGBColorSpace;t.magFilter=T3.NearestFilter;AM=new T3.MeshLambertMaterial({map:t,vertexColors:true});BM=new T3.MeshBasicMaterial({vertexColors:true,fog:false})}
{const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d');each((x,y)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));g.fillStyle=`rgba(255,255,255,${Math.pow(1-d/8,1.6)*.8})`;g.fillRect(x,y,1,1)});glowT=new T3.CanvasTexture(c);glowT.magFilter=T3.NearestFilter}
/* небо: смуги кольору, квадратне сонце, квадратні зорі */
const su={top:{value:C('#fff')},hor:{value:C('#fff')},dir:{value:V3()},star:{value:0},t:U.t};
sky=new T3.Mesh(new T3.SphereGeometry(300,24,16),new T3.ShaderMaterial({uniforms:su,side:T3.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform vec3 top,hor,dir;uniform float star,t;varying vec3 d;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);y=floor(y*34.)/34.;vec3 c=mix(hor,top,smoothstep(.02,.62,y));
if(star>0.){vec2 g=v.xy/(abs(v.z)+.25)*40.;vec2 i=floor(g),f=abs(fract(g)-.5);float r=h(i);c+=star*step(.93,r)*step(max(f.x,f.y),.16)*(.55+.45*sin(t*2.+r*90.))*smoothstep(.05,.25,v.y);}
vec3 a=normalize(cross(vec3(0.,1.,0.),dir)),b=cross(dir,a);vec2 q=vec2(dot(v,a),dot(v,b));if(dot(v,dir)>0.){float m=max(abs(q.x),abs(q.y));c=mix(c,mix(vec3(1.,.95,.62),vec3(.8,.85,1.),star),step(m,.115)*.35);c=mix(c,mix(vec3(1.,1.,.86),vec3(.93,.95,1.),star),step(m,.075));vec2 k=floor((q+.075)/.025);if(star>.5&&m<.075&&(k==vec2(1.,3.)||k==vec2(4.,1.)||k==vec2(3.,4.)||k==vec2(1.,1.)))c*=.86;}
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));sky.renderOrder=-2;scene.add(sky);
/* земля й ліс шматками по 24 блоки */
grow();for(let x=0;x<NX;x+=24){const m=new T3.Mesh(geom(mesh(at,x,x+24,NY,NZ,1,X0,Y0,Z0)),WM);m.castShadow=m.receiveShadow=true;scene.add(m)}
for(let q=0;q<12;q++){const o=mk();for(const[x,y,z,t,s]of plants){if(Math.floor((x-X0)/24)!=q)continue;for(const a of[Math.PI/4,-Math.PI/4]){const c=Math.cos(a)*.5*s,e=Math.sin(a)*.5*s;quad(o,[[x-c,y,z-e],[x+c,y,z+e],[x+c,y+s,z+e],[x-c,y+s,z-e]],[0,1,0],TI[t],[1],1)}}if(!o.p.length)continue;const m=new T3.Mesh(geom(o),PM);m.receiveShadow=true;scene.add(m)}
/* гори з великих блоків */
{const S=4,nx=108,ny=17,nz=22,h=(x,z)=>{const e=ss(20,8,z);const r=1-Math.abs(F(x*.085+40,z*.1+3,3)*2-1);return Math.round(1+e*(1+Math.pow(r,2)*9.500))},hh=[];for(let z=0;z<nz;z++)for(let x=0;x<nx;x++)hh.push(h(x,z));
const G=(x,y,z)=>{if(x<0||z<0||y<0||x>=nx||z>=nz)return 0;const q=hh[z*nx+x];return y>=q?0:y>5&&y==q-1||y>6?B.snowy:y<3?B.l5:B.stone};const m=new T3.MeshLambertMaterial({map:tx,vertexColors:true,fog:false});const hz={value:C('#fff')};m.onBeforeCompile=s=>{clip(s);s.uniforms.hz=hz;s.fragmentShader='uniform vec3 hz;\n'+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,hz,.42);\n#include <opaque_fragment>')};mount=new T3.Mesh(geom(mesh(G,0,nx,ny,nz,S,-130,-6,-60-nz*S)),m);mount.hz=hz;scene.add(mount)}
/* вода великими пікселями */
water=new T3.Mesh(new T3.PlaneGeometry(66,42),new T3.ShaderMaterial({transparent:true,uniforms:{t:U.t,hor:su.hor,fogC:{value:C('#fff')}},vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:`uniform float t;uniform vec3 hor,fogC;varying vec3 w;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 p=floor(w.xz*4.)/4.;float q=floor(t*4.)/4.;float a=n(p*vec2(.5,1.3)+vec2(q*.5,q*.15))*.6+n(p*vec2(1.2,3.)-vec2(q*.4,0.))*.4;a=floor(a*6.)/6.;vec3 c=mix(vec3(.05,.24,.62),vec3(.16,.48,.86),a);c=mix(c,vec3(.75,.92,1.),step(.8,a));float d=length(cameraPosition-w);c=mix(fogC,c,exp(-d*d*.00006));gl_FragColor=vec4(c,.9);
#include <colorspace_fragment>
}`}));water.rotation.x=-Math.PI/2;water.position.set(61,-.22,-30);scene.add(water);
/* хмари */
rs=33;const cm=new T3.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.86,fog:false});clouds.mat=cm;for(let i=0;i<13;i++){const g=new T3.Group;for(let k=0;k<3+(R()*3|0);k++){const m=new T3.Mesh(vox3,cm);m.scale.set((2+(R()*4|0))*3,3,(1+(R()*3|0))*3);m.position.set(((R()*6|0)-3)*3,k%2?0:0,((R()*3|0)-1)*3+k*.02);g.add(m)}g.userData={o:i*17+rr(-4,4),y:rr(24,40),z:rr(-88,-52),v:rr(.5,.9)};clouds.push(g);scene.add(g)}
/* квадратні іскри в повітрі */
const pts=(n,f,vs,fs,add)=>{const g=new T3.BufferGeometry,a=[],c=[];for(let i=0;i<n;i++){const[x,y,z,q]=f(i);a.push(x,y,z);const k=C(q);c.push(k.r,k.g,k.b)}g.setAttribute('position',new T3.Float32BufferAttribute(a,3));g.setAttribute('color',new T3.Float32BufferAttribute(c,3));const p=new T3.Points(g,new T3.ShaderMaterial({uniforms:{t:U.t,k:{value:1}},vertexColors:true,transparent:true,depthWrite:false,blending:add?T3.AdditiveBlending:T3.NormalBlending,vertexShader:`uniform float t,k;varying vec3 c;varying float a;void main(){c=color;vec3 p=position;float i=p.x*7.3+p.z*3.1;${vs}vec4 m=viewMatrix*vec4(p,1.);gl_PointSize=s*k/-m.z;gl_Position=projectionMatrix*m;}`,fragmentShader:`varying vec3 c;varying float a;void main(){vec2 u=abs(gl_PointCoord-.5);${fs}\n#include <colorspace_fragment>\n}`}));p.frustumCulled=false;scene.add(p);return p};
fire=pts(150,()=>[rr(zx(3)-28,zx(3)+44),rr(.6,4.6),rr(-9,11),'#ffe05a'],'p+=vec3(sin(t*.6+i),sin(t*.9+i*2.)*.5,cos(t*.5+i))*1.1;a=max(0.,sin(t*1.7+i));float s=190.;','float m=max(u.x,u.y);gl_FragColor=vec4(c,a*(m<.17?1.:.22));',1);
leaves=pts(240,i=>{const x=i<190?rr(zx(2)-26,zx(2)+26):rr(zx(1)-22,zx(1)+22);return[x,rr(0,9),rr(-9,11),i<190?['#e27a22','#cf4522','#f5cb52','#a8480f'][i%4]:'#a2d05a']},'p.y=mod(p.y-t*(.55+fract(i)*.5),9.);p.x+=sin(t*1.1+i)*.9;p.z+=cos(t*.8+i)*.5;a=smoothstep(0.,.5,p.y);float s=95.;','gl_FragColor=vec4(c,a);');
for(let i=0;i<8;i++){const g=new T3.Group,c=['#2f3a48','#c84a3a','#3a78c8'][i%3],b=new Box().b(0,-1.5,0,2.6,3,6,c).b(0,-.5,4,2.4,2.6,2.6,c).b(0,0,5.8,1,.9,1.6,'#f0a02c'),w=s=>new Box().b(s*3.2,0,0,6,.7,3.4,c).mesh(),a=w(-1),d=w(1);g.add(b.mesh(),a,d);g.userData={a,b:d,ph:rr(0,9),y:rr(9,14),z:rr(-24,-12),v:rr(2.4,3.6)};g.scale.setScalar(1.25);birds.push(g);scene.add(g)}
for(let i=0;i<10;i++){const c=['#ff9a2e','#5aa8ff','#ffe15a','#ff7aa8'][i%4],g=new T3.Group,w=s=>new Box().b(s*1.7,0,-.8,3,.4,2.800,c).b(s*1.3,0,1.6,2.2,.4,2,'#fff6e0').mesh(BM),a=w(-1),d=w(1);g.add(a,d,new Box().b(0,-.2,0,.6,.7,4.6,'#2a2420').mesh());g.userData={a,b:d,ph:rr(0,50)};flies.push(g);scene.add(g)}
for(const l of lamps){const s=glow('#ffb84a',5);s.position.set(...l);s.material.opacity=.55;scene.add(s)}
/* провідник: золотий кубик; під звірятком квадратна рамка */
guide=new T3.Group;guide.c=new Box().b(0,-2.5,0,5,5,5,'#ffd23e').b(0,-1.5,0,5.300,3,3,'#fff0a0').b(0,-1.500,0,3,3,5.300,'#fff0a0').mesh(BM);guide.add(guide.c,glow('#ffe06a',2.2));scene.add(guide);
ring=new T3.Mesh(new T3.RingGeometry(1.75,2.08,4,1,Math.PI/4),new T3.MeshBasicMaterial({color:'#ffd23e',transparent:true,opacity:.8,depthWrite:false,fog:false}));ring.rotation.x=-Math.PI/2;scene.add(ring);
for(let i=0;i<20;i++){const c=makeChest(),[x,y,z]=P(i);c.position.set(x+2,0,z+.1);c.rotation.y=-.3;c.scale.setScalar(1.02);scene.add(c);ch.push(c)}
bigC=makeChest();bigC.scale.setScalar(2.6);bigC.position.set(FX,H(FX,-1),-1);bigC.visible=false;scene.add(bigC);
Object.assign(cur.p,pose('home').p);Object.assign(cur.l,pose('home').l);ok=true};
const animal=i=>{if(an[i])return an[i];const g=makeAnimal(i);scene.add(g);g.visible=false;return an[i]=g};
/* ---------- камера ---------- */
const cur={p:V3(0,4,20),l:V3(0,1,0)};let V={n:'home',done:0,stop:0,zone:0},gx=0;
const pose=n=>{const a=size[0]/size[1],tn=Math.tan(20*Math.PI/180);
if(n=='quiz'||n=='win'){const[x,y,z]=P(V.stop),d=n=='win'?9:8.7,o=(n=='win'?.5:.62)*d*tn*a,h=n=='win'?2.7:2.9;return{p:V3(x+o,y+h,z+d),l:V3(x+o,y+h-.2,z)}}
if(n=='final')return{p:V3(FX,6.6,17.5),l:V3(FX,2,-2)};
if(n=='home'){const x=-15;return{p:V3(x-2.5,3.3,zc(x)+11.5),l:V3(x-2.2,2.85,0)}}
const x=zx(V.zone),d=21.6/(tn*a);return{p:V3(x,6.6+d*.05,d+1),l:V3(x,2.6,-1)}};
const view=(n,o={})=>{const was=V;V={...V,...o,n:n=='chest'?V.n:n};if(!ok||n=='chest')return;
if(!heroes.length)for(const[i,x,z]of[[5,-15.6,1.2],[0,-12.6,2.2],[9,-9.6,.8]]){const g=makeAnimal(i);g.position.set(x,H(x,z),z);g.rotation.y=-.14;scene.add(g);heroes.push(g);g.userData.mood='hi'}
const fin=n=='final';for(let i=0;i<20;i++){const vis=fin||i<=V.done&&Math.abs((i/5|0)-V.zone)<2||i==V.stop&&(n=='quiz'||n=='win');if(!vis){if(an[i])an[i].visible=false;continue}const g=animal(i),q=P(i);if(!g.visible){g.visible=true;g.userData.pop=n=='map'&&i==V.done&&was.n!='home'?0:1}
if(fin){const row=i%2,a=(i-9.5)/9.5*1.25,r=row?7.6:5.8,x=FX+Math.sin(a)*r*1.5,z=-1-Math.cos(a)*r*.62+(row?-1:0)+Math.abs(Math.sin(a))*4;g.position.set(x,0,z);g.rotation.y=-Math.sin(a)*.5;g.userData.mood='party'}else{g.position.set(...q);g.rotation.y=n=='quiz'||n=='win'?(i==V.stop?.38:0):0;if(g.userData.mood=='party'||n=='map')g.userData.mood=''}}
ch.forEach((c,i)=>{c.userData.to=i<V.done||n=='win'&&i==V.stop?1:0;c.visible=Math.abs(i/5-V.zone-.4)<1.7});bigC.visible=V.zone>2||fin;bigC.userData.to=fin?1:0;
if(n=='quiz'&&was.n!='quiz')mood('hi');if(n=='win')mood('joy')};
const mood=m=>{const g=an[V.stop];if(g){g.userData.mood=m;g.userData.mt=0}};
const tmp=V3(),pj=(x,y,z)=>{tmp.set(x,y,z).project(cam);return[(tmp.x+1)/2*size[0],(1-tmp.y)/2*size[1]]};
const pose1=(g,dt,t)=>{const u=g.userData,m=u.mood;u.z??=1;u.z+=((V.n=='map'?1.28:1)-u.z)*Math.min(1,dt*4);const q=t+u.ph;u.mt+=dt;u.pop=Math.min(1,u.pop+dt*1.8);const e=u.pop<1?1+Math.sin(u.pop*9)*(1-u.pop)*.35:1;let y=0,hz=Math.sin(q*.9)*.04,hy=Math.sin(q*.53)*.2,hx=Math.sin(q*1.1)*.03,L=.08+Math.sin(q*1.6)*.04,Rr=L;
const joy=m=='joy'&&u.mt<2.4||m=='party';if(joy){y=Math.abs(Math.sin((m=='party'?q:u.mt)*5))*.6;L=Rr=2.6+Math.sin(q*14)*.25;hx=-.12}
if(m=='oops'&&u.mt<1.1){hy=Math.sin(u.mt*15)*.42*(1.1-u.mt);hx=.12}if(m=='hi'&&u.mt<3.2){Rr=2.5+Math.sin(q*9)*.35;hz=.1}
if(u.bat){L=L>1?1:.05+Math.sin(q*3)*.16;Rr=Rr>1?.9+Math.sin(q*9)*.3:L;y+=.25+Math.sin(q*3)*.1}
g.position.y=H(g.position.x,g.position.z)+y;g.scale.setScalar(Math.max(.001,u.k*u.z*u.pop*e));u.hd.rotation.set(hx,hy,hz);const f=1-Math.exp(-dt*14);u.arms[0].rotation.z+=(-L-u.arms[0].rotation.z)*f;u.arms[1].rotation.z+=(Rr-u.arms[1].rotation.z)*f;u.tg.rotation.y=Math.sin(q*2.6)*.22;u.ey.scale.y=(q*.27)%1>.965?.12:1};
let slow=0,frames=0,lvl=0;
const resize=(w,h,s)=>{size=[w,h,s];if(!ok)return;cam.aspect=w/h;cam.updateProjectionMatrix();const pr=Math.min([2,1.5,1.15,.9][lvl],window.devicePixelRatio||1);ren.setPixelRatio(1);ren.setSize(Math.round(w*s*pr),Math.round(h*s*pr),false);for(const p of[fire,leaves])p.material.uniforms.k.value=h*s*pr/400*1.37};
const update=(dt,t,raw)=>{if(!ok)return;U.t.value=t;
/* якщо телефон не встигає, зменшуємо роздільність, потім тіні */
if(raw<250){frames++;slow+=raw;if(frames>=50){const a=slow/frames;frames=slow=0;if(a>36&&lvl<3){lvl++;resize(...size);if(lvl==3){ren.shadowMap.autoUpdate=false}}}}
const q=pose(V.n),far=cur.p.distanceTo(q.p),k=1-Math.exp(-dt*(far>25?1.9:2.8));cur.p.lerp(q.p,k);cur.l.lerp(q.l,k);const sw=V.n=='win'?1.1:V.n=='final'?2.2:V.n=='home'?.45:.35;cam.position.copy(cur.p);cam.position.x+=Math.sin(t*.28)*sw;cam.position.y+=Math.sin(t*.4)*.1;const gy=H(cam.position.x,cam.position.z)+1.2;if(cam.position.y<gy)cam.position.y=gy;cam.lookAt(cur.l);cam.updateMatrixWorld();
const[a,b,m]=blend(cur.l.x),s=sky.material.uniforms,mx=(c,k)=>c.copy(a[k]).lerp(b[k],m),n=k=>lerp(a[k],b[k],m);mx(s.top.value,'top');mx(s.hor.value,'hor');s.star.value=n('star');s.dir.value.set(.36-.62*n('star'),.36,-.9).normalize();sky.position.copy(cam.position);mx(scene.fog.color,'fog');mount.hz.value.copy(s.hor.value).lerp(s.top.value,.25);water.material.uniforms.fogC.value.copy(scene.fog.color);scene.fog.density=n('fd')*(V.n=='map'?.8:1);mx(hemi.color,'hs');mx(hemi.groundColor,'hg');hemi.intensity=n('hi');mx(sunL.color,'sun');sunL.intensity=n('si');clouds.mat.color.set('#fff').lerp(s.hor.value,.12+n('star')*.7);clouds.mat.opacity=.88-n('star')*.45;
const fx=V.n=='quiz'||V.n=='win'?P(V.stop)[0]+2:cur.l.x;sunL.target.position.set(Math.round(fx*4)/4,0,-2);sunL.position.copy(sunL.target.position).addScaledVector(tmp.copy(a.dir).lerp(b.dir,m).normalize(),50);
const cx=cur.l.x;for(const g of an)if(g&&g.visible)pose1(g,dt,t);for(const g of heroes){g.visible=cx<14;if(g.visible){if(g.userData.mt>9)g.userData.mt=0;pose1(g,dt,t)}}
for(const c of[...ch,bigC]){const u=c.userData;u.open+=(u.to-u.open)*(1-Math.exp(-dt*3.2));u.L.rotation.x=-u.open*1.75;u.gl.material.opacity=u.open*(c==bigC?.7:V.n=='win'?.75:.2)*(.85+.15*Math.sin(t*3))}
for(const g of clouds){const u=g.userData;g.position.set(((u.o+t*u.v-cx*.6)%221+221)%221-110+cx,u.y,u.z)}
birds.forEach(g=>{const u=g.userData,x=((t*u.v+u.ph*30)%90)-45+cx;g.position.set(x,u.y+Math.sin(t*.6+u.ph)*.8,u.z);g.rotation.y=Math.PI/2;const f=Math.sin(t*9+u.ph)*(Math.sin(t*.5+u.ph)>-.35?.65:.1);u.a.rotation.z=-f;u.b.rotation.z=f});
flies.forEach((g,i)=>{const u=g.userData,q=t*.35+u.ph,x=cx+Math.sin(q*.7+i)*11+Math.sin(q*2.1)*1.5,z=2+Math.cos(q*.9+i*2)*6;g.visible=zoneF(cx)<1.8;g.position.set(x,Math.max(0,H(x,z))+1.3+Math.sin(q*3)*.5,z);g.rotation.y=q*2;const f=Math.abs(Math.sin(t*10+i))*1.1;u.a.rotation.z=-f;u.b.rotation.z=f});
const on=V.n=='map'&&V.done<20&&(V.done/5|0)==V.zone;ring.visible=guide.visible=on;if(on){const[x,y,z]=P(V.done);if(Math.abs(gx-x)>D*1.6)gx=x-D;gx+=(x-gx)*(1-Math.exp(-dt*1.4));const o=Math.abs(gx-x)<.6;guide.position.set(gx,(o?4.6:1.4)+Math.sin(t*3)*.22,zc(gx)+.4);guide.c.rotation.y=t*1.8;ring.position.set(x,.06,z);ring.scale.setScalar(1+Math.sin(t*3.4)*.07);ring.material.opacity=.6+.3*Math.sin(t*3.4)}
ren.render(scene,cam)};
const label=i=>{const[x,y,z]=P(i);return pj(x,y,z+.9)},settle=()=>{const q=pose(V.n);cur.p.copy(q.p);cur.l.copy(q.l)};
return{init,update,view,mood,label,resize,settle,get ok(){return ok},get lvl(){return lvl},get info(){return ren.info.render},warm:i=>ok&&animal(i)}})();
