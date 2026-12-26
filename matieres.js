// Matières de près : douze reliefs répétables (herbe, sable, roche, pavés, bois, enduit, métal, pierre, toile, écorce, rouille, gravier),
// superposés au sol et aux décors pour rester nets de tout près. Images calculées par modeles/matieres.py.
import * as T from './three.module.min.js';
// Une couche par matière. R et V : pente du relief, B : clarté (.5 = neutre), A : hauteur
const vide=()=>{const t=new T.DataArrayTexture(new Uint8Array(12*4).fill(128),1,1,12);t.needsUpdate=true;return t};
export const MT={value:vide()},PO={value:0};
export function poser(a,h){const S=a.width/4,n=S*S*4,d=new Uint8Array(n*12),lit=i=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);return x};const A=lit(a),H=lit(h);
 for(let k=0;k<12;k++){const X=k%4*S,Y=(k>>2)*S,p=A.getImageData(X,Y,S,S).data,q=H.getImageData(X,Y,S,S).data,o=k*n;for(let i=0;i<n;i+=4){d[o+i]=p[i];d[o+i+1]=p[i+1];d[o+i+2]=p[i+2];d[o+i+3]=q[i]}}
 const t=new T.DataArrayTexture(d,S,S,12);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;const v=MT.value;MT.value=t;v.dispose()}
export const TETE='precision highp sampler2DArray;uniform sampler2DArray mT;\n';
