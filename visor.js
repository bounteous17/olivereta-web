// L'Olivereta: paseo, visita guiada y maqueta. Datos en metros: x hacia el NNO (acceso), y hacia el OSO, z hacia arriba.
import * as T from 'three';
import { PARADAS, ALTOS } from './paradas.js';
import { vegetacion } from './plantas.js';
import { G, FUERA, RUIDO, ENTORNO, material, aniso, motor, textura, relieve, luzHecha, informe, caraBien } from './materia.js';
const $ = i => document.getElementById(i), R = Math.PI / 180, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, tactil = matchMedia('(pointer: coarse)').matches;
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), mez = (a, b, t) => a + (b - a) * t, suave = t => t * t * (3 - 2 * t), paso = (a, b, v) => suave(lim((v - a) / (b - a), 0, 1));
const hhmm = h => { const m = Math.round(h * 60); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }, coma = (n, d = 1) => n.toFixed(d).replace('.', ',');
const app = $('app'), cv = $('c'), NORTE = -18 * R;   // ángulo del norte sobre la planta, según el plano 02

// ---------- posición real del sol, latitud 38,8° N ----------
const LAT = 38.82 * R, EPOCA = { dic: { d: -23.44, eq: 1.9, tz: 1, n: '21 de diciembre' }, sep: { d: 0, eq: 7.2, tz: 2, n: '21 de septiembre' }, jun: { d: 23.44, eq: -1.7, tz: 2, n: '21 de junio' } };
function sol(h, ep) {
  const e = EPOCA[ep], H = (h - (12 + e.tz + .606 / 15 - e.eq / 60)) * 15 * R, d = e.d * R, el = Math.asin(Math.sin(LAT) * Math.sin(d) + Math.cos(LAT) * Math.cos(d) * Math.cos(H));
  const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(LAT) - Math.tan(d) * Math.cos(LAT)) + Math.PI, a = NORTE - az;
  return { el, az, x: Math.cos(a) * Math.cos(el), y: Math.sin(a) * Math.cos(el), z: Math.sin(el) };
}
const dia = Object.fromEntries(Object.keys(EPOCA).map(k => { let a = 0, b = 0; for (let h = 5; h < 23; h += .02) { if (sol(h, k).el > 0) { a ||= h; b = h; } } return [k, [a, b]]; }));
// Sol en el comedor (fachada SSE): metros que entra y parte que dejan pasar las lamas de la pérgola, inclinadas 30º
function entra(s) {
  if (ver === 'hoy') return null; const f = -s.x; if (s.el < 4 * R) return { d: -1, k: 1 }; if (f < .03) return { d: 0, k: 1 }; const p = s.z / f, d = Math.min(3.9, (ver === 'new' ? 2.5 : 2.2) / p); if (ver !== 'new' || !perg) return { d, k: 1 };
  const fi = Math.atan(p), k = lim(1 - .2 * Math.abs(Math.sin(fi - 30 * R)) / (.16 * Math.sin(fi)), 0, 1), libre = 2.43 / p - 2.72; return libre >= d ? { d, k: 1 } : k < .2 ? { d: Math.max(0, libre), k: 1 } : { d, k };
}

// ---------- escena ----------
const r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
let escalaPx = Math.min(devicePixelRatio, tactil ? 1.75 : 2); r.setPixelRatio(escalaPx);
r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false; r.toneMapping = T.NeutralToneMapping; aniso.v = Math.min(tactil ? 4 : 8, r.capabilities.getMaxAnisotropy()); motor.r = r; motor.ligero = tactil;
const esc = new T.Scene(), cam = new T.PerspectiveCamera(68, 1, .06, 900), mundo = new T.Group(); mundo.rotation.x = -Math.PI / 2; esc.add(mundo);
const luz = new T.DirectionalLight(0xffffff, 3), amb = new T.HemisphereLight(0xffffff, 0xffffff, 2);
luz.castShadow = true; luz.shadow.mapSize.setScalar(tactil ? 2048 : 4096); Object.assign(luz.shadow.camera, { left: -21, right: 21, top: 19, bottom: -19, near: 5, far: 130 }); luz.shadow.bias = -.0003; luz.shadow.normalBias = .02; luz.shadow.radius = 2.2;
esc.add(luz, luz.target, amb); const centro = new T.Vector3(0, 0, -5); luz.target.position.copy(centro);
esc.fog = new T.Fog(0xcfd8dc, 60, 420);

// cielo: degradado según la altura del sol, con los malvas y melocotones de sus atardeceres
const cielo = new T.Mesh(new T.SphereGeometry(800, 32, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: G, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 d;uniform vec3 cielo,horiz,dirSol,cSol;uniform float ext;
  float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
  void main(){vec3 v=normalize(d);float a=max(v.y,0.);vec3 c=mix(horiz,cielo,pow(smoothstep(0.,.62,a),.62));float s=max(dot(v,dirSol),0.);float q=(1.-smoothstep(0.,.55,a));
  c+=cSol*(pow(s,6.)*.28*q+pow(s,90.)*.35+smoothstep(.99988,.99997,s)*7.);vec2 p=v.xz/(v.y+.30);p=mat2(.86,-.5,.5,.86)*p;p+=.35*vec2(n2(p*1.7),n2(p*1.7+9.));float n=n2(p*vec2(1.5,2.1)+3.)*.48+n2(p*vec2(3.3,4.4))*.26+n2(p*vec2(7.,9.))*.14+n2(p*vec2(15.,18.))*.08+n2(p*33.)*.04;c=mix(c,mix(horiz,min(vec3(1.),horiz*1.9),.35)+cSol*pow(s,3.)*.12,smoothstep(.50,.84,n)*.55*smoothstep(.02,.22,a));
  gl_FragColor=vec4(c*ext,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); cielo.renderOrder = -2; esc.add(cielo);
// sierras del fondo
{ const g = [], N = 220, n = (a, k) => Math.sin(a * 3 + k) * .5 + Math.sin(a * 7.3 + k * 2) * .28 + Math.sin(a * 17 + k * 5) * .12 + Math.sin(a * 41 + k) * .05;
  [[560, 34, 1, .82], [440, 20, 4, .68]].forEach(([rad, alt, k, q]) => { const P = [], I = []; for (let i = 0; i <= N; i++) { const a = i / N * 2 * Math.PI, h = alt * (1 + .7 * n(a, k)); P.push(Math.cos(a) * rad, -12, Math.sin(a) * rad, Math.cos(a) * rad, Math.max(3, h), Math.sin(a) * rad); if (i < N) { const j = i * 2; I.push(j, j + 2, j + 1, j + 1, j + 2, j + 3); } } const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(P, 3)); b.setIndex(I);
    esc.add(new T.Mesh(b, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...G, q: { value: q } }, vertexShader: 'varying float y;void main(){y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 horiz,cielo;uniform float q,ext;varying float y;void main(){vec3 c=mix(vec3(.13,.17,.13),mix(horiz,cielo,.35),q);c=mix(horiz,c,.55+.45*smoothstep(-4.,26.,y));gl_FragColor=vec4(c*ext,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }))); }); }

const vidrio = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: G, vertexShader: 'varying vec3 n,v,p;void main(){p=position;vec4 w=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-w.xyz;gl_Position=projectionMatrix*w;}',
  fragmentShader: 'varying vec3 n,v,p;uniform vec3 cielo,horiz,uCielo,uSol,dirSol;uniform float corte,ext,uLuz;' + FUERA + RUIDO + ENTORNO + 'void main(){if(p.z>corte)discard;vec3 N=normalize(n),V=normalize(v);N*=sign(dot(N,V));float c=abs(dot(N,V));float f=pow(1.-c,4.),d=step(fuera(p),-.4);vec3 cm=vec3(cameraPosition.x,-cameraPosition.z,cameraPosition.y);float o=step(0.,fuera(cm))*(1.-d);vec3 R=(vec4(reflect(-V,N),0.)*viewMatrix).xyz;vec3 q=mix(mix(horiz,cielo,.4)*ext,vec3(.16)*ext,d);float a=mix(.02+.30*f,.04+.10*f,d);if(o>.5){q=entorno(normalize(vec3(R.x,-R.z,R.y)),p,.02)*ext;a=.10+.80*pow(1.-c,4.);}gl_FragColor=vec4(q,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
const agua = new T.Mesh(new T.PlaneGeometry(3.6, 6), new T.ShaderMaterial({ transparent: true, uniforms: G, vertexShader: 'varying vec3 w,v;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;v=cameraPosition-p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader: `varying vec3 w,v;uniform vec3 cielo,horiz,dirSol,cSol,uCielo;uniform float t,ext;float o(vec2 p){return sin(p.x*3.1+t*.9)*.5+sin(p.y*4.3-t*.7+p.x)*.35+sin((p.x+p.y)*7.7+t*1.3)*.15;}
  void main(){float e=.03;vec2 p=w.xz;vec3 n=normalize(vec3((o(p-vec2(e,0))-o(p+vec2(e,0)))*.35,1.,(o(p-vec2(0,e))-o(p+vec2(0,e)))*.35));n=normalize(mix(vec3(0,1,0),n,.12));vec3 V=normalize(v),h=reflect(-V,n);float f=.03+.97*pow(1.-max(dot(n,V),0.),5.);vec3 c=mix(horiz,cielo,smoothstep(0.,.5,h.y));vec3 fondo=vec3(.09,.31,.34)*clamp(dot(uCielo,vec3(.36)),.10,1.);
  c=mix(fondo,c,f)+cSol*pow(max(dot(h,dirSol),0.),500.)*5.;gl_FragColor=vec4(c*ext,mix(.62,.97,f));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); agua.position.set(-5.4, 6.58, -.24); mundo.add(agua);
const matCorte = new T.MeshBasicMaterial({ color: 0x23261f, side: T.DoubleSide });
// terreno lejano
{ const f = new T.Shape(); f.absarc(3, 6, 640, 0, 2 * Math.PI); f.holes.push(new T.Path([[-24.45, 17.25], [19.85, 18.45], [29.6, -2.1], [25.55, -6.75], [-24.35, -6.15]].map(p => new T.Vector2(...p))));
  const m = new T.MeshStandardMaterial({ color: 0x8d8861, roughness: 1 }); m.onBeforeCompile = s => { s.uniforms.ext = G.ext; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=position.xy;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float ext;varying vec2 vQ;float hq(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float nq(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hq(i),hq(i+vec2(1,0)),f.x),mix(hq(i+vec2(0,1)),hq(i+vec2(1,1)),f.x),f.y);}').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=mix(vec3(.72,.76,.6),vec3(1.12,1.04,.95),nq(vQ*.07)*.6+nq(vQ*.5)*.4)*(.8+.3*nq(vQ*3.))*ext;'); };
  const t = new T.Mesh(new T.ShapeGeometry(f, 64), m); t.position.z = -.17; t.receiveShadow = true; mundo.add(t); }

// ---------- vegetación ----------
const verde = new T.Group(), jardin = new T.Group(), setos = new T.Group(), planta = vegetacion(G.ext, tactil); mundo.add(verde, jardin, setos);
const suelta = (g, t, S, z = -.15) => planta(g, t, S.map(([x, y, e, a]) => [x, y, z, e, a]));
suelta(verde, 'pino', [[-30, 24, 1.05, 0], [-22, 27, 1.2, 2], [-6, 25, .95, 1], [4, 26, 1.25, 3], [16, 25, 1.05, 4], [34, 20, 1.1, 5], [41, 9, 1.2, 1.4], [38, -6, 1, 2.2], [31, -17, 1.2, .3], [14, -15, .95, 3.3], [2, -17, 1.15, 5.1], [-12, -16, 1.05, .8], [-28, -18, 1.25, 2.7], [-36, -4, 1.1, 4.4], [-37, 9, 1.25, 1.9], [54, 24, 1.3, 1], [58, -12, 1.4, 2], [-55, 22, 1.4, 4], [-52, -20, 1.4, 3], [24, 42, 1.4, 2], [-10, 44, 1.5, 1], [8, -38, 1.5, 5], [-24, -36, 1.4, 1], [36, -36, 1.4, 3]]);
suelta(verde, 'cedro', [[-33, 16, 1.1, 0], [-14, 23, 1, 1], [27, 24, 1.25, 2], [37, 15, 1, 3], [40, 2, 1.15, 4], [22, -14, 1.1, 5], [-4, -13, .9, 1], [-20, -14, 1.1, 2], [-34, -11, 1.2, 3], [46, -2, 1.4, 1], [-45, 2, 1.4, 1]]);
suelta(jardin, 'olivo', [[-16.2, 10.6, 1.12, .4], [-12, .1, .82, 2.2], [25.9, 3.4, .95, 1], [27.3, -.4, 1.05, 3], [25.6, -4.2, .8, 5], [-21.4, 3.5, 1, 2.8], [13.2, -1, .95, 1.7]]);
{ // campos de alrededor: hileras de árboles lejanos
  const S = [], q = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return v - Math.floor(v); }; for (const [x0, y0, nx, ny, g] of [[-110, 32, 13, 9, .1], [38, 26, 10, 9, -.15], [-120, -92, 11, 9, .12], [-14, -112, 13, 9, -.05], [66, -72, 8, 12, .1], [-140, -14, 9, 6, 0]]) for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { if (q(i + x0, j + y0) < .12) continue; const a = i * 7.2 + q(i, j) * 1.2, b = j * 6.6 + q(j, i) * 1.2; S.push([x0 + a * Math.cos(g) - b * Math.sin(g), y0 + a * Math.sin(g) + b * Math.cos(g), .8 + .5 * q(i * 3, j * 5), i + j * 2]); } suelta(verde, 'lejano', S, -.3); }
{ const S = [], P = [[-24.1, 16.9], [19.2, 18.1], null, [29.2, -2.2], [25.3, -6.4], [-24, -5.8], [-24.1, 16.9]]; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; if (!a || !b) continue; const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 2.1), g = Math.atan2(b[1] - a[1], b[0] - a[0]); for (let k = 0; k < n; k++) { const t = (k + .5) / n; S.push([mez(a[0], b[0], t), mez(a[1], b[1], t), 1.22 + .1 * Math.sin(k * 2.3), g + (k % 2) * Math.PI]); } } suelta(setos, 'seto', S); }

// ---------- carga: canales planos con diferencias, comprimidos ----------
// los muros van de una pieza hasta la cubierta: al cortar la maqueta, lo que queda por encima tampoco da sombra
const sombraCorte = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }); sombraCorte.onBeforeCompile = s => { s.uniforms.corte = G.corte; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vZc;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvZc=position.z;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float corte;varying float vZc;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(vZc>corte)discard;'); };
const casas = {}, PESO = { new: 5767133, orig: 575401, hoy: 38591 };
async function trae(v, prog) {
  if (casas[v]) return casas[v];
  return casas[v] = (async () => {
    const res = await fetch(`datos/casa_${v}.bin`); if (!res.ok) throw Error(res.status);
    const lec = res.body.getReader(), tr = []; let n = 0; for (; ;) { const { done, value } = await lec.read(); if (done) break; tr.push(value); n += value.length; prog && prog(Math.min(.8, n / PESO[v] * .8)); }
        const B = new Uint8Array(await new Response(new Blob(tr).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), nj = new DataView(B.buffer).getUint32(0, true), D = JSON.parse(new TextDecoder().decode(B.subarray(4, 4 + nj))), base = 4 + nj; let q = 0;
    const largo = (n, dst, st, of, k = 1) => { let a = 0; for (let i = 0; i < n; i++) { const u = B[q + i] | B[q + n + i] << 8 | B[q + 2 * n + i] << 16; a += u & 1 ? -(u + 1) / 2 : u / 2; dst[i * st + of] = a * k; } q += 3 * n; };
    const corto = (n, dst, st, of) => { let a = 0; for (let i = 0; i < n; i++) dst[i * st + of] = a = a + B[q + i] & 255; q += n; };
    const tex = n => luzHecha(`datos/${n}_${v}.webp`); for (const m of D.mallas) if (m.t) { textura(m.t).catch(() => { }); if (m.h > 0) relieve(m.t)?.catch(() => { }); }
    const negra = new T.DataTexture(new Uint8Array(4), 1, 1); negra.needsUpdate = true; const neutra = new T.DataTexture(new Uint8Array([0, 0, 255, 255]), 1, 1); neutra.needsUpdate = true; const nombres = v === 'new' ? ['cielo', 'croma', 'pcielo', 'sol_dic', 'sol_sep', 'sol_jun', 'luces', 'pluces'] : ['cielo', 'pcielo', 'sol_dic', 'sol_sep', 'sol_jun'], X = Object.fromEntries((await Promise.all(nombres.map(tex))).map((t, i) => [nombres[i], t])); prog && prog(.92);
    const L = { a: { tCielo: { value: X.cielo }, tCroma: { value: X.croma || neutra }, tLuces: { value: X.luces || negra }, tSol: { value: X.sol_dic } }, p: { tCielo: { value: X.pcielo }, tCroma: { value: neutra }, tLuces: { value: X.pluces || negra }, tSol: { value: negra } } };
    const g = new T.Group(), sub = { pb: new T.Group(), p1: new T.Group(), cub: new T.Group(), sitio: new T.Group(), perg: new T.Group() }, porSol = []; Object.values(sub).forEach(x => g.add(x));
    for (const m of D.mallas) {
      q = base + m.o; const nv = m.nv, I = new Uint32Array(m.ni); let hw = 0; for (let i = 0; i < m.ni; i++) { const c = B[q + i] | B[q + m.ni + i] << 8 | B[q + 2 * m.ni + i] << 16; I[i] = hw - c; if (!c) hw++; } q += 3 * m.ni;
      const p = new Float32Array(nv * 3), no = new Int8Array(nv * 4), nu = new Uint8Array(no.buffer), ti = new Uint8Array(nv * 4), da = new Uint8Array(nv * 4), b = new T.BufferGeometry(), A = (a, s, n) => new T.BufferAttribute(a, s, n);
      for (let j = 0; j < 3; j++) largo(nv, p, 3, j, m.s || D.esc); for (let j = 0; j < 3; j++) corto(nv, nu, 4, j); for (let j = 0; j < 3; j++) corto(nv, ti, 4, j); for (let j = 0; j < 3; j++) corto(nv, da, 4, j);
      b.setAttribute('position', A(p, 3)); b.setAttribute('normal', A(no, 4, true)); b.setAttribute('tin', A(ti, 4, true)); b.setAttribute('dat', A(da, 4)); b.setIndex(A(I, 1));
      if (m.l === 'v') { const l = new Uint8Array(nv * 4), S = [0, 1, 2].map(() => new Uint8Array(nv * 4)); for (let j = 0; j < 4; j++) corto(nv, l, 4, j); for (const s of S) for (let j = 0; j < 3; j++) corto(nv, s, 4, j); b.setAttribute('lz', A(l, 4, true)); const at = Object.fromEntries(['dic', 'sep', 'jun'].map((e, i) => [e, A(S[i], 4, true)])); b.setAttribute('ls', at.dic); porSol.push(e => b.setAttribute('ls', at[e])); if (m.c === 'modelo') { const u = new Uint16Array(nv * 2); for (let j = 0; j < 2; j++) largo(nv, u, 2, j); b.setAttribute('um', A(u, 2, true)); } }
      else { const u = new Uint16Array(nv * 2); for (let j = 0; j < 2; j++) largo(nv, u, 2, j); b.setAttribute('uv', A(u, 2, true)); }
      const o = new T.Mesh(b, await material(m, L)); o.castShadow = m.l !== 'p' && m.c !== 'luz' && m.c !== 'visillo'; o.receiveShadow = m.c !== 'luz'; if (m.l === 'a' && m.g === 'p1') o.customDepthMaterial = sombraCorte; if (m.c === 'visillo') o.renderOrder = 2; (sub[m.g] || sub.pb).add(o);
    }
    const plano = (k, m) => { const b = new T.BufferGeometry(); let P = null; if (k) { q = base + k[0]; P = new Float32Array(k[1] * 3); for (let j = 0; j < 3; j++) largo(k[1], P, 3, j, D.esc); b.setAttribute('position', new T.BufferAttribute(P, 3)); b.computeVertexNormals(); } const o = new T.Mesh(b, m); o.userData.P = P; return o; };
    if (D.vidrio) { const o = plano(D.vidrio, vidrio); o.renderOrder = 3; g.add(o); }
    const cor = D.corte.map(s => { const o = plano(s, matCorte); o.visible = false; g.add(o); return o; });
    const tipos = {}; D.est.forEach((e, i) => { const t = typeof e[0] === 'string' ? e[0] : 'mata', z = e[3], dst = z < 2.6 ? 'pb' : z < 6 ? 'p1' : 'cub'; (tipos[t + '|' + (t === 'trepa' || t === 'seto' || e[1] > 10.7 || e[1] < -3 || e[2] < -.4 ? 'sitio' : dst)] ||= []).push([e[1], e[2], z, e[4] * (typeof e[0] === 'string' ? 1 : 1.9), e[5] ?? i * 2.1]); });
    for (const k in tipos) { const [t, s] = k.split('|'); planta(sub[s], t, tipos[k]); }
    g.visible = false; mundo.add(g);
    const mall = D.mall.map(m => mallorquina(m, m.g === 'pb' ? sub.pb : sub.p1));
    D.plantas = cor.map(o => o.userData.P);
    const estacion = e => { L.a.tSol.value = X['sol_' + e]; porSol.forEach(f => f(e)); };
    return { D, g, sub, cor, mall, estacion };
  })();
}
// mallorquinas de librillo
const cMad = new T.Color(0x7f624a), mMad = new T.MeshStandardMaterial({ color: 0x7f624a, roughness: .75, side: T.DoubleSide });
function mallorquina(m, grupo) {
  const w = (m.a1 - m.a0) / m.n, h = m.z1 - m.z0, P = [], I = [], caja = (x0, x1, y0, y1, z0, z1, inc = 0) => { const o = P.length / 3; for (const [x, y, z] of [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]) P.push(x, y, z + (y > (y0 + y1) / 2 ? inc : -inc)); for (const [a, b, c, d] of [[0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [3, 0, 4, 7], [4, 5, 6, 7], [3, 2, 1, 0]]) I.push(o + a, o + b, o + c, o + a, o + c, o + d); };
  const e = .05, t = .018; caja(.004, e, -t, t, 0, h); caja(w - e, w - .004, -t, t, 0, h); caja(e, w - e, -t, t, 0, e); caja(e, w - e, -t, t, h - e, h); caja(e, w - e, -t, t, h / 2 - .03, h / 2 + .03);
  for (let z = e + .03; z < h - e - .02; z += .052) if (Math.abs(z - h / 2) > .05) caja(e, w - e, -.024, .024, z - .004, z + .004, -.016);
  let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g = g.toNonIndexed(); g.computeVertexNormals();
  const o = new T.InstancedMesh(g, mMad, m.n); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; grupo.add(o); return { m, w, o };
}
const _x = new T.Vector3(), _y = new T.Vector3(), _z = new T.Vector3(0, 0, 1), _m = new T.Matrix4();
function pliega(L, k) { const { m, w, o } = L, a = k * 87 * R, c = Math.cos(a), s = Math.sin(a), mitad = Math.ceil(m.n / 2); for (let i = 0; i < m.n; i++) { const izq = i < mitad, j = izq ? i : m.n - 1 - i, sg = izq ? 1 : -1, u = (izq ? m.a0 : m.a1) + sg * j * w * c, par = j % 2 === 0, off = par ? 0 : w * s; const du = sg * c, dv = (par ? 1 : -1) * s * m.f; _x.set(m.x ? du : dv, m.x ? dv : du, 0); _y.crossVectors(_z, _x); _m.makeBasis(_x, _y, _z); _m.setPosition(m.x ? u : m.b + off * m.f, m.x ? m.b + off * m.f : u, m.z0); o.setMatrixAt(i, _m); } o.instanceMatrix.needsUpdate = true; }

// ---------- acabado: suavizado, resplandor y exposición ----------
const conPost = !!r.getContext().getExtension('EXT_color_buffer_float') || !!r.getContext().getExtension('EXT_color_buffer_half_float');
const RT = conPost && new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter });
const post = conPost && new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: RT.texture }, expo: { value: 1 }, ojo: { value: 1 }, frio: { value: 0 }, px: { value: new T.Vector2() } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec2 u;uniform sampler2D t;uniform float expo,ojo,frio;uniform vec2 px;
  vec3 b(float l){vec2 d=px*exp2(l)*.75;return (textureLod(t,u+vec2(d.x,d.y*.4),l).rgb+textureLod(t,u+vec2(-d.x*.4,d.y),l).rgb+textureLod(t,u+vec2(-d.x,-d.y*.4),l).rgb+textureLod(t,u+vec2(d.x*.4,-d.y),l).rgb)*.25;}
  vec3 tono(vec3 c){float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<.74)return c;float d=.26,n=1.-d*d/(p+d-.74);c*=n/p;float g=1.-1./(.13*(p-n)+1.);return mix(c,vec3(n),g);}
  float az(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){vec3 c=textureLod(t,u,0.).rgb;vec3 g=b(2.)*.3+b(3.5)*.3+b(5.)*.25+b(6.5)*.15;
  vec3 m=(textureLod(t,vec2(.3,.45),7.).rgb+textureLod(t,vec2(.7,.45),7.).rgb+textureLod(t,vec2(.5,.6),7.).rgb)/3.;float lu=dot(m,vec3(.25,.6,.15))*expo;float a=mix(1.,clamp(pow(.36/max(lu,.02),.5),.6,2.4),ojo);
  c=mix(c,g,.09)+max(g-.9/expo,0.)*.16;c*=expo*a;c=tono(c);c=pow(c*mix(vec3(1.),vec3(.965,1.,1.065),frio),vec3(.92));float l=dot(c,vec3(.25,.6,.15));c=mix(vec3(l),c,1.05);vec2 q=u-.5;c*=1.-.32*pow(dot(q,q)*1.7,1.4);
  c=max(c,0.);gl_FragColor=vec4(mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.);gl_FragColor.rgb+=(az(gl_FragCoord.xy)-.5)/255.;}` })), escPost = new T.Scene(), camPost = new T.Camera(); if (post) { post.frustumCulled = false; escPost.add(post); }
const RTA = conPost && new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter }), RT8 = conPost && new T.WebGLRenderTarget(4, 4, { depthBuffer: false });
const suma = conPost && new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.ZeroFactor, uniforms: { t: { value: RT.texture }, k: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D t;uniform float k;void main(){gl_FragColor=vec4(min(textureLod(t,u,0.).rgb,vec3(30.)),k);}' })), escSuma = new T.Scene(); if (suma) { suma.frustumCulled = false; escSuma.add(suma); }
// suavizado de bordes para la imagen en movimiento
const fxaa = conPost && new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: RT8.texture }, px: { value: new T.Vector2() } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec2 u;uniform sampler2D t;uniform vec2 px;float L(vec3 c){return dot(c,vec3(.3,.59,.11));}
  void main(){vec3 m=texture2D(t,u).rgb;float a=L(texture2D(t,u+px*vec2(-1.,-1.)).rgb),b=L(texture2D(t,u+px*vec2(1.,-1.)).rgb),c=L(texture2D(t,u+px*vec2(-1.,1.)).rgb),d=L(texture2D(t,u+px*vec2(1.,1.)).rgb),e=L(m),lo=min(e,min(min(a,b),min(c,d))),hi=max(e,max(max(a,b),max(c,d)));if(hi-lo<max(.035,hi*.10)){gl_FragColor=vec4(m,1.);return;}
  vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float r=max((a+b+c+d)*.03125,.0078);g=clamp(g/(min(abs(g.x),abs(g.y))+r),-8.,8.)*px;vec3 A=.5*(texture2D(t,u+g*(-1./6.)).rgb+texture2D(t,u+g*(1./6.)).rgb),B=A*.5+.25*(texture2D(t,u-g*.5).rgb+texture2D(t,u+g*.5).rgb);float l=L(B);gl_FragColor=vec4(l<lo||l>hi?A:B,1.);}` })), escFx = new T.Scene(); if (fxaa) { fxaa.frustumCulled = false; escFx.add(fxaa); }
const NAC = tactil ? 14 : 32, halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }; let acu = 0;
function vuelca(quieta) { post.material.uniforms.t.value = quieta ? RTA.texture : RT.texture; if (quieta) { r.setRenderTarget(null); r.render(escPost, camPost); } else { r.setRenderTarget(RT8); r.render(escPost, camPost); r.setRenderTarget(null); r.render(escFx, camPost); } }
function acumula() { // una imagen más para la media
  const w = app.clientWidth, h = app.clientHeight, i = acu + 1; cam.setViewOffset(w, h, halton(i, 2) - .5, halton(i, 3) - .5, w, h); const p0 = luz.position.clone(), a = halton(i, 5) * 6.283, q = .62 * Math.sqrt(halton(i, 7)); luz.position.add(_x.set(Math.cos(a) * q, Math.sin(a) * q * .7, Math.sin(a) * q)); r.shadowMap.needsUpdate = true;
  r.setRenderTarget(RT); r.render(esc, cam); suma.material.uniforms.k.value = 1 / i; const ac = r.autoClear; r.autoClear = false; RTA.texture.generateMipmaps = i < 5 || i % 4 === 0 || i === NAC; r.setRenderTarget(RTA); r.render(escSuma, camPost); r.autoClear = ac; cam.clearViewOffset(); luz.position.copy(p0); acu = i; if (RTA.texture.generateMipmaps) vuelca(true); else r.setRenderTarget(null); if (i === NAC) r.shadowMap.needsUpdate = true;
}
// reflejos: cada estancia se captura desde su centro
const cubo = new T.WebGLCubeRenderTarget(tactil ? 128 : 256, { type: conPost ? T.HalfFloatType : T.UnsignedByteType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), camCubo = new T.CubeCamera(.08, 900, cubo); esc.add(camCubo); const vacio = new T.WebGLCubeRenderTarget(1); G.cubo.value = vacio.texture;
// luminosidad media de la estancia (media geométrica de la captura), para fijar la exposición como una cámara
const rtM = new T.WebGLRenderTarget(1, 1, { generateMipmaps: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter }), pxM = new Uint8Array(4), escM = new T.Scene(), medM = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { c: { value: cubo.texture }, l: { value: Math.log2(cubo.width) - 4 } }, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `uniform samplerCube c;uniform float l;void main(){float s=0.,n=0.;for(int i=0;i<160;i++){float f=float(i),z=1.-(2.*f+1.)/160.,a=f*2.399963,q=sqrt(1.-z*z);float w=z<-.6?.5:1.;s+=w*log2(max(dot(textureLod(c,vec3(q*cos(a),z,q*sin(a)),l).rgb,vec3(.25,.6,.15)),1e-4));n+=w;}float v=clamp((s/n+14.)/16.,0.,.9999)*255.;gl_FragColor=vec4(floor(v)/255.,fract(v),0.,1.);}` })); medM.frustumCulled = false; escM.add(medM); let expoSala = 4, medida = 0;
function mide() { const a = r.getRenderTarget(); r.setRenderTarget(rtM); r.render(escM, camPost); r.readRenderTargetPixels(rtM, 0, 0, 1, 1, pxM); r.setRenderTarget(a); const lg = (pxM[0] + pxM[1] / 255) / 255 * 16 - 14; return 2 ** lg; }
let refK = '', refT = 0, refV = 0, refPide = 0;
function refleja(s, dt) {
  const k = s ? ver + s.k : ''; if (k !== refK) { refK = k; refPide = s ? .001 : 0; G.uRef.value = refV = 0; } if (!s) return;
  if (refPide) { refT += dt; if (refT >= refPide) { refPide = refT = 0; const n = s.v ? 3.4 : 0, alto = { salon: 2.7, cocina: 2.7, hall: 2.7 }[s.k] || (s.v ? 3.2 : 2.7), [cx, cy] = s.c; G.uRef.value = 0; camCubo.position.set(cx, n + 1.55, -cy); G.cPos.value.copy(camCubo.position); G.cMin.value.set(s.b[0], n, -s.b[3]); G.cMax.value.set(s.b[2], n + alto, -s.b[1]); G.cubo.value = vacio.texture; camCubo.update(r, esc); G.cubo.value = cubo.texture; medida = mide(); expoSala = lim(4.6 * (.045 / medida) ** .6 * mez(luzObj > .5 ? .8 : .62, 1, paso(-3, 9, sol(hora, ep).el / R)), 2.4, 15); refV = Math.max(refV, .01); } }
  if (refV > 0 && refV < 1) { refV = Math.min(1, refV + dt * 3); sucio = true; } G.uRef.value = suave(refV);
}

// ---------- estado ----------
let ver = 'new', casa = null, modo = 'paseo', ep = 'dic', hora = 12, mallK = 1, mallObj = 1, corte = 2, parada = 0, sucio = true, sombra = true, perg = true, luces = null, luzK = 0;
const yo = { x: 14.5, y: 5.6, z: -.15, zv: -.15, yaw: 200 * R, pit: 0, yv: 200 * R, pv: 0, vx: 0, vy: 0 }, OJO = 1.6;
let frioK = 0, tardeK = 1, expo = .6, destino = null, guia = null, tocado = false;
const maq = { gi: -145, al: 30, dist: 34, gv: -145, av: 30, dv: 34, cx: 3.2, cy: 6, cz: 2.4 };
function suelo(x, y, z) { let m = -9; for (const s of casa.D.suelo) if (x >= s[0] && x <= s[1] && y >= s[2] && y <= s[3]) { const h = s[6] === 'x' ? mez(s[4], s[5], (x - s[0]) / (s[1] - s[0])) : s[6] === 'y' ? mez(s[4], s[5], (y - s[2]) / (s[3] - s[2])) : s[4]; if (h <= z + .45 && h > m) m = h; } return m; }
const RAD = .2, esPoste = s => s[0] < -2.55 && s[2] < -2.55 && s[0] > -2.8 && s[2] > -2.8 && s[5] < 2.5;
function empuja(p, z) { for (let k = 0; k < 4; k++) { let toca = false; for (const s of casa.D.seg) { if (s[5] < z + .32 || s[4] > z + 1.75 || (!perg && esPoste(s))) continue; const dx = s[2] - s[0], dy = s[3] - s[1], L = dx * dx + dy * dy, t = L ? lim(((p.x - s[0]) * dx + (p.y - s[1]) * dy) / L, 0, 1) : 0, ex = p.x - s[0] - t * dx, ey = p.y - s[1] - t * dy, d = Math.hypot(ex, ey); if (d < RAD && d > 1e-6) { p.x += ex / d * (RAD - d); p.y += ey / d * (RAD - d); toca = true; } } if (!toca) return true; } return false; }
function anda(dx, dy) { // devuelve cuánto ha avanzado
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / .12)); let av = 0; for (let i = 0; i < n; i++) { const p = { x: yo.x + dx / n, y: yo.y + dy / n }; empuja(p, yo.z); const h = suelo(p.x, p.y, yo.z); if (h < yo.z - .62) break; const d = Math.hypot(p.x - yo.x, p.y - yo.y); if (d > .4) break; av += d; yo.x = p.x; yo.y = p.y; yo.z = h; } return av; }
const dentro = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const nivel = z => z < 1.75 ? 0 : z < 5.2 ? 1 : 2, enBalcon = () => ver === 'new' && nivel(yo.z) === 1 && yo.x < 2.5 && yo.y < 3.7;
function sala() { const n = nivel(yo.z); return casa.D.rooms.find(q => q.v === n && q.p.some(p => dentro(p, yo.x, yo.y))); }
const seco = () => { yo.yv = yo.yaw; yo.pv = yo.pit; yo.zv = yo.z; };

// ---------- sol y cielo ----------
const c = s => new T.Color(s), PAL = { alto: [c('#3f7fc4'), c('#c3d6e4')], bajo: [c('#7f92bd'), c('#f0c3a4')], ras: [c('#6b78a8'), c('#eda182')], no: [c('#262f49'), c('#6d6379')] }, ca = new T.Color(), cb = new T.Color();
function pinta() {
  const q = sol(hora, ep), g = q.el / R, k1 = paso(4, 24, g), k0 = paso(-2, 7, g), kn = paso(-7, -1, g);
  [0, 1].forEach(i => { const o = i ? G.horiz.value : G.cielo.value; o.copy(PAL.no[i]).lerp(PAL.ras[i], kn).lerp(PAL.bajo[i], k0).lerp(PAL.alto[i], k1); });
  G.dirSol.value.set(q.x, q.z, -q.y).normalize(); G.cSol.value.set('#ff8a4a').lerp(ca.set('#fff1d8'), Math.sqrt(k1)).multiplyScalar(paso(-4, 2, g));
  luz.position.set(q.x, Math.max(q.z, .03), -q.y).multiplyScalar(60).add(centro); luz.intensity = g > 0 ? mez(2.6, 4.8, paso(0, 26, g)) * paso(0, 2.5, g) : 0; luz.color.set('#ff9d5c').lerp(ca.set('#fff1de'), Math.sqrt(paso(1, 22, g)));
  amb.color.copy(ca.copy(G.cielo.value).lerp(G.horiz.value, .55)).lerp(cb.set('#fffaf2'), .55); amb.groundColor.copy(amb.color).lerp(cb.set('#c9a98a'), .35); amb.intensity = mez(.42, 3.3, paso(-6, 16, g));
  G.uCielo.value.copy(amb.color).multiplyScalar(amb.intensity / Math.PI); G.uSol.value.copy(luz.color).multiplyScalar(luz.intensity / Math.PI);
  const f = lim((hora - dia[ep][0]) / (dia[ep][1] - dia[ep][0]), 0, 1); G.uHoras.value.set(f < .5 ? lim((.5 - f) / .3, 0, 1) : 0, f < .5 ? lim((f - .2) / .3, 0, 1) : lim((.8 - f) / .3, 0, 1), f > .5 ? lim((f - .5) / .3, 0, 1) : 0);
  esc.fog.color.copy(G.horiz.value);
  $('hora-o').textContent = $('reloj').textContent = hhmm(hora); $('reloj').dateTime = hhmm(hora); $('hora').value = hora;
  const m = entra(q), t = `El ${EPOCA[ep].n} a las ${hhmm(hora)}, `; $('dato').textContent = m === null ? `${EPOCA[ep].n[0]}${EPOCA[ep].n.slice(1)}, ${hhmm(hora)}.` : m.d < 0 ? t + 'el sol está ya en el horizonte.' : m.d < .05 ? t + 'el comedor está a la sombra.' : (m.d > 3.85 ? t + 'el sol cruza todo el comedor' : t + `el sol entra ${coma(m.d)} m en el comedor`) + (m.k < .8 ? ', tamizado por las lamas.' : '.');
  tardeK = mez(1.6, 1, paso(1, 20, g)); if (luces === null) luzObj = g < 7 ? 1 : 0; sombra = sucio = true; pideRef();
}
let luzObj = 0; const pideRef = () => { if (refK) { refPide = .22; refT = 0; } };
function epoca(e) { const f = (hora - dia[ep][0]) / (dia[ep][1] - dia[ep][0]); ep = e; const [a, b] = dia[e]; $('hora').min = (a - .3).toFixed(2); $('hora').max = (b + .8).toFixed(2); hora = lim(a + f * (b - a), a - .3, b + .8); marca('epoca', 'e', e); if (casa) casa.estacion(e); pinta(); }
const marca = (id, k, v) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset[k] === String(v)));

// ---------- versiones ----------
async function version(v, primera) {
  if (v === ver && !primera) return; marca('estado', 'v', v); let n; try { if (!primera) $('velo').classList.add('si'); n = await trae(v, primera ? p => { $('barra').style.transform = `scaleX(${p})`; } : null); } catch (e) { $('velo').classList.remove('si'); $('carga-t').textContent = 'No se ha podido cargar la casa. Recarga la página.'; marca('estado', 'v', ver); throw e; }
  if (!primera) await new Promise(s => setTimeout(s, reduce ? 0 : 240));
  if (casa) casa.g.visible = false; casa = n; ver = v; casa.g.visible = true; jardin.visible = agua.visible = v !== 'hoy'; setos.visible = v === 'orig'; $('extras').hidden = $('b-luz').hidden = v !== 'new'; casa.estacion(ep); refK = '';
  casa.mall.forEach(L => pliega(L, mallK)); if (guia && v !== 'new') paraGuia();
  const h = suelo(yo.x, yo.y, yo.z + .4); if (h < -5 || Math.abs(h - yo.z) > .7) colocar(PARADAS[parada]); else { yo.z = yo.zv = h; const p = { x: yo.x, y: yo.y }; if (!empuja(p, h)) colocar(PARADAS[parada]); else { yo.x = p.x; yo.y = p.y; } }
  cortar(corte); botones(); textos(); pinta(); $('velo').classList.remove('si');
}
function cortar(n) { corte = n; marca('cortes', 'c', n); const k = modo === 'maqueta' ? n : 2; casa.sub.cub.visible = k > 1; casa.sub.p1.visible = k > 0; casa.sub.perg.visible = perg && k > 0; casa.cor[0].visible = k === 0; casa.cor[1].visible = k === 1; G.corte.value = k > 1 ? 99 : k ? 6 : 2.7; G.abre.value = k > 1 ? 0 : 1; etiquetas(); sombra = sucio = true; }

// ---------- paradas ----------
const nombre = p => ver === 'orig' && p.no || ver === 'hoy' && p.nh || p.n, valida = p => p.t[ver] !== undefined;
function botones() { $('paradas').innerHTML = PARADAS.map((p, i) => valida(p) ? `<button data-i="${i}">${nombre(p)}</button>` : '').join(''); actual(); }
function actual() { $('paradas').querySelectorAll('button').forEach(b => { const si = modo === 'paseo' && +b.dataset.i === parada; b.setAttribute('aria-current', si); if (si) $('paradas').scrollTo({ left: b.offsetLeft - $('paradas').clientWidth * .35, behavior: reduce ? 'auto' : 'smooth' }); }); }
function colocar(p) { const e = p[ver] || {}; [yo.x, yo.y] = e.p || p.p; yo.z = e.z ?? p.z; yo.z = suelo(yo.x, yo.y, yo.z + .3); yo.yaw = (e.r ?? p.r) * R; yo.pit = (e.i ?? p.i ?? 0) * R; seco(); destino = null; yo.vx = yo.vy = 0; }
let ultima = '';
function ficha(t, p, d) { const F = $('ficha'); if ($('f-t').textContent === t && $('f-p').textContent === p) { $('f-d').textContent = d; return; } $('f-t').textContent = t; $('f-p').textContent = p; $('f-d').textContent = d; if (!reduce) { F.classList.remove('sube'); void F.offsetWidth; F.classList.add('sube'); } }
function textos() {
  const p = PARADAS[parada], s = modo === 'paseo' && sala();
  if (modo === 'maqueta') { ficha({ hoy: 'La estructura, hoy', orig: 'El proyecto original', new: 'Con vuestros cambios' }[ver], { hoy: 'Pilares, forjados y escalera, tal como están.', orig: 'La casa de los planos de 2021.', new: perg ? 'Balcón, claraboya, mirador y una pérgola metálica que se monta aparte.' : 'Así queda la casa antes de montar la pérgola.' }[ver], ''); return; }
  const cerca = Math.hypot(yo.x - (p[ver]?.p || p.p)[0], yo.y - (p[ver]?.p || p.p)[1]) < 2.4 && Math.abs(yo.z - p.z) < 1, k = s ? s.k : 'fuera' + nivel(yo.z) + enBalcon(), clave = [ver, parada, cerca, k, !!guia].join(); if (clave === ultima) return; ultima = clave;
  const nom = s ? s.n : nivel(yo.z) === 2 ? 'Mirador' : nivel(yo.z) === 1 ? enBalcon() ? 'Balcón' : 'Patio de la planta primera' : 'Exterior', al = s && (ALTOS[ver]?.[s.k] || ALTOS.x[s.k]);
  ficha(cerca || guia ? (p.tt || nombre(p)) : nom, cerca || guia ? p.t[ver] || '' : '', s ? (cerca || guia ? s.n + ', ' : '') + `${coma(s.a)} m²` + (al ? `, techo ${al}` : '') : '');
}
async function ir(i) { if (modo === 'maqueta') cambiaModo('paseo'); paraGuia(); const p = PARADAS[i]; $('velo').classList.add('si'); await new Promise(s => setTimeout(s, reduce ? 0 : 320)); parada = i; colocar(p); if (p.f !== undefined) { const [a, b] = dia[ep]; hora = mez(a, b, p.f); } ultima = ''; textos(); actual(); pinta(); $('velo').classList.remove('si'); }

// ---------- visita guiada ----------
const botGuia = a => { $('b-guia').setAttribute('aria-pressed', a); $('b-guia-t').textContent = a ? 'Parar' : 'Llévame tú'; app.classList.toggle('guiada', a); };
function paraGuia() { if (!guia) return; guia = null; botGuia(false); ultima = ''; }
async function empiezaGuia() { if (ver !== 'new') await version('new'); if (modo === 'maqueta') cambiaModo('paseo'); if (parada >= PARADAS.length - 1 || Math.hypot(yo.x - PARADAS[parada].p[0], yo.y - PARADAS[parada].p[1]) > .8 || Math.abs(yo.z - PARADAS[parada].z) > .5) { const i = parada >= PARADAS.length - 1 ? 0 : parada; await ir(i); } quitaPista(); if (!perg) ponPerg(true); guia = { fase: 'mira', t: 0, y0: yo.yaw, p0: yo.pit }; ultima = ''; botGuia(true); }
const giro = (a, b) => ((b - a + Math.PI * 3) % (2 * Math.PI)) - Math.PI;
function camino(pts) { const cu = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], 0)), false, 'centripetal'); return { cu, L: cu.getLength() }; }
function guiaPaso(dt) {
  const p = PARADAS[parada]; guia.t += dt;
  if (guia.fase === 'mira') { const M = p.m || [[p.r, p.i || 0]], D = 4, n = M.length, k = Math.min(guia.t / D, n); const i = Math.min(Math.floor(k), n - 1), A = i ? M[i - 1].map(v => v * R) : [guia.y0, guia.p0], B = M[i].map(v => v * R), f = suave(lim((k - i) * 1.25, 0, 1)); yo.yaw = A[0] + giro(A[0], B[0]) * f; yo.pit = mez(A[1], B[1], f);
    if (guia.t > D * n + 1) { if (parada === PARADAS.length - 1) { paraGuia(); return; } const s = PARADAS[parada + 1]; const cam = camino([[yo.x, yo.y], ...(s.c || []), s.p]); const h0 = hora; guia = { fase: 'anda', t: 0, d: 0, ...cam, h0, h1: s.f === undefined ? h0 : mez(...dia[ep], s.f) }; } }
  else { const s = PARADAS[parada + 1], v = 1.3 * suave(lim(guia.t / 1.6, .08, 1)) * lim((guia.L - guia.d) / 1.4, .12, 1); guia.d = Math.min(guia.L, guia.d + v * dt); const a = guia.cu.getPointAt(guia.d / guia.L), b = guia.cu.getPointAt(Math.min(1, (guia.d + 1.1) / guia.L)); yo.x = a.x; yo.y = a.y; const h = suelo(yo.x, yo.y, yo.z); if (h > -5) yo.z = h; const rest = guia.L - guia.d, fin = lim(1 - rest / 2, 0, 1), dir = rest > .05 ? Math.atan2(b.y - a.y, b.x - a.x) : yo.yaw, fy = s.m ? s.m[0][0] * R : s.r * R, obj = dir + giro(dir, fy) * suave(fin); yo.yaw += giro(yo.yaw, obj) * Math.min(1, dt * 2.2); yo.pit += ((s.i || 0) * R * fin - .05 * (1 - fin) - yo.pit) * Math.min(1, dt * 1.8);
    const nh = mez(guia.h0, guia.h1, suave(guia.d / guia.L)); if (Math.abs(nh - hora) > .02) { hora = nh; pinta(); }
    if (guia.L - guia.d < .02) { parada++; actual(); ultima = ''; guia = { fase: 'mira', t: 0, y0: yo.yaw, p0: yo.pit }; } }
  sucio = true;
}

// ---------- controles ----------
const teclas = {}, joy = { x: 0, y: 0 }; const quitaPista = () => { if (!tocado) { tocado = true; $('pista').classList.add('no'); } };
{ const act = new Map(); let mov = 0, t0 = 0, pinza = 0;
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); act.set(e.pointerId, [e.clientX, e.clientY]); cv.classList.add('va'); cierra(); if (act.size === 1) { mov = 0; t0 = performance.now(); } pinza = 0; });
  cv.addEventListener('pointermove', e => { const a = act.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; act.set(e.pointerId, [e.clientX, e.clientY]); mov += Math.abs(dx) + Math.abs(dy); if (mov < 5) return; quitaPista();
    if (modo === 'maqueta') { if (act.size === 2) { const [p, q] = [...act.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (pinza) maq.dist = lim(maq.dist * pinza / d, 9, 70); pinza = d; } else { maq.gi -= dx * .3; maq.al = lim(maq.al + dy * .25, 4, 88); maq.obj = 0; } }
    else { paraGuia(); const s = cam.fov * R / cv.clientHeight * 1.15; yo.yaw += dx * s; yo.pit = lim(yo.pit + dy * s, -1.2, 1.25); } sucio = true; });
  const fin = e => { if (!act.delete(e.pointerId)) return; if (!act.size) cv.classList.remove('va'); if (e.type === 'pointerup' && mov < 7 && performance.now() - t0 < 450 && modo === 'paseo') toque(e); };
  cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin);
  cv.addEventListener('wheel', e => { e.preventDefault(); if (modo === 'maqueta') maq.dist = lim(maq.dist * Math.exp(e.deltaY * .001), 9, 70); else fovObj = lim(fovObj + e.deltaY * .02, 36, 80); sucio = true; }, { passive: false });
  const K = { KeyW: 'av', ArrowUp: 'av', KeyS: 'at', ArrowDown: 'at', KeyA: 'iz', KeyD: 'de', ArrowLeft: 'gi', ArrowRight: 'gd', KeyQ: 'gi', KeyE: 'gd' };
  addEventListener('keydown', e => { if (e.key === 'Escape') { if (app.classList.contains('limpia')) ponLimpia(false); cierra(); return; } const k = K[e.code]; if (!k || e.target.matches('input') || e.ctrlKey || e.metaKey) return; if (e.target.matches('button') && e.code.startsWith('Arrow')) return; e.preventDefault(); teclas[k] = 1; quitaPista(); paraGuia(); destino = null; }); addEventListener('keyup', e => { const k = K[e.code]; if (k) teclas[k] = 0; }); addEventListener('blur', () => { for (const k in teclas) teclas[k] = 0; });
  const J = $('joy'), P = J.firstElementChild; let id = null; const mv = e => { const b = J.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 2 - 1, y = (e.clientY - b.top) / b.height * 2 - 1, l = Math.max(1, Math.hypot(x, y)); joy.x = x / l; joy.y = y / l; P.style.transform = `translate(${joy.x * 30}px,${joy.y * 30}px)`; sucio = true; };
  J.addEventListener('pointerdown', e => { id = e.pointerId; J.setPointerCapture(id); quitaPista(); paraGuia(); destino = null; mv(e); }); J.addEventListener('pointermove', e => { if (e.pointerId === id) mv(e); }); const s = e => { if (e.pointerId === id) { id = null; joy.x = joy.y = 0; P.style.transform = ''; } }; J.addEventListener('pointerup', s); J.addEventListener('pointercancel', s);
}
const ray = new T.Raycaster();
function toque(e) { paraGuia(); quitaPista(); const b = cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), cam); ray.far = 30; const o = ray.ray.origin, d = ray.ray.direction; if (d.y > -.02) return;
  const h = ray.intersectObjects(Object.values(casa.sub).flatMap(g => g.children.filter(m => !m.isInstancedMesh)), false)[0]; let x, y; if (h) { x = h.point.x; y = -h.point.z; } else { const t = (yo.z - o.y) / d.y; x = o.x + d.x * t; y = -(o.z + d.z * t); } destino = { x, y, t: 0 }; sucio = true; }
let fovObj = 60;
function cambiaModo(m) { if (m === modo) return; paraGuia(); cierra(); modo = m; app.classList.toggle('maqueta', m === 'maqueta'); app.classList.toggle('paseo', m !== 'maqueta'); $('b-maq').setAttribute('aria-pressed', m === 'maqueta'); $('b-maq').title = m === 'maqueta' ? 'Volver dentro' : 'Ver la maqueta'; $('b-maq').setAttribute('aria-label', $('b-maq').title); quitaPista(); cam.near = m === 'maqueta' ? 1 : .06; if (m === 'maqueta') { maq.dv = maq.dist * 1.25; maq.gv = maq.gi - 25; } med(true); cortar(corte); ultima = ''; textos(); actual(); }
const cierra = () => { $('sol').classList.remove('ab'); app.classList.remove('menu'); $('b-sol').setAttribute('aria-expanded', false); };
function ponPerg(v) { perg = v; marca('perg', 'p', +v); casa.sub.perg.visible = v; ultima = ''; textos(); pinta(); }
function ponLuces(v) { luces = v; luzObj = v ? 1 : 0; sucio = true; pideRef(); }
$('estado').onclick = e => { const v = e.target.dataset.v; if (v) version(v); };
$('epoca').onclick = e => { const v = e.target.dataset.e; if (v) epoca(v); };
$('mall').onclick = e => { const v = e.target.dataset.m; if (v) { mallObj = +v; marca('mall', 'm', v); sucio = true; } };
$('perg').onclick = e => { const v = e.target.dataset.p; if (v) ponPerg(v === '1'); };
// información y pantalla limpia: se recuerdan en este navegador
const guardado = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
function ponInfo(a) { app.classList.toggle('info', a); $('b-info').setAttribute('aria-pressed', a); guardado('olivereta-info', +a); }
function ponLimpia(a) { cierra(); app.classList.toggle('limpia', a); const b = $('b-limpia'), t = a ? 'Volver a mostrar los controles' : 'Dejar solo la casa'; b.setAttribute('aria-pressed', a); b.setAttribute('aria-label', t); b.title = t; b.querySelector('use').setAttribute('href', a ? '#i-vuelve' : '#i-limpia'); }
$('b-info').onclick = () => { cierra(); ponInfo(!app.classList.contains('info')); }; $('b-limpia').onclick = () => ponLimpia(!app.classList.contains('limpia')); if (guardado('olivereta-info') === '1') ponInfo(true);
$('b-luz').onclick = () => ponLuces(luzObj < .5);
$('cortes').onclick = e => { const v = e.target.dataset.c; if (v) { cortar(+v); if (v !== '2' && maq.al < 50) maq.obj = 64; maq.dist = v !== '2' ? Math.min(maq.dist, cam.aspect < 1 ? 31 : 27) : Math.max(maq.dist, 34); } };
$('hora').addEventListener('input', e => { paraGuia(); hora = +e.target.value; pinta(); });
$('b-sol').onclick = () => { const a = $('sol').classList.toggle('ab'); app.classList.toggle('menu', a); $('b-sol').setAttribute('aria-expanded', a); };
$('b-guia').onclick = () => { cierra(); guia ? paraGuia() : empiezaGuia(); }; $('b-maq').onclick = () => cambiaModo(modo === 'maqueta' ? 'paseo' : 'maqueta');
$('paradas').onclick = e => { const b = e.target.closest('button'); if (b) { quitaPista(); cierra(); ir(+b.dataset.i); } };

// si el móvil retira la gráfica (al cambiar de aplicación, por ejemplo), la visita se vuelve a abrir en el mismo sitio
const sesion = (k, v) => { try { if (v === undefined) { const a = sessionStorage.getItem(k); sessionStorage.removeItem(k); return a; } sessionStorage.setItem(k, v); } catch { return null; } };
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); const ya = Date.now(), otra = ya - (+sesion('olivereta-corte') || 0) < 30000; sesion('olivereta-corte', ya); if (casa) sesion('olivereta-sitio', JSON.stringify({ x: yo.x, y: yo.y, z: yo.z, yaw: yo.yaw, pit: yo.pit, ep, hora, parada }));
  const abre = () => { if (otra) { const q = $('pista'); q.classList.remove('no'); q.textContent = 'La vista 3D se ha detenido. Recarga la página para seguir.'; } else location.reload(); }; if (document.hidden) document.addEventListener('visibilitychange', abre, { once: true }); else abre(); });
// ficha técnica: cinco toques en el olivo. Sirve para saber qué ha pasado si algo se ve mal en un aparato concreto
{ let n = 0, t = 0; document.querySelector('h1').addEventListener('click', () => { const a = Date.now(); n = a - t < 900 ? n + 1 : 1; t = a; if (n < 5) return; n = 0; const g = r.getContext(), i = g.getExtension('WEBGL_debug_renderer_info'), mal = informe.filter(q => q[1] !== 'bien'), pr = g.getShaderPrecisionFormat(g.FRAGMENT_SHADER, g.HIGH_FLOAT), o = document.createElement('pre'); o.id = 'tecnica';
  o.textContent = [navigator.userAgent, i ? g.getParameter(i.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER), `pantalla ${innerWidth} × ${innerHeight}, densidad ${devicePixelRatio}, se pinta a ${escalaPx.toFixed(2)}`, `texturas ${motor.ligero ? 'de móvil' : 'grandes'}: ${informe.length}, con aviso ${mal.length}`, ...mal.map(q => '  ' + q.join(': ')), `tamaño máximo ${g.getParameter(g.MAX_TEXTURE_SIZE)}, unidades ${g.getParameter(g.MAX_TEXTURE_IMAGE_UNITS)}, precisión ${pr.precision}`, `cara de delante ${caraBien() ? 'bien' : 'AL REVÉS'}, acabado ${conPost ? 'sí' : 'no'}, error ${g.getError()}`, `${ver} ${ep} ${hhmm(hora)} exposición ${r.toneMappingExposure.toFixed(2)} / ${expoSala.toFixed(2)}`].join('\n'); o.onclick = () => o.remove(); $('tecnica')?.remove(); app.append(o); }); }

// ---------- etiquetas de la maqueta y plano de líneas ----------
let etqs = [];
function etiquetas() { const n = modo === 'maqueta' && corte < 2 ? corte : -1; etqs = casa.D.rooms.filter(q => q.v === n && !/^escalera/.test(q.k)); $('etq').innerHTML = etqs.map(() => '<span><b></b></span>').join(''); [...$('etq').children].forEach((s, i) => { s.firstChild.textContent = etqs[i].n; s.append(coma(etqs[i].a) + ' m²'); }); }
const mini = $('mini').getContext('2d');
function plano() { const W = 360, H = 400, e = 24, X = x => 60 + x * e, Y = y => H - 44 - y * e, n = nivel(yo.z), D = casa.D, a = D.plantas[Math.min(n, 1)]; mini.clearRect(0, 0, W, H); const L = n ? 1 : 0; mini.fillStyle = '#ffffff1f'; D.rooms.filter(q => q.v === L).forEach(q => q.p.forEach(p => { mini.beginPath(); p.forEach(([x, y]) => mini.lineTo(X(x), Y(y))); mini.fill(); }));
  mini.strokeStyle = '#ffffff8c'; mini.lineWidth = 1.5; if (ver === 'new' && n === 0 && perg) { mini.setLineDash([5, 5]); mini.strokeRect(X(-2.72), Y(11.54), 2.6 * e, 11.74 * e); mini.setLineDash([]); } if (ver === 'new' && n === 1) mini.strokeRect(X(-.2), Y(3.6), 2.6 * e, 3.8 * e); if (n === 2) { mini.fillStyle = '#ffffff40'; mini.fillRect(X(4.5), Y(8.39), 4.35 * e, 4.41 * e); }
  mini.fillStyle = '#fffffff2'; if (a) { mini.beginPath(); for (let i = 0; i < a.length; i += 9) { mini.moveTo(X(a[i]), Y(a[i + 1])); mini.lineTo(X(a[i + 3]), Y(a[i + 4])); mini.lineTo(X(a[i + 6]), Y(a[i + 7])); mini.closePath(); } mini.fill(); } else { mini.strokeStyle = '#fff'; mini.lineWidth = 2; mini.beginPath(); D.seg.forEach(s => { if (s[4] < 3 && s[5] < 8 && s[4] > -.5) { mini.moveTo(X(s[0]), Y(s[1])); mini.lineTo(X(s[2]), Y(s[3])); } }); mini.stroke(); }
  const x = lim(X(yo.x), 12, W - 12), y = lim(Y(yo.y), 12, H - 12), f = cam.fov * R * Math.min(cam.aspect, 1.5) / 2, gr = mini.createRadialGradient(x, y, 4, x, y, 78); gr.addColorStop(0, '#ffc98fd9'); gr.addColorStop(1, '#ffc98f00'); mini.fillStyle = gr; mini.beginPath(); mini.moveTo(x, y); mini.arc(x, y, 78, -yo.yv - f, -yo.yv + f); mini.fill(); mini.fillStyle = '#ffc98f'; mini.beginPath(); mini.arc(x, y, 8, 0, 7); mini.fill();
  mini.save(); mini.translate(334, 36); mini.rotate(Math.PI / 2 - NORTE); mini.fillStyle = '#ffffffd9'; mini.beginPath(); mini.moveTo(0, -19); mini.lineTo(8, 9); mini.lineTo(-8, 9); mini.fill(); mini.restore(); mini.font = '500 27px "Instrument Sans",sans-serif'; mini.textAlign = 'center'; mini.fillText('N', 298, 45); }

// ---------- bucle ----------
function med(seca) { const w = app.clientWidth, h = app.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; if (seca !== false) { fovObj = modo === 'maqueta' ? 30 : w < h ? 74 : 60; cam.fov = fovObj; } cam.updateProjectionMatrix(); if (RT) { const pw = Math.max(1, Math.floor(w * escalaPx)), ph = Math.max(1, Math.floor(h * escalaPx)); RT.setSize(pw, ph); RTA.setSize(pw, ph); RT8.setSize(pw, ph); fxaa.material.uniforms.px.value.set(1 / pw, 1 / ph); post.material.uniforms.px.value.set(1 / pw, 1 / ph); } sucio = true; }
new ResizeObserver(() => med()).observe(app);
const v3 = new T.Vector3(); let antes = 0, lento = 0;
function cuadro(ah) { requestAnimationFrame(cuadro); if (!casa || document.hidden) { antes = ah; return; } const dt = Math.min(.06, (ah - antes) / 1000); antes = ah; paso1(dt); }
function paso1(dt, fuerza) {
  if (Math.abs(mallObj - mallK) > .001) { mallK = reduce ? mallObj : mallK + Math.sign(mallObj - mallK) * Math.min(Math.abs(mallObj - mallK), dt * .8); casa.mall.forEach(L => pliega(L, suave(mallK))); sombra = sucio = true; pideRef(); }
  if (Math.abs(luzObj - luzK) > .002) { luzK += (luzObj - luzK) * (fuerza || reduce ? 1 : Math.min(1, dt * 3.2)); if (Math.abs(luzObj - luzK) <= .002) luzK = luzObj; sucio = true; } if (($('b-luz').getAttribute('aria-pressed') === 'true') !== luzObj > .5) $('b-luz').setAttribute('aria-pressed', luzObj > .5);
  if (Math.abs(fovObj - cam.fov) > .02) { cam.fov += (fovObj - cam.fov) * Math.min(1, dt * 10); cam.updateProjectionMatrix(); sucio = true; }
  if (modo === 'paseo') {
    if (guia) guiaPaso(dt); else {
      let f = (teclas.av || 0) - (teclas.at || 0) - joy.y, l = (teclas.de || 0) - (teclas.iz || 0) + joy.x, g = (teclas.gi || 0) - (teclas.gd || 0); if (g) { yo.yaw += g * dt * 1.6; sucio = true; }
      if (destino) { const dx = destino.x - yo.x, dy = destino.y - yo.y, d = Math.hypot(dx, dy); destino.t += dt; if (d < .15 || destino.t > 9) destino = null; else { const v = Math.min(2, d * 2.2 + .25) * suave(lim(destino.t * 2.5, .1, 1)) * dt, a = anda(dx / d * v, dy / d * v); if (a < v * .12) { destino.p = (destino.p || 0) + dt; if (destino.p > .4) destino = null; } sucio = true; } }
      const n = Math.hypot(f, l), k = Math.min(1, dt * 6.5); if (n > 1) { f /= n; l /= n; } const cy = Math.cos(yo.yaw), sy = Math.sin(yo.yaw); yo.vx += ((cy * f + sy * l) * 2 - yo.vx) * k; yo.vy += ((sy * f - cy * l) * 2 - yo.vy) * k; if (Math.hypot(yo.vx, yo.vy) > .02) { anda(yo.vx * dt, yo.vy * dt); sucio = true; }
    }
    // la mirada llega con un poco de inercia
    const kg = fuerza || reduce ? 1 : Math.min(1, dt * (guia ? 7 : 13)), dg = giro(yo.yv, yo.yaw), di = yo.pit - yo.pv; if (Math.abs(dg) > 2e-4 || Math.abs(di) > 2e-4) { yo.yv += dg * kg; yo.pv += di * kg; sucio = true; }
    if (Math.abs(yo.zv - yo.z) > .002) { yo.zv += (yo.z - yo.zv) * (fuerza ? 1 : Math.min(1, dt * 7)); sucio = true; }
    cam.position.set(yo.x, yo.zv + OJO, -yo.y); const cp = Math.cos(yo.pv); v3.set(yo.x + Math.cos(yo.yv) * cp, yo.zv + OJO + Math.sin(yo.pv), -(yo.y + Math.sin(yo.yv) * cp)); cam.lookAt(v3);
  } else {
    if (maq.obj) { maq.al = maq.obj; maq.obj = 0; } const k = fuerza || reduce ? 1 : Math.min(1, dt * 7); for (const [a, b] of [['gv', 'gi'], ['av', 'al'], ['dv', 'dist']]) { const d = maq[b] - maq[a]; if (Math.abs(d) > .01) { maq[a] += d * k; sucio = true; } }
    const a = maq.gv * R, b = maq.av * R, d = maq.dv * (cam.aspect < 1.2 ? Math.pow(1.2 / cam.aspect, .58) : 1) * 1.05; const cz = corte > 1 ? maq.cz : corte ? 3 : .6; cam.position.set(maq.cx + Math.cos(a) * Math.cos(b) * d, cz + Math.sin(b) * d, -(maq.cy + Math.sin(a) * Math.cos(b) * d)); cam.lookAt(maq.cx, cz, -maq.cy);
  }
  // la vista se adapta a la luz del sitio, como el ojo
  const s = modo === 'paseo' && sala(), int = s && ver !== 'hoy', bajo = modo === 'paseo' && ver === 'new' && yo.z < 1 && yo.x > -2.6 && yo.x < 2.4 && yo.y > -.2 && yo.y < 11.5, ob = int ? expoSala : bajo ? 1.25 * tardeK : modo === 'maqueta' ? .85 : .95 * tardeK; if (Math.abs(ob - expo) > .002) { expo += (ob - expo) * (fuerza ? 1 : Math.min(1, dt * 2.6)); sucio = true; }
  const noche = sol(hora, ep).el / R; G.ext.value = Math.min(1, 1.15 * tardeK / expo); G.uLuz.value = luzK * (int ? .34 : mez(1.9, .5, paso(-4, 8, noche))) * (modo === 'maqueta' ? .8 : 1); G.uPers.value = ver === 'new' ? .22 + .78 * mallK : 1; mMad.color.copy(cMad).multiplyScalar(G.ext.value);
  r.toneMappingExposure = expo; frioK += ((int ? 1 : 0) - frioK) * (fuerza ? 1 : Math.min(1, dt * 2)); if (post) { post.material.uniforms.expo.value = expo; post.material.uniforms.frio.value = frioK; post.material.uniforms.ojo.value = int ? .4 : .45; }
  if (agua.visible && !reduce && (modo === 'maqueta' || (!s && yo.x < 4))) { G.t.value += dt; sucio = true; }
  if (sucio || refPide) { if (sombra) { r.shadowMap.needsUpdate = true; sombra = false; } cielo.position.copy(cam.position); refleja(int ? s : null, fuerza ? 1 : dt); sucio = true; }
  if (!sucio) { if (RT && acu < NAC && !cv.classList.contains('va') && (dt < .12 || fuerza)) acumula(); return; } sucio = refPide > 0 || (refV > 0 && refV < 1); acu = 0;
  if (RT) { r.setRenderTarget(RT); r.render(esc, cam); vuelca(false); } else r.render(esc, cam);
  if (modo === 'paseo') { plano(); textos(); } else etqs.forEach((q, i) => { v3.set(q.c[0], corte ? 4 : .6, -q.c[1]).project(cam); const w = app.clientWidth, h = app.clientHeight; $('etq').children[i].style.transform = `translate(${(v3.x * .5 + .5) * w}px,${(-v3.y * .5 + .5) * h}px) translate(-50%,-50%)`; });
  if (dt > .045) { if (++lento > 60 && escalaPx > 1) { escalaPx = Math.max(1, escalaPx * .85); r.setPixelRatio(escalaPx); lento = 0; med(false); } } else lento = Math.max(0, lento - .5);
}
window.__o = { camino, suelo: (x, y, z) => suelo(x, y, z), r, esc, yo, maq, cam, paso1, ir, version, cambiaModo, cortar, epoca, PARADAS, sol, entra, dia, G, post, pon: o => { if ('hora' in o) hora = o.hora; if ('luz' in o) { luces = !!o.luz; luzK = luzObj = +o.luz; } if ('perg' in o) ponPerg(!!o.perg); if ('mall' in o) { mallK = mallObj = o.mall; casa.mall.forEach(L => pliega(L, mallK)); } paraGuia(); pinta(); }, mira: (x, y, z, g, i = 0) => { paraGuia(); yo.x = x; yo.y = y; yo.z = z; yo.yaw = g * R; yo.pit = i * R; seco(); ultima = ''; sucio = true; }, info: () => ({ yo: { ...yo }, sala: sala()?.k, ver, modo, hora, parada, guia: guia && guia.fase, medida, expo, expoSala, tris: r.info.render.triangles, calls: r.info.render.calls }), guiar: empiezaGuia, get casa() { return casa; } };

try {
  await version('new', true); const p = PARADAS[0]; hora = mez(...dia.dic, p.f); epoca('dic'); colocar(p); { const s = JSON.parse(sesion('olivereta-sitio') || 'null'); if (s) { parada = s.parada; epoca(s.ep); hora = s.hora; Object.assign(yo, { x: s.x, y: s.y, z: s.z, yaw: s.yaw, pit: s.pit }); seco(); actual(); } } ultima = ''; textos(); $('barra').style.transform = 'scaleX(1)'; med(); paso1(.05, true); $('carga').classList.add('no'); setTimeout(() => $('carga').remove(), 900);
  $('pista').textContent = tactil ? 'Arrastra para mirar y toca el suelo para caminar' : 'Arrastra para mirar, haz clic en el suelo para caminar'; setTimeout(quitaPista, 6500);
  if (!window.__prueba) requestAnimationFrame(cuadro); setTimeout(() => ['orig', 'hoy'].forEach(v => ['casa_' + v + '.bin', 'cielo_' + v + '.webp', 'sol_dic_' + v + '.webp'].forEach(n => fetch('datos/' + n).then(q => q.arrayBuffer()).catch(() => { }))), 6000);
} catch (e) { console.error(e); $('carga-t').textContent = 'No se ha podido cargar la casa. Recarga la página.'; }
