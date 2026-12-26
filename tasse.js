// Déplie les modèles tassés par outils/tasser.py : deflate, puis écarts cumulés, dans la disposition d'origine (points, dépliage, triangles, directions, zones).
// Deflate en secours pour les navigateurs sans DecompressionStream
function gonfle(b,n){const o=new Uint8Array(n);let p=2,k=0,B=0,nb=0;const bits=c=>{while(nb<c){B|=b[p++]<<nb;nb+=8}const v=B&(1<<c)-1;B>>>=c;nb-=c;return v};
 const table=L=>{const c=new Uint16Array(16),d=new Uint16Array(16),s=new Uint16Array(L.length);for(const l of L)c[l]++;c[0]=0;for(let i=1;i<16;i++)d[i]=d[i-1]+c[i-1];for(let i=0;i<L.length;i++)if(L[i])s[d[L[i]]++]=i;return{c,s}};
 const lit=t=>{let a=0,f=0,i=0;for(let l=1;l<16;l++){a|=bits(1);const c=t.c[l];if(a-c<f)return t.s[i+a-f];i+=c;f=f+c<<1;a<<=1}throw Error('deflate')};
 const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LE=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],OR=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
 for(let fin=0;!fin;){fin=bits(1);const t=bits(2);if(!t){B=nb=0;const l=b[p]|b[p+1]<<8;p+=4;o.set(b.subarray(p,p+l),k);p+=l;k+=l;continue}let H,D;
  if(t==1){const l=new Uint8Array(288).fill(8);l.fill(9,144,256);l.fill(7,256,280);H=table(l);D=table(new Uint8Array(30).fill(5))}
  else{const a=bits(5)+257,d=bits(5)+1,c=bits(4)+4,l=new Uint8Array(19);for(let i=0;i<c;i++)l[OR[i]]=bits(3);const T=table(l),L=new Uint8Array(a+d);for(let i=0;i<a+d;){const s=lit(T);if(s<16)L[i++]=s;else{const v=s==16?L[i-1]:0;let r=s==16?3+bits(2):s==17?3+bits(3):11+bits(7);while(r--)L[i++]=v}}H=table(L.subarray(0,a));D=table(L.subarray(a))}
  for(;;){let s=lit(H);if(s<256)o[k++]=s;else if(s==256)break;else{s-=257;let l=LB[s]+bits(LE[s]);const d=lit(D),q=DB[d]+bits(d<4?0:(d>>1)-1);for(;l--;k++)o[k]=o[k-q]}}}
 return o}
const oct=s=>{const t=atob(s),q=new Uint8Array(t.length);for(let i=0;i<t.length;i++)q[i]=t.charCodeAt(i);return q};
const ouvrir=async([n,s])=>{const b=oct(s);if(!window.__sansFlux&&window.DecompressionStream)try{return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())}catch{/* secours */}return gonfle(b,n)};
export const plat=b=>oct(b).buffer;
export async function deplie(d,ix){if(d.b64)return plat(d.b64); // ancien format encore en cache
 const [A,B,C,D,E]=await Promise.all(d.z.map(ouvrir)),bin=new ArrayBuffer(d.n);let a=0,b=0,c=0,e=0,f=0;
 const suite=(o,S,k,v,m)=>{for(let j=0;j<m;j++){let x=0;for(let i=0;i<v;i++){const u=S[k+i]|S[k+v+i]<<8;x+=u&1?-(u+1>>1):u>>1;o[i*m+j]=x}k+=2*v}return k},pas=(o,S,k,v,m)=>{for(let j=0;j<m;j++){let x=0;for(let i=0;i<v;i++)o[i*m+j]=x+=S[k++]}return k};
 for(const n in ix)for(const h of ['h','b']){const q=ix[n][h];if(!q)continue;const [s,v,t]=q,I=new Uint16Array(bin,s+v*10,t);a=suite(new Uint16Array(bin,s,v*3),A,a,v,3);b=suite(new Uint16Array(bin,s+v*6,v*2),B,b,v,2);
  for(let i=0,m=0;i<t;i++){const x=I[i]=m-(C[c+i]|C[c+t+i]<<8);if(x==m)m++}c+=2*t;e=pas(new Uint8Array(bin,s+v*10+t*2,v*3),D,e,v,3);f=pas(new Uint8Array(bin,s+v*13+t*2,v*2),E,f,v,2)}
 return bin}
