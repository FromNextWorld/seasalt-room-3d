// Fine geometry on existing objects. Parents, original atlases and game bindings stay in place.
(()=>{
'use strict';
const urls={
  "bowl-low.glb": "./assets/lounge-365-20261216/bowl-low.glb?v=2345aec07657",
  "interior.glb": "./assets/lounge-365-20261216/interior.glb?v=a82fd55a5dc3",
  "Beacon.glb": "./assets/lounge-365-20261216/Beacon.glb?v=233b355b42bc",
  "Beacon_AO.png": "./assets/lounge-365-20261216/Beacon_AO.png?v=92bd16a0a948",
  "Joinery.glb": "./assets/lounge-365-20261216/Joinery.glb?v=cbf6ce8c9ce9",
  "Nest_AO.png": "./assets/lounge-365-20261216/Nest_AO.png?v=b8907dd2cbc8",
  "Oak_AO.png": "./assets/lounge-365-20261216/Oak_AO.png?v=064a33d906e4",
  "Oak_Color.png": "./assets/lounge-365-20261216/Oak_Color.png?v=d03232ae0cb3",
  "Oak_Indirect.png": "./assets/lounge-365-20261216/Oak_Indirect.png?v=3dd46456d485",
  "Rails_AO.png": "./assets/lounge-365-20261216/Rails_AO.png?v=d922683b5d7d",
  "Sheers.glb": "./assets/lounge-365-20261216/Sheers.glb?v=78828882be5a",
  "Sheers_AO.png": "./assets/lounge-365-20261216/Sheers_AO.png?v=fd9f2be7f89a",
  "Textiles.glb": "./assets/lounge-365-20261216/Textiles.glb?v=ea90175f6fb1"
};
const req=window.__t667u_req,T=req('vendor/three/three.module.js'),{GLTFLoader}=req('vendor/three/addons/loaders/GLTFLoader.js');
const loader=new GLTFLoader();
const shaderHead=`
in vec4 vSalt;
in vec3 vLightSmooth;
in vec4 vHand;
in vec2 vCloth;
uniform vec3 saltBowl;
float ribbon(float d,float r){return 1.-smoothstep(r,r+max(.00012,fwidth(d)),abs(d));}
`;
const effect=`
 // GLB finish class, contact AO, profile height, metal coverage.
 float typ=floor(vSalt.x+.5);
 vec3 T=normalize(vHand.xyz-N0*dot(N0,vHand.xyz));
 vec3 B=cross(N0,T)*sign(vHand.w)*(gl_FrontFacing?1.:-1.);
 vec2 tangentDetail=vec2(0.);
 float metallic=vSalt.w;
 float occl=vSalt.y;
 float d=vSalt.z;
 float fade=1.-smoothstep(.55,2.25,length(cameraPosition-P));
 if(typ==1.||typ==2.||typ==3.||typ==4.){
   rawGI=mix(vLightSmooth,clamp(rawGI,vLightSmooth*.88,vLightSmooth*1.12),.055);
   bool bowl=typ<=2.;
   float height=bowl?.075:.018;
   float lip=smoothstep(height-.0048,height-.0004,d);
   float pooled=ribbon(d-(height-.0036),.00049);
   alb=mix(alb*vec3(1.01,1.018,1.025),vec3(.355,.596,.78),.39*lip);
   alb=mix(alb,vec3(.081,.294,.562),.56*pooled);
   alb*=mix(vec3(.971,.979,1.),vec3(1.015,1.,.992),smoothstep(.001,height,d));
   rough=clamp(.257+det.b*.058-.069*lip+.093*(1.-occl),.206,.355);
   nrmStrength=.032;F0=.046;
   float turn=sin(d*1640.+.3*sin(vCloth.x*18.8496));
   tangentDetail=vec2(.006*(det.r-.5),.011*turn)*fade;
   if(typ==2.||typ==4.){rough=.395;alb*=vec3(.92,.925,.929);}
 }
 
 if(typ==5.){
   float rad=length(P.xz-vec2(2.9,-1.72));
   float seated=1.-smoothstep(.002,.022,length(saltBowl-vec3(2.9,.3358,-1.72)));
   occl*=1.-seated*.49*(1.-smoothstep(.027,.053,rad));
   alb=mix(alb,vec3(.232,.465,.642),.56*ribbon(rad-.069,.00115));
   rough=.63;
 }
 if(typ==6.){
   float dish=length(P.xz-vec2(3.0425,-1.72));
   float rest=length(max(abs(P.xz-vec2(2.8975,-1.585))-vec2(.006,.014),0.));
   float pad=length(P.xz-vec2(2.9,-1.72));
   occl*=1.-.40*(1.-smoothstep(.026,.052,dish))-.27*(1.-smoothstep(.004,.018,rest))-.18*(1.-smoothstep(.074,.084,pad));
   float grain=sin(P.z*320.+3.7*sin(P.x*4.)+sin(11.*P.z+5.*P.x)+det.r*3.4);
   alb*=vec3(1.01,.971,.918)*(.995+.035*grain);
   tangentDetail=vec2(.006,.052)*grain*(.28+.72*fade);
   rough=clamp(rough+.045,.32,.51);
 }
 if(typ==7.||typ==8.||typ==9.||typ==10.||typ==11.||typ==12.||typ==13.){
   float legIndex=step(3.05,P.x)+2.*step(-1.55,P.z);
   vec2 w=typ==10.?vec2(P.y*1.17+legIndex*.103,vCloth.x*.342+.16*legIndex):
          typ==7.?vec2(vCloth.x*2.1,d*5.):vec2(P.x+P.z,d*4.);
   vec4 grain=texture(uTexWood,w);
   if(typ==7.||typ==10.||typ==11.||typ==12.||typ==13.||typ==8.){
    isWoodSurf=true;rawGI=vec3(.79,.733,.68)*(.94+.12*N0.y);rough=.391;
    alb=vec3(.595,.296,.117)*(.495+.92*grain.a);
    if(typ==7.){alb*=1.-.47*ribbon(d-.3194,.00071);alb*=.882+.22*smoothstep(.308,.316,d);}
    if(typ==8.)alb=vec3(.804,.513,.256);
    if(typ==10.)alb=vec3(.408,.265,.173)*(.77+.72*grain.a)*(.77+.21*smoothstep(.102,.161,d));
    if(typ==12.)alb=vec3(.374,.199,.094);
    if(typ==10.&&d<.103){alb=vec3(.023,.181,.422);isWoodSurf=false;rough=.492;occl*=.61+.39*smoothstep(.011,.043,d);}
    if(typ==11.){alb=vec3(.73,.451,.21);rough=.346;isWoodSurf=false;}
    if(typ==13.){alb=vec3(.085,.061,.04);rough=.79;isWoodSurf=false;}
   }
   tangentDetail=(grain.rg*2.-1.)*.104*(.54+.46*fade);
   if(typ==9.)occl*=.64+.36*smoothstep(0.,.028,.301-P.y);
 }
 if(typ==14.||typ==15.||typ==16.){
   float z=-P.z;
   float vertical=typ==14.?min(min(abs(z-2.502),abs(z-4.098)),min(abs(z-3.10),abs(z-3.70))-.002):
    typ==15.?min(abs(z-.911),abs(z-1.439)):min(abs(z-1.461),abs(z-1.98));
   float horizontal=typ==14.?min(abs(P.y-.062),abs(P.y-1.38)):min(abs(P.y-.078),abs(P.y-.808));
   if(typ==15.)horizontal=min(horizontal,min(abs(P.y-.32),abs(P.y-.566))-.004);
   float gap=min(vertical,horizontal);
   occl*=.72+.28*smoothstep(.0,.008,gap);
   alb=mix(alb,vec3(.301,.551,.748),.36*ribbon(gap-.008,.00088));
   alb*=.965+.051*smoothstep(.036,.113,gap);
   float hardware=typ==14.?length(vec2(min(min(abs(z-3.053),abs(z-3.653)),abs(z-4.053)),max(0.,abs(P.y-.8)-.043))):
    typ==15.?length(vec2(max(0.,abs(z-1.175)-.053),abs(mod(P.y-.11,.246)-.123))):
    length(max(abs(vec2(z-1.72,P.y-.261))-vec2(.245,.018),0.));
   occl*=.74+.26*smoothstep(.002,.021,hardware);
   tangentDetail=(det.rg*2.-1.)*.041*fade;
 }
 if(typ==17.){occl*=.83+.17*smoothstep(.02,.091,P.y);}
 if(typ==18.||typ==19.){
   rawGI=vec3(.784,.811,.841);rough=typ==19.?.31:.376;
   alb=typ==19.?vec3(.60,.312,.118):vec3(.009,.082,.233);
   tangentDetail=vec2(.012,.048)*sin(vCloth.y*116.)*fade;
   occl*=.79+.21*smoothstep(.0001,.012,P.x-(P.z< -2.?.6:.59));
 }
 if(typ>=20.){
   float nap=det.a-.77;
   vec2 tex=typ==24.?vCloth*vec2(161.,223.):vec2(P.x+P.z*.53,P.y-.73*P.z)*234.;
   vec2 save=1.-smoothstep(vec2(.18),vec2(.51),fwidth(tex));
   vec2 yarn=sin(tex*6.2831853)*save;
   tangentDetail=yarn*.067+(.11+.072*fade)*(det.rg*2.-1.);
   rough=clamp(rough+.021*nap+.044*yarn.y,.645,.947);
   if(typ==24.){
    float stitch=ribbon(d-.009,.00075)*(.67+.33*sin(vCloth.y*377.));
    alb=mix(alb,vec3(.54,.764,.872),.61*stitch);
    alb*=.83+.17*smoothstep(.004,.012,d);
    alb*=1.+.076*yarn.x*yarn.y;
    tangentDetail.x+=.061*ribbon(d-.005,.0017);
   }
   if(typ==23.){
    float edge=ribbon(P.y-.042,.0018);
    alb=mix(alb,vec3(.584,.752,.796),.53*edge);
   }
   if(typ==21.||typ==22.)alb*=.89+.11*smoothstep(.33,.389,P.y);
 }

 vec2 prior=vec2(dot(N,T),dot(N,B))/max(.2,dot(N,N0));
 if(typ<=4.) prior=(det.rg*2.-1.)*nrmStrength;
 vec2 slope=prior+tangentDetail;
 N=normalize(N0+T*slope.x+B*slope.y);
 microAO*=occl;
 F0=mix(F0,.72,metallic);
 alb*=1.-metallic*.65;
`;
const exit=`
 if(typ>=1.&&typ<=4.){
   vec3 r=reflect(-V,N);
   float grazing=pow(1.-clamp(dot(V,N),0.,1.),2.4);
   float pool=1.-smoothstep(.009,.052,d);
   col*=vec3(.975,.995,1.015)*(.95+.064*N.y-.085*pool+.06*grazing);
   float roll=pow(max(0.,dot(N,normalize(vec3(-.97,.07,.25)))),32.);
   col+=uWindowSpecColor*uWindowSpecGain*(.235*roll+.069*grazing)*microAO;
   float broad=smoothstep(.54,.98,dot(r,normalize(vec3(.14,.52,-.83))));
   float edge=pow(1.-clamp(dot(V,N),0.,1.),3.);
   col+=uWindowSpecColor*uWindowSpecGain*(.058*broad+.038*edge)*microAO;
 }
 if(metallic>.001){
   vec3 r=reflect(-V,N);
   float sky=smoothstep(-.42,.72,r.y);
   vec3 area=vec3(.39,.46,.56)+vec3(.57,.58,.62)*sky;
   col+=metallic*area*vec3(.64,.388,.17)*(.19+.31*key)*microAO;
 }
 return max(col * roomAO,vec3(0.));`;
const U={saltBowl:{value:new T.Vector3(2.9,.3358,-1.72)}};
function replace(s,k,v){if(!s.includes(k))throw Error('Static version mismatch '+k);return s.replace(k,v)}
function coat(m){
 let vertex=replace(m.vertexShader,'centroid out vec2 vUv;', 'centroid out vec2 vUv; in vec3 _sgi;out vec3 vLightSmooth;in vec4 _finish;in vec4 tangent;in vec2 uv1;out vec4 vSalt;out vec4 vHand;out vec2 vCloth;');
 vertex=replace(vertex,'vUv = uv;','vLightSmooth=_sgi;vUv=uv;vSalt=_finish;vCloth=uv1;vHand=vec4(normalize(mat3(modelMatrix)*tangent.xyz),tangent.w);');
 let frag=replace(m.fragmentShader,'centroid in vec2 vUv;',shaderHead+'\ncentroid in vec2 vUv;');
 frag=replace(frag,'// 2) Baked GI contrast',effect+'\n// 2) Baked GI contrast');
 frag=replace(frag,'return max(col * roomAO, vec3(0.0));',exit);
 return new T.ShaderMaterial({name:'Sea salt · local finish',uniforms:{...m.uniforms,...U},vertexShader:vertex,fragmentShader:frag,side:m.side,glslVersion:T.GLSL3});
}

// Nothing is attached until the complete set has loaded and the host geometry has been checked.
async function install(R){
 const scene=R.scene, floorObject=scene.getObjectByName('A03-01_oak_top_layer_15');
 const harbour=scene.getObjectByName('Breakwater • signal house and village');
 const detail=scene.getObjectByName('Cottage_sewing_and_window');
 const [afterSeats,beforeRails]=detail.userData.trimRange;
 const beaconStart=harbour.userData.beforeBeacon;
 if(!(afterSeats>0&&beforeRails>afterSeats&&beforeRails<detail.geometry.index.count&&
    harbour.geometry.attributes.position.count-beaconStart===842*3))throw Error('Room geometry mismatch');
 const tide=harbour.material.uniforms, shared=new Map(), textures={},objects={}, additions=[], commit=[];
 const known=new Map(), coats=new Map(), shells=new Map();
 const fetchPart=async file=>{
  const {scene:group}=await loader.loadAsync(urls[file]);
  group.updateMatrixWorld(true);
  if(file==='bowl-low.glb'||file==='interior.glb'){
   for(const obj of group.children){
    const name=obj.userData.source, node=scene.getObjectByName(name);
    if(!node?.isMesh||!obj.geometry.attributes._finish)throw Error('Missing room part '+name);
    // These three surfaces are covered by the new textile meshes, including their own baked UVs.
    if(/^(B01-06b|B06-03|B06-05)/.test(name))continue;
    node.updateWorldMatrix(true,false);
    const rest=node.matrixWorld.clone();
    if(name.startsWith('E01-')){
     // Use the initial pickup transform even if the player is already holding the bowl.
     const wrap=R.interactions.props.bowl.wrap;
     if(node.parent!==wrap.pivot)throw Error('Unexpected bowl pivot');
     rest.makeTranslation(wrap.homePos.x,wrap.homePos.y,wrap.homePos.z).multiply(node.matrix);
    }
    const geom=obj.geometry;
    if(!geom.attributes._sgi)geom.setAttribute('_sgi',new T.BufferAttribute(new Float32Array(3*geom.attributes.position.count),3));
    geom.applyMatrix4(rest.invert().multiply(obj.matrixWorld));
    geom.computeBoundingBox();geom.computeBoundingSphere();
    if(!coats.has(node.material))coats.set(node.material,coat(node.material));
    const mat=coats.get(node.material);
    known.set(name,{node,geom,mat});
    commit.push(()=>{node.geometry=geom;node.material=mat});
    if(name.startsWith('B05-05'))shells.set(name,geom);
   }
  }else group.traverse(o=>{if(o.isMesh){o.geometry.applyMatrix4(o.matrixWorld);objects[o.name]=o.geometry}});
 };
 const texLoader=new T.TextureLoader();
 const atlas=async file=>{
  const map=await texLoader.loadAsync(urls[file]);
  map.flipY=false;map.colorSpace=T.NoColorSpace;map.name=file.slice(0,-4);
  map.anisotropy=Math.min(4,R.renderer.capabilities.getMaxAnisotropy());textures[map.name]=map;
 };
 await Promise.all(Object.keys(urls).map(f=>f.endsWith('.png')?atlas(f):fetchPart(f)));
 if(known.size!==19||Object.keys(objects).length!==11||Object.keys(textures).length!==7)throw Error('Incomplete room set');
 const batches=[];
 const all=R.scene.children.filter(b=>b.userData.saltNames?.some(k=>known.has(k)));
 for(const b of all){
  commit.push(()=>{b.visible=false});
  const names=b.userData.saltNames;
  for(const local of [true,false]){
   const use=names.filter(k=>known.has(k)===local);
   if(!use.length)continue;
   const g=new T.BufferGeometry(),idx=[],items={},nodes=use.map(k=>R.scene.getObjectByName(k)),v=new T.Vector3();
   let head=0;
   const sizes={position:3,normal:3,uv:2,...(local?{uv1:2,tangent:4,_finish:4,_sgi:3}:{})};
   for(const attr in sizes)items[attr]=[];
   for(const node of nodes){
    let src=known.get(node.name)?.geom||node.geometry,a=src.attributes;
    node.updateWorldMatrix(true,false);
    for(let i=0;i<a.position.count;i++){
     for(const [key,size] of Object.entries(sizes)){
      const raw=a[key],dest=items[key];
      if(key==='position'||key==='normal'||key==='tangent'){
       v.fromBufferAttribute(raw,i);
       if(key==='position')v.applyMatrix4(node.matrixWorld);else v.transformDirection(node.matrixWorld);
       dest.push(v.x,v.y,v.z);if(size===4)dest.push(raw.getW(i))
      }else for(let j=0;j<size;j++)dest.push(raw?raw.getComponent(i,j):0);
     }
    }
    for(let j=0;j<(src.index?.count??a.position.count);j++)idx.push(head+(src.index?src.index.getX(j):j));
    head+=a.position.count
   }
   for(const [key,data] of Object.entries(items))g.setAttribute(key,new T.Float32BufferAttribute(data,sizes[key]));
   g.setIndex(idx);g.computeBoundingSphere();
   const newNode=new T.Mesh(g,known.get(nodes[0].name)?.mat||nodes[0].material);newNode.name='salt/'+b.name+(local?'/finish':'/kept');newNode.onBeforeRender=b.onBeforeRender;newNode.castShadow=b.castShadow;newNode.userData.saltBatch=use;
   batches.push(newNode);
  }
 }

 const wrap=R.interactions.props.bowl.wrap;
 const localFoot=new T.Vector3(2.9,.3358,-1.72).sub(wrap.homePos);
 const foot=[...known.values()].find(e=>e.node.name.startsWith('E01-02')).node;
 const previous=scene.onBeforeRender;
 function sync(...args){
  previous.apply(this,args);
  wrap.pivot.localToWorld(U.saltBowl.value.copy(localFoot));
  if(!foot.visible)U.saltBowl.value.y=-1;
 }
const patch=(s,q,r)=>{if(!s.includes(q))throw Error('Patch not found '+q);return s.replace(q,r)};
function variant(m,vs,fs,params={}){
 if(shared.has(m)&&!Object.keys(params).length)return shared.get(m);
 const c=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:{...m.uniforms,...params,seaHours:tide.hours},
 side:m.side,glslVersion:m.glslVersion,transparent:m.transparent,depthTest:m.depthTest,depthWrite:m.depthWrite,vertexColors:m.vertexColors,forceSinglePass:m.forceSinglePass,blending:m.blending});
 c.name='Window • '+(m.name||m.id);if(!Object.keys(params).length)shared.set(m,c);return c
}
const illumination=s=>{
 s=patch(s,'vec3 shadeRoomSurface(', 'uniform vec4 seaHours;\nvec3 shadeRoomSurface(');
 s=patch(s,'// 2) Baked GI contrast', '/* GROUND */\n// 2) Baked GI contrast');
 s=patch(s,'vec3 col = alb * (giLight * microAO + addLight);', '/* SKYFILL */\nvec3 col = alb * (giLight * microAO + addLight);');
 s=patch(s,'float sunVis = gobo * shadowVis;', 'float sunVis = gobo * shadowVis;\n/* SHAFT */');
 s=patch(s,'// 6) Warm 2700K','/* BOUNCE */\n// 6) Warm 2700K');
 return s.replace('/* GROUND */',`
 float midday=seaHours.x*1.0;
 bool isDeck=matKind>.5&&matKind<1.5;
 float oakBeam=0.;
 if(matKind>2.5&&matKind<3.5&&P.y<.015) {
   vec2 xy=P.xz-vec2(3.25,-2.85);
   float roll=length(xy);
   float weft=atan(xy.y,xy.x)*522.;
   float pile=smoothstep(.12,.54,alb.r+.287*alb.g);
   float napLight=.51+.49*cos(40.*roll+.31*sin(weft*.019));
   float facing=dot(normalize(xy+vec2(.0001)),vec2(-.72,.694));
   float hem=1.-smoothstep(.006,.009,abs(roll-1.673));
   float fillet=1.-smoothstep(.001,.0028,abs(roll-1.650));
   float stitch=(.5+.5*cos(weft+roll*261.))*(1.-smoothstep(.64,3.39,fwidth(weft)));
   vec3 thread=mix(vec3(.057,.31,.465),vec3(.88,.87,.623),stitch);
   alb*=mix(vec3(.74,1.175,1.19),vec3(1.19,1.045,1.031),pile)*(.95+napLight*.082);
   alb=mix(alb,thread,.82*hem);
   alb=mix(alb,vec3(.94,.67,.29),.87*fillet);
   rough=.813;
   N=normalize(N+vec3(.12*xy.x,.0,.12*xy.y)*hem+.04*vec3(facing,.0,napLight));
 }
 if(isDeck){
   float boardId=floor((P.x+.001)/.210);
   float lengthM=1.52+.49*fxHash12(vec2(boardId,17.52));
   float bmod=fract((P.x+.001)/.210);
   float alongM=-P.z+lengthM*fxHash12(vec2(boardId,4.16));
   vec2 bid=vec2(boardId,19.);
   vec2 st=vec2(bmod,fract(alongM/lengthM));
   float pattern=fxHash12(bid+12.47);
   vec2 grainUV=st-vec2(.24+.54*pattern,.11+.75*fxHash12(bid));
   grainUV.y*=5.3;
   float knot=length(grainUV),whorl=(1.-smoothstep(.025,.47,knot))*smoothstep(.31,.48,pattern);
   float bent=st.x+.14*sin(st.y*6.+12.2*pattern)+.036*sin(25.*st.y+pattern*11.)+whorl*(grainUV.x)*.87;
   float ring=abs(fract(5.7*bent+1.1*pattern+.75*det.a)-.5);
   float curl=1.-smoothstep(.01,.12+fwidth(bent)*5.,ring);
   float seamX=min(st.x,1.-st.x)*.210,seamZ=min(st.y,1.-st.y)*lengthM;
   float seam=seamX;
   float edge=1.-smoothstep(.00048,.00127+fwidth(seam)*.77,seam);
   float fade=1.-smoothstep(.003,.022,fwidth(P.x));
   float cut=1.-smoothstep(0.,.0042+fwidth(seam),seam);
   float polish=smoothstep(.0012,.0028,seam)*(1.-smoothstep(.0029,.005,seam));
   vec3 fibre=mix(vec3(1.015,1.075,1.137),vec3(.884,.906,.921),.17+.56*fxHash12(bid-7.13));
   alb=mix(alb,alb*fibre*(1.+(det.a-.5)*.97-.22*whorl-.089*curl-.054*cos(8.*bent))*(1.-.28*edge*fade-.078*cut+.18*polish*fade),1.0);
   rough=mix(rough,.265+pattern*.112+.175*cut,1.0);
   N=normalize(N+1.0*vec3(.124*sign(st.x-.5)*cut*fade,.0,.012*sin(bent)*fade));
   oakBeam=(1.-cut)*(.52+.36*pattern+.3*det.a);
 }`).replace('/* SKYFILL */',`
 float southAmt=smoothstep(.15,4.7,5.34+P.z);
 float contactCab = 1.-smoothstep(.56,1.31,P.x);
 float edgeXZ=min(min(P.x,6.60-P.x),min(-P.z,5.4+P.z));
 float daylight=midday*(1.-.11*southAmt);
 if(isDeck) giLight*=mix(vec3(1.),vec3(.875,.957,1.12),midday);
 if(matKind>1.5&&matKind<3.5){
   float indirect=.75+.28*smoothstep(.02,.61,P.y);
   vec3 wash=vec3(.67,.86,1.09)*indirect+vec3(.32,.128,.034)*(1.-smoothstep(.12,.96,P.y))*max(0.,.46-N.y*.49);
   giLight*=mix(vec3(1.),wash,midday);
 }
 if(matKind<.5&&P.z> -5.34)giLight*=mix(vec3(1.),vec3(.72,.84,1.04),midday);
 if(P.y<.016&&N.y>.45) {
   float shadowCab=contactCab*(1.-smoothstep(-.33,-.13,P.z))*smoothstep(-4.38,-4.04,P.z);
   float edgeLight=smoothstep(.017,.37,edgeXZ);
   giLight*=1.-1.0*(.37*shadowCab+.27*(1.-edgeLight));
 }
`).replace('/* SHAFT */',`
  float fromNorth=smoothstep(.3,4.7,-P.z);
  float strip=(P.x+uSunDir.x*(5.42+P.z)/max(.02,-uSunDir.z));
  float windowSoft=1.-smoothstep(.0,.306,abs(mod(strip+.825,1.65)-.825));
  float transmitted=.83+.16*smoothstep(.7,1.82,strip)-.20*windowSoft;
  if(isDeck&&gobo>.0&&uHasShadow>.5){
    vec4 sc=uSunShadowMatrix*vec4(P+N0*.009,1.);
    vec3 coord=sc.xyz/sc.w;
    float wide=.0,total=.0;
    vec2 uvpx=coord.xy*uShadowMapSize-.5;
    vec2 cell=floor(uvpx+.5),f=uvpx-cell;
    for(int a=-2;a<=2;a++)for(int b=-2;b<=2;b++){
      vec2 delta=vec2(float(a),float(b))-f;
      float w=exp(-.31*dot(delta,delta));
      float z=textureLod(uSunShadowMap,(cell+vec2(float(a),float(b))+.5)/uShadowMapSize,0.).r;
      wide+=w*smoothstep(-.0028,.0028,z-coord.z+.0021);total+=w;
    }
    sunVis=mix(sunVis,gobo*wide/total,.96*midday);
  }
  sunVis*=mix(1.,transmitted,midday);
`).replace('/* BOUNCE */',`
 if(isDeck){
   float rugEdge=max(0.,length(P.xz-vec2(3.25,-2.85))-1.692);
   col*=.64+.36*smoothstep(.0004,.022,rugEdge);
   vec3 Q=reflect(-V,normalize(vec3(.19*N.x,1.,.14*N.z)));
   float trav=(-5.42-P.z)/min(-.025,Q.z);
   vec2 hit=P.xy+Q.xy*trav;
   float reveal=smoothstep(-.2,.55,hit.y)*(1.-smoothstep(2.46,3.24,hit.y))*smoothstep(.04,.5,hit.x)*(1.-smoothstep(6.07,6.58,hit.x));
   float split=smoothstep(.022,.28,abs(mod(hit.x+.825,1.65)-.825));
   float sheen=reveal*(.17+.83*split)*oakBeam*(.58+.42*sunVis)*smoothstep(.10,.97,-Q.z);
   vec3 glints=mix(vec3(.18,.40,.57),vec3(.75,.79,.75),smoothstep(.25,1.9,hit.y));
   col+=glints*(.235+.103*fromNorth)*midday*sheen;
   col+=alb*vec3(.584,.452,.273)*sunVis*midday*(.48+.36*fromNorth)*(.81+.36*oakBeam);
 }
 if(matKind>2.5&&matKind<3.5){
   float nap=pow(1.-max(0.,dot(N,V)),3.);
   float glint=(.32+.68*max(0.,-N.z))*smoothstep(.013,.34,P.y);
   col+=midday*(vec3(.23,.325,.405)*nap*glint+alb*sunVis*vec3(.20,.116,.044));
   if(P.y<.015) {
    vec2 xy=P.xz-vec2(3.25,-2.85);
    float indirect=smoothstep(.55,1.65,length(xy));
    float aspect=smoothstep(.12,1.6,-xy.x);
    float nap=(.64+.43*det.a)*indirect*(.27+.73*aspect);
    col+=vec3(.026,.071,.105)*midday*nap*(.37+.63*sunVis);
    col*=mix(vec3(1.),vec3(.83,.985,1.09),midday);
   }
 }
 if(matKind<.5&&P.z< -5.34)col+=midday*vec3(.22,.32,.39)*(.33+.67*abs(N.x));
`)
};
function windowLighting(o){
 let m=known.get(o.name)?.mat||o.material,s=m.fragmentShader,v=m.vertexShader;if(!s||!v)return;
 if(m.uniforms?.hours && m.uniforms.weather){
  if(s.includes('float shoalLine'))s=patch(s,'gl_FragColor=vec4(color,1.);',`
 vec2 shoreCoord=vec2(p.x*.165,p.y*.76)+vec2(chop*.093+t*.008,t*.019);
 vec4 streams=texture2D(weather,shoreCoord,-.32);
 float scales=streams.r*.46+streams.g*.28+n.b*.16+grain.g*.10;
 float reflection=exp(-pow(abs(axis)*.78,1.38))*run;
 vec3 lagoon=mix(vec3(.024,.275,.518),vec3(.019,.78,.72),sand);
 float band=smoothstep(.44,.68,scales);
 vec3 calm=mix(color*vec3(.66,1.04,1.14),lagoon*(.48+.78*rough+.32*band),.35);
 float line=1.-smoothstep(.005,.058+fwidth(scales)*.39,abs(scales-.596));
 calm+=vec3(.13,.38,.34)*line*(.55+.79*n.r);
 float path2=exp(-abs(ray.x-.235)*10.2);
 float fleck=smoothstep(.581,.682,scales+.078*grain.g)*(.08+path2+.36*reflection);
 calm+=vec3(2.,2.23,2.31)*fleck*1.55+foam*vec3(.25,.43,.45);
 calm=mix(calm,vec3(.10,.22,.32),reflection*.44*(.37+.63*band));
 float lace=1.-smoothstep(.018,.107,abs(edge-1.28+.08*chop-.07*sin(t)));
 calm+=vec3(1.,1.42,1.39)*(lace*.75+foam*.64)*run;
 calm=mix(calm,calm*vec3(.475,.833,.988),.68*exp(-abs(axis)*.32)*run);
 color=mix(color,calm,hours.x);`+'\ngl_FragColor=vec4(color,1.);');
  else if(s.includes('float clouds='))s=patch(s,'gl_FragColor=vec4(color,1.);',`
 float den=texture2D(weather,uv*1.43+vec2(.082,.061)).b;
 float sunFace=smoothstep(.11,.46,ray.x)*(1.-smoothstep(.38,.81,ray.x));
 vec3 dome=mix(vec3(.459,.962,1.31),vec3(.026,.236,.773),1.-exp(-h*7.19));
 float wisps=body+.048*den+.023*b.a;
 float cap=smoothstep(.605,.727,wisps-.026*ray.y);
 float cloudFringe=smoothstep(.517,.562,wisps)*(1.-smoothstep(.594,.682,wisps));
 float fill=smoothstep(.554,.603,wisps)*smoothstep(.006,.067,h);
 vec3 vapour=mix(vec3(.375,.588,.981),vec3(1.75,1.939,2.12),cap);
 vapour+=sunFace*vec3(.585,.508,.39)*cloudFringe;
 vec3 humid=mix(dome,vapour,fill*.93)+vec3(.373,.35,.216)*exp(-7.9*r)+tint*(.57*exp(-18.*r)+disc*2.72);
 color=mix(color,humid,.89*hours.x);`+'\ngl_FragColor=vec4(color,1.);');
  else if(o===harbour){
   s=`
varying vec3 albedo,pigment,P;
uniform vec4 hours;uniform sampler2D weather;
void main(){
 vec3 c=albedo;
 float d=-P.z;
 if(d>49.){
  float h=clamp((P.y+1.3)/d,0.,.28);
  vec2 uv=vec2(P.x/d,h);
  vec4 marble=texture2D(weather,uv*vec2(2.23,1.32));
  float haze=smoothstep(.01,.21,h+.036*marble.r);
  vec3 face=normalize(cross(dFdx(P),dFdy(P)));
  float fold=clamp(.58+.36*dot(face,normalize(vec3(.94,.18,-.2)))+.57*(marble.r-.5)+.22*(marble.g-.5),.21,1.);
  float high=smoothstep(90.,161.,d);
  vec3 far=mix(vec3(.054,.268,.574),vec3(.273,.651,1.055),high);
  vec3 seaPine=mix(vec3(.012,.124,.209),vec3(.03,.379,.401),fold);
  vec3 hills=mix(seaPine,far*(.56+fold*.73),smoothstep(57.,98.,d));
  float bench=smoothstep(.22,.29,h*1.21+.13*marble.g+.047*sin(uv.x*23.4+d*.198));
  vec4 spine=texture2D(weather,vec2(uv.x*4.5+h*2.9+high,h*2.12));
  float mist=(1.-smoothstep(.006,.085,abs(h-.045+marble.b*.031)))*(.77+.33*spine.b);
  hills*=.79+.189*bench+.156*smoothstep(.326,.672,spine.r+h*.6);
  hills=mix(hills,vec3(.561,.83,1.12),(.62-.32*high)*exp(-h*19.1)+.19*mist);
  c=mix(c,hills,.91*hours.x);
 }else{
  float h=smoothstep(-1.24,.37,P.y);
  float island=1.-smoothstep(2.95,4.2,length(P.xz-vec2(6.82,-27.)));
  vec4 a=texture2D(weather,P.xz*.22+P.y*.12);
  vec3 shade=mix(vec3(.40,.70,.90),vec3(1.18,1.12,1.),h);
  vec3 warm=c*shade*(.85+.24*a.r);
  if(P.y<.21)warm+=vec3(.0,.11,.125)*(1.-smoothstep(-1.25,-.52,P.y));
  if(P.y<.42&&P.y>-.86&&pigment.g>pigment.r)warm*=.63+.53*smoothstep(.21,.68,a.r+.18*a.g);
  if(d>34.)warm=mix(warm,vec3(.227,.483,.71),.18*(1.-h));
  c=mix(c,warm,hours.x);
 }
 gl_FragColor=vec4(c,1.);
}`;v=v.replace('varying vec3 albedo;', 'varying vec3 albedo; varying vec3 pigment;').replace('P=(modelMatrix*vec4(position,1.)).xyz;', 'pigment=dye; P=(modelMatrix*vec4(position,1.)).xyz; if(P.z < -51.) P.y+=smoothstep(.5,7.,P.y)*(.34*sin(P.x*.793+P.z*.17)+.221*sin(P.x*1.94));');
  }else return;
 }else if(s.includes('vec3 shadeRoomSurface(')&&s.includes('vec3 col = alb * (giLight * microAO + addLight);')&&/^(A0|B0|C0|D0|cottage:|salt\/cottage:|Cottage_sewing)/.test(o.name)){
  s=illumination(s);
  if(o.name.startsWith('A02-04'))s=s.replace('outColor = vec4(col, opacity * a);',`
 float drape=pow(abs(normalize(vWorldNrm).x),1.45);
 float veil=clamp(.22+.34*drape+.078*abs(sin(vWorldPos.y*4.68+vWorldPos.x*7.)),0.,.8);
 col=mix(col,(.55+.45*drape)*col+vec3(.95,1.20,1.49)*(.97-.71*drape),seaHours.x*.81);
 outColor=vec4(col,mix(opacity*a,veil,seaHours.x*.91));`);
 }else return;
 const vm=variant(m,v,s);
 commit.push(()=>{o.material=vm});
}
 scene.traverseVisible(o=>{if(o.isMesh)windowLighting(o)});
 batches.forEach(windowLighting);
 const place=(name,material,shadow=false)=>{
   const mesh=new T.Mesh(objects[name],material);
   if(!objects[name])throw Error('Missing mesh '+name);
   mesh.name=name;mesh.castShadow=shadow;mesh.frustumCulled=true;
   mesh.onBeforeRender=floorObject.onBeforeRender;
   additions.push(mesh);return mesh
 };
 const beacon=new T.ShaderMaterial({vertexColors:true,uniforms:{...tide,stoneAO:{value:textures.Beacon_AO}},
 vertexShader:`varying vec3 p,n,ink;varying vec2 st;
 void main(){p=position;n=normal;ink=color.rgb;st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 varying vec3 p,n,ink;varying vec2 st;
 uniform vec4 hours;uniform sampler2D stoneAO,weather;
 void main(){
  vec3 normal=normalize(n);vec3 v=normalize(cameraPosition-p);
  vec3 l=normalize(vec3(.83,.75,.46)*hours.x+vec3(-.31,.15,.83)*hours.y+vec3(-.40,.39,.83)*hours.z+vec3(.16,.81,.43)*hours.w);
  vec3 sun=mat4x3(vec3(1.43,1.24,.99),vec3(1.45,.681,.27),vec3(.224,.29,.571),vec3(.73,.85,.95))*hours;
  vec3 dome=mat4x3(vec3(.438,.606,.916),vec3(.464,.266,.34),vec3(.068,.125,.269),vec3(.551,.684,.85))*hours;
  float ao=texture2D(stoneAO,st).r;
  float cavity=mix(1.,.38+.62*ao,1.0);
  float rad=length(p.xz-vec2(6.82,-27.));
  vec3 masonry=ink;
  float shade=.35+.65*smoothstep(-1.1,.19,p.y);
  float direct=smoothstep(-.24,.78,dot(l,normal));
  vec3 col=masonry*(dome*(.85+.26*normal.y)*cavity+sun*direct*(.60+.4*cavity))*shade;
  if(p.y<.22){
   col+=vec3(.011,.065,.076)*(1.-shade)*(.3+.7*hours.x);
   col+=sun*vec3(.121,.11,.065)*smoothstep(.31,.82,normal.y)*cavity;
  }
  if(p.y>3.955&&p.y<4.43&&rad<.37&&ink.r>.65){
    float g=.5+.5*cos(p.y*55.);
    col=vec3(2.25,1.08,.141)*(.85+.35*g+.56*(1.-abs(normal.x)))*(1.+2.35*hours.z+.87*hours.y);
  }
  float sp=pow(max(0.,dot(normal,normalize(l+v))),26.);
  col+=sun*sp*.33;
  col+=pow(1.-max(0.,dot(normal,v)),3.)*dome*.145;
  gl_FragColor=vec4(col,1.);
 }`});
 place('V2_Beacon',beacon);
 const floor=floorObject.material;
 const baseVert=floor.vertexShader;
 const body=illumination(floor.fragmentShader);
 const head=body.slice(0,body.lastIndexOf('void main()'));
 const linear=(n)=>({value:textures[n]});
 const deck=variant(floor,baseVert,head+`
 uniform sampler2D oakMap,oakBounce,oakShadow;
 void main(){
  float ao=texture(oakShadow,vUv).r;
  vec3 indirect=texture(oakBounce,vUv).rgb;
  vec3 base=texture(oakMap,vUv).rgb;
  float cavity=mix(1.,smoothstep(.0,.265,ao),1.0);
  vec3 reflected=vec3(.56,.59,.617)+1.68*indirect;
  vec3 gi=mix(vec3(.652,.644,.638),reflected,1.0)*(.65+.35*cavity);
  vec3 shade=mix(vec3(.712,.481,.289),base,1.0)*vec3(.82,.94,1.095);
  shade=mix(shade,vec3(.51,.429,.383),.28);
  vec3 col=shadeRoomSurface(shade,gi,vec3(.024,.023,.022),vWorldPos,vWorldNrm,vUv,1.);
  outColor=vec4(col,1.);
 }`,{oakMap:linear('Oak_Color'),oakBounce:linear('Oak_Indirect'),oakShadow:linear('Oak_AO')});
 const rail=variant(floor,'out vec3 chip;\n'+baseVert.replace('vUv = uv;', 'chip=color.rgb;vUv = uv;'),head+`
 in vec3 chip;uniform sampler2D railAO;
 void main(){
 float m=texture(railAO,vUv).r;
 float u=mix(1.,smoothstep(.01,.30,m),1.0);
 vec3 base=chip*(.89+.11*u);
 vec3 col=shadeRoomSurface(base,vec3(.51,.616,.708)*(.61+.46*u),vec3(.027),vWorldPos,vWorldNrm,vUv,2.);
 outColor=vec4(col,1.);
 }`,{railAO:linear('Rails_AO')});
 rail.vertexColors=true;
 place('V2_Planks',deck);place('V2_Rails',rail,true);commit.push(()=>{floorObject.visible=false});
 const find=(prefix)=>{let result;scene.traverse(o=>{if(o.isMesh&&!o.userData.furOf&&o.name.startsWith(prefix)){if(result)throw Error('Ambiguous room surface '+prefix);result=o}});if(!result)throw Error(prefix);return result};
 const dual=(vs,col)=>'in vec2 uv1;out vec2 bakedUV;'+(col?'out vec3 chip;':'')+'\n'+vs.replace('vUv = uv;', 'bakedUV=uv1;'+(col?'chip=color.rgb;':'')+'vUv = uv;');
 const softParts=[['Seat','B01-06b',1],['Bolster','B01-06a',2],['Tail','B06-03',3],['Throw','B06-05',4],['Cushions','',5],['Welts','',5]];
 const cbase=find('B01-06a').material;
 let softShader=head.replace('roomAO*=1.-.48*','roomAO*=1.-.06*');
 softShader+='\nin vec2 bakedUV;uniform float partId;uniform sampler2D nestMap;\n';
 const softMaterials={};
 for(const [label,prefix,id]of softParts){
  const before=prefix?find(prefix):null;
  const orig=before?.material||cbase;
  const cloth=softMaterials[id]??=variant(orig,dual(baseVert,id===5),softShader+(id===5?'in vec3 chip;\n':'')+`
 void main(){
  vec3 p=vWorldPos;
  vec3 ns=normalize(vWorldNrm);
  float ao=texture(nestMap,bakedUV).r;
  float o=mix(.91,ao,1.0);
  float mask=smoothstep(.02,.77,o);
  vec3 base=__PIGMENT__;
  float bright=clamp(base.r+base.g+base.b,0.,1.);
  vec3 bounceColor=vec3(.779,.826,.897);
  if(partId==1.){
   base*=vec3(1.10,1.033,.972);
   float welt=1.-smoothstep(.001,.0045,abs(p.y-.255));
   base=mix(base,vec3(.70,.533,.336),welt*.42);
   bounceColor=vec3(.9,.82,.813);
  }
  if(partId==2.){base*=vec3(.81,1.047,1.12);bounceColor=vec3(.62,.784,.902);}
  if(partId==3.){base*=vec3(.93,1.13,1.17);}
  if(partId==4.){
   vec2 st=vUv*vec2(.462,.75);
   float along=st.y+.0024*sin(st.x*22.1+.7);
   float border=min(st.x,.462-st.x);
   float stripe=abs(fract(along*8.+.06)-.5);
   float rimStripe=1.-smoothstep(.006,.013,abs(stripe-.165));
   float rolled=1.-smoothstep(.014,.018,border);
   float ribbon=max(max(rolled,1.-smoothstep(.048,.074,stripe)),.78*(1.-smoothstep(.002,.004,abs(border-.026))));
   vec3 salt=mix(vec3(.724,.886,.927),vec3(.262,.665,.883),smoothstep(.185,.204,stripe)*.43);
   base=mix(salt,vec3(.045,.197,.406),ribbon);
   base=mix(base,vec3(.70,.435,.186),rimStripe*.87);
   base*=.87+.13*smoothstep(.08,.27,p.y);
   vec2 tex=st*365.;
   vec2 aa=1.-smoothstep(vec2(.18),vec2(.54),fwidth(tex));
   vec2 thread=sin(tex*6.2831)*aa;
   base*=1.+.07*thread.x*thread.y;
   float trim=smoothstep(.22,.57,sin(1081.*along))*(1.-smoothstep(.00098,.0017,abs(border-.010)));
   base=mix(base,vec3(.76,.69,.477),trim*.62);
   ns=normalize(ns+vec3(.058*thread.x,.032*thread.y,.041*thread.y));
   bright=clamp(base.r+base.g+base.b,0.,1.);
   bounceColor=vec3(.815,.924,1.);
  }
  if(partId==5.) {
    float chalk=smoothstep(.47,.93,base.r);
    base*=mix(vec3(.91,1.061,1.19),vec3(1.12,.985,.874),chalk);
    bounceColor=vec3(.892,.923,1.01);
  }
  float amount=.346+.35*mask+.355*o;
  vec3 col=shadeRoomSurface(base,bounceColor*amount,vec3(.018),p,ns,vUv,3.);
  float nap=pow(clamp(1.-abs(dot(ns,normalize(cameraPosition-p))),0.,1.),2.8);
  col+=seaHours.x*vec3(.112,.145,.147)*nap*mask*(.46+.54*bright);
  outColor=vec4(col,1.);
 }`.replace('__PIGMENT__',id===5?'chip':id===4?'vec3(1.)':'texture(albedoMap,vUv).rgb*tint'),{nestMap:linear('Nest_AO'),partId:{value:id}});
  cloth.vertexColors=id===5;
  place('V2_'+label,cloth,true);

  if(before){
   if(before.userData.batched)throw Error('Unexpected seat batch');
   shells.set(before.name,objects['V2_'+label]);
   commit.push(()=>{before.visible=false});
  }
 }
 for(const side of ['East','West']){
  const old=find('A02-04_sheer_panel_'+side[0]);
  const voile=variant(old.material,dual(old.material.vertexShader,false),head+`
 in vec2 bakedUV;uniform sampler2D sheerMap;
 void main(){
  vec3 P=vWorldPos,N=normalize(vWorldNrm);
  float rawAO=texture(sheerMap,bakedUV).r;
  float ao=mix(.56,rawAO,1.0);
  float facing=pow(abs(N.x),2.72);
  float selvedge=1.-smoothstep(.004,.009,abs(P.y-2.545));
  float pleat=clamp(facing*.78+(1.-ao)*.51,.01,1.);
  vec3 fiber=mix(vec3(.944,.984,1.),vec3(.194,.504,.759),pleat);
  float hem=1.-smoothstep(.003,.007,abs(P.y-.11));
  fiber=mix(fiber,vec3(.26,.60,.741),max(hem,.79*selvedge));
  vec3 voile=shadeRoomSurface(fiber,vec3(.594,.76,.885)*(.52+.47*ao),vec3(.04),P,N,vUv,6.);
  float sunlit=seaHours.x+.22*seaHours.w;
  voile+=vec3(.92,1.09,1.25)*sunlit*(1.-.89*pleat);
  float alpha=.168+.339*facing+.21*(1.-ao)+.154*max(selvedge,hem);
  outColor=vec4(voile,alpha);
 }`,{sheerMap:linear('Sheers_AO')});
  place('V2_Sheer'+side,voile);commit.push(()=>{old.visible=false})
 }

 // Throw UV0 is the whole knit pattern, never a rectangle of the soft atlas.
 // Its pile follows the same dye, UV1 bake and room lighting at the fibre root.
 const prepareThrowPile=(shell,src)=>{
  const mat=shell.material,cloth=softMaterials[4],old=mat.fragmentShader;
  if(src!==objects.V2_Throw||src.attributes.uv1?.count!==src.attributes.position.count)throw Error('Throw bake coordinates');
  const section=(a,b)=>{
   const i=old.indexOf(a),j=old.indexOf(b,i+1);
   if(i<0||j<=i)throw Error('Throw pile shader mismatch');
   return old.slice(i,j);
  };
  const vs=patch(patch(mat.vertexShader,'centroid out vec2 vUv;',`
    centroid out vec2 vUv;
    in vec2 uv1; out vec2 bakedUV; out vec3 vWorldPos; out vec3 vWorldNrm;`),
    'vUv = uv; vH = shellH;',`
    vUv=uv; vH=shellH; bakedUV=uv1;
    vWorldPos=(modelMatrix*vec4(position,1.)).xyz;
    vWorldNrm=normalize(mat3(modelMatrix)*normal);`);
  // Keep native coverage, corridor clip, strand variation, root/tip falloff and MSAA.
  const pile=`
   in float vH; in vec3 vW;
   uniform float cellsPerUV, clump, clumpCellsPerUV, fadeNear, fadeFar, a2c;
   uniform vec3 rootTip, corridor;
   ${section('float h12(vec2 p)','vec3 rgbmAt(vec2 uv)')}
   vec2 throwFibre(){
    ${section('float dist = distance(vW, cameraPosition);','vec3 alb = texture(albedoMap, vUv)')}
    ${section('float s = mix(rootTip.y','outColor = vec4(alb * light')}
    return vec2(s,cov);
   }
  `;
  // Derivative-dependent cloth shading precedes coverage discards.
  const fs=patch(patch(cloth.fragmentShader,'void main(){\n  vec3 p=vWorldPos;',pile+'void main(){\n  vec3 p=vWorldPos;'),
   'outColor=vec4(col,1.);',`
    vec2 fibre=throwFibre();
    outColor=vec4(col*tint*fibre.x*gain,fibre.y);`);
  const uniforms={...cloth.uniforms,...mat.uniforms};
  return ()=>{
   shell.geometry.setAttribute('uv1',src.attributes.uv1);
   mat.uniforms=uniforms;mat.vertexShader=vs;mat.fragmentShader=fs;mat.needsUpdate=true;
  };
 };
 // HD has separate instanced fur shells. Preserve each live material, instance count and quality callbacks.
 if(!R.MOBILE_MODE){
  const group=scene.getObjectByName('T665U_fur');
  for(const shell of group.children){
   const name=shell.userData.furOf, src=shells.get(name);
   if(!src)continue;
   const info=R.man.fur[name],g=shell.geometry;
   const threshold=info['Min Normal Z']??-2, keep=[];
   const nor=src.attributes.normal,idx=src.index;
   for(let t=0;t<(idx?.count??nor.count);t+=3){
    const a=idx?idx.getX(t):t,b=idx?idx.getX(t+1):t+1,c=idx?idx.getX(t+2):t+2;
    if(threshold<=-1.5||(nor.getY(a)+nor.getY(b)+nor.getY(c))/3>=threshold)keep.push(a,b,c);
   }
   if(!keep.length||!src.attributes.uv)throw Error('Incompatible textile '+name);
   if(name==='B06-05_light_throw_draped_nest_0159')commit.push(prepareThrowPile(shell,src));
   commit.push(()=>{
    g.dispose();
    for(const key of ['position','normal','uv'])g.setAttribute(key,src.attributes[key]);
    g.setIndex(keep);
    g.computeBoundingSphere();
   });
  }
 }
 // Preserve the original CPU scene, collision data, pickup transforms and shared lighting uniforms.
 for(const change of commit)change();
 harbour.geometry.setDrawRange(0,beaconStart);
 detail.geometry.setDrawRange(afterSeats,beforeRails-afterSeats);
 scene.onBeforeRender=sync;
 scene.add(...batches,...additions);
}
function start(){
 if(window.__T665U_ERROR)return;
 if(!window.__ROAM){requestAnimationFrame(start);return}
 install(window.__ROAM).catch(err=>console.warn('[lounge] Keeping original room',err));
}
start();
})();
