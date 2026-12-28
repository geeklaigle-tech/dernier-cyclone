// Fluidité : même image, moins de travail. Détail selon la distance, rien derrière la caméra, ombres allégées, réglage automatique.
import * as T from './three.module.min.js';
// ---------- Bruits précalculés : une lecture de texture au lieu de quatre ou huit tirages par point ----------
const N3=64,N2=256,brut=n=>{const d=new Uint8Array(n);let s=20461;for(let i=0;i<n;i++){s=s+0x6d2b79f5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;d[i]=(t^t>>>14)>>>24}return d};
const regle=t=>{t.format=T.RedFormat;t.type=T.UnsignedByteType;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.magFilter=t.minFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t};
export const BRUITS={b3_:{value:regle(new T.Data3DTexture(brut(N3**3),N3,N3,N3))},b2_x:{value:regle(new T.DataTexture(brut(N2*N2),N2,N2))}};
export const GN3='uniform sampler3D b3_;float b3v(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture(b3_,(i+f+.5)/64.).r;}\n',GN2='uniform sampler2D b2_x;float b2v(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture(b2_x,(i+f+.5)/256.).r;}\n';

// ---------- Ombres ----------
{const C=T.ShaderChunk,k='shadowmap_pars_fragment',a='uv -= f * texelSize;';
 // Les quatre coins d'accord : le point est tout entier au soleil ou à l'ombre, inutile de lire les douze autres
 if(C[k].includes(a))C[k]=C[k].replace(a,a+`
			float k0_=texture2DCompare(shadowMap,uv-texelSize,shadowCoord.z)+texture2DCompare(shadowMap,uv+vec2(2.*dx,-dy),shadowCoord.z)+texture2DCompare(shadowMap,uv+vec2(-dx,2.*dy),shadowCoord.z)+texture2DCompare(shadowMap,uv+2.*texelSize,shadowCoord.z)+texture2DCompare(shadowMap,uv+.5*texelSize,shadowCoord.z);
			if(k0_<.5||k0_>4.5)return mix(1.,k0_>2.?1.:0.,shadowIntensity);`)}
// Une face tournée à l'opposé du soleil n'a pas besoin d'ombre, une lampe éteinte ou trop loin pas de calcul. À appeler après lumiere.js
export function lumieres(){const C=T.ShaderChunk,k='lights_fragment_begin';C[k]=C[k].replace('if(directLight.visible&&receiveShadow){vec2 oq','if(directLight.visible&&receiveShadow&&dot(geometryNormal,directLight.direction)>0.){vec2 oq').replace(/(getPointLightInfo\([^;]*;[\s\S]*?)(RE_Direct\([^;]*;)/,'$1if(directLight.color.r+directLight.color.g>1e-4)$2')}

// ---------- Détail ----------
// userData.n = [triangles complets, triangles allégés] : deux listes à la suite dans le même modèle
export function deux(g,I,L){const u=L.length<I.length*.85;const n=g.attributes.position.count,A=u?[...I,...L]:I;g.setIndex(n>65535?new T.Uint32BufferAttribute(A,1):new T.Uint16BufferAttribute(A,1));if(u){g.userData.n=[I.length,L.length];g.setDrawRange(0,I.length)}return g}
const leger=g=>{const n=g.userData.n;if(n)g.setDrawRange(n[0],n[1])},plein=g=>{const n=g.userData.n;if(n)g.setDrawRange(0,n[0])};
{const P=T.Mesh.prototype;P.onBeforeShadow=function(r,o,c,sc,g){if(sc.large||!g.userData.ombreNette)leger(g);if(this.nO!==undefined){this.nM=this.count;this.count=sc.large?this.nL:this.nO}};P.onAfterShadow=function(r,o,c,sc,g){plein(g);if(this.nO!==undefined)this.count=this.nM};
 // Objet seul : version allégée dès que l'écart passe sous un point d'écran (la lunette d'un fusil en tient compte)
 P.onBeforeRender=function(r,s,c,g){const n=g.userData.n;if(!n)return;const e=this.matrixWorld.elements,o=c.matrixWorld.elements,x=e[12]-o[12],y=e[13]-o[13],z=e[14]-o[14],k=c.projectionMatrix.elements[5]*r.domElement.height*.0175;if(x*x+y*y+z*z>k*k)g.setDrawRange(n[0],n[1])};P.onAfterRender=function(r,s,c,g){plein(g)};
 // Un objet caché ne recalcule pas sa position : elle le sera quand il réapparaîtra
 const O=T.Object3D.prototype,u=O.updateMatrixWorld;O.updateMatrixWorld=function(f){if(!this.visible){this.matrixWorldNeedsUpdate=true;return}u.call(this,f)}}
let zoom=1;export const grossir=z=>zoom=z*z;
const VUES=[],BL=new T.Color(1,1,1);
// Une matière partagée entre objets seuls et objets en série se reprépare à chaque passage de l'un à l'autre : les séries ont la leur
const JUM=new Map(),jumeau=m=>{let j=JUM.get(m);if(!j){j=m.clone();j.onBeforeCompile=m.onBeforeCompile;j.customProgramCacheKey=m.customProgramCacheKey;if(m.uniforms)j.uniforms=m.uniforms;JUM.set(m,j)}return j};
// Un genre d'objets : les proches en entier, les lointains allégés, ceux hors champ gardés pour la grande carte d'ombres
export class Vue{
 constructor(scene,{g,gl,m,cap,d,ombre=true,prof=null,ecrit}){if(m.isMeshStandardMaterial)m=jumeau(m);const mk=(geo,loin)=>{const o=new T.InstancedMesh(geo,m,cap);o.setColorAt(0,BL);o.castShadow=ombre;o.receiveShadow=true;o.frustumCulled=false;o.matrixAutoUpdate=false;o.count=0;o.nO=o.nL=0;o.visible=false;if(prof)o.customDepthMaterial=prof;o.onBeforeRender=o.onAfterRender=()=>{};if(loin&&!gl){o.onBeforeRender=(r,s,c,q)=>leger(q);o.onAfterRender=(r,s,c,q)=>plein(q)}scene.add(o);VUES.push(o);return o};
  this.p=mk(g,0);this.l=mk(gl||g,1);this.d=d*d;this.cap=cap;this.ecrit=ecrit;this.L=[[],[],[],[]]}
 set geometry(g){this.p.geometry=g}
 debut(){for(const l of this.L)l.length=0}
 // q : distance au carré ; vu : devant la caméra ou tout proche
 met(o,q,vu){this.L[vu?q<this.d*zoom?0:q<3600?1:2:3].push(o)}
 fin(){const [A,B,C,D]=this.L,f=(m,...S)=>{let n=0;const M=m.instanceMatrix,K=m.instanceColor;for(const s of S)for(const o of s){if(n>=this.cap)break;this.ecrit(o,m,n++,M.array,K.array)}for(const [t,k] of [[M,16],[K,3]]){t.clearUpdateRanges();t.addUpdateRange(0,Math.max(1,n)*k);t.needsUpdate=true}return n};
  const p=this.p,l=this.l,c=this.cap;p.count=p.nO=p.nL=f(p,A);p.visible=p.count>0;const n=f(l,B,C,D);l.nL=n;l.nO=Math.min(c,B.length);l.count=Math.min(c,B.length+C.length);l.visible=l.count>0}}
// Le temps de redessiner la grande carte d'ombres, montre aussi ce qui est hors champ
export const montrer=tout=>{for(const o of VUES)o.visible=o.count>0||tout&&o.castShadow&&o.nL>0};
export const etat=()=>VUES;

// ---------- Tour de chauffe ----------
// Pendant l'écran de chargement, tout ce que contient la scène est dessiné une fois, un triangle par objet : programmes, tampons et
// textures partent alors à la carte graphique, au lieu de bloquer l'image au moment où l'objet apparaît en pleine partie.
export function chauffe(scene,dessine){const O=[],G=new Map(),lum=new Set();scene.traverseVisible(o=>{if(o.isLight)lum.add(o)});
 scene.traverse(o=>{O.push([o,o.visible,o.frustumCulled,o.count]);if(o.isLight){o.visible=lum.has(o);return}o.visible=true;const g=o.geometry;if(!g)return;o.frustumCulled=false;if(o.isInstancedMesh)o.count=1;if(!G.has(g)){G.set(g,[g.drawRange.start,g.drawRange.count,g.userData.n]);g.userData.n=undefined;g.setDrawRange(0,3)}});
 try{dessine()}finally{for(const [o,v,f,c] of O){o.visible=v;o.frustumCulled=f;if(o.isInstancedMesh)o.count=c}for(const [g,[s,c,n]] of G){if(n)g.userData.n=n;else delete g.userData.n;g.setDrawRange(s,c)}}}

// ---------- Terrain en dalles : seules celles qui sont devant la caméra sont dessinées ----------
export function dalles(g,GN,n,mat){const G=new T.Group(),X=g.attributes.position,pas=Math.ceil((GN-1)/n);for(let a=0;a<n;a++)for(let b=0;b<n;b++){const I=[],B=new T.Box3(),v=new T.Vector3();for(let j=a*pas;j<Math.min(GN-1,(a+1)*pas);j++)for(let i=b*pas;i<Math.min(GN-1,(b+1)*pas);i++){const k=j*GN+i;I.push(k,k+GN,k+1,k+1,k+GN,k+GN+1);for(const q of [k,k+GN,k+1,k+GN+1])B.expandByPoint(v.fromBufferAttribute(X,q))}
  const h=new T.BufferGeometry();for(const q in g.attributes)h.setAttribute(q,g.attributes[q]);h.setIndex(I);h.boundingBox=B;h.boundingSphere=B.getBoundingSphere(new T.Sphere());const m=new T.Mesh(h,mat);m.receiveShadow=true;m.matrixAutoUpdate=false;G.add(m)}G.matrixAutoUpdate=false;return G}

// ---------- Réglage automatique : vise 60 images par seconde, remonte dès que possible ----------
// Chaque cran retire ce qui se voit le moins. Un cran qui n'apporte rien est rendu : l'appareil est bridé (économie d'énergie), pas débordé.
// haut : le plus beau cran permis
export function pilote({crans,applique,garde,haut=()=>0}){let c=0,s=0,n=0,att=30,av=0,rate=0,sage=0,repos=12,pause=0,sens=0,pz=45,lent=0;
 const va=(k,d)=>{sens=d;c=k;applique(crans[c],c);att=20;s=n=0;garde(c)};
 return{get cran(){return c},pose(k){c=k;att=60;s=n=av=rate=sage=sens=lent=0},reprendre(){applique(crans[c],c);att=30;s=n=0},depart(k){c=Math.max(0,Math.min(crans.length-1,k|0));if(c)applique(crans[c],c);att=60},attendre(k=40){att=Math.max(att,k);s=n=0},
  // Machine à la peine (plusieurs images de suite au-delà du dixième de seconde) : on descend tout de suite de plusieurs crans
  image(dt){if(dt>.1&&dt<8){lent+=dt>.25?1:.6;if(lent>=5&&c<crans.length-1){lent=0;va(Math.min(crans.length-1,c+(dt>.25?4:2)),0);return}}else lent=0;if(dt>.25)return;if(att>0){att--;return}s+=dt;n++;if(n<50)return;const m=s/n*1000;s=n=0;pause-=m*.05;
   if(sens>0){sens=0;if(m>av*.95){if(++rate>1&&m>20.5){const k=Math.max(haut(),c-rate);rate=0;pause=pz;pz=Math.min(pz*3,900);va(k,0);return}}else rate=0}
   if(m>20.5){sage=0;if(sens<0){repos=Math.min(repos*2,240);va(Math.min(crans.length-1,c+1),0);return}if(pause>0||c>=crans.length-1)return;av=m;va(c+1,1)}
   else{sens=0;if(m<17.6&&c>haut()&&(sage+=m*.05)>repos){sage=0;va(c-1,-1)}}}}}
