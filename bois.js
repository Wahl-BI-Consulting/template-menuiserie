// Le bois : un tracé de rayons progressif (WebGL 2) sur des pièces droites ou en queue d'aronde.
// La texture est calculée dans la masse : cernes, fil et pores se suivent de la face au bois de bout.
export const ESSENCES = {
  chene: { nom: "Chêne", rho: 700 }, noyer: { nom: "Noyer", rho: 640 }, frene: { nom: "Frêne", rho: 690 }, cerisier: { nom: "Cerisier", rho: 600 }, erable: { nom: "Érable", rho: 660 },
};
const CLES = Object.keys(ESSENCES);

const FS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform sampler2D D,G;uniform int N,K,F;uniform vec4 fig;uniform vec2 res,dec;uniform vec3 O,bmin,bmax,Ld,fond;uniform mat3 B;uniform float foc,sol,mur,px;out vec4 o;
uint hu(uvec3 v){v*=uvec3(1597334677u,3812015801u,2798796415u);uint x=v.x^v.y^v.z;x^=x>>15;x*=2246822519u;x^=x>>13;return x;}
float H(vec3 p){return float(hu(uvec3(ivec3(floor(p)))))/4294967295.;}
float h1(float x){return H(vec3(x*13.,7.,3.));}
float br(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);
 return mix(mix(mix(H(i),H(i+e.yxx),f.x),mix(H(i+e.xyx),H(i+e.yyx),f.x),f.y),mix(mix(H(i+e.xxy),H(i+e.yxy),f.x),mix(H(i+e.xyy),H(i+e.yyy),f.x),f.y),f.z);}
// Par essence : bois de printemps, bois d'été, (largeur du cerne en cm, contraste, densité des pores, taille des pores), (ondes, rayons, pores groupés)
const vec3 CA[5]=vec3[5](vec3(.775,.635,.465),vec3(.47,.325,.225),vec3(.885,.775,.60),vec3(.645,.465,.335),vec3(.915,.825,.675));
const vec3 CB[5]=vec3[5](vec3(.56,.41,.265),vec3(.235,.145,.095),vec3(.665,.50,.33),vec3(.47,.305,.205),vec3(.80,.655,.475));
const vec4 CP[5]=vec4[5](vec4(.30,.85,.60,.0115),vec4(.42,.9,.30,.010),vec4(.34,.95,.5,.011),vec4(.30,.6,.10,.007),vec4(.36,.5,.05,.006));
const vec3 CQ[5]=vec3[5](vec3(0.,1.,1.),vec3(.25,.25,.35),vec3(.12,.2,1.),vec3(.2,.35,0.),vec3(1.,.4,0.));
vec3 bois(vec3 p,int ax,int lx,float lam,float sd,int es,float bout,out float creux){
 float a=p[ax],w=p[lx],e=p[3-ax-lx],colle=0.;
 if(lam>0.){float q=w/lam+h1(sd)*.8,l=floor(q);colle=smoothstep(.02+px,.0,min(q-l,1.-q+l)*lam);w=(q-l-.5)*lam;sd+=l*17.;}
 a+=h1(sd+1.)*260.;if(h1(sd+2.)>.5)e=-e;
 float lar=lam>0.?lam:11.;vec2 c=vec2((h1(sd+3.)-.5)*lar*1.1,-(2.5+9.*h1(sd+4.)));c.y+=sin(a*.021+sd)*2.2+sin(a*.009+sd*2.)*3.;
 float m1=br(vec3(a*.03,w*.16,e*.16)+sd)-.5,m2=br(vec3(a*.11,w*.6,e*.6)+sd*1.7)-.5;
 vec2 s=vec2(w,e)-c;float r=length(s)+m1*2.6+m2*.42;vec4 k=CP[es];vec3 z=CQ[es];
 float R=r/k.x;R+=.9*sin(R*.31+sd)+.35*sin(R*1.13);float id=floor(R),f=R-id,v=H(vec3(id,sd,5.));
 float net=clamp(1.3-px*2.2/k.x,0.,1.);
 float ete=smoothstep(.25,.93,f)*(1.-smoothstep(.95,1.,f));ete=mix(.42,ete,net)*k.y*(.55+.75*v);
 vec3 t=mix(CA[es],CB[es],clamp(ete,0.,1.));
 t*=1.+.16*(br(vec3(a*.012,w*.09,e*.09)+sd*2.)-.5)+.10*m1+.06*(h1(sd+9.)-.5);
 // fil : fibres longues, puis fibres fines tant que le pixel les distingue
 float f1=br(vec3(a*.22,w*9.,e*9.)+sd)-.5,f2=br(vec3(a*.7,w*34.,e*34.)+sd)-.5;
 t*=1.+f1*.17*clamp(1.4-px*9.,0.,1.)+f2*.16*clamp(1.4-px*30.,0.,1.);
 t*=1.+z.x*.05*clamp(1.2-px*2.4,.25,1.)*smoothstep(.35,.75,br(vec3(a*.03,w*.07,sd)))*sin(a*1.7+5.*br(vec3(a*.12,w*.35,e*.2)+sd))*(1.-bout);
 float th=atan(s.x,s.y+.001),ra=br(vec3(th*r*7.,a*.4,sd+r*.35));
 t*=1.+z.y*.20*smoothstep(.62,.9,ra)*bout;
 // pores : fins tubes dans le sens du fil, serrés dans le bois de printemps du chêne et du frêne
 creux=0.;float g=k.w*3.1;
 if(px<g*2.2){for(int j=0;j<2;j++){vec2 u=vec2(w,e)+vec2(m2,-m1)*.35+float(j)*g*.47;vec2 q=floor(u/g);float hh=H(vec3(q,sd+float(j)*31.)),seg=floor(a/(.7+2.2*hh)+hh*9.);
  float pr=k.z*mix(1.,smoothstep(.42,.05,f)*1.7+.05,z.z);if(H(vec3(q+11.,seg+sd))<pr){vec2 ct=(q+.5+.35*(vec2(hh,H(vec3(q,3.+sd)))-.5))*g;float d=length(u-ct);creux=max(creux,smoothstep(k.w*1.15+px*.5,k.w*.55,d));}}
  creux*=clamp(1.5-px/g*.7,0.,1.);}
 t*=1.-.42*creux;t*=1.-.25*colle;
 t=mix(t,t*vec3(.70,.63,.56)*(1.+.25*(f-.5)*net),bout);
 return pow(t,vec3(2.2));}
vec4 T(int i,int j){return texelFetch(D,ivec2(j,i),0);}
bool coupe(vec3 ro,vec3 rd,int i,float mx,out float tn){
 vec4 c=T(i,0),h=T(i,1);vec3 p=ro-c.xyz;float km=T(i,3).w;vec2 iv=1./rd.xy,a=(-h.xy-p.xy)*iv,b=(h.xy-p.xy)*iv,lo=min(a,b),hi=max(a,b);
 tn=max(lo.x,lo.y);float tf=min(hi.x,hi.y);
 float d1=rd.z-c.w*rd.x,n1=h.z+c.w*p.x-p.z,d2=-rd.z-km*rd.x,n2=h.z+km*p.x+p.z;
 if(d1>0.)tf=min(tf,n1/d1);else if(d1<0.)tn=max(tn,n1/d1);else if(n1<0.)return false;
 if(d2>0.)tf=min(tf,n2/d2);else if(d2<0.)tn=max(tn,n2/d2);else if(n2<0.)return false;
 return tn<tf&&tf>1e-3&&tn<mx&&tn>1e-3;}
bool boite(vec3 ro,vec3 rd){vec3 a=(bmin-ro)/rd,b=(bmax-ro)/rd,l=min(a,b),h=max(a,b);return max(max(l.x,l.y),max(l.z,0.))<min(h.x,min(h.y,h.z));}
// Silhouette découpée de 1,70 m, debout au point fig.xy, dans le plan de direction fig.zw ; elle porte le numéro N
bool perso(vec3 ro,vec3 rd,float mx,out float t){
 if(fig.z==0.)return false;vec2 u=fig.zw,m=vec2(-u.y,u.x);t=dot(m,fig.xy-ro.xz)/dot(m,rd.xz);if(!(t>1e-3&&t<mx))return false;
 vec3 p=ro+rd*t;vec2 s=vec2(dot(p.xz-fig.xy,u)/70.+.5,1.-p.y/170.);return s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.&&textureLod(G,s,0.).r>.5;}
// Les K premières pièces (mur, sol) sont toujours testées, les autres seulement si le rayon passe par la boîte du meuble.
int proche(vec3 ro,vec3 rd,out float t){t=1e9;int k=-1;float q;for(int i=0;i<K;i++)if(coupe(ro,rd,i,t,q)){t=q;k=i;}if(perso(ro,rd,t,q)){t=q;k=N;}if(boite(ro,rd))for(int i=K;i<N;i++)if(coupe(ro,rd,i,t,q)){t=q;k=i;}return k;}
bool cache(vec3 ro,vec3 rd){float q;if(boite(ro,rd))for(int i=K;i<N;i++)if(coupe(ro,rd,i,1e9,q))return true;for(int i=0;i<K;i++)if(coupe(ro,rd,i,1e9,q))return true;return perso(ro,rd,1e9,q);}
vec2 al(int d){uint s=hu(uvec3(uvec2(gl_FragCoord.xy),uint(d)*7u+1u));vec2 r=vec2(float(s&65535u),float(s>>16))/65535.;return fract(r+float(F)*vec2(.7548776662,.5698402910));}
const vec3 CARTE=vec3(.052,.080,.062);
vec3 couleur(int i){if(i>=N)return CARTE;vec4 q=T(i,1);int g=int(q.w+.5);return g>4?pow(T(i,3).xyz,vec3(2.2)):pow(mix(CA[g],CB[g],.4),vec3(2.2));}
const vec3 MM=vec3(1.009,1.007,.989),MS=vec3(1.152,1.147,1.118); // moyenne du ciel vue du mur et du sol : loin de tout objet, le fond garde sa couleur
vec3 ciel(vec3 d){return mix(vec3(.78,.79,.80),vec3(1.12,1.12,1.10),smoothstep(-.4,.9,d.y))+vec3(.25,.23,.19)*max(dot(d,normalize(vec3(-.8,.3,.6))),0.);}
void main(){
 vec2 j=al(0),uv=((gl_FragCoord.xy-.5+j)/res*2.-1.-dec)*vec2(res.x/res.y,1.)/foc;vec3 rd=normalize(B*vec3(uv,-1.));float t;int i=proche(O,rd,t);
 vec2 l=al(1),m=al(2);vec3 L=normalize(Ld+vec3(l.x-.5,(l.y-.5)*.9,(l.x+l.y-1.)*.5)*.42);
 vec3 n,alb,p;float creux=0.,plan=0.,spec=0.;
 float ts=rd.y<0.?(sol-O.y)/rd.y:1e9,tm=rd.z<0.?(mur-O.z)/rd.z:1e9;
 if(i<0||min(ts,tm)<t){t=min(ts,tm);if(t>1e8){o=vec4(fond,1.);return;}p=O+rd*t;n=ts<tm?vec3(0,1,0):vec3(0,0,1);plan=1.;alb=fond;}
 else if(i==N){p=O+rd*t;n=normalize(vec3(-fig.w,0.,fig.z));if(dot(n,rd)>0.)n=-n;alb=CARTE;p+=n*2e-3;}
 else{
  p=O+rd*t;vec4 c=T(i,0),h=T(i,1),w=T(i,2),s=T(i,3);vec3 q=p-c.xyz;int code=int(w.w+.5),ax=code%3,lx=(code/3)%3,jt=code/9;
  float dz=q.z>0.?h.z+c.w*q.x-q.z:h.z+s.w*q.x+q.z;vec3 e=vec3(h.x-abs(q.x),h.y-abs(q.y),dz),sg=sign(q);float kz=q.z>0.?c.w:s.w;
  vec3 nz=normalize(vec3(-kz,0.,sg.z)),nx=vec3(sg.x,0,0),ny=vec3(0,sg.y,0);
  bvec3 lie=bvec3((jt&(sg.x<0.?1:2))!=0,(jt&(sg.y<0.?4:8))!=0,(jt&(sg.z<0.?16:32))!=0);
  int g=int(h.w+.5);float ar=g>4?.05:.07;ar=max(ar,px*.8);
  // face touchée, puis arête adoucie vers la face voisine
  n=e.x<e.y&&e.x<e.z?nx:e.y<e.z?ny:nz;vec3 n0=n;
  if(n0!=nx&&!lie.x)n+=nx*pow(smoothstep(ar,0.,e.x),2.)*.8;if(n0!=ny&&!lie.y)n+=ny*pow(smoothstep(ar,0.,e.y),2.)*.8;if(n0!=nz&&!lie.z)n+=nz*pow(smoothstep(ar,0.,e.z),2.)*.8;n=normalize(n);
  if(g>4)alb=pow(s.xyz,vec3(2.2));
  else{float bout=smoothstep(.5,.9,abs(n0[ax]));alb=bois(p-w.xyz,ax,lx,s.y,s.x,g,bout,creux);alb=mix(alb,vec3(dot(alb,vec3(.3,.55,.15))),s.z)*(1.-.42*s.z);
   if((jt&64)!=0&&bout<.5){float d=min(lie.x?e.x:9.,lie.y?e.y:9.);alb*=1.-.55*smoothstep(.022,.008,abs(d-.03));}}
  vec3 hv=normalize(L-rd);spec=pow(max(dot(n,hv),0.),46.)*.20*(1.-.7*creux)+pow(1.-max(dot(n,-rd),0.),5.)*.12;
  p+=n0*2e-3;
 }
 float nl=max(dot(n,L),0.),vis=nl>0.&&!cache(p+n*3e-3,L)?1.:0.;
 float ph=6.2831853*m.x,rr=sqrt(m.y);vec3 u=normalize(abs(n.y)>.9?cross(n,vec3(1,0,0)):cross(n,vec3(0,1,0))),b2=cross(n,u),d=normalize(u*cos(ph)*rr+b2*sin(ph)*rr+n*sqrt(max(0.,1.-m.y)));
 float tb;int kb=proche(p+n*3e-3,d,tb);vec3 am=kb<0?ciel(d):couleur(kb)*.42;
 if(plan>.5){float ref=max(dot(n,normalize(Ld)),.001);vec3 q=(nl/ref*vis*.44+am/(n.y>.5?MS:MM)*.56);o=vec4(fond*clamp(q,0.,1.02),1.);return;}
 vec3 c=alb*(vec3(1.95,1.86,1.72)*nl*vis+am*.60)+spec*(vis*nl*vec3(1.1,1.06,1.)+.12);
 c=mix(c,1.-exp(-c*1.35),smoothstep(.35,1.1,max(c.r,max(c.g,c.b))));o=vec4(c,0.);}`;
const VS = `#version 300 es
in vec2 q;void main(){gl_Position=vec4(q,0.,1.);}`;
const FA = `#version 300 es
precision highp float;uniform sampler2D S;uniform float n;uniform vec3 fond;out vec4 o;void main(){vec4 s=texelFetch(S,ivec2(gl_FragCoord.xy),0)/n;vec3 c=s.rgb;
 // pendant un geste, l'ombre du mur est lissée entre pixels de fond
 if(s.a>.999&&n<48.){float R=16.*(1.-n/48.),w=1.;for(int i=1;i<26;i++){float g=float(i),r=sqrt(g/26.)*R;vec4 q=texelFetch(S,ivec2(gl_FragCoord.xy+r*vec2(cos(g*2.4),sin(g*2.4))),0)/n;if(q.a>.999){c+=q.rgb;w+=1.;}}c/=w;}
 // l'alpha dit la part de mur ou de sol : une ombre très légère s'efface, le fond rejoint celui de la page
 vec3 q=c/fond;c=mix(c,fond*min(vec3(1.),q+.075*smoothstep(.55,.95,q.g)),step(.999,s.a));c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));o=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)/255.,1.);}`;

/* ---------- Pièces : (min, max) en centimètres, fil et largeur selon x, y ou z ---------- */
const AXE = { x: 0, y: 1, z: 2 };
export const LIE = { gauche: 1, droite: 2, bas: 4, haut: 8, arriere: 16, avant: 32, trait: 64 };
/** opt : essence ou couleur [r,v,b], fil, large, lam (largeur des lames collées), graine, gris (bois grisé, de 0 à 1), pente [+z, −z], lie, origine */
export function bloc(a, b, opt = {}) { // dehors : mur ou sol, hors de la boîte du meuble
  const c = a.map((x, i) => (x + b[i]) / 2), h = a.map((x, i) => (b[i] - x) / 2), g = opt.couleur ? 9 : CLES.indexOf(opt.essence), [kp, km] = opt.pente || [0, 0];
  // Sans origine imposée, le cœur de l'arbre passe sous le milieu de la planche : chaque pièce montre un vrai dessin de débit sur dosse.
  const fil = AXE[opt.fil || "x"], org = opt.origine || c.map((x, i) => (i === fil ? a[i] : x)), code = fil + 3 * AXE[opt.large || "z"] + 9 * (opt.lie || 0), v = opt.couleur || [opt.graine || 1, opt.lam || 0, opt.gris || 0];
  return { min: a, max: b, dehors: !!opt.dehors, d: [...c, kp, ...h, g, ...org, code, ...v, km] };
}

const TEINTES = { chene: [176, 138, 96], noyer: [98, 64, 44], frene: [212, 184, 146], cerisier: [184, 126, 90], erable: [222, 198, 160] };
/** Ordre de peinture : une pièce passe après toutes celles qu'elle peut cacher, vu de l'œil. Les pièces ne se recoupent pas. */
function ordre(blocs, oeil, ecran) {
  const cadre = new Map(blocs.map((b) => { const q = Array.from({ length: 8 }, (_, i) => ecran([0, 1, 2].map((k) => (i >> k & 1 ? b.max : b.min)[k]))), [x, y] = [0, 1].map((k) => q.map((z) => z[k])); return [b, [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)]]; }));
  const touche = (p, q) => p[0] < q[1] && q[0] < p[1] && p[2] < q[3] && q[2] < p[3];
  const cache = (a, b) => touche(cadre.get(a), cadre.get(b)) && ![0, 1, 2].some((k) => (a.max[k] <= b.min[k] + 0.4 && oeil[k] >= a.max[k]) || (a.min[k] >= b.max[k] - 0.4 && oeil[k] <= a.min[k])), fait = new Set(), out = [];
  const peindre = (a) => { if (fait.has(a)) return; fait.add(a); for (const b of blocs) if (b !== a && !fait.has(b) && cache(a, b)) peindre(b); out.push(a); };
  blocs.forEach(peindre); return out;
}
/** Facettes visibles d'une scène, de l'arrière vers l'avant : [points, couleur]. Sert de repli sans WebGL. */
export function facettes(blocs, oeil, ecran) {
  const F = [[[0, 3, 7, 4], [-1, 0, 0], 0.86], [[1, 2, 6, 5], [1, 0, 0], 0.55], [[3, 2, 6, 7], [0, 1, 0], 1.08], [[4, 5, 6, 7], [0, 0, 1], 0.72]], out = [];
  for (const b of ordre(blocs, oeil, ecran)) {
    const [cx, cy, cz, kp, hx, hy, hz, g, , , , , r, v, bl, km] = b.d, s = Array.from({ length: 8 }, (_, i) => { const x = i % 4 === 1 || i % 4 === 2 ? hx : -hx, y = i % 4 > 1 ? hy : -hy; return [cx + x, cy + y, i > 3 ? cz + hz + kp * x : cz - hz - km * x]; });
    const base = g > 4 ? [r * 255, v * 255, bl * 255] : TEINTES[CLES[g]].map((x) => x * (1 - 0.3 * bl));
    for (const [q, n, l] of F) { const m = [0, 1, 2].map((k) => q.reduce((a, i) => a + s[i][k], 0) / 4), vers = oeil.map((x, k) => x - m[k]); if (vers[0] * n[0] + vers[1] * n[1] + vers[2] * n[2] > 0) out.push([q.map((i) => ecran(s[i])), base.map((c) => Math.round(Math.min(255, c * l)))]); }
  }
  return out;
}
/** Contour d'une personne debout, dans un cadre de 70 × 170 cm. Sert au rendu, au repli et à la feuille d'atelier. */
export const SILHOUETTE = "M35 .5C40.5 .5 43.2 4.6 43 10.5C42.8 16.5 39.5 23.8 35 23.8C30.5 23.8 27.2 16.5 27 10.5C26.8 4.6 29.5 .5 35 .5ZM31 20L39 20L39.3 28.5C41 31 47 32.2 51.5 34C55.5 35.8 57 39.5 57.6 45L60.3 64C60.8 68 60.6 72 60 76L57.6 91C58.2 95 57.4 99.5 55.6 100.6C53.6 101 53 97 53.6 92L54.2 76C54.2 71 53.4 66 52 61.5L50.2 53.5C50.6 62 50 68 50.4 75L51.6 91C51.8 108 49.6 118 49 126C48.6 138 47.4 150 46.6 160L46.9 163.5C49.5 165.5 52.5 167 52.6 169.8L40.6 169.8L40 162C39.8 150 39.4 138 38.8 127L36 98L33.6 127C32.6 139 31.2 150 30.4 161L30.2 169.8L18.4 169.8C18.4 167 21 165 23.6 163.2L23.6 160C22.4 148 21.8 138 21.6 126C20.6 116 18.6 106 18.6 96L18.4 91L19.6 75C20 68 19.4 62 19.8 53.5C19 46 17 38 18.5 34C23 32.2 29 31 30.7 28.5ZM24 34.5C23 44 21.5 50 19.8 54.5L14.6 64.5C14.2 66 14.6 67.2 15.4 68.6L23.5 82.5L20.5 89.5L16.5 86.5L8.6 72.5C6.6 69 6.4 66 7.2 62.5L11.8 45.5C12.8 39.5 14.5 35.6 18.5 34C20.5 33 23 33.6 24 34.5Z";
/** La silhouette se tourne toujours vers la caméra : [x, z, direction x, direction z]. */
const figure = (t) => { if (!t.fig) return [0, 0, 0, 0]; const [x, z] = t.fig, a = t.vue.oeil[0] - x, b = t.vue.oeil[2] - z, q = Math.hypot(a, b); return [x, z, b / q, -a / q]; };
function base(canvas) {
  const t = { canvas, n: 0, vue: null };
  // vue : œil, cible, focale, décalage du centre, sol, mur, lumière, fond
  t.poser = (v) => {
    t.vue = { sol: -1e4, mur: -1e4, lumiere: [-0.62, 0.62, 0.48], dec: [0, 0], fond: [0.905, 0.905, 0.879], ...v }; const s = (a, b) => a.map((x, i) => x - b[i]), u = (a) => { const q = Math.hypot(...a); return a.map((x) => x / q); }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const z = u(s(v.oeil, v.cible)), r = u(x([0, 1, 0], z)); t.B = [...r, ...x(z, r), ...z];
  };
  t.ecran = (p) => { const v = t.vue, d = p.map((x, i) => x - v.oeil[i]), c = [0, 1, 2].map((k) => d[0] * t.B[k * 3] + d[1] * t.B[k * 3 + 1] + d[2] * t.B[k * 3 + 2]), w = canvas.clientWidth, h = canvas.clientHeight; return [((c[0] / -c[2]) * v.focale * (h / w) + v.dec[0] + 1) * 0.5 * w, (1 - (c[1] / -c[2]) * v.focale - v.dec[1]) * 0.5 * h]; };
  return t;
}
/** Bascule une toile en facettes : même scène, même caméra, sans WebGL. */
function simplifier(t) {
  const { canvas } = t, ctx = canvas.getContext("2d");
  t.relancer = () => {
    if (!t.liste || !t.vue || !canvas.clientWidth) return; const q = Math.min(2, devicePixelRatio || 1); canvas.width = canvas.clientWidth * q; canvas.height = canvas.clientHeight * q; ctx.fillStyle = `rgb(${t.vue.fond.map((x) => Math.round(255 * (1.055 * x ** (1 / 2.4) - 0.055)))})`; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.scale(q, q); canvas.style.opacity = 1;
    for (const [p, c] of facettes(t.liste, t.vue.oeil, t.ecran)) { ctx.beginPath(); p.forEach((x, i) => (i ? ctx.lineTo(...x) : ctx.moveTo(...x))); ctx.closePath(); ctx.fillStyle = `rgb(${c})`; ctx.fill(); ctx.lineWidth = 0.6; ctx.strokeStyle = "rgb(33 26 20 / .35)"; ctx.stroke(); }
    if (t.fig) { const [x, z] = t.fig, a = t.ecran([x, 0, z]), k = (a[1] - t.ecran([x, 170, z])[1]) / 170; ctx.translate(a[0] - 35 * k, a[1] - 170 * k); ctx.scale(k, k); ctx.fillStyle = "#3C4A42"; ctx.fill(new Path2D(SILHOUETTE)); }
  };
  t.scene = (b, fig) => { t.liste = b; t.fig = fig; t.relancer(); }; t.cadrer = (v) => { t.poser(v); t.relancer(); }; t.relancer(); return t;
}

/** Atelier de rendu partagé : un seul contexte WebGL, chaque toile reçoit son image par copie. Sans WebGL 2, repli en facettes. */
export function atelierRendu() {
  const cv = document.createElement("canvas"), gl = cv.getContext("webgl2", { antialias: false, alpha: false, preserveDrawingBuffer: true, failIfMajorPerformanceCaveat: true, powerPreference: "high-performance" });
  if (!gl || !(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"))) return { toile: (c) => simplifier(base(c)), quand: (f) => f() };
  const par = gl.getExtension("KHR_parallel_shader_compile"), prog = (f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, "q"); gl.linkProgram(p); return p; };
  const P = prog(FS), A = prog(FA), lieu = new Map(), U = (p, n) => { const k = n + (p === P); if (!lieu.has(k)) lieu.set(k, gl.getUniformLocation(p, n)); return lieu.get(k); };
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const masque = document.createElement("canvas"), mc = masque.getContext("2d"); masque.width = 420; masque.height = 1020; mc.scale(6, 6); mc.fillStyle = "#fff"; mc.fill(new Path2D(SILHOUETTE));
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, masque); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.activeTexture(gl.TEXTURE0);
  const toiles = new Set(); let pret = false, mort = false, boucle = 0; const suite = [];
  const texture = (w, h, i, f, t, d) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, t, d); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return x; };
  const attendre = () => { if (mort) return; if (par && !gl.getProgramParameter(P, par.COMPLETION_STATUS_KHR)) return setTimeout(attendre, 40); if (!gl.getProgramParameter(P, gl.LINK_STATUS) || !gl.getProgramParameter(A, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(P)); return secours(); } pret = true; suite.forEach((f) => f()); lancer(); };
  const secours = () => { mort = true; toiles.forEach(simplifier); if (!pret) suite.forEach((f) => f()); };
  cv.addEventListener("webglcontextlost", secours);
  function toile(canvas, { passes = 72, pixels = 1.1e6 } = {}) {
    const ctx = canvas.getContext("2d", { alpha: false }), t = Object.assign(base(canvas), { passes, visible: false, blocs: 0 });
    canvas.style.opacity = 0; // une toile opaque est noire tant que rien n'y est dessiné
    t.scene = (tout, fig) => { const blocs = [...tout.filter((x) => x.dehors), ...tout.filter((x) => !x.dehors)], dans = tout.filter((x) => !x.dehors); t.liste = blocs; t.fig = fig; t.hors = blocs.length - dans.length; const L = Math.max(1, blocs.length), d = new Float32Array(L * 16); blocs.forEach((x, i) => d.set(x.d, i * 16)); t.blocs = blocs.length; if (t.D) gl.deleteTexture(t.D); t.D = texture(4, L, gl.RGBA32F, gl.RGBA, gl.FLOAT, d); t.min = [0, 1, 2].map((k) => Math.min(...dans.map((x) => x.min[k])) - 0.01); t.max = [0, 1, 2].map((k) => Math.max(...dans.map((x) => x.max[k])) + 0.01); t.n = 0; lancer(); };
    t.cadrer = (v) => { t.poser(v); t.n = 0; lancer(); };
    t.taille = () => { const r = canvas.getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, 2, Math.sqrt(pixels / Math.max(1, r.width * r.height))), w = Math.max(1, Math.round(r.width * q)), h = Math.max(1, Math.round(r.height * q)); if (w === t.w && h === t.h) return; t.w = w; t.h = h; canvas.width = w; canvas.height = h; if (t.S) { gl.deleteTexture(t.S); gl.deleteFramebuffer(t.fb); } t.S = texture(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, null); t.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.S, 0); t.n = 0; };
    t.passer = (combien) => {
      t.taille(); const v = t.vue, dist = Math.hypot(...v.oeil.map((x, i) => x - v.cible[i]));
      gl.viewport(0, 0, t.w, t.h); gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); if (!t.n) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
      gl.useProgram(P); gl.bindTexture(gl.TEXTURE_2D, t.D); gl.uniform1i(U(P, "N"), t.blocs); gl.uniform1i(U(P, "K"), t.hors); gl.uniform1i(U(P, "G"), 1); gl.uniform4fv(U(P, "fig"), figure(t)); gl.uniform2f(U(P, "res"), t.w, t.h); gl.uniform2fv(U(P, "dec"), v.dec); gl.uniform3fv(U(P, "O"), v.oeil); gl.uniform3fv(U(P, "bmin"), t.min); gl.uniform3fv(U(P, "bmax"), t.max); gl.uniform3fv(U(P, "Ld"), v.lumiere); gl.uniform3fv(U(P, "fond"), v.fond); gl.uniformMatrix3fv(U(P, "B"), false, t.B); gl.uniform1f(U(P, "foc"), v.focale); gl.uniform1f(U(P, "sol"), v.sol); gl.uniform1f(U(P, "mur"), v.mur); gl.uniform1f(U(P, "px"), (2 * dist) / (v.focale * t.h));
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (let i = 0; i < combien; i++) { gl.uniform1i(U(P, "F"), t.n++); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); if (cv.width < t.w || cv.height < t.h) { cv.width = Math.max(cv.width, t.w); cv.height = Math.max(cv.height, t.h); }
      gl.viewport(0, 0, t.w, t.h); gl.useProgram(A); gl.bindTexture(gl.TEXTURE_2D, t.S); gl.uniform1f(U(A, "n"), t.n); gl.uniform3fv(U(A, "fond"), v.fond); gl.drawArrays(gl.TRIANGLES, 0, 3); ctx.drawImage(cv, 0, cv.height - t.h, t.w, t.h, 0, 0, t.w, t.h); canvas.style.opacity = 1;
    };
    t.relancer = () => { t.n = 0; lancer(); };
    new IntersectionObserver((e) => { t.visible = e.at(-1).isIntersecting; lancer(); }, { rootMargin: "300px" }).observe(canvas); toiles.add(t); return mort ? simplifier(t) : t;
  }
  // La boucle ne vit que le temps d'affiner les images visibles, puis s'arrête.
  let cout = 16, avant = 0;
  function tour(h) { boucle = 0; if (mort || !pret) return; if (avant) cout += (Math.min(80, h - avant) - cout) * 0.2; const f = [...toiles].filter((t) => t.visible && t.vue && t.D && t.n < t.passes); if (!f.length) { avant = 0; return; } f.sort((a, b) => a.n - b.n); f[0].passer(cout < 20 ? 4 : f[0].n ? 1 : 2); avant = h; boucle = requestAnimationFrame(tour); }
  function lancer() { if (!boucle && pret) boucle = requestAnimationFrame(tour); }
  setTimeout(attendre, 0);
  return { toile, quand: (f) => (pret || mort ? f() : suite.push(f)), toiles };
}
