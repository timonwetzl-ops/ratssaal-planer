/* Ratssaal Burg Mylau zum Begehen – Anzeige, Licht, Bedienung. Das Modell kommt aus saal3d-modell.js (baueBurg),
   die Möbel schickt der Planer per postMessage ({typ:'ratssaal3d-moebel', moebel:[...]}). */
{
const $ = i => document.getElementById(i), V = THREE.Vector3, PI = Math.PI;
const Q = new URLSearchParams(location.search);
/* Testschalter: ?test=1 (ohne Bedienelemente, feste Auflösung)  ?nur=saal,treppenhaus (nur diese Abschnitte bauen)  ?ui=1 */
const TEST = Q.has('test'), NUR = Q.get('nur');
if (TEST && !Q.has('ui')) document.body.classList.add('test');

const los = moebel => {
  if (Array.isArray(moebel)) baueBurg.moebel = moebel;
  const mgr = new THREE.LoadingManager(); baueBurg.mgr = mgr;
  mgr.onProgress = (u, a, b) => { $('lb').style.width = 20 + 80 * a / b + '%' };
  if (NUR) baueBurg.nur = NUR.split(',');
  const cv = $('c'), mobil = matchMedia('(pointer:coarse)').matches;
  let ren;
  try { ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: TEST }) }
  catch (e) { $('lt').textContent = 'Dieses Gerät kann gerade keine 3D-Grafik anzeigen.'; return }
  ren.setPixelRatio(TEST ? 1 : Math.min(devicePixelRatio, mobil ? 1.5 : 2));
  ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.toneMapping = THREE.ACESFilmicToneMapping;
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, .06, 900);

  /* ---------- Himmel ---------- */
  const hc = document.createElement('canvas'); hc.width = 8; hc.height = 256;
  { const g = hc.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 256);
    q.addColorStop(0, '#6f97bd'); q.addColorStop(.42, '#b9cedd'); q.addColorStop(.5, '#f0e6d2'); q.addColorStop(1, '#b8b39a');
    g.fillStyle = q; g.fillRect(0, 0, 8, 256) }
  const ht = new THREE.CanvasTexture(hc); ht.colorSpace = THREE.SRGBColorSpace;
  const kup = new THREE.Mesh(new THREE.SphereGeometry(700, 24, 16), new THREE.MeshBasicMaterial({ map: ht, side: THREE.BackSide, fog: false, toneMapped: false }));
  sc.add(kup); sc.fog = new THREE.Fog('#cfd6d8', 140, 620);

  /* ---------- Umgebung für Spiegelungen ---------- */
  { const e = new THREE.Scene();
    e.add(new THREE.Mesh(new THREE.BoxGeometry(12, 8, 12), new THREE.MeshBasicMaterial({ color: '#5a4a3c', side: THREE.BackSide })));
    for (const [x, y, z, a, b, c, f] of [[-5.9, 0, -2, .1, 3, 2, 6], [-5.9, 0, 2, .1, 3, 2, 6], [5.9, 0, 0, .1, 3, 4, 5], [0, 3.9, 0, 3, .1, 3, 2.2], [0, -3.9, 0, 12, .1, 12, .25]]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), new THREE.MeshBasicMaterial()); m.material.color.setScalar(f); m.position.set(x, y, z); e.add(m) }
    sc.environment = new THREE.PMREMGenerator(ren).fromScene(e, .03).texture }

  /* ---------- Modell ---------- */
  const B = baueBurg(THREE, 't/'); sc.add(B.root); window.BURG = B;
  if (B.fehler.length) console.error('Abschnittsfehler:\n' + B.fehler.join('\n'));
  for (const k in B.M) B.M[k].envMapIntensity = .35;
  for (const [k, v] of [['chrom', 1.1], ['schwarz', .7], ['diele', .5], ['tisch', .8], ['mittel', .5], ['holz', .45], ['gold', 1.1], ['keramik', .9], ['fenster', .9], ['platte', .5]]) if (B.M[k]) B.M[k].envMapIntensity = v;

  /* ---------- Licht ---------- */
  const hemi = new THREE.HemisphereLight('#e4eefb', '#8d7a5e', 1.7), son = new THREE.DirectionalLight('#ffe9c9', 2.9);
  sc.add(hemi, son, son.target);
  son.position.set(-62, 78, 55); son.castShadow = true;
  Object.assign(son.shadow.camera, { left: -62, right: 62, top: 62, bottom: -62, near: 5, far: 220 });
  const sm = TEST ? 2048 : mobil ? 2048 : 4096; son.shadow.mapSize.set(sm, sm); son.shadow.bias = -.0006; son.shadow.normalBias = .06;
  ren.shadowMap.autoUpdate = false; ren.shadowMap.needsUpdate = true;
  const lp = [0, 1, 2].map(() => { const l = new THREE.PointLight('#ffd9a0', 0, 16, 1.5); sc.add(l); return l });
  const AUSSEN = { name: '', hell: 1.9, belichtung: .95, lampen: [] };

  /* Bezugssysteme für Tests: S = Saal-lokal, G = Gewölbeflügel-lokal, W = Kartenpixel */
  const S = (x, y, z) => new V(x, y, z).applyMatrix4(B.SAAL), G = (x, y, z) => new V(x, y, z).applyMatrix4(B.VT),
    W = (x, y, z) => { const p = B.px(x, z); return new V(p[0], y, p[1]) };

  /* ---------- Räume: Name und Licht nach Standort ---------- */
  const raumBei = p => { let best = null; const y = p.y + .3;
    for (const r of B.raeume) if (y >= r.y0 && y <= r.y1 && B.innen(r.poly, p.x, p.z) && (!best || r.prio > best.prio)) best = r;
    return best };
  let lichtRaum;
  const licht = r => { if (r === lichtRaum) return; lichtRaum = r;
    lp.forEach((l, i) => { const q = r.lampen[i]; l.intensity = q ? q.i * 1.6 : 0; if (q) l.position.copy(q.p) }) };

  /* ---------- Sprungziele ---------- */
  const O = [{ name: 'Von oben', info: 'Decke abgenommen. Tippe auf den Boden, um dort zu stehen.' }, ...B.orte.filter(o => o.name !== 'Balkon')];
  const MITTE = S(5.2, 0, 4.2);
  const ortNr = n => typeof n === 'number' ? n : Math.max(0, O.findIndex(o => o.name === n));
  const ziel = new V(4, 3, 2);
  let modus = 'aus', or = { a: 2.35, b: .42, r: 92 }, yaw = 0, pit = 0, pos = new V(), fuss = 0, akt = 0, ohne = false, wohin = null, frei = null;
  const knopf = O.map((o, i) => { const b = document.createElement('button'); b.textContent = o.name; b.id = 'ort' + i; b.onclick = () => geh(i); $('orte').append(b); return b });
  const zeigeModus = () => { $('pad').hidden = $('karte').hidden = modus !== 'geh'; $('tueren').hidden = modus !== 'aus' || ohne; wohin = null; hinweis() };
  const geh = n => { const i = ortNr(n); akt = i; rn = null; frei = null;
    knopf.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); knopf[i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    $('ort').textContent = O[i].info;
    if (!i) { modus = 'aus'; ziel.copy(MITTE); or = { a: Math.atan2(B.SAAL.elements[8], B.SAAL.elements[10]) + .25, b: 1.12, r: innerWidth < innerHeight ? 33 : 21 }; dach(true) }
    else { modus = 'geh'; pos.copy(O[i].pos); fuss = pos.y; const d = O[i].blick.clone().sub(pos); d.y -= 1.62;
      yaw = Math.atan2(-d.x, -d.z); pit = Math.atan2(d.y, Math.hypot(d.x, d.z)); if (ohne) dach(false) }
    zeigeModus() };
  const hinweis = () => { $('hin').textContent = mess ? (mp.length ? 'Zweiten Punkt antippen' : 'Ersten Punkt antippen')
    : modus === 'geh' ? 'Tippe auf eine Stelle, dann läufst du hin. Oder halte die Pfeile gedrückt. Ziehen zum Umsehen.' : 'Ziehen zum Drehen, zwei Finger zum Zoomen. Tippe auf den Boden, um dort zu stehen.' };

  /* ---------- Standortanzeige und Übersichtskarte ---------- */
  const kc = $('karte'), kg = kc.getContext('2d'), UM = B.raeume.filter(r => r.karte).flatMap(r => r.poly), X = UM.map(p => p[0]), Y = UM.map(p => p[1]),
    mx = (Math.min(...X) + Math.max(...X)) / 2, my = (Math.min(...Y) + Math.max(...Y)) / 2, ks = 236 / Math.max(Math.max(...Y) - Math.min(...Y), Math.max(...X) - Math.min(...X)),
    kp = (x, z) => [130 + (x - mx) * ks, 130 + (z - my) * ks];
  const karte = () => { const f = (P, c) => { kg.fillStyle = c; kg.beginPath(); P.forEach(p => kg.lineTo(...kp(...p))); kg.closePath(); kg.fill() };
    kg.clearRect(0, 0, 260, 260);
    for (const r of B.raeume) if (r.karte && r.y0 < 1.5) f(r.poly, r.karte);
    for (const r of B.raeume) if (r.karte && r.y0 >= 1.5 && pos.y + .3 >= r.y0 && pos.y + .3 <= r.y1) f(r.poly, r.karte);
    const [a, b] = kp(pos.x, pos.z); kg.save(); kg.translate(a, b); kg.rotate(-yaw); kg.fillStyle = '#fff'; kg.strokeStyle = '#2a1511'; kg.lineWidth = 5;
    kg.beginPath(); kg.moveTo(0, -17); kg.lineTo(12, 13); kg.lineTo(0, 6); kg.lineTo(-12, 13); kg.closePath(); kg.stroke(); kg.fill(); kg.restore() };
  let rn = null;
  const wo = () => { const r = raumBei(pos);
    if (r !== rn && r) { rn = r; $('ort').textContent = r.name + ' (' + r.info + ')';
      const i = r.ort ? O.findIndex(o => o.name === r.ort) : -1; knopf.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
      if (i > 0) { akt = i; const o = $('orte'), b = knopf[i]; o.scrollLeft = b.offsetLeft - o.offsetWidth / 2 + b.offsetWidth / 2 } }
    karte(); return r };

  /* ---------- Dach und Decken ---------- */
  function dach(v) { ohne = v; $('wd').setAttribute('aria-pressed', v); for (const g of ['dach', 'decke']) if (B.gr[g]) B.gr[g].visible = !v; ren.shadowMap.needsUpdate = true }
  $('wd').onclick = () => { const v = !ohne; dach(v);
    if (v && modus === 'geh') { modus = 'aus'; ziel.copy(pos); or = { a: yaw, b: .98, r: 24 } } zeigeModus() };
  $('rein').onclick = () => geh('Ratssaal');

  /* ---------- Maße ---------- */
  const lin = new THREE.LineBasicMaterial({ color: '#ffc93d', depthTest: false, transparent: true }), lin2 = new THREE.LineBasicMaterial({ color: '#efe6da', depthTest: false, transparent: true }),
    MG = new THREE.Group(), lab = []; MG.visible = false; sc.add(MG);
  const linie = (a, b, txt, s, grp = MG, li = lab) => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), s ? lin2 : lin); l.renderOrder = 9; grp.add(l);
    const e = document.createElement('span'); e.className = 'm' + (s ? ' s' : ''); e.textContent = txt; $('mm').append(e);
    const o = { p: a.clone().lerp(b, .5), e, l, weit: a.distanceTo(b) > 15 }; li.push(o); return o };
  for (const m of B.masse) linie(m.a, m.b, m.text, m.g);
  $('wm').onclick = () => { MG.visible = !MG.visible; $('wm').setAttribute('aria-pressed', MG.visible) };

  /* ---------- Selbst messen und Antippen ---------- */
  const ray = new THREE.Raycaster(), XG = new THREE.Group(); sc.add(XG);
  let mess = false, mp = [], ml = [];
  const strahl = (x, y) => { const r = cv.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2), cam);
    return ray.intersectObjects(B.root.children.filter(g => g.visible && g.name !== 'glas'), true).find(h => h.object.name.indexOf('schatten') < 0) };
  $('wt').onclick = () => { mess = !mess; mp = []; $('wt').setAttribute('aria-pressed', mess); if (!mess) { ml.forEach(o => o.e.remove()); ml = []; XG.clear() } hinweis() };
  const tipp = (x, y) => { const h = strahl(x, y); if (!h) return;
    if (!mess) {
      if (modus === 'geh') wohin = { x: h.point.x, z: h.point.z, l: 1e9, t: 0, n: 0 };
      else if (ohne) { const u = hoch(h.point.x, h.point.z, h.point.y + .2); if (u > -1 && u > h.point.y - 1.6) { geh(1); pos.set(h.point.x, u, h.point.z); fuss = u } }
      else if (h.object.name.indexOf('umfeld') < 0) { let bi = 1, bd = 1e9; O.forEach((o, i) => { if (i) { const d = o.pos.distanceTo(h.point); if (d < bd) { bd = d; bi = i } } }); if (bd < 45) geh(bi) }
      return }
    mp.push(h.point);
    const k = new THREE.Mesh(new THREE.SphereGeometry(Math.max(.02, h.distance * .006), 10, 8), new THREE.MeshBasicMaterial({ color: '#ffc93d', depthTest: false })); k.renderOrder = 9; k.position.copy(h.point); XG.add(k);
    if (mp.length === 2) { linie(mp[0], mp[1], mp[0].distanceTo(mp[1]).toFixed(2).replace('.', ',') + ' m', 0, XG, ml); mp = [] } hinweis() };

  /* ---------- Bedienung ---------- */
  const pt = new Map(); let weg = 0, ab = 0;
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); pt.set(e.pointerId, [e.clientX, e.clientY]); weg = 0; cv.focus({ preventScroll: true }) };
  cv.onpointermove = e => { const p = pt.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; weg += Math.abs(dx) + Math.abs(dy);
    const schieb = f => { ziel.x += (-dx * Math.cos(or.a) - dy * Math.sin(or.a)) * f; ziel.z += (dx * Math.sin(or.a) - dy * Math.cos(or.a)) * f };
    if (pt.size === 2) { p[0] = e.clientX; p[1] = e.clientY; const [a, b] = [...pt.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (modus === 'aus') { if (ab) or.r = Math.max(4, Math.min(260, or.r * ab / d)); schieb(or.r * .0006) } ab = d; return }
    if (modus === 'aus') { if (e.buttons === 2 || e.shiftKey) schieb(or.r * .0013); else { or.a -= dx * .005; or.b = Math.max(.04, Math.min(1.52, or.b + dy * .004)) } }
    else { yaw += dx * .0042; pit = Math.max(-1.45, Math.min(1.45, pit + dy * .0042)) }
    p[0] = e.clientX; p[1] = e.clientY };
  cv.onpointerup = cv.onpointercancel = e => { pt.delete(e.pointerId); ab = 0; if (weg < 6 && e.type === 'pointerup') tipp(e.clientX, e.clientY) };
  cv.oncontextmenu = e => e.preventDefault();
  cv.addEventListener('wheel', e => { e.preventDefault();
    if (modus === 'aus') or.r = Math.max(4, Math.min(260, or.r * Math.exp(e.deltaY * .001)));
    else { cam.fov = Math.max(30, Math.min(80, cam.fov + e.deltaY * .02)); cam.updateProjectionMatrix() } }, { passive: false });
  const ta = {}, key = { ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'q', ArrowRight: 'e', w: 'w', a: 'a', s: 's', d: 'd', W: 'w', A: 'a', S: 's', D: 'd' };
  addEventListener('keydown', e => { const k = key[e.key];
    if (k && modus === 'aus' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) geh('Ratssaal');
    if (k && modus === 'geh') { ta[k] = 1; if (e.target === cv || e.target === document.body) e.preventDefault() } ta.x = e.shiftKey });
  addEventListener('keyup', e => { const k = key[e.key]; if (k) ta[k] = 0; ta.x = e.shiftKey });
  addEventListener('blur', () => { for (const k in ta) ta[k] = 0 });
  document.querySelectorAll('#pad button').forEach(b => { const k = { a: 'q', d: 'e' }[b.dataset.k] || b.dataset.k;
    b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); ta[k] = 1 };
    b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => ta[k] = 0;
    b.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { ta[k] = 1; e.preventDefault() } }; b.onkeyup = () => ta[k] = 0 });

  /* ---------- Laufen: Böden (B.floors) tragen, Sperrlinien (B.segs) halten auf ---------- */
  const hoch = (x, z, y) => { let h = -1e9; for (const f of B.floors) { if (!B.innen(f.poly, x, z)) continue; const q = f.h(x, z); if (q <= y + .55 && q > h) h = q } return h };
  const stoss = (p, y) => { for (let k = 0; k < 3; k++) for (const s of B.segs) { if (s[5] < y + .5 || s[4] > y + 1.65) continue;
    const dx = s[2] - s[0], dz = s[3] - s[1], l = dx * dx + dz * dz; let u = l ? ((p.x - s[0]) * dx + (p.z - s[1]) * dz) / l : 0; u = Math.max(0, Math.min(1, u));
    const ex = p.x - s[0] - dx * u, ez = p.z - s[1] - dz * u, d = Math.hypot(ex, ez); if (d < .24 && d > 1e-5) { p.x += ex / d * (.24 - d); p.z += ez / d * (.24 - d) } } };
  const gv = [0, 0];
  const schritt = dt => { yaw += ((ta.q || 0) - (ta.e || 0)) * dt * 1.7;
    let F = (ta.w || 0) - (ta.s || 0), Rr = (ta.d || 0) - (ta.a || 0); if (F || Rr || ta.q || ta.e) wohin = null;
    if (wohin) { const dx = wohin.x - pos.x, dz = wohin.z - pos.z, l = Math.hypot(dx, dz); wohin.t += dt;
      if (wohin.t > .5) { if (wohin.l - l < .12) wohin.n++; wohin.l = l; wohin.t = 0 }
      if (l < .3 || wohin.n > 1) wohin = null;
      else { let a = Math.atan2(-dx, -dz) - yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); F = Math.cos(a); Rr = -Math.sin(a); if (!pt.size) yaw += a * Math.min(1, dt * 2.2) } }
    const g = Math.min(1, dt * 9); gv[0] += (F - gv[0]) * g; gv[1] += (Rr - gv[1]) * g; const [f, r] = gv, hy = Math.hypot(f, r);
    if (hy > .03) { const v = (ta.x ? 4.4 : 2.3) * dt * Math.min(1, hy) / hy, n = Math.ceil(v / .1);
      for (let i = 0; i < n; i++) { const q = pos.clone(); q.x += (-Math.sin(yaw) * f + Math.cos(yaw) * r) * v / n; q.z += (-Math.cos(yaw) * f - Math.sin(yaw) * r) * v / n;
        stoss(q, pos.y); const h = hoch(q.x, q.z, pos.y); if (h < pos.y - 1.3) break; q.y = h; pos.copy(q) } }
    fuss += (pos.y - fuss) * Math.min(1, dt * 11) };

  /* ---------- Schnittstelle für Tests ---------- */
  const vek = p => p.isVector3 ? p : new V(...p);
  window.PROBE = { geh, hoch, stoss, schritt, ta, S, G, W, O, ziel, cam, ren, sc,
    get pos() { return pos }, set yaw(v) { yaw = v }, get yaw() { return yaw }, set pit(v) { pit = v }, set or2(v) { or = v; modus = 'aus'; frei = null; zeigeModus() },
    /* freie Kamera: Augpunkt und Blickpunkt in Weltkoordinaten (Vector3 oder [x,y,z]); licht: Name eines Raums oder weglassen */
    schau(a, b, lichtName) { a = vek(a); b = vek(b); frei = { a, b, r: lichtName ? B.raeume.find(r => r.name === lichtName) : raumBei(new V(a.x, a.y - 1.62, a.z)) }; modus = 'frei'; zeigeModus() },
    dach, masseAn(v = true) { MG.visible = v } };

  /* ---------- Bild für Bild ---------- */
  const gr = () => { const r = $('buehne').getBoundingClientRect(); ren.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.fov = cam.aspect < .8 ? 74 : 62; cam.updateProjectionMatrix() };
  new ResizeObserver(gr).observe($('buehne')); gr();
  let z0 = performance.now(), qs = 0, qn = 0, stufe = 0, alt = '', ruhe = 0;
  const PR = [Math.min(devicePixelRatio, mobil ? 1.5 : 2), 1, .7, .5].filter((v, i, a) => !i || v < a[i - 1]);
  /* Wird es zu langsam, sinkt die Auflösung stufenweise */
  const tempo = r => { if (TEST || ruhe || r > 2 || !window.FERTIG) return; qs += r; if (++qn < 8 && qs < 2) return; const f = qn / qs; qs = qn = 0;
    if (f < 22 && stufe < PR.length - 1) { stufe++; ren.setPixelRatio(PR[stufe]); gr(); if (stufe === PR.length - 1) sc.fog.far = 260 } };
  const pv = new V(), bel = [];
  const bild = n => { const roh = (n - z0) / 1000, dt = Math.min(.5, roh); z0 = n; tempo(roh);
    let r = null;
    if (modus === 'geh') { let rest = dt; while (rest > 1e-4) { const d = Math.min(.05, rest); schritt(d); rest -= d }
      r = wo(); cam.position.set(pos.x, fuss + 1.62, pos.z); cam.rotation.set(pit, yaw, 0, 'YXZ') }
    else if (modus === 'frei') { cam.position.copy(frei.a); cam.lookAt(frei.b); r = frei.r }
    else { const c = Math.cos(or.b); cam.position.set(ziel.x + Math.sin(or.a) * c * or.r, ziel.y + Math.sin(or.b) * or.r, ziel.z + Math.cos(or.a) * c * or.r); cam.lookAt(ziel) }
    const L = r || AUSSEN, hell = L.hell ?? AUSSEN.hell, bl = L.belichtung ?? AUSSEN.belichtung, f = TEST ? 1 : Math.min(1, dt * 5);
    licht(L); hemi.intensity += ((ohne && modus === 'aus' ? 2.2 : hell * 1.5) - hemi.intensity) * f;
    ren.toneMappingExposure += (bl - ren.toneMappingExposure) * f;
    kup.position.copy(cam.position);
    const neu = [...cam.position.toArray(), cam.rotation.x, cam.rotation.y, cam.rotation.z].map(v => v.toFixed(4)).join() + hemi.intensity.toFixed(2) + ren.toneMappingExposure.toFixed(3) + cam.fov + cam.aspect.toFixed(3) + stufe + ohne + MG.visible + ml.length + mp.length + (L.name || '') + XG.children.length + (window.FERTIG || 0);
    if (neu === alt && !ren.shadowMap.needsUpdate) { ruhe = 1; requestAnimationFrame(bild); return }
    ruhe = 0; alt = neu; ren.render(sc, cam);
    const R = cv.getBoundingClientRect();
    for (const [Li, an] of [[lab, MG.visible], [ml, true]]) for (const o of Li) { let s = an; if (Li === lab && o === lab[0]) bel.length = 0;
      if (an) { pv.copy(o.p).project(cam); s = pv.z < 1 && Math.abs(pv.x) < 1.05 && Math.abs(pv.y) < 1.05 && (Li === ml || cam.position.distanceTo(o.p) < (o.weit ? 300 : modus === 'aus' ? 48 : 16) && (modus !== 'geh' || Math.abs(o.p.y - pos.y) < 4)) }
      if (s && Li === lab) { const x = pv.x * R.width / 2, y = pv.y * R.height / 2; if (bel.some(b => Math.abs(b[0] - x) < 66 && Math.abs(b[1] - y) < 25)) s = false; else bel.push([x, y]) }
      o.e.hidden = !s; if (Li === lab) o.l.visible = s;
      if (s) o.e.style.transform = `translate(${(pv.x + 1) / 2 * R.width}px,${(1 - pv.y) / 2 * R.height}px) translate(-50%,-50%)` }
    requestAnimationFrame(bild) };
  geh(Q.get('ort') || 'Ratssaal');
  const fertig = () => { ren.shadowMap.needsUpdate = true; $('lade').hidden = true; window.FERTIG = 1 };
  mgr.onLoad = fertig; setTimeout(fertig, 9000); requestAnimationFrame(bild);
};
let gestartet = false;
const start = m => { if (gestartet) return; gestartet = true;
  if (!window.THREE) { $('lt').textContent = 'Die 3D-Bibliothek konnte nicht geladen werden. Bitte die Seite neu laden.'; return }
  requestAnimationFrame(() => setTimeout(() => los(m), 30)) };
const gespeichert = () => { try { const g = JSON.parse(localStorage.getItem('ratssaal-planer-v1') || 'null'); return g && Array.isArray(g.moebel) ? g.moebel : null } catch (e) { return null } };
addEventListener('message', e => { const d = e.data; if (e.source === parent && d && d.typ === 'ratssaal3d-moebel' && Array.isArray(d.moebel)) start(d.moebel) });
if (parent !== window) { try { parent.postMessage({ typ: 'ratssaal3d-bereit' }, '*') } catch (e) { } setTimeout(() => start(gespeichert()), 1500) }
else start(gespeichert());
}
