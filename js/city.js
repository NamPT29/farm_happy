// ================= Map 4: Thành phố Biển (city builder) =================
// An isometric seaside town: lay roads, build homes, shops, parks, hotels on the beach and ports
// on the sea. Buildings fill up with coins (shown as a bubble); tap to collect. Coins are shared.
const CITY_KEY = 'nongtrai_city', CN = 16, TW = 96, TH = 48;
// on: where it may stand; req: population needed; inc: coins/second; pop: residents; joy: happiness
const CB = {
  duong:    { name: 'Đường',        img: null,                 cost: 100,    on: 'land', cat: 'ha',  desc: 'Nhà cửa sát đường mới thu đủ tiền' },
  cay:      { name: 'Cây dừa',      img: 'palm-tree',          cost: 500,    on: 'any',  cat: 'ha',  joy: 1 },
  nha:      { name: 'Nhà dân',      img: 'house',              cost: 2000,   on: 'land', cat: 'o',   inc: 2,   pop: 4 },
  daynha:   { name: 'Dãy nhà',      img: 'houses',             cost: 6000,   on: 'land', cat: 'o',   inc: 6,   pop: 10, req: 8 },
  bietthu:  { name: 'Biệt thự',     img: 'house-with-garden',  cost: 12000,  on: 'land', cat: 'o',   inc: 10,  pop: 8,  joy: 2, req: 20 },
  chungcu:  { name: 'Chung cư',     img: 'office-building',    cost: 35000,  on: 'land', cat: 'o',   inc: 28,  pop: 40, req: 50 },
  cho:      { name: 'Siêu thị',     img: 'convenience-store',  cost: 15000,  on: 'land', cat: 'tm',  inc: 12,  joy: 3,  req: 10 },
  truong:   { name: 'Trường học',   img: 'school',             cost: 20000,  on: 'land', cat: 'tm',  joy: 8,  req: 30 },
  nganhang: { name: 'Ngân hàng',    img: 'bank',               cost: 60000,  on: 'land', cat: 'tm',  inc: 55,  req: 120 },
  tttm:     { name: 'Trung tâm thương mại', img: 'department-store', cost: 80000, on: 'land', cat: 'tm', inc: 70, joy: 4, req: 160 },
  congvien: { name: 'Đài phun nước', img: 'fountain',          cost: 5000,   on: 'land', cat: 'vc',  joy: 5,  req: 4 },
  baibien:  { name: 'Bãi tắm',      img: 'beach-with-umbrella', cost: 8000,  on: 'sand', cat: 'vc',  inc: 6,   joy: 6 },
  khachsan: { name: 'Khách sạn',    img: 'hotel',              cost: 50000,  on: 'sand', cat: 'vc',  inc: 45,  joy: 2,  req: 60 },
  vongquay: { name: 'Vòng quay',    img: 'ferris-wheel',       cost: 90000,  on: 'land', cat: 'vc',  inc: 60,  joy: 12, req: 100 },
  tauluon:  { name: 'Tàu lượn',     img: 'roller-coaster',     cost: 150000, on: 'land', cat: 'vc',  inc: 110, joy: 15, req: 200 },
  sanvd:    { name: 'Sân vận động', img: 'stadium',            cost: 200000, on: 'land', cat: 'vc',  inc: 150, joy: 15, req: 300 },
  thuyen:   { name: 'Thuyền buồm',  img: 'sailboat',           cost: 15000,  on: 'sea',  cat: 'bien', inc: 10, joy: 3 },
  cang:     { name: 'Bến cảng cá',  img: 'ship',               cost: 40000,  on: 'sea',  cat: 'bien', inc: 35, req: 40 },
  cano:     { name: 'Ca nô du lịch', img: 'speedboat',         cost: 60000,  on: 'sea',  cat: 'bien', inc: 45, joy: 5, req: 80 },
  dulich:   { name: 'Tàu du lịch',  img: 'passenger-ship',     cost: 120000, on: 'sea',  cat: 'bien', inc: 100, joy: 6, req: 200 },
};
const CCAT = [['ha', 'Hạ tầng'], ['o', 'Nhà ở'], ['tm', 'Dịch vụ'], ['vc', 'Vui chơi'], ['bien', 'Trên biển']];
const CLV = { mul: [1, 1.8, 3], cost: [1.5, 3] }; // level income multiplier, upgrade cost x base price
const CAP_SEC = 120; // a building holds at most this many seconds of income
// ---- terrain (fixed, seeded)
const TER = [];
{
  let sd = 11; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < CN; i++) { TER.push([]); for (let j = 0; j < CN; j++) {
    const d = i + j + Math.sin(i * 0.8) * 1.3 + Math.cos(j * 0.6) * 1.1;
    TER[i].push(d > 22 ? 'sea' : d > 19.2 ? 'sand' : 'land');
  } }
  TER.deco = []; for (let i = 0; i < CN; i++) for (let j = 0; j < CN; j++) if (TER[i][j] === 'land' && r() < 0.16) TER.deco.push([i, j, r() < 0.6 ? 'deciduous-tree' : 'evergreen-tree']);
}
let CT = { b: [], ts: 0 };
try { const c = JSON.parse(localStorage.getItem(CITY_KEY) || 'null'); if (c && Array.isArray(c.b)) CT = c; } catch (e) {}
if (!CT.b.length) for (let j = 3; j < 14; j++) CT.b.push({ k: 'duong', i: 6, j, lv: 1, c: 0 });
const saveCity = () => { CT.ts = Date.now(); try { localStorage.setItem(CITY_KEY, JSON.stringify(CT)); } catch (e) {} };
const cAt = (i, j) => CT.b.find(b => b.i === i && b.j === j);
const ter = (i, j) => (i < 0 || j < 0 || i >= CN || j >= CN) ? null : TER[i][j];
const fits = (k, i, j) => { const t = ter(i, j), on = CB[k].on; return !!t && !cAt(i, j) && (on === 'any' ? true : on === t) && !(t !== 'land' && k === 'duong'); };
const nearRoad = b => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, c]) => { const n = cAt(b.i + a, b.j + c); return n && n.k === 'duong'; });
const cPop = () => CT.b.reduce((s, b) => s + (CB[b.k].pop || 0) * b.lv, 0);
const cJoy = () => CT.b.reduce((s, b) => s + (CB[b.k].joy || 0) * b.lv, 0);
const joyMul = () => 1 + Math.min(0.6, cJoy() * 0.01);
// sea and beach buildings do not need roads
const bInc = b => { const d = CB[b.k]; if (!d.inc) return 0; return d.inc * CLV.mul[b.lv - 1] * joyMul() * (d.on === 'land' && !nearRoad(b) ? 0.5 : 1); };
const cInc = () => CT.b.reduce((s, b) => s + bInc(b), 0);
function cityAccrue(sec) { for (const b of CT.b) { const v = bInc(b); if (v) b.c = Math.min(v * CAP_SEC, (b.c || 0) + v * sec); } }
function cityCatchUp() { if (CT.ts) cityAccrue(Math.min(7200, Math.max(0, (Date.now() - CT.ts) / 1000))); CT.ts = Date.now(); }
function collectB(b, quiet) {
  const v = Math.floor(b.c || 0); if (v < 1) return 0;
  b.c -= v; addGold(v);
  if (!quiet) { const [x, y] = isoXY(b.i, b.j); CFX.push({ t: 'txt', txt: '+' + nf(v), x, y: y - 70, life: 1, c: '#ffd54a' }); for (let n = 0; n < 3; n++) CFX.push({ t: 'img', img: 'coin', x: x + rnd(-20, 20), y: y - 50, life: 0.7 + n * 0.1, s: 24, vy: -70 }); sfx('coin'); }
  return v;
}
function collectAll(quiet) { let s = 0; for (const b of CT.b) s += collectB(b, true); if (s && !quiet) { toast(`Thu được ${nf(s)} xu`); sfx('coin'); } saveGold(); return s; }

// ---- view
const ccv = $('ccv'), cctx = ccv.getContext('2d');
let CSC = 1, cZoom = 0.8, ccx = 0, ccy = 0, cSel = 'nha', cHover = null, cMode = 'build', CFX = [], cT = 0, cars = [], cAutoT = 0, cSideKey = '', cHudT = 0, cSaveT = 5;
const CW = CN * TW, CHh = CN * TH + 180, COX = CN * TW / 2, COY = 150;
const isoXY = (i, j) => [(i - j) * TW / 2 + COX, (i + j) * TH / 2 + COY];
function cfit() {
  const st = $('cStage'), cw = st.clientWidth, ch = st.clientHeight; if (!cw || !ch) return;
  ccv.width = Math.round(cw * dpr); ccv.height = Math.round(ch * dpr);
  CSC = Math.max(cw / CW, ch / CHh) * cZoom * 1.25; cCam(ccx, ccy);
}
new ResizeObserver(cfit).observe($('cStage'));
function cCam(x, y) {
  const vw = ccv.width / dpr / CSC, vh = ccv.height / dpr / CSC;
  ccx = Math.max(-80, Math.min(x, CW - vw + 80)); ccy = Math.max(-60, Math.min(y, CHh - vh + 60));
}
function cZoomBy(f) {
  const vw = ccv.width / dpr / CSC, vh = ccv.height / dpr / CSC, cx = ccx + vw / 2, cy = ccy + vh / 2;
  cZoom = Math.max(0.55, Math.min(2.2, cZoom * f)); cfit();
  const nw = ccv.width / dpr / CSC, nh = ccv.height / dpr / CSC; cCam(cx - nw / 2, cy - nh / 2);
}
function tileAt(px, py) {
  const x = px / CSC + ccx, y = py / CSC + ccy, a = (x - COX) / (TW / 2), b = (y - COY) / (TH / 2);
  const i = Math.round((a + b) / 2), j = Math.round((b - a) / 2);
  return ter(i, j) ? [i, j] : null;
}
function diamond(c, x, y, w = TW, h = TH) { c.beginPath(); c.moveTo(x, y - h / 2); c.lineTo(x + w / 2, y); c.lineTo(x, y + h / 2); c.lineTo(x - w / 2, y); c.closePath(); }
// cached ground: land blocks with side faces, beach, sea
let CBG = null;
function cGround() {
  if (CBG && CBG.ok === (imgsLeft === 0)) return CBG;
  const R = 1.5, c = document.createElement('canvas'); c.width = CW * R; c.height = CHh * R; c.ok = imgsLeft === 0;
  const g = c.getContext('2d'); g.scale(R, R);
  let sd = 5; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let s = 0; s < CN * 2 - 1; s++) for (let i = 0; i < CN; i++) {
    const j = s - i; if (j < 0 || j >= CN) continue;
    const t = TER[i][j], [x, y] = isoXY(i, j);
    if (t === 'sea') { diamond(g, x, y + 8); g.fillStyle = (i + j) % 2 ? '#3fa7d6' : '#47afdd'; g.fill(); continue; }
    const top = t === 'land' ? ((i * 7 + j * 3) % 5 ? '#7cc653' : '#86cf5c') : ((i + j) % 2 ? '#f2d99b' : '#efd391');
    const side1 = t === 'land' ? '#8a5a2e' : '#c9a86a', side2 = t === 'land' ? '#6b4423' : '#b0905a';
    const h = 12;
    g.fillStyle = side1; g.beginPath(); g.moveTo(x - TW / 2, y); g.lineTo(x, y + TH / 2); g.lineTo(x, y + TH / 2 + h); g.lineTo(x - TW / 2, y + h); g.fill();
    g.fillStyle = side2; g.beginPath(); g.moveTo(x + TW / 2, y); g.lineTo(x, y + TH / 2); g.lineTo(x, y + TH / 2 + h); g.lineTo(x + TW / 2, y + h); g.fill();
    diamond(g, x, y); g.fillStyle = top; g.fill();
    if (t === 'land') { g.strokeStyle = '#ffffff22'; g.lineWidth = 1; g.stroke(); for (let n = 0; n < 4; n++) { g.fillStyle = r() < 0.5 ? '#6ab443' : '#9ad86e'; g.fillRect(x + rnd(-26, 26), y + rnd(-8, 8), 2, 4); } }
    else for (let n = 0; n < 5; n++) { g.fillStyle = '#d9bd7c'; g.fillRect(x + rnd(-28, 28), y + rnd(-9, 9), 2, 2); }
  }
  CBG = c; return c;
}
function drawRoad(c, b) {
  const [x, y] = isoXY(b.i, b.j);
  diamond(c, x, y, TW * 0.98, TH * 0.98); c.fillStyle = '#7d7f86'; c.fill();
  diamond(c, x, y, TW * 0.8, TH * 0.8); c.fillStyle = '#8f9199'; c.fill();
  const link = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, d]) => { const n = cAt(b.i + a, b.j + d); return n && n.k === 'duong'; });
  c.strokeStyle = '#f5f1dc'; c.lineWidth = 2; c.setLineDash([6, 6]);
  for (const [a, d] of link) { const [nx, ny] = isoXY(b.i + a, b.j + d); c.beginPath(); c.moveTo(x, y); c.lineTo((x + nx) / 2, (y + ny) / 2); c.stroke(); }
  c.setLineDash([]);
}
function cDraw(dt) {
  const c = cctx, cw = ccv.width / dpr, ch = ccv.height / dpr;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const sky = c.createLinearGradient(0, 0, 0, ch); sky.addColorStop(0, '#2f8fc4'); sky.addColorStop(1, '#2a7fb3'); c.fillStyle = sky; c.fillRect(0, 0, cw, ch);
  c.setTransform(dpr * CSC, 0, 0, dpr * CSC, -ccx * CSC * dpr, -ccy * CSC * dpr);
  // open sea waves around the island
  c.strokeStyle = '#ffffff40'; c.lineWidth = 2;
  for (let n = 0; n < 40; n++) { const wx = (n * 197) % CW, wy = (n * 131) % CHh + Math.sin(cT + n) * 4; c.beginPath(); c.moveTo(wx, wy); c.quadraticCurveTo(wx + 12, wy - 6, wx + 24, wy); c.stroke(); }
  c.drawImage(cGround(), 0, 0, CW, CHh);
  // shimmering water on sea tiles
  c.fillStyle = '#ffffff30';
  for (let i = 0; i < CN; i++) for (let j = 0; j < CN; j++) if (TER[i][j] === 'sea' && (i * 3 + j) % 4 === 0) { const [x, y] = isoXY(i, j); c.fillRect(x - 10 + Math.sin(cT * 1.5 + i) * 8, y + 6, 18, 2); }
  for (const b of CT.b) if (b.k === 'duong') drawRoad(c, b);
  // placement preview
  if (cHover && cMode === 'build') {
    const [i, j] = cHover, [x, y] = isoXY(i, j), ok = fits(cSel, i, j);
    diamond(c, x, y); c.fillStyle = ok ? '#5fe36a66' : '#ff5b4f55'; c.fill(); c.strokeStyle = ok ? '#2f9e3a' : '#c8372d'; c.lineWidth = 2; c.stroke();
  } else if (cHover) { const [x, y] = isoXY(...cHover); diamond(c, x, y); c.strokeStyle = cMode === 'del' ? '#c8372d' : '#ffd54a'; c.lineWidth = 3; c.stroke(); }
  // everything standing on tiles, back to front
  const list = [];
  for (const b of CT.b) if (b.k !== 'duong') list.push([b.i + b.j, 0, b]);
  for (const [i, j, n] of TER.deco) if (!cAt(i, j)) list.push([i + j - 0.1, 1, [i, j, n]]);
  for (const car of cars) list.push([car.s, 2, car]);
  list.sort((p, q) => p[0] - q[0]);
  for (const [, t, o] of list) {
    if (t === 1) { const [x, y] = isoXY(o[0], o[1]); shadow(x, y + 6, 20, 7, 0.2, c); spr(o[2], x, y - 18, 52, false, c); continue; }
    if (t === 2) { const flip = o.dx < 0; spr(o.img, o.x, o.y - 10, 30, flip, c); continue; }
    const d = CB[o.k], [x, y] = isoXY(o.i, o.j), sea = d.on === 'sea';
    const s = (d.inc >= 60 || d.pop >= 40 ? 112 : o.k === 'cay' ? 60 : 92) * (1 + (o.lv - 1) * 0.08);
    const bob = sea ? Math.sin(cT * 2 + o.i) * 3 : 0;
    shadow(x, y + 8, s * 0.36, s * 0.12, sea ? 0.15 : 0.25, c);
    spr(d.img, x, y - s * 0.38 + bob, s, sea && Math.sin(cT * 0.3 + o.j) > 0, c);
    if (o.lv > 1) { c.font = '700 13px "Baloo 2",sans-serif'; c.fillStyle = '#ffd54a'; c.textAlign = 'center'; c.fillText('★'.repeat(o.lv), x, y + 18); }
    if (d.on === 'land' && d.inc && !nearRoad(o)) spr('construction', x + 30, y - 10, 22, false, c);
    const v = bInc(o);
    if (v && o.c >= Math.max(5, v * 8)) {
      const by = y - s * 0.85 - Math.abs(Math.sin(cT * 3 + o.i)) * 5;
      c.fillStyle = '#fff6df'; c.strokeStyle = '#c9a15e'; c.lineWidth = 2; rr(x - 18, by - 16, 36, 30, 12, c); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(x - 5, by + 13); c.lineTo(x, by + 20); c.lineTo(x + 5, by + 13); c.fill();
      spr('coin', x, by - 1, 24, false, c);
    }
  }
  // drifting clouds
  c.globalAlpha = 0.55; for (let n = 0; n < 4; n++) spr('cloud', ((cT * 12 + n * 460) % (CW + 300)) - 150, 60 + n * 170, 130, false, c); c.globalAlpha = 1;
  for (let k = CFX.length - 1; k >= 0; k--) {
    const f = CFX[k]; f.life -= dt; if (f.t === 'txt') f.y -= 30 * dt; if (f.vy) f.y += f.vy * dt;
    if (f.life <= 0) { CFX.splice(k, 1); continue; }
    c.globalAlpha = Math.min(1, f.life * 2);
    if (f.t === 'txt') { c.font = '800 18px "Baloo 2",sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#3b2412'; c.strokeText(f.txt, f.x, f.y); c.fillStyle = f.c; c.fillText(f.txt, f.x, f.y); }
    else spr(f.img, f.x, f.y, f.s, false, c);
    c.globalAlpha = 1;
  }
}
// little cars driving around the roads
function stepCars(dt) {
  const roads = CT.b.filter(b => b.k === 'duong');
  const want = Math.min(14, Math.floor(roads.length / 3));
  while (cars.length < want) { const r = roads[Math.floor(Math.random() * roads.length)]; const [x, y] = isoXY(r.i, r.j); cars.push({ i: r.i, j: r.j, x, y, s: r.i + r.j, dx: 1, img: ['automobile', 'racing-car', 'delivery-truck', 'motor-scooter'][cars.length % 4] }); }
  cars.length = Math.min(cars.length, want);
  for (const car of cars) {
    if (!car.to) {
      const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, d]) => cAt(car.i + a, car.j + d)).filter(n => n && n.k === 'duong');
      if (!nb.length) { car.to = null; continue; }
      car.to = nb[Math.floor(Math.random() * nb.length)];
    }
    const [tx, ty] = isoXY(car.to.i, car.to.j), d = Math.hypot(tx - car.x, ty - car.y);
    if (d < 2) { car.i = car.to.i; car.j = car.to.j; car.to = null; continue; }
    car.dx = tx - car.x; car.x += (tx - car.x) / d * 40 * dt; car.y += (ty - car.y) / d * 40 * dt; car.s = (car.y - COY) / (TH / 2) + 0.2;
  }
}
function cityUpdate(dt) {
  cT += dt;
  cityAccrue(dt); CT.ts = Date.now();
  stepCars(dt);
  if (AUTO.on) { cAutoT -= dt; if (cAutoT <= 0) { cAutoT = 3; collectAll(true); } }
  cSaveT -= dt; if (cSaveT <= 0) { cSaveT = 5; saveCity(); saveGold(); }
}
// ---- input
let cdrag = null;
ccv.addEventListener('pointerdown', e => { ccv.setPointerCapture(e.pointerId); cdrag = { sx: e.clientX, sy: e.clientY, cx: ccx, cy: ccy, moved: false }; });
ccv.addEventListener('pointermove', e => {
  const r = ccv.getBoundingClientRect();
  cHover = tileAt(e.clientX - r.left, e.clientY - r.top);
  if (!cdrag) return;
  if (Math.hypot(e.clientX - cdrag.sx, e.clientY - cdrag.sy) > 8) cdrag.moved = true;
  if (cdrag.moved) cCam(cdrag.cx - (e.clientX - cdrag.sx) / CSC, cdrag.cy - (e.clientY - cdrag.sy) / CSC);
});
ccv.addEventListener('pointerup', e => {
  const d = cdrag; cdrag = null; if (!d || d.moved) return;
  const r = ccv.getBoundingClientRect(), t = tileAt(e.clientX - r.left, e.clientY - r.top); if (!t) return;
  cityClick(...t);
});
ccv.addEventListener('pointerleave', () => { cHover = null; });
ccv.addEventListener('wheel', e => { e.preventDefault(); if (e.ctrlKey || Math.abs(e.deltaY) > Math.abs(e.deltaX) * 2 && !e.shiftKey) cZoomBy(e.deltaY < 0 ? 1.1 : 0.9); else cCam(ccx + e.deltaX, ccy + e.deltaY); }, { passive: false });
function cityClick(i, j) {
  const b = cAt(i, j);
  if (cMode === 'del') {
    if (!b) return;
    const back = Math.round(CB[b.k].cost * 0.5); collectB(b, true);
    CT.b.splice(CT.b.indexOf(b), 1); addGold(back); saveCity(); saveGold(); toast(`Đã phá dỡ ${CB[b.k].name}, hoàn ${nf(back)} xu`); cSideKey = ''; return;
  }
  if (b) { if (collectB(b)) { saveGold(); return; } if (b.k !== 'duong') openCB(b); return; }
  if (cMode !== 'build') return;
  const d = CB[cSel];
  if (d.req && cPop() < d.req) { toast(`${d.name} cần thành phố có ${d.req} dân`); return; }
  if (!fits(cSel, i, j)) { toast(d.on === 'sea' ? `${d.name} phải xây trên biển` : d.on === 'sand' ? `${d.name} phải xây trên bãi cát` : `Chỗ này không xây ${d.name} được`); return; }
  if (gold() < d.cost) { toast(`Cần ${nf(d.cost)} xu`); return; }
  addGold(-d.cost); CT.b.push({ k: cSel, i, j, lv: 1, c: 0 }); saveCity(); saveGold(); cSideKey = '';
  const [x, y] = isoXY(i, j); CFX.push({ t: 'img', img: 'sparkles', x, y: y - 30, life: 0.9, s: 80 }); sfx(cSel === 'duong' ? 'pop' : 'up');
}
let cInfo = null;
function openCB(b) {
  cInfo = b; const d = CB[b.k], uc = b.lv < 3 ? Math.round(d.cost * CLV.cost[b.lv - 1]) : null;
  $('cbTitle').textContent = `${d.name} · cấp ${b.lv}`;
  $('cbRows').innerHTML = `<div class="row"><img class="ic" src="img/${d.img}.png" alt=""><span class="nm">${d.inc ? `Thu ${nf(bInc(b) * 60)} xu/phút` : 'Không thu tiền'}${d.pop ? ` · ${d.pop * b.lv} dân` : ''}${d.joy ? ` · +${d.joy * b.lv} hạnh phúc` : ''}<br><small>${d.on === 'land' && d.inc && !nearRoad(b) ? '🚧 Chưa sát đường nên chỉ thu 50%. ' : ''}${uc != null ? `Lên cấp ${b.lv + 1}: thu x${CLV.mul[b.lv]}` : 'Đã cấp tối đa'}</small></span>`
    + (uc != null ? `<button class="btn g" id="cbUp" ${gold() < uc ? 'disabled' : ''}>Nâng cấp · ${nf(uc)}</button>` : '') + '</div>';
  openM('mCB');
}
$('cbRows').addEventListener('click', e => {
  if (!e.target.closest('#cbUp') || !cInfo) return;
  const b = cInfo, c = Math.round(CB[b.k].cost * CLV.cost[b.lv - 1]); if (b.lv >= 3 || gold() < c) return;
  addGold(-c); b.lv++; saveCity(); saveGold(); sfx('up'); cSideKey = ''; openCB(b);
});
// ---- side panel and HUD
function cHud() {
  $('cMoney').innerHTML = `${ic('coin')} ${nf(gold())}`;
  $('cPop').innerHTML = `${ic('bust-in-silhouette')} ${nf(cPop())} dân`;
  $('cJoy').innerHTML = `😊 ${cJoy()} (+${Math.round((joyMul() - 1) * 100)}%)`;
  $('cInc').innerHTML = `${ic('money-bag')} ${nf(cInc() * 60)}/phút`;
  $('cGar').innerHTML = garPill(4) || '';
  const pend = Math.floor(CT.b.reduce((s, b) => s + (b.c || 0), 0)), pop = cPop();
  const key = [cSel, cMode, Math.floor(gold() / 100), pop, pend > 0].join();
  if (key === cSideKey) { const cb = $('cCollect'); if (cb) cb.querySelector('.p').textContent = nf(pend); return; }
  cSideKey = key;
  let html = `<button class="btn g" id="cCollect">${ic('coin')} Thu tiền <span class="p">${nf(pend)}</span></button>`;
  for (const [cat, title] of CCAT) {
    html += `<h3>${title}</h3>` + Object.keys(CB).filter(k => CB[k].cat === cat).map(k => {
      const d = CB[k], lock = d.req && pop < d.req, on = cMode === 'build' && cSel === k;
      return `<button class="btn ${on ? 'g' : 's'}" data-cb="${k}" aria-pressed="${on}" ${lock ? 'data-locked' : ''}>${d.img ? ic(d.img) : '🛣️'} ${d.name} <span class="p">${lock ? '🔒' + d.req + ' dân' : nf(d.cost)}</span></button>`;
    }).join('');
  }
  html += `<h3>Công cụ</h3><button class="btn ${cMode === 'del' ? '' : 's'}" data-cm="del">🧨 Phá dỡ (hoàn 50%)</button><button class="btn" data-cm="gar">${ic('shield')} Đồn trú</button>`;
  $('cSide').innerHTML = html;
}
$('cSide').addEventListener('click', e => {
  if (e.target.closest('#cCollect')) { collectAll(); cSideKey = ''; return; }
  const b = e.target.closest('[data-cb]');
  if (b) { if (b.hasAttribute('data-locked')) { toast(`${CB[b.dataset.cb].name} mở khi thành phố có ${CB[b.dataset.cb].req} dân`); return; } cSel = b.dataset.cb; cMode = 'build'; cSideKey = ''; cHud(); return; }
  const m = e.target.closest('[data-cm]');
  if (m) { if (m.dataset.cm === 'gar') openGar(); else { cMode = cMode === 'del' ? 'build' : 'del'; cSideKey = ''; cHud(); } }
});
$('cIn').onclick = () => cZoomBy(1.2);
$('cOut').onclick = () => cZoomBy(0.83);
$('cMenuBtn').onclick = () => showMenu();
function enterCity() {
  if (S && !$('game').hidden) saveFree();
  if (freeData && !farmLive()) { newFree(freeData); S.paused = true; }
  cityCatchUp();
  $('menu').hidden = true; $('game').hidden = true; $('empire').hidden = true; $('city').hidden = false; document.body.classList.add('playing');
  if (AU.musicOn) setMusic(true);
  cSideKey = '';
  requestAnimationFrame(() => { cfit(); const vw = ccv.width / dpr / CSC, vh = ccv.height / dpr / CSC; cCam(CW / 2 - vw / 2, CHh / 2 - vh / 2); cHud(); });
  if (!CT.seen) { CT.seen = true; saveCity(); eMsg('Map 4: Thành phố Biển', 'Chọn công trình ở cột phải rồi bấm vào ô đất để xây. Nhà cửa sát đường mới thu đủ tiền, khách sạn và bãi tắm xây trên cát, thuyền và cảng xây trên biển. Bấm vào nhà có bong bóng xu để thu tiền. Công viên, trường học, vui chơi làm dân vui hơn và tăng thu nhập. Kéo để di chuyển, cuộn chuột để phóng to.', [['Bắt đầu xây', 'g', () => {}]]); }
}
function cFrame(dt) { cDraw(dt); cHudT -= dt; if (cHudT <= 0) { cHudT = 0.25; cHud(); } }
