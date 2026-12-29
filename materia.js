// Materiales: textura proyectada en metros, relieve, luz horneada (cielo, rebote del sol, lámparas) y reflejos de la estancia
import * as T from 'three';
import { MEDIAS } from './medias.js';
export const G = { abre: { value: 0 }, corte: { value: 99 }, cielo: { value: new T.Color() }, horiz: { value: new T.Color() }, t: { value: 0 }, dirSol: { value: new T.Vector3(0, 1, 0) }, cSol: { value: new T.Color() }, ext: { value: 1 },
  uCielo: { value: new T.Color() }, uSol: { value: new T.Color() }, uHoras: { value: new T.Vector3(0, 1, 0) }, uLuz: { value: 0 }, uPers: { value: 1 }, cubo: { value: null }, cMin: { value: new T.Vector3() }, cMax: { value: new T.Vector3() }, cPos: { value: new T.Vector3() }, uRef: { value: 0 } };
export const FUERA = 'float fuera(vec3 p){vec2 q=max(vec2(-p.x,-p.y),vec2(p.x-10.6,p.y-12.64));float e=max(q.x,q.y);float tz=p.y<3.86?6.43+.38*(p.y-.3):p.x<4.37?6.43+.33*(p.x-.3):6.45;if(p.z>tz||(p.z>3.3&&p.x>4.42&&p.y>8.55))e=9.;return e;}\n';
const VERT = `
#ifdef MODELO
attribute vec2 um;
#endif
attribute vec3 dat;attribute vec3 tin;varying vec2 vT;varying vec3 vP,vTi,vW;
#ifdef VERTICE
attribute vec4 lz;attribute vec3 ls;varying vec4 vLz;varying vec3 vLs;
#else
varying vec2 vL;
#endif
uniform float esc;
`, VERT2 = `vP=position;vW=(modelMatrix*vec4(position,1.)).xyz;vTi=pow(tin*2.0078,vec3(2.2));
{float ax=floor(dat.x/4.+.01),g=dat.x-ax*4.;vec2 q=ax<.5?position.yz:ax<1.5?position.xz:position.xy;if(ax<1.5?abs(g-2.)<.1:abs(g-1.)<.1)q=q.yx;vT=q/esc+dat.yz/255.;}
#ifdef MODELO
vT=vec2(um.x,um.y);
#endif
#ifdef VERTICE
vLz=lz;vLs=ls;
#else
vL=uv;
#endif
`;
// lo que reflejan la chapa y los cristales de fuera: cielo, arboleda, suelo y el techo del porche de coches
export const RUIDO = 'float ru(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float rs(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ru(i),ru(i+vec2(1,0)),f.x),mix(ru(i+vec2(0,1)),ru(i+vec2(1,1)),f.x),f.y);}\n';
export const ENTORNO = `vec3 entorno(vec3 R,vec3 P,float ro){float u=R.z,w=.018+ro*.6;vec3 c=mix(horiz,cielo,pow(smoothstep(0.,.62,max(u,0.)),.62));
c=mix(c,vec3(dot(c,vec3(.34))),.38)*1.12;float az=atan(R.y,R.x),h=.045+.12*rs(vec2(az*4.,1.))+.05*rs(vec2(az*15.,4.));c=mix(vec3(.085,.105,.05)*(uCielo+uSol*.30),c,smoothstep(h-w,h+w,u));
vec3 su=vec3(.36,.30,.235)*(uCielo*.7+uSol*max(dirSol.y,0.)*.8)*clamp((P.z+.32)*.9,.10,1.);c=mix(su,c,smoothstep(-.03-w,-.03+w*.5,u));
if(P.x>12.&&P.x<20.1&&P.y>11.5&&P.y<18.&&P.z<2.6&&u>.0){vec2 q=P.xy+R.xy*(2.56-P.z)/max(u,.001);float b=.04+w*2.;float f=smoothstep(12.1-b,12.1+b,q.x)*smoothstep(20.+b,20.-b,q.x)*smoothstep(11.7-b,11.7+b,q.y)*smoothstep(17.8+b,17.8-b,q.y);float l=smoothstep(.10+b,.02,min(abs(q.x-13.1),min(abs(q.x-15.6),abs(q.x-18.4))))*step(12.,q.y)*step(q.y,17.);vec3 te=vec3(.33,.215,.125)*(uCielo*.34+uSol*.05+uLuz*vec3(.30,.21,.12))*(.8+.35*step(.5,fract(q.x/.62)));c=mix(c,te+l*uLuz*vec3(3.,2.2,1.3),f);}
return c;}
`;
const FRAG = `varying vec2 vT;varying vec3 vP,vTi,vW;uniform float abre,corte,ext,uLuz,uPers,uRef,rel;uniform vec3 uCielo,uSol,uHoras,cMin,cMax,cPos,horiz,cielo,dirSol;uniform samplerCube cubo;
#ifdef TEX
uniform sampler2D mapa;uniform float gama;
#endif
#ifdef RELIEVE
uniform sampler2D hmap;
#endif
#ifdef VERTICE
varying vec4 vLz;varying vec3 vLs;
#else
varying vec2 vL;uniform sampler2D tCielo,tCroma,tLuces,tSol;
#endif
${RUIDO}${ENTORNO}float roMod=1.;vec3 nLisa;
float fbm(vec2 p){return rs(p)*.5+rs(p*2.1+7.)*.3+rs(p*4.3+3.)*.2;}
${FUERA}`;
// cuadros: coordenadas desde el centro de cada lienzo
const LIENZO = 'vec2 lq=vP.z>3.4?vec2(vP.y-1.80,vP.z-5.07):vP.x>4.?vec2(vP.y-10.70,vP.z-1.625):vec2(2.75-vP.x,vP.z-1.605);';
const COLOR = { '': '',
  placa: 'vec2 pq=abs(fract(vP.xy/vec2(.165,.182)-.5)-.5)*vec2(.165,.182),pw=fwidth(vP.xy)*.75+.0015;vec2 pk=(1.-smoothstep(pw*.4,pw*1.6,pq))*clamp(.003/pw,0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20),max(pk.x,pk.y)*.6);',
  vaso: 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.50,.48),.55);',
  lienzo: LIENZO + 'vec3 fo=vec3(.80,.72,.60);float su=smoothstep(.004,-.004,length(lq-vec2(.10,.13))-.19);float co=smoothstep(.006,-.006,lq.y+.12-.10*sin(lq.x*4.2+1.)-.02*sin(lq.x*11.));float c2=smoothstep(.006,-.006,lq.y+.27-.07*sin(lq.x*3.1-1.2));vec3 li=mix(fo,vec3(.50,.20,.09),su);li=mix(li,vec3(.17,.19,.10),co);li=mix(li,vec3(.38,.30,.19),c2);diffuseColor.rgb=li*(.25+.80*tx.r);',
  lienzo3: LIENZO + 'vec3 fo=vec3(.84,.77,.66);float si=1.;vec2 p3=vec2(lq.x*si,lq.y);float ej=p3.x-.05*sin(p3.y*4.+.6);float ta=max(abs(ej)-.005,abs(p3.y)-.36);float ho=1.;for(int k=0;k<11;k++){float fk=float(k),yy=-.24+fk*.056,sg=mod(fk,2.)*2.-1.;vec2 o=vec2(.05*sin(yy*4.+.6),yy);vec2 e=normalize(vec2(sg*.8,.62));vec2 d=p3-o-e*.085;vec2 l=vec2(dot(d,e),dot(d,vec2(-e.y,e.x)));ho=min(ho,length(l*vec2(1.,4.6))-.078);}vec3 li=mix(fo,vec3(.24,.26,.15),smoothstep(.004,-.004,min(ta,ho*.4)));diffuseColor.rgb=li*(.25+.80*tx.r);',
  lienzo2: LIENZO + 'vec3 fo=vec3(.82,.75,.64);float ar=abs(length(vec2(lq.x*1.25,min(lq.y+.05,0.)*.0+max(lq.y+.05,0.)))-.22)-.045;ar=lq.y<-.40?1.:ar;float a2=abs(length(vec2(lq.x*1.25,max(lq.y+.05,0.)))-.085)-.032;a2=lq.y<-.40?1.:a2;vec3 li=mix(fo,vec3(.46,.21,.10),smoothstep(.004,-.004,ar));li=mix(li,vec3(.22,.21,.13),smoothstep(.004,-.004,a2));diffuseColor.rgb=li*(.25+.80*tx.r);' };
export const aniso = { v: 4 };
// Carga de texturas. Se descargan a la vez, pero pasan a la gráfica de una en una y cada imagen se suelta al terminar: los móviles
// descartan sin avisar lo que no les cabe. Después se lee lo que ha llegado de verdad y, si no cuadra, se corrige.
export const motor = { r: null, ligero: false }, informe = [];
const cache = {}, pxP = new Uint8Array(4); let rtP, escP, camP, matP, cola = Promise.resolve();
const imagen = url => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error(url)); i.src = url; });
function lee(t, fondo) { // media de la textura: de su versión más reducida o de 64 puntos del original
  if (!rtP) { rtP = new T.WebGLRenderTarget(1, 1, { generateMipmaps: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: false }); escP = new T.Scene(); camP = new T.Camera();
    matP = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, k: { value: 0 } }, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D t;uniform float k;void main(){vec3 s=vec3(0.);if(k<.5)s=textureLod(t,vec2(.5),20.).rgb;else for(int i=0;i<64;i++)s+=textureLod(t,(vec2(float(i%8),float(i/8))+.5)/8.,0.).rgb/64.;gl_FragColor=vec4(pow(max(s,0.),vec3(1./2.2)),1.);}' });
    const m = new T.Mesh(new T.PlaneGeometry(2, 2), matP); m.frustumCulled = false; escP.add(m); }
  const r = motor.r, a = r.getRenderTarget(); matP.uniforms.t.value = t; matP.uniforms.k.value = fondo ? 0 : 1; r.setRenderTarget(rtP); r.render(escP, camP); r.readRenderTargetPixels(rtP, 0, 0, 1, 1, pxP); r.setRenderTarget(a); matP.uniforms.t.value = null;
  return [0, 1, 2].map(i => (pxP[i] / 255) ** 2.2);
}
const parecida = (a, b, m) => { const l = v => v[0] * .3 + v[1] * .59 + v[2] * .11; return Math.abs(l(a) - l(b)) < l(b) * m + .012; };
const turno = f => cola = cola.then(f, f);
// media: color lineal esperado, o null si solo hay que comprobar que no llega vacía. prepara: ajustes de la textura
async function sube(url, media, prepara) {
  let im = await imagen(url).catch(() => new Promise(q => setTimeout(q, 700)).then(() => imagen(url)));
  return turno(async () => {
    const nueva = async f => { try { await im.decode(); } catch { } const t = prepara(new T.Texture(im)); f && f(t); t.needsUpdate = true; motor.r.initTexture(t); return t; };
    let t, nota = 'bien';
    for (let n = 0; n < 3; n++) {
      if (n) { await new Promise(q => setTimeout(q, 150 * n)); try { im = await imagen(url); } catch { continue; } nota = 'bien al intento ' + (n + 1); }
      t = await nueva(); const v = lee(t, false); if (media ? parecida(v, media, .35) : Math.max(...v) > .0005) break; t.dispose(); t = null;
    }
    if (!t) { nota = 'vacía'; const c = (media || [0, 0, 0]).map(v => Math.round(v ** (1 / 2.2) * 255)); t = new T.DataTexture(new Uint8Array([...c, 255]), 1, 1); t.userData.gama = 1; t.needsUpdate = true; }
    else if (media && t.generateMipmaps && !parecida(lee(t, true), media, .15)) { // la gráfica reduce mal las texturas en sRGB: se guardan tal cual y se convierten al pintar
      const lineal = t.colorSpace === T.NoColorSpace; t.dispose(); nota = 'reducción corregida'; t = await nueva(q => { q.colorSpace = T.NoColorSpace; q.userData.gama = lineal ? 0 : 1; }); const v = lee(t, true), b = lee(t, false);
      if (!parecida(v, b, .3)) { t.dispose(); nota = 'sin reducción'; t = await nueva(q => { q.colorSpace = T.NoColorSpace; q.userData.gama = lineal ? 0 : 1; q.generateMipmaps = false; q.minFilter = T.LinearFilter; }); }
    }
    if (t.isDataTexture !== true) { t.source.data = { width: im.naturalWidth, height: im.naturalHeight }; im.removeAttribute('src'); }
    informe.push([url, nota]); if (nota !== 'bien') console.warn('textura', url, nota); return t;
  });
}
// ¿distingue la gráfica la cara de delante? (solo para la ficha técnica)
export function caraBien() { const m = new T.ShaderMaterial({ side: T.DoubleSide, depthTest: false, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(gl_FrontFacing?1.:0.,0.,0.,1.);}' }), o = escP.children[0], r = motor.r, a = r.getRenderTarget(); o.material = m; r.setRenderTarget(rtP); r.render(escP, camP); r.readRenderTargetPixels(rtP, 0, 0, 1, 1, pxP); r.setRenderTarget(a); o.material = matP; m.dispose(); return pxP[0] > 127; }
const dir = () => motor.ligero ? 'mat/m/' : 'mat/';
export const textura = n => cache[n] ||= sube(dir() + n + '.webp', MEDIAS[n].slice(0, 3), t => { t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso.v; return t; });
export const relieve = n => MEDIAS[n].length > 3 ? cache[n + '_r'] ||= sube(dir() + n + '_r.webp', [MEDIAS[n][3], 0, 0], t => { t.format = T.RedFormat; t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.NoColorSpace; t.anisotropy = aniso.v; return t; }) : null;
export const luzHecha = url => sube(url, null, t => { t.colorSpace = T.NoColorSpace; t.generateMipmaps = false; t.minFilter = T.LinearFilter; return t; });
// la cara que se ve sale de la geometría y no de gl_FrontFacing, que en algunas gráficas de móvil llega al revés y deja las fachadas sin sol
const CARA = 'vec3 fCara=cross(dFdx(vViewPosition),dFdy(vViewPosition));if(dot(fCara,vViewPosition)<0.)fCara=-fCara;\n' + T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing', 'dot(fCara,vNormal)>=0.');
export async function material(d, L) {
  if (d.c === 'luz') return new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...G, col: { value: 0 } }, vertexShader: 'attribute vec3 tin;varying vec3 c,p;void main(){p=position;c=pow(tin*2.0078,vec3(2.2));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 c,p;uniform float uLuz,corte,ext;' + FUERA + 'void main(){if(p.z>corte)discard;gl_FragColor=vec4(c*(.05+uLuz*1.5)*mix(1.,ext,step(.1,fuera(p))),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const vis = d.c === 'visillo', m = new T.MeshStandardMaterial({ roughness: d.r, metalness: d.m, side: T.DoubleSide, shadowSide: T.DoubleSide, transparent: vis, opacity: vis ? .8 : 1, depthWrite: !vis }), mapa = d.t ? await textura(d.t) : null, rlv = mapa && d.h > 0 ? await relieve(d.t) : null, V = d.l === 'v', ref = d.r < .62, obra = !d.c && (d.t === 'estuco' || d.t === 'muro');
  m.defines = { ...(V ? { VERTICE: '' } : { USE_UV: '' }), ...(mapa ? { TEX: '' } : {}), ...(rlv ? { RELIEVE: '' } : {}), ...(ref ? { REFLEJO: '' } : {}), ...(d.c === 'modelo' ? { MODELO: '' } : {}), ...(obra ? { OBRA: '' } : {}) };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, G, { esc: { value: d.e }, rel: { value: d.h * .0045 }, mapa: { value: mapa }, gama: { value: mapa && mapa.userData.gama || 0 }, hmap: { value: rlv } }, V ? {} : L[d.l]);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + VERT2);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG)
      .replace('#include <clipping_planes_fragment>', 'if(vP.z>corte)discard;\n#include <clipping_planes_fragment>')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=vTi;\n#ifdef TEX\nvec4 tx=texture2D(mapa,vT);if(gama>.5)tx.rgb=mix(tx.rgb/12.92,pow((tx.rgb+.055)/1.055,vec3(2.4)),step(.04045,tx.rgb));diffuseColor.rgb*=tx.rgb;roMod=1.+.9*(.45-dot(tx.rgb,vec3(.33)));\n#else\nvec4 tx=vec4(.9);\n#endif\n' + (COLOR[d.c] || ''))
      .replace('#include <normal_fragment_begin>', CARA)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*clamp(roMod,.8,1.35),.03,1.);')
      .replace('#include <normal_fragment_maps>', `nLisa=normal;
#ifdef RELIEVE\nif(rel>0.){vec2 dx=dFdx(vT),dy=dFdy(vT);float h=texture2D(hmap,vT).r,hx=(texture2D(hmap,vT+dx).r-h)*rel*faceDirection,hy=(texture2D(hmap,vT+dy).r-h)*rel*faceDirection;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(hx*r1+hy*r2);vec3 nn=abs(dt)*normal-gr;float ln=length(nn);if(ln>1e-12)normal=nn/ln;}\n#endif`)
      .replace('#include <aomap_fragment>', `vec3 sk,so;float lu;
#ifdef VERTICE
sk=pow(vLz.rgb,vec3(2.2))*1.25;lu=pow(vLz.a,2.2)*1.5;so=pow(vLs,vec3(2.2))*.8;
#else
sk=pow(texture2D(tCielo,vL).rgb,vec3(2.2))*1.25;vec3 kr=texture2D(tCroma,vL).rgb;if(kr.b<.5){vec2 kq=vec2(.3,.2)+1.4*kr.rg;sk=sk.g*vec3(kq.x,(1.-.3*kq.x-.11*kq.y)/.59,kq.y);}lu=pow(texture2D(tLuces,vL).r,2.2)*1.5;so=pow(texture2D(tSol,vL).rgb,vec3(2.2))*.8;
#endif
float fu=fuera(vP),de=1.-step(-.24,fu);float pe=vP.z>3.3||(vP.x>7.55&&vP.y<3.72)||(vP.y>8.42&&vP.x>4.42)?de:0.;sk=mix(sk,.42+.58*sk,abre);sk+=(.010+.034*exp(-sk.g*13.))*de;
vec3 am=sk*uCielo*mix(1.,uPers,pe)+dot(so,uHoras)*uSol*vec3(1.,.96,.90)*mix(1.,uPers*uPers,pe);
vec3 la=lu*uLuz*vec3(1.,.735,.46);
reflectedLight.directDiffuse*=mix(1.,.5,de);reflectedLight.directSpecular*=mix(1.,.5,de);if(roughnessFactor>.25)reflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(.14));
reflectedLight.indirectDiffuse=diffuseColor.rgb*(1.-metalnessFactor)*(am+la);reflectedLight.indirectSpecular=vec3(0.);
#ifdef REFLEJO
{vec3 Vv=normalize(vViewPosition);vec3 nR=normalize(mix(nLisa,normal,.22));vec3 Rv=inverseTransformDirection(reflect(-Vv,nR),viewMatrix);vec3 a1=(cMax-vW)/(Rv+1e-5),b1=(cMin-vW)/(Rv+1e-5),f1=max(a1,b1);float k1=max(.05,min(min(f1.x,f1.y),f1.z));vec3 Rd=vW+Rv*k1-cPos;float nv=clamp(dot(nR,Vv),0.,1.);vec3 F0=mix(vec3(.04),diffuseColor.rgb,metalnessFactor);vec3 Fr=F0+(max(vec3(1.-roughnessFactor),F0)-F0)*pow(1.-nv,5.);reflectedLight.indirectSpecular=fu>0.?entorno(normalize(vec3(Rv.x,-Rv.z,Rv.y)),vP,roughnessFactor)*Fr*mix(.30,1.,clamp(dot(sk,vec3(.9)),0.,1.)):mix(am+la,textureLod(cubo,Rd,roughnessFactor*6.2).rgb,uRef)*Fr;}
#endif`)
      .replace('#include <opaque_fragment>', `${d.c === 'pantalla' ? 'outgoingLight+=diffuseColor.rgb*vec3(1.,.70,.40)*uLuz*.55;' : ''}${vis ? 'outgoingLight+=diffuseColor.rgb*.35*(am+la);' : ''}outgoingLight*=mix(1.,ext,smoothstep(.1,2.4,fu));outgoingLight=clamp(outgoingLight,0.,40.);\n#ifdef OBRA\nif(faceDirection<0.)outgoingLight=vec3(.28,.26,.235)*ext;\n#endif\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => [d.c, V, !!mapa, ref, !!rlv, obra].join(); return m;
}
