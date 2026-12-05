import*as o from"three";import{smootherstep as N}from"./kit.js";import{SCROLL as T}from"./config.js";import F from"./travel.js";import{createFallbackCheetah}from"./fallbackCheetah.js";const S=4.333333492279053,_=-.02,D=.41955,M={frames:27,cycleFrames:13,density:160,lineWidth:.033,meshes:[{name:"Cheetah_Body",sourceVertices:28048,vertices:28048,attrs:[{offset:0,bytes:224384},{offset:224384,bytes:112192},{offset:336576,bytes:669600}],min:[-.2187950164079666,-.011049446649849415,-1.323564887046814],step:[6.6771963247447275e-6,1.548275577079039e-5,3.46345805155579e-5],positionOffset:0,normalOffset:4543776},{name:"Cheetah_Claws",sourceVertices:6112,vertices:6112,attrs:[{offset:1006176,bytes:48896},{offset:1055072,bytes:24448},{offset:1079520,bytes:145920}],min:[-.2017965018749237,-.015628186985850334,-1.0300015211105347],step:[6.148398824734613e-6,5.329944997356506e-6,3.0332990718306974e-6],positionOffset:4627920,normalOffset:5618064}]},C=`
attribute float headMask;
attribute vec3 gridPosition;
attribute vec3 gridNormal;
varying vec2 vUV;
varying float vHead;
varying vec3 vGridPosition;
varying vec3 vGridNormal;
void main() {
  vUV = uv;
  vHead = headMask;
  vGridPosition = gridPosition;
  vGridNormal = gridNormal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`,W=`
uniform sampler2D headMap;
uniform vec3 spatialSpacing;
uniform vec3 spatialPhase;
uniform float lineWidth;
varying vec2 vUV;
varying float vHead;
varying vec3 vGridPosition;
varying vec3 vGridNormal;
void main() {
  vec3 p = (vGridPosition + spatialPhase) / spatialSpacing;
  vec3 restNormal = abs(normalize(vGridNormal));
  vec3 tangent = max(vec3(.04), 1. - restNormal);
  vec3 d = 1. - abs(mod(p, 2.) - 1.);
  vec3 normalized = d / tangent;
  vec3 gridWidth = vec3(lineWidth) * vec3(.02, .03, .02) / spatialSpacing;
  vec3 aa = min(max(fwidth(p) / tangent, vec3(.0001)), gridWidth * .75);
  vec3 spatialLine = 1. - smoothstep(gridWidth - aa * .5, gridWidth + aa * .5, normalized);
  float secondTangent = max(min(tangent.x, tangent.y), max(min(tangent.x, tangent.z), min(tangent.y, tangent.z)));
  vec3 directionConfidence = smoothstep(vec3(-.015), vec3(.005), tangent - secondTangent);
  vec3 cleanedLine = spatialLine * directionConfidence;
  float cleanedGrid = smoothstep(.12, .32, max(cleanedLine.x, max(cleanedLine.y, cleanedLine.z)));
  float footMask = smoothstep(.30, .24, vGridPosition.y);
  float continuousPaw = smoothstep(.025, .045, vGridPosition.x)
    * (1. - smoothstep(.30, .34, vGridPosition.y))
    * (1. - smoothstep(-.09, -.06, vGridPosition.z));
  float localCleanup = max(clamp(vHead, 0., 1.), footMask * (1. - continuousPaw));
  float grid = max(spatialLine.x, max(spatialLine.y, spatialLine.z));
  grid = smoothstep(.12, .32, grid);
  float mask = mix(grid, cleanedGrid, localCleanup);
  gl_FragColor = vec4(mix(vec3(.001), vec3(1., 1., 1.), mask), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,O=`
uniform vec2 clawDensity;
varying vec2 vUV;
void main() {
  vec2 p = vUV * clawDensity;
  vec2 distanceToLine = abs(fract(p - .5) - .5) / max(fwidth(p), vec2(.0001));
  vec2 line = 1. - smoothstep(vec2(.35), vec2(.85), distanceToLine);
  float mask = max(line.x, line.y);
  gl_FragColor = vec4(mix(vec3(.001), vec3(1., 1., 1.), mask), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;async function R(e){const i=await fetch(e);if(!i.ok)throw new Error(`fetch ${e}: ${i.status}`);if(i.body){const a=i.body.getReader(),d=await a.read();if(d.done)return new ArrayBuffer(0);const l=d.value,t=new ReadableStream({start(s){s.enqueue(l)},async pull(s){const{done:c,value:n}=await a.read();c?s.close():s.enqueue(n)},cancel(){a.cancel()}});return l[0]===31&&l[1]===139&&typeof DecompressionStream!="undefined"?new Response(t.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer():new Response(t).arrayBuffer()}const a=await i.arrayBuffer();return new Uint8Array(a)[0]===31?new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer():a}async function Y(e,i){try{const[l,v]=await Promise.all([R(`${e}mesh.bin.gz`),R(`${e}motion.bin.gz`)]);return i?.(1),{staticBuf:l,animBuf:v,fallback:!1}}catch{return i?.(1),{staticBuf:null,animBuf:null,fallback:!0}}}function z(e,i,a,u){const d=a.length,l=new Float32Array(u*d*3),[v,s,c]=i.min,[t,n,f]=i.step;for(let r=0;r<u;r++){const p=r*i.sourceVertices*3,A=r*d*3;for(let x=0,b=A;x<d;x++,b+=3){const g=p+a[x];l[b]=v+e[g]*t,l[b+1]=s+e[g+1]*n,l[b+2]=c+e[g+2]*f}}return l}function E(e,i,a){const u=a*i.sourceVertices*3,d=new Uint8Array(e,i.positionOffset,u*2),l=new Uint16Array(u),v=i.sourceVertices;for(let s=0;s<a;s++)for(let c=0;c<3;c++){const t=(s*3+c)*v,n=t+u;let f=0;for(let r=0,p=s*v*3+c;r<v;r++,p+=3)f=f+d[t+r]+d[n+r]*256&65535,l[p]=f}return l}function H(e,i){const a=i.sourceVertices,u=new Int8Array(e,i.normalOffset,a*3),d=new Int16Array(a*3);for(let l=0;l<3;l++){const v=l*a;let s=0;for(let c=0,t=l;c<a;c++,t+=3)s=s+u[v+c]&255,d[t]=s>127?s-256:s}return d}function j(e,i){if(e.fallback)return createFallbackCheetah(i);const a=new o.Group;a.name="cheetah",i.add(a);const u=new o.ShaderMaterial({uniforms:{spatialSpacing:{value:new o.Vector3(.01,.015,.01)},spatialPhase:{value:new o.Vector3(.0017006996425669063,.013380215495990055,.007386928727386883)},lineWidth:{value:M.lineWidth}},vertexShader:C,fragmentShader:W,side:o.DoubleSide}),d=new o.ShaderMaterial({uniforms:{clawDensity:{value:new o.Vector2(144,32)}},vertexShader:C,fragmentShader:O,side:o.DoubleSide}),l=M.meshes.map((t,n)=>{const[r,p,P]=t.attrs,y=new Uint32Array(t.vertices);for(let B=0;B<t.vertices;B++)y[B]=B*3;const m=new o.BufferGeometry;m.setAttribute("position",new o.BufferAttribute(new Float32Array(t.vertices*3),3).setUsage(o.DynamicDrawUsage)),m.setAttribute("uv",new o.BufferAttribute(new Float32Array(e.staticBuf,r.offset,r.bytes/4),2)),m.setAttribute("headMask",new o.BufferAttribute(new Float32Array(e.staticBuf,p.offset,p.bytes/4),1)),m.setIndex(new o.BufferAttribute(new Uint32Array(e.staticBuf,P.offset,P.bytes/4),1));const G=new o.Mesh(m,n===0?u:d);G.name=t.name,G.frustumCulled=!1,a.add(G);const h=z(E(e.animBuf,t,M.frames),t,y,M.frames),B=new Float32Array(h.buffer,h.byteOffset,t.vertices*3);m.setAttribute("gridPosition",new o.BufferAttribute(B,3));const k=H(e.animBuf,t),V=new Float32Array(t.vertices*3);for(let U=0;U<k.length;U++)V[U]=k[U]/127;return m.setAttribute("gridNormal",new o.BufferAttribute(V,3)),{cfg:t,geometry:m,framesBuf:h}});function v(t){let n=0;for(;n<F.length-2&&(n+1)/24<t;)n++;const f=Math.min(1,Math.max(0,(t-n/24)*24));return F[n]+(F[n+1]-F[n])*f}let s=-1;const c={root:a,fov:54.95352,frameCount:105,rootZ:0,update(t){const n=Math.min(t*S,S-1e-5);c.rootZ=v(n),a.position.set(0,_,c.rootZ+D);const f=t*52%M.cycleFrames*2;if(f!==s){s=f;const r=Math.floor(f),p=Math.min(r+1,M.frames-1),A=f-r;for(const{cfg:x,geometry:g,framesBuf:P}of l){const w=g.attributes.position.array,y=x.vertices*3,m=P.subarray(r*y,r*y+y);if(p===r||A===0)w.set(m);else{const G=P.subarray(p*y,p*y+y);for(let h=0;h<y;h++)w[h]=m[h]+(G[h]-m[h])*A}g.attributes.position.needsUpdate=!0}}return N(t,0,T.roadFadeEnd)}};return c}export{j as createCheetah,Y as loadCheetah};
