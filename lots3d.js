// Perles et fanion des titres : les modèles des photos, montrés tels quels dans l'aperçu du Carnet et du Vestiaire.
// Le studio photo (outils/studio/scene.js) se sert des mêmes : changer un modèle ici, c'est refaire per0 à per2 et ti0.
import * as T from './three.module.min.js';
const S=Math.sin,C=Math.cos,PI=Math.PI;
// coq : le bénitier des coffres (h valve du haut, b valve du bas, m matière) ; env : reflets ; fin : boules très lisses, pour les photos
export function atelier({coq,env,fin=false}){
  const M=[],phy=o=>{const m=new T.MeshPhysicalMaterial({envMap:env,envMapIntensity:1,...o});M.push(m);return m},me=(g,m,p=[0,0,0],r=[0,0,0])=>{const q=new T.Mesh(g,m);q.position.set(...p);q.rotation.set(...r);q.castShadow=q.receiveShadow=true;return q};
  const nacre=phy({color:0xc9b2be,roughness:.16,iridescence:1,iridescenceIOR:1.7,iridescenceThicknessRange:[180,420],clearcoat:1,envMapIntensity:.55}),boule=new T.SphereGeometry(1,fin?64:40,fin?48:28);
  // r : 0 une perle, 1 trois, 2 le tas
  const TAS=[[[0,.5,-.06,.23]],[[0,.5,.02,.22],[-.3,.46,-.18,.15],[.28,.46,-.2,.16]],[[0,.52,.06,.24],[-.33,.47,-.06,.17],[.34,.48,-.08,.18],[.13,.45,-.32,.14],[-.15,.45,-.34,.15],[.02,.78,-.02,.14],[-.5,.42,-.22,.09],[.5,.42,-.26,.1]]];
  function perles(r){const G=new T.Group();G.add(me(coq.b,coq.m),me(coq.h,coq.m,[0,.36,.5],[1.05,0,0]));for(const [x,y,z,q] of TAS[r]){const b=me(boule,nacre,[x,y,z]);b.scale.setScalar(q);G.add(b)}return G}
  function fanion(){const G=new T.Group(),or=phy({color:0xffc040,metalness:.75,roughness:.3,envMapIntensity:1.5}),bois=phy({color:0x7a4526,roughness:.5,clearcoat:.3}),n=90,k=36,P=[],K=[],I=[],a=new T.Color(0xc92a1c),b=new T.Color(0xf2502e),cr=new T.Color(0xffe9bf),c=new T.Color();
    for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){const u=i/n,v=j/k*2-1,H=.62*(1-.18*u);P.push(-1.75*u*(1-(1-Math.abs(v))*.17*u),v*H-.12*u*u+S(u*6)*.03,S(u*7.2+v*.35)*.13*Math.min(1,u*2.4));c.copy(Math.abs(v)>.86||u<.035?cr:Math.floor(u*7)%2?a:b);K.push(c.r,c.g,c.b)}
    for(let j=0;j<k;j++)for(let i=0;i<n;i++){const q=j*(n+1)+i;I.push(q,q+1,q+n+1,q+1,q+n+2,q+n+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setIndex(I);g.computeVertexNormals();
    G.add(me(g,phy({vertexColors:true,side:T.DoubleSide,roughness:.75,sheen:.6,envMapIntensity:.45}),[0,.72,0]),me(new T.CylinderGeometry(.05,.06,2,28),bois,[.06,.45,0]),me(new T.SphereGeometry(.13,40,28),or,[.06,1.56,0]),me(new T.TorusGeometry(.075,.028,16,40),or,[.06,1.42,0],[PI/2,0,0]),me(new T.TorusGeometry(.075,.024,16,40),or,[.06,.05,0],[PI/2,0,0]));
    const f=new T.Shape();for(let i=0;i<10;i++){const t=i*PI/5,R=i%2?.13:.3;f[i?'lineTo':'moveTo'](S(t)*R,C(t)*R)}const et=new T.ExtrudeGeometry(f,{depth:.05,bevelEnabled:true,bevelSize:.03,bevelThickness:.04,bevelSegments:5});
    // une étoile sur chaque face : l'aperçu tourne
    G.add(me(et,or,[-.82,.68,-.22],[-.35,PI-.3,.1]),me(et,or,[-.82,.68,.13],[.12,-.3,-.1]));G.rotation.set(0,.12,-.14);return G}
  return{perles,fanion,reflets(e){for(const m of M)if(m.envMap!==e){m.envMap=e;m.needsUpdate=true}}}}
