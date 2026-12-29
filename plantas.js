// Vegetación propia, dibujada hoja a hoja
import * as T from 'three';
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), mez = (a, b, t) => a + (b - a) * t;
const azar = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const geo = (P, N, C, U, I) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; };
function arbol({ semilla, hojas, tam, masas, tronco, color, copa }) {
  const q = azar(semilla), P = [], U = [], N = [], C = [], I = [], a = new T.Vector3(), b = new T.Vector3(), n = new T.Vector3(), c1 = new T.Color(color[0]), c2 = new T.Color(color[1]), c = new T.Color(), tot = masas.reduce((s, m) => s + m[3] ** 2, 0);
  for (const m of masas) { const k = Math.round(hojas * m[3] ** 2 / tot); for (let i = 0; i < k; i++) {
    const u = 2 * q() - 1, f = 6.283 * q(), s = Math.sqrt(1 - u * u); n.set(s * Math.cos(f), s * Math.sin(f), u); const rr = m[3] * (.62 + .42 * Math.cbrt(q())), px = m[0] + n.x * rr, py = m[1] + n.y * rr * (m[5] || 1), pz = m[2] + n.z * rr * (m[4] || .75);
    a.set(q() - .5, q() - .5, q() - .5).normalize().multiplyScalar(tam[0] * (.7 + .6 * q())); b.set(q() - .5, q() - .5, q() - .5).cross(a).normalize().multiplyScalar(tam[1]); const o = P.length / 3;
    P.push(px - a.x - b.x, py - a.y - b.y, pz - a.z - b.z, px + a.x - b.x, py + a.y - b.y, pz + a.z - b.z, px + a.x + b.x, py + a.y + b.y, pz + a.z + b.z, px - a.x + b.x, py - a.y + b.y, pz - a.z + b.z); U.push(.02, 0, 1, 0, 1, 1, .02, 1); let som = .55 + .5 * lim((n.z + .6) / 1.4, 0, 1);
    if (copa) { const gx = (px - copa[0]) / copa[3], gy = (py - copa[1]) / copa[3], gz = (pz - copa[2]) / copa[4], d = Math.sqrt(gx * gx + gy * gy + gz * gz); som *= mez(.30, 1.08, lim(d * d * .75 + .30 * gz + .12, 0, 1)); n.multiplyScalar(.75); n.x += gx * .7; n.y += gy * .7; n.z += gz * .5; }
    n.z = n.z * .8 + .35; n.normalize(); c.copy(c1).lerp(c2, q()).multiplyScalar(som); for (let z = 0; z < 4; z++) { N.push(n.x, n.y, n.z); C.push(c.r, c.g, c.b); } I.push(o, o + 1, o + 2, o, o + 2, o + 3); } }
  ramas(tronco, P, N, C, U, I); return geo(P, N, C, U, I);
}
// ramas lisas y algo retorcidas: cada tramo es [desde, hasta, radio, radio]
function ramas(tronco, P, N, C, U, I) {
  const ct = new T.Color(tronco.color), a = new T.Vector3(), b = new T.Vector3(), n = new T.Vector3(), S = 9, J = 5;
  for (const [A, B, r0, r1] of tronco.ramas) { const o = P.length / 3; a.set(...B).sub(b.set(...A)); const L = a.length(); a.normalize(); const e1 = new T.Vector3(1, .3, 0).cross(a).normalize(), e2 = a.clone().cross(e1), w = Math.min(.12 * L, r0 * .7);
    for (let j = 0; j <= J; j++) { const t = j / J, rr = mez(r0, r1, t) * (1 + .1 * Math.sin(j * 2.3 + r0 * 40)), cx = w * Math.sin(t * Math.PI) * Math.sin(L * 9 + 1), cy = w * Math.sin(t * Math.PI) * Math.cos(L * 7); for (let i = 0; i < S; i++) { const f = i / S * 6.283 + t * .7, k = rr * (1 + .13 * Math.sin(f * 3)); n.copy(e1).multiplyScalar(Math.cos(f)).addScaledVector(e2, Math.sin(f)); P.push(mez(A[0], B[0], t) + n.x * k + e1.x * cx + e2.x * cy, mez(A[1], B[1], t) + n.y * k + e1.y * cx + e2.y * cy, mez(A[2], B[2], t) + n.z * k + e1.z * cx + e2.z * cy); N.push(n.x, n.y, n.z); const v = .8 + .25 * Math.sin(f * 3); C.push(ct.r * v, ct.g * v, ct.b * v); U.push(0, .5); } }
    for (let j = 0; j < J; j++) for (let i = 0; i < S; i++) { const k = (i + 1) % S, p = o + j * S; I.push(p + i, p + k, p + S + i, p + k, p + S + k, p + S + i); } }
}
// pino: copa ancha de muchas matas, cada una al final de su rama
function pino(semilla, hojas) {
  const q = azar(semilla), masas = [], R = [[[0, 0, -.3], [.22, .08, 2.6], .25, .19], [[.22, .08, 2.6], [.05, .2, 5.3], .19, .13], [[.05, .2, 5.3], [.1, .1, 7.7], .12, .045]];
  for (let i = 0; i < 19; i++) { const f = i * 2.4 + q() * .7, d = 2.75 * Math.sqrt((i + .4) / 19) * (.86 + .28 * q()), x = Math.cos(f) * d, y = Math.sin(f) * d, z = 8.75 - .24 * d * d - .55 * q() - (i % 4 === 3 ? .9 : 0), t = .15 + .6 * q(), o = [.05 + .05 * t, .2 - .1 * t, 5.0 + 2.2 * t * (1 - d / 5)]; masas.push([x, y, z, .62 + .42 * q(), .58]); const m = [(o[0] + x * 1.1) / 2, (o[1] + y * 1.1) / 2, mez(o[2], z, .42)]; R.push([o, m, .06, .042], [m, [x, y, z - .08], .042, .014]); }
  return arbol({ semilla: semilla + 5, hojas, tam: [.34, .27], masas, copa: [0, 0, 7.6, 3.1, 1.7], color: ['#4a5c36', '#8b9a5c'], tronco: { color: '#77614e', ramas: R } });
}
// conífera por pisos, con las ramas algo caídas
function conifera(semilla, hojas) {
  const q = azar(semilla), masas = [], R = [[[0, 0, -.3], [0, 0, 8.4], .19, .02]];
  for (let k = 0; k < 10; k++) { const t = k / 9, z = .95 + 7.3 * t, r = 1.95 * (1 - t) ** .8 + .12, n = Math.max(2, Math.round(6 - 4 * t)); for (let i = 0; i < n; i++) { const f = i / n * 6.283 + k * 1.1 + q() * .5, d = r * (.62 + .16 * q()); masas.push([Math.cos(f) * d, Math.sin(f) * d, z - .14 * d + .25 * (q() - .5), Math.max(.2, r * (.40 + .12 * q())), .62]); if (k % 2 === 0 && k < 7) R.push([[0, 0, z + .15], [Math.cos(f) * d, Math.sin(f) * d, z - .1], .035, .012]); } }
  masas.push([0, 0, 8.6, .16, 2.4]);
  return arbol({ semilla: semilla + 3, hojas, tam: [.27, .19], masas, copa: [0, 0, 3.6, 2.2, 5.4], color: ['#3c5038', '#74895e'], tronco: { color: '#5e4e40', ramas: R } });
}
// hoja suelta alargada con nervio, para ramas de jarrón, ficus y colgantes
function hoja(P, N, C, U, I, p, d, n, l, w, c, cae = .25) {
  const s = new T.Vector3().crossVectors(d, n).normalize(), o = P.length / 3, v = new T.Vector3(); [[0, 0], [.35, 1], [.7, .8], [1, 0]].forEach(([t, a]) => { for (const k of a ? [-1, 1] : [0]) { v.copy(p).addScaledVector(d, l * t).addScaledVector(s, k * w * a); v.z -= cae * l * t * t; P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z + .2); const q = .85 + .25 * t; C.push(c.r * q, c.g * q, c.b * q); U.push(0, .5); } }); I.push(o, o + 1, o + 2, o + 1, o + 3, o + 4, o + 1, o + 4, o + 2, o + 3, o + 5, o + 4);
}
function ramo({ semilla, tallos, hojas, largo, ancho, color, abre, alto, tronco, frutos }) {   // tallos curvos con hojas enfrentadas
  const q = azar(semilla), P = [], N = [], C = [], U = [], I = [], c1 = new T.Color(color[0]), c2 = new T.Color(color[1]), c = new T.Color(), R = [], d = new T.Vector3(), n = new T.Vector3(), p = new T.Vector3(), t0 = new T.Vector3();
  for (let k = 0; k < tallos; k++) { const f = k / tallos * 6.283 + q(), ab = abre * (.5 + .7 * q()), h = alto * (.7 + .45 * q()), at = t => t0.set(Math.cos(f) * ab * t ** 1.5, Math.sin(f) * ab * t ** 1.5, h * (t - .18 * t * t)); let ant = at(0).toArray();
    for (let j = 1; j <= 5; j++) { const s = at(j / 5).toArray(); R.push([ant, s, .006 * (1.25 - j / 6), .006 * (1.05 - j / 6)]); ant = s; }
    for (let i = 0; i < hojas; i++) { const t = .22 + .78 * i / (hojas - 1); p.copy(at(t)); d.copy(at(Math.min(1.05, t + .05))).sub(p).normalize(); const g = i * 2.4 + k; n.set(Math.cos(g), Math.sin(g), .1); n.addScaledVector(d, -n.dot(d)).normalize(); const e = d.clone().multiplyScalar(.65).addScaledVector(n, .75).normalize(), m = new T.Vector3().crossVectors(e, d).cross(e).normalize(); if (m.z < 0) m.negate(); hoja(P, N, C, U, I, p, e, m, largo * (.75 + .5 * q()), ancho, c.copy(c1).lerp(c2, q())); } }
  ramas({ color: tronco, ramas: R }, P, N, C, U, I); return geo(P, N, C, U, I);
}
function hierba({ semilla, n, h, w, cur, color, espiga }) {   // gramíneas y lavandas
  const q = azar(semilla), P = [], N = [], C = [], U = [], I = [], c1 = new T.Color(color[0]), c2 = new T.Color(color[1]), c = new T.Color(), ce = espiga && new T.Color(espiga);
  for (let k = 0; k < n; k++) { const f = q() * 6.283, r0 = .09 * Math.sqrt(q()), hh = h * (.65 + .5 * q()), b = cur * (.3 + q()), o = P.length / 3, sx = -Math.sin(f), sy = Math.cos(f); c.copy(c1).lerp(c2, q()); const es = espiga && q() < .6, S = 5;
    for (let j = 0; j <= S; j++) { const t = j / S, x = Math.cos(f) * (r0 + b * t * t), y = Math.sin(f) * (r0 + b * t * t), z = hh * (t - .28 * b * t * t), ww = es ? (t > .7 ? .014 : .003) : w * (1 - t ** 2.2) + .0008; const e = es && t > .7 ? ce : c, v = .55 + .6 * t; for (const s of [-1, 1]) { P.push(x + s * sx * ww, y + s * sy * ww, z); N.push(Math.cos(f) * .4, Math.sin(f) * .4, .9); C.push(e.r * v, e.g * v, e.b * v); U.push(0, .5); } if (j) { const a = o + j * 2; I.push(a - 2, a - 1, a, a - 1, a + 1, a); } } }
  return geo(P, N, C, U, I);
}
// los grises se dibujan ya en lineal: así las hojas no dependen de cómo reduzca cada gráfica las texturas en sRGB
const gris = v => { const l = Math.round(((v / 255 + .055) / 1.055) ** 2.4 * 255); return `rgb(${l},${l},${l})`; };
// racimo de hojas dibujado en un lienzo; la primera columna es opaca y la usan troncos y hojas sueltas
function racimo(n, l, a, abre) { const k = document.createElement('canvas'), S = 256; k.width = k.height = S; const x = k.getContext('2d'), q = azar(n * 7 + 1); x.fillStyle = '#fff'; x.fillRect(0, 0, 3, S); for (let i = 0; i < n; i++) { const t = q(), px = 14 + (S - 30) * t, py = S / 2 + (q() - .5) * S * .66 * Math.sin(Math.PI * Math.min(1, t * .9 + .12)), g = (q() - .5) * abre, v = 170 + q() * 85 | 0; x.save(); x.translate(px, py); x.rotate(g); x.fillStyle = gris(v); x.beginPath(); x.ellipse(0, 0, l * (.7 + .5 * q()), a, 0, 0, 7); x.fill(); x.restore(); } const t = new T.CanvasTexture(k); t.anisotropy = 4; return t; }
// ramillete de agujas en abanico
function agujas(semilla, tr, n, largo) { const k = document.createElement('canvas'), S = 256; k.width = k.height = S; const x = k.getContext('2d'), q = azar(semilla); x.fillStyle = '#fff'; x.fillRect(0, 0, 3, S); x.lineCap = 'round';
  for (let i = 0; i < tr; i++) { const t = (i + .5) / tr, px = 26 + (S - 74) * t, py = S / 2 + (q() - .5) * S * .62 * Math.sin(Math.PI * Math.min(1, t * .85 + .15)), g = Math.atan2(py - S / 2, 120) + (q() - .5) * .9; for (let j = 0; j < n; j++) { const a = g + (j / (n - 1) - .5) * 2.7 + (q() - .5) * .2, l = largo * (.7 + .5 * q()), v = 150 + q() * 105 | 0; x.strokeStyle = gris(v); x.lineWidth = 2.6; x.beginPath(); x.moveTo(px, py); x.lineTo(lim(px + Math.cos(a) * l, 6, S - 3), lim(py + Math.sin(a) * l, 3, S - 3)); x.stroke(); } }
  const t = new T.CanvasTexture(k); t.anisotropy = 4; return t; }
// sin brillo y sin invertir la normal en el reverso: la copa se ilumina como un volumen
const material = (t, u) => { const m = new T.MeshLambertMaterial({ vertexColors: true, map: t, alphaTest: .42, alphaToCoverage: true, side: T.DoubleSide }); m.onBeforeCompile = s => { s.uniforms.ext = u; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float ext;').replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <opaque_fragment>', 'outgoingLight*=ext;\n#include <opaque_fragment>'); }; return m; };
export function vegetacion(uExt, tactil) {
  const FQ = tactil ? .5 : 1, mOlivo = material(racimo(64, 21, 5, 2.6), uExt), mPino = material(agujas(11, 17, 17, 40), uExt), mAncha = material(racimo(46, 17, 9, 3.1), uExt);
  const olivoT = { color: '#7a6c5a', ramas: [[[0, 0, -.1], [.1, .05, .7], .25, .17], [[.1, .05, .7], [-.55, .25, 1.75], .13, .07], [[.1, .05, .7], [.65, -.3, 1.8], .13, .07], [[.1, .05, .7], [.15, .5, 1.9], .1, .05], [[-.55, .25, 1.75], [-.9, .4, 2.5], .07, .03], [[.65, -.3, 1.8], [.9, -.45, 2.6], .07, .03], [[.15, .5, 1.9], [.2, .5, 3.1], .05, .02]] };
  const G = {
    olivo: [arbol({ semilla: 77, hojas: 4600 * FQ, tam: [.17, .11], masas: [[.1, .1, 2.9, 1.15], [-.85, .35, 2.5, .8], [.85, -.4, 2.55, .85], [.25, .95, 2.4, .72], [-.35, -.85, 2.65, .8], [0, 0, 3.6, .75]], color: ['#5d6948', '#a3ab88'], tronco: olivoT }), mOlivo, 1],
    pino: [pino(31, 4300 * FQ), mPino],
    cedro: [conifera(9, 4000 * FQ), mPino],
    seto: [arbol({ semilla: 3, hojas: 1150 * FQ, tam: [.105, .08], masas: [[-.6, 0, .5, .42, 1.5, .62], [0, 0, .55, .45, 1.5, .6], [.6, 0, .5, .42, 1.5, .62], [-.3, 0, 1.25, .38, 1.4, .66], [.35, 0, 1.3, .38, 1.3, .66]], color: ['#465a31', '#7b9052'], tronco: { color: '#4c4030', ramas: [] } }), mAncha],
    trepa: [arbol({ semilla: 41, hojas: 1250 * FQ, tam: [.095, .072], masas: [[-.52, 0, .55, .34, 1.7], [0, .02, .7, .36, 1.9], [.52, 0, .55, .34, 1.7], [-.42, 0, 1.45, .32, 1.5], [.12, -.02, 1.62, .33, 1.3], [.55, 0, 1.4, .30, 1.4], [-.1, 0, 1.92, .2, .8]].map(m => [m[0], m[1] * .4, m[2], m[3], m[4], .55]), color: ['#465a34', '#8a9c62'], tronco: { color: '#6a5a48', ramas: [[[-.3, 0, 0], [-.45, 0, 1.3], .018, .008], [[.05, 0, 0], [.15, 0, 1.7], .02, .008], [[.35, 0, 0], [.55, 0, 1.3], .016, .007]] } }), mAncha, 1],
    lejano: [arbol({ semilla: 14, hojas: 95, tam: [.62, .44], masas: [[0, 0, 2.1, 1.7, .72], [.5, .3, 2.7, 1.1, .7]], color: ['#4c5a38', '#7d8759'], tronco: { color: '#6b5f50', ramas: [[[0, 0, -.2], [0, 0, 1.6], .16, .1]] } }), mAncha],
    mata: [arbol({ semilla: 5, hojas: 240, tam: [.085, .055], masas: [[0, 0, .24, .24, .9], [.07, .05, .42, .17, 1]], color: ['#6a7850', '#a9b28c'], tronco: { color: '#6b5f50', ramas: [[[0, 0, 0], [0, 0, .35], .015, .008]] } }), mOlivo, 1],
    olivo_m: [arbol({ semilla: 21, hojas: 620, tam: [.075, .05], masas: [[0, 0, .98, .27, .9], [.15, .06, .86, .17], [-.14, -.06, .90, .18], [.03, -.12, 1.10, .16]], color: ['#66724e', '#a8b08c'], tronco: { color: '#85735c', ramas: [[[0, 0, -.02], [.025, .01, .42], .02, .016], [[.025, .01, .42], [-.01, 0, .74], .016, .011], [[-.01, 0, .74], [.12, .05, .92], .009, .005], [[-.01, 0, .74], [-.11, -.05, .95], .009, .005]] } }), mOlivo, 1],
    ficus: [ramo({ semilla: 12, tallos: 5, hojas: 15, largo: .21, ancho: .058, color: ['#46563a', '#76855a'], abre: .42, alto: 1.35, tronco: '#7d6a52' }), mAncha, 1],
    rama: [ramo({ semilla: 8, tallos: 6, hojas: 30, largo: .052, ancho: .0065, color: ['#67734f', '#a4ac88'], abre: .30, alto: .62, tronco: '#7d6f58' }), mOlivo, 1],
    colgante: [ramo({ semilla: 17, tallos: 9, hojas: 13, largo: .055, ancho: .02, color: ['#50633f', '#83946a'], abre: .24, alto: .16, tronco: '#5d6b40' }), mAncha, 1],
    graminea: [hierba({ semilla: 4, n: 150, h: .74, w: .0045, cur: .42, color: ['#8c8a55', '#c9bd86'] }), mOlivo, 1],
    lavanda: [hierba({ semilla: 6, n: 130, h: .56, w: .004, cur: .26, color: ['#6f7d58', '#98a37c'], espiga: '#7b6aa0' }), mOlivo, 1] };
  // sitios: [x, y, z, escala, giro]
  return function planta(grupo, tipo, sitios) { const [g, m, s] = G[tipo] || G.mata, o = new T.InstancedMesh(g, m, sitios.length), M = new T.Matrix4(), q = new T.Quaternion(), z = new T.Vector3(0, 0, 1); sitios.forEach(([x, y, zz, e, a], i) => o.setMatrixAt(i, M.compose(new T.Vector3(x, y, zz), q.setFromAxisAngle(z, a), new T.Vector3(e, e, e)))); o.castShadow = !!s; o.receiveShadow = false; o.frustumCulled = false; grupo.add(o); return o; };
}
