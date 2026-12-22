// ================= Map 4: Thành phố Biển — city builder + war map =================
// A big isometric land by the sea. You start with a small town in one corner; the rest of the
// land is held by six enemy armies, each guarding a fortress. Build homes and shops for coins,
// build barracks and buy (expensive) troops, select them and order them to march and fight.
// Every region you take becomes buildable. The enemy rebuilds its garrisons and keeps sending
// raids to burn your town, so keep an army and some watchtowers at home.
const CITY_KEY = 'nongtrai_city2', CN = 72, TW = 96, TH = 48;
const CITY_OPEN_COST = 20000;
// on: where it may stand; req: population needed; inc: coins/second; pop: residents; joy: happiness; hp: building health
const CB = {
  duong:    { name: 'Đường',          img: null,                 cost: 100,    on: 'land', cat: 'ha',  hp: 0 },
  cay:      { name: 'Cây dừa',        img: 'palm-tree',          cost: 500,    on: 'any',  cat: 'ha',  joy: 1, hp: 0 },
  nha:      { name: 'Nhà dân',        img: 'house',              cost: 2000,   on: 'land', cat: 'o',   inc: 2,   pop: 4 },
  daynha:   { name: 'Dãy nhà',        img: 'houses',             cost: 6000,   on: 'land', cat: 'o',   inc: 6,   pop: 10, req: 8 },
  bietthu:  { name: 'Biệt thự',       img: 'house-with-garden',  cost: 12000,  on: 'land', cat: 'o',   inc: 10,  pop: 8,  joy: 2, req: 20 },
  chungcu:  { name: 'Chung cư',       img: 'office-building',    cost: 35000,  on: 'land', cat: 'o',   inc: 28,  pop: 40, req: 50, hp: 800 },
  cho:      { name: 'Siêu thị',       img: 'convenience-store',  cost: 15000,  on: 'land', cat: 'tm',  inc: 12,  joy: 3,  req: 10 },
  truong:   { name: 'Trường học',     img: 'school',             cost: 20000,  on: 'land', cat: 'tm',  joy: 8,  req: 30 },
  hocvien:  { name: 'Học viện',       img: 'books',              cost: 30000,  on: 'land', cat: 'tm',  joy: 4,  req: 40, hp: 1500 },
  nganhang: { name: 'Ngân hàng',      img: 'bank',               cost: 60000,  on: 'land', cat: 'tm',  inc: 55,  req: 120, hp: 900 },
  tttm:     { name: 'Trung tâm thương mại', img: 'department-store', cost: 80000, on: 'land', cat: 'tm', inc: 70, joy: 4, req: 160, hp: 900 },
  congvien: { name: 'Đài phun nước',  img: 'fountain',           cost: 5000,   on: 'land', cat: 'vc',  joy: 5,  req: 4 },
  baibien:  { name: 'Bãi tắm',        img: 'beach-with-umbrella', cost: 8000,  on: 'sand', cat: 'vc',  inc: 6,   joy: 6 },
  khachsan: { name: 'Khách sạn',      img: 'hotel',              cost: 50000,  on: 'sand', cat: 'vc',  inc: 45,  joy: 2,  req: 60, hp: 800 },
  vongquay: { name: 'Vòng quay',      img: 'ferris-wheel',       cost: 90000,  on: 'land', cat: 'vc',  inc: 60,  joy: 12, req: 100 },
  tauluon:  { name: 'Tàu lượn',       img: 'roller-coaster',     cost: 150000, on: 'land', cat: 'vc',  inc: 110, joy: 15, req: 200 },
  sanvd:    { name: 'Sân vận động',   img: 'stadium',            cost: 200000, on: 'land', cat: 'vc',  inc: 150, joy: 15, req: 300, hp: 1500 },
  thuyen:   { name: 'Thuyền buồm',    img: 'sailboat',           cost: 15000,  on: 'sea',  cat: 'bien', inc: 10, joy: 3 },
  cang:     { name: 'Bến cảng cá',    img: 'ship',               cost: 40000,  on: 'sea',  cat: 'bien', inc: 35, req: 40 },
  cano:     { name: 'Ca nô du lịch',  img: 'speedboat',          cost: 60000,  on: 'sea',  cat: 'bien', inc: 45, joy: 5, req: 80 },
  dulich:   { name: 'Tàu du lịch',    img: 'passenger-ship',     cost: 120000, on: 'sea',  cat: 'bien', inc: 100, joy: 6, req: 200 },
  // military
  toathi:   { name: 'Tòa thị chính',  img: 'classical-building', cost: 0,      on: 'land', cat: 'none', hp: 4000, inc: 5, pop: 10, size: 120 },
  linh:     { name: 'Doanh trại',     img: 'crossed-swords',     cost: 3000,  on: 'land', cat: 'qs',  hp: 1500, trains: ['kiem', 'giao'], req: 10 },
  ban:      { name: 'Trường bắn',     img: 'bow-and-arrow',      cost: 4500,  on: 'land', cat: 'qs',  hp: 1300, trains: ['cung'], req: 20 },
  ngua:     { name: 'Chuồng ngựa',    img: 'horse',              cost: 9000,  on: 'land', cat: 'qs',  hp: 1500, trains: ['ky'], req: 50 },
  voi:      { name: 'Trại voi',       img: 'elephant',           cost: 18000, on: 'land', cat: 'qs',  hp: 1800, trains: ['voi'], req: 120 },
  tky:      { name: 'Trại thiết kỵ',  img: 'horse-racing',       cost: 150000, on: 'land', cat: 'qs',  hp: 2400, trains: ['tky'], req: 150 },
  tuong:    { name: 'Phủ tướng quân', img: 'crown',              cost: 80000,  on: 'land', cat: 'qs',  hp: 2600, trains: ['tuong'], req: 100 },
  thap:     { name: 'Tháp canh',      img: 'shield',             cost: 2500,  on: 'land', cat: 'qs',  hp: 2000, tower: [30, 55, 180], req: 4 },
  nhathu:   { name: 'Nhà thủ',        img: 'military-helmet',    cost: 8000,  on: 'land', cat: 'qs',  hp: 2200, req: 10 },
  tuongda:  { name: 'Tường thành',    img: 'tuong-da',           cost: 500,    on: 'ground', cat: 'pt', hp: 1600 },
  cong:     { name: 'Cổng thành',     img: 'cong-thanh',         cost: 2000,   on: 'ground', cat: 'pt', hp: 3000 },
  kholuong: { name: 'Kho lương',      img: 'sheaf-of-rice',      cost: 5000,   on: 'land', cat: 'qs',  hp: 1400, req: 10 },
  ren:      { name: 'Lò rèn',         img: 'hammer',             cost: 6000,  on: 'land', cat: 'qs',  hp: 1200, req: 30 },
};
const CCAT = [['qs', 'Quân sự'], ['ha', 'Hạ tầng'], ['o', 'Nhà ở'], ['tm', 'Dịch vụ'], ['vc', 'Vui chơi'], ['bien', 'Trên biển']];
const CLV = { mul: [1, 1.8, 3], cost: [1.5, 3] }; // level income multiplier, upgrade cost x base price
const CAP_SEC = 120; // a building holds at most this many seconds of income
// your buildings are ten times as tough as the base numbers above, a level 3 tower twenty times (enemy houses use the plain numbers)
const hpX = (k, lv) => k === 'thap' && lv === 3 ? 20 : 10;
const bHpMax = b => Math.round((CB[b.k].hp ?? 400) * hpX(b.k, b.lv) * (1 + 0.5 * (b.lv - 1)) * resHp(b));
const bCost = k => Math.round(CB[k].cost * (R('kt', 3) ? 0.9 : 1));
// troops are expensive here; upkeep is charged every minute
const CU = {
  kiem: { cost: 150,  train: 6 },  giao: { cost: 180, train: 7 }, cung: { cost: 200, train: 8 },
  ky:   { cost: 450,  train: 12 }, voi:  { cost: 1200, train: 20 },
};
Object.defineProperty(EU, 'tky', { enumerable: false, value: { name: 'Thiết kỵ', img: 'horse-racing', b: 'tky', hp: 950, atk: 55, rng: 34, cd: 0.9, sp: 88, size: 76, vs: { cung: 2.2, kiem: 1.5 }, desc: 'Kỵ binh tinh nhuệ: rất trâu, đánh mạnh, chạy nhanh' } });
Object.defineProperty(EU, 'trum', { enumerable: false, value: { name: 'Trùm giặc', img: 'elephant', b: 'linh', hp: 6000, atk: 80, rng: 60, cd: 1.6, sp: 34, size: 190, vsB: 3, desc: 'Trùm của đợt giặc' } });
Object.defineProperty(EU, 'tuong', { enumerable: false, value: { name: 'Tướng quân', img: 'prince', b: 'tuong', hp: 2600, atk: 70, rng: 40, cd: 0.9, sp: 58, size: 78, desc: 'Dẫn tối đa 20 quân, quân đánh quanh chỗ tướng đứng' } });
CU.tky = { cost: 4000, train: 18 }; CU.tuong = { cost: 20000, train: 30 }; CU.trum = { cost: 25000, train: 1 };
const LEAD_R = 300;
const UPKEEP = 0.01, TOWER_RNG = 270, SIGHT = 230;
// enemy armies (weakest first); c = fortress tile, m = troop strength multiplier, g = garrison
// st = style (see FSTYLE in citywar.js): what the garrison is made of and what beats it
const CAMPS = [
  { name: 'Trại Cỏ Lau',        c: [12, 51], hp: 8000,  m: 1.25, st: 'deu',  g: { kiem: 8, giao: 2, cung: 4 },                    reward: 100000 },
  { name: 'Đồn Đá Đỏ',          c: [21, 62], hp: 12000, m: 1.6,  st: 'cung', g: { kiem: 4, giao: 3, cung: 14 },                   reward: 170000 },
  { name: 'Thành Gió Bấc',      c: [22, 50], hp: 17000, m: 2.0,  st: 'ky',   g: { kiem: 6, cung: 4, ky: 8 },                      reward: 260000 },
  { name: 'Pháo đài Núi Tuyết', c: [8, 40],  hp: 22000, m: 2.5,  st: 'thap', g: { kiem: 12, giao: 6, cung: 14, ky: 3 },           reward: 380000 },
  { name: 'Kinh thành Bóng Đêm', c: [31, 58], hp: 28000, m: 3.0, st: 'giao', g: { kiem: 8, giao: 26, cung: 10, ky: 5, voi: 2 },   reward: 560000 },
  { name: 'Hoàng thành Đế Vương', c: [29, 42], hp: 38000, m: 3.6, st: 'voi', g: { kiem: 12, giao: 4, cung: 10, ky: 3, voi: 13 },  reward: 900000 },
  // the far lands (map doubled in December 2026)
  { name: 'Trại Sông Bạc',       c: [45, 52], hp: 42000, m: 3.9, st: 'cung', g: { kiem: 8, giao: 6, cung: 34, ky: 6, voi: 1 },    reward: 1040000 },
  { name: 'Đồn Cát Vàng',        c: [60, 60], hp: 48000, m: 4.2, st: 'giao', g: { kiem: 6, giao: 28, cung: 8, ky: 6, voi: 3 },    reward: 1200000 },
  { name: 'Thành Rừng Thẳm',     c: [12, 20], hp: 55000, m: 4.6, st: 'voi',  g: { kiem: 12, giao: 6, cung: 14, ky: 3, voi: 12 },  reward: 1400000 },
  { name: 'Pháo đài Sấm Sét',    c: [47, 24], hp: 62000, m: 5.0, st: 'thap', g: { kiem: 16, giao: 10, cung: 22, ky: 6, voi: 3 },  reward: 1640000 },
  { name: 'Kinh đô Lửa Đỏ',      c: [27, 7],  hp: 70000, m: 5.5, st: 'ky',   g: { kiem: 14, giao: 4, cung: 12, ky: 16, voi: 2 },  reward: 1900000 },
  { name: 'Đại Đế Thành',        c: [62, 9],  hp: 85000, m: 6.0, st: 'de',   g: { kiem: 22, giao: 12, cung: 18, ky: 11, voi: 6 }, reward: 2400000 },
];
const OLD_CAMPS = 6; // the first six camps live in the old 36x36 corner (i < 36, j >= 36)
const HOME = [7, 63];
// ---- terrain and regions (fixed, seeded)
const TER = [], ZONE = [];
{
  let sd = 11; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < CN; i++) { TER.push([]); ZONE.push([]); for (let j = 0; j < CN; j++) {
    const d = j - (67 + Math.sin(i * 0.45) * 1.6 + Math.cos(i * 0.21) * 1.2);
    TER[i].push(d > 1.2 ? 'sea' : d > -1.3 ? 'sand' : 'land');
    // nearest centre owns the tile: -1 = home, k = enemy camp k. The old corner keeps its old regions.
    const old = i < 36 && j >= 36;
    let best = -1, bd = old ? Math.hypot(i - HOME[0], j - HOME[1]) * 0.85 : 1e9;
    CAMPS.forEach((c, k) => { if ((k < OLD_CAMPS) !== old) return; const dd = Math.hypot(i - c.c[0], j - c.c[1]); if (dd < bd) { bd = dd; best = k; } });
    ZONE[i].push(best);
  } }
  TER.deco = []; for (let i = 0; i < CN; i++) for (let j = 0; j < CN; j++) if (TER[i][j] === 'land' && r() < 0.13) TER.deco.push([i, j, r() < 0.55 ? 'deciduous-tree' : r() < 0.7 ? 'evergreen-tree' : 'rock']);
}
// ---- saved state
let CT = null;
function freshCity() {
  const b = [{ k: 'toathi', i: HOME[0], j: HOME[1], lv: 1, c: 0 }];
  for (let i = 3; i < 12; i++) b.push({ k: 'duong', i, j: HOME[1] - 2, lv: 1, c: 0 });
  return { v: 2, open: false, b, ts: 0, t: 0, units: [], camps: CAMPS.map(c => ({ hp: c.hp, dead: false })), raidT: 300, upT: 60 };
}
try { const c = JSON.parse(localStorage.getItem(CITY_KEY) || 'null'); if (c && Array.isArray(c.b)) CT = c; } catch (e) {}
if (!CT) CT = freshCity();
// bring any older save up to date
function normCity(c) {
  // saves from the 36x36 map: the old land is now the bottom-left corner of the bigger map
  if (!c.v) {
    c.v = 2;
    for (const b of c.b) b.j += 36;
    for (const u of c.units || []) u.y += 36 * TH / 2;
    if (c.rally) c.rally[1] += 36 * TH / 2;
  }
  c.b = c.b.filter(b => b && CB[b.k]); c.units = c.units || []; c.camps = c.camps || [];
  while (c.camps.length < CAMPS.length) c.camps.push({ hp: CAMPS[c.camps.length].hp, dead: false });
  for (const st of c.camps) if (st.dead) st.won = true; // the full reward is paid only once
  c.stat = c.stat || {}; c.main = c.main || 0; c.side = c.side || [];
  c.food = c.food ?? 150; c.sk = c.sk || {}; c.end = c.end || { wave: 1, best: 0 };
  c.res = c.res || { kt: 0, qs: 0, pt: 0, main: null, now: null }; c.buf = c.buf || {}; c.hurt = c.hurt || []; c.wx = c.wx || { rain: 0, next: 150 };
  if (!c.v5) { c.v5 = 1; for (const b of c.b) if (b.hp != null) b.hp *= hpX(b.k, b.lv); } // buildings became ten times tougher
  if (!c.v3) { c.v3 = 1; if (c.main > 13) c.main += 3; } // three quests were added in the middle of the main line
  return c;
}
normCity(CT);
const saveCity = () => {
  CT.ts = Date.now();
  if (warReady) CT.units = UN.filter(u => u.team > 0).map(u => ({ k: u.k, x: Math.round(u.x), y: Math.round(u.y), hp: Math.round(u.hp), g: u.guard, h: u.hg, id: u.id, l: u.lead, fo: u.fo, nm: u.nm, xp: u.xp, sp: u.sp }));
  try { localStorage.setItem(CITY_KEY, JSON.stringify(CT)); } catch (e) {}
};
const cAt = (i, j) => CT.b.find(b => b.i === i && b.j === j);
const ter = (i, j) => (i < 0 || j < 0 || i >= CN || j >= CN) ? null : TER[i][j];
const owned = (i, j) => { const z = ZONE[i] && ZONE[i][j]; return z === -1 || (z != null && CT.camps[z] && CT.camps[z].dead); };
const fits = (k, i, j) => { const t = ter(i, j), on = CB[k].on; return !!t && owned(i, j) && !cAt(i, j) && (on === 'any' || on === t || (on === 'ground' && t !== 'sea')) && !(t !== 'land' && k === 'duong'); };
const nearRoad = b => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, c]) => { const n = cAt(b.i + a, b.j + c); return n && (n.k === 'duong' || n.k === 'cong'); });
const alive = b => !b.ruin;
const cPop = () => CT.b.reduce((s, b) => s + (alive(b) ? (CB[b.k].pop || 0) * b.lv : 0), CT.refugees || 0);
const cJoy = () => CT.b.reduce((s, b) => s + (alive(b) ? (CB[b.k].joy || 0) * b.lv : 0), CT.buf.joy ? CT.buf.joy.n : 0);
const joyMul = () => 1 + Math.min(0.6, cJoy() * 0.01);
const armyCap = () => Math.floor((6 + Math.floor(cPop() / 6)) * (R('qs', 4) ? 1.2 : 1));
const bLv = k => CT.b.filter(b => b.k === k && alive(b)).reduce((m, b) => Math.max(m, b.lv), 0);
const bInc = b => { const d = CB[b.k]; if (!d.inc || b.ruin || !owned(b.i, b.j)) return 0; return d.inc * CLV.mul[b.lv - 1] * joyMul() * lifeInc() * (d.on === 'land' && !nearRoad(b) && b.k !== 'toathi' ? 0.5 : 1); };
const cInc = () => CT.b.reduce((s, b) => s + bInc(b), 0);
function cityAccrue(sec) { for (const b of CT.b) { const v = bInc(b); if (v) b.c = Math.min(v * (R('kt', 2) ? 300 : CAP_SEC), (b.c || 0) + v * sec); } }
function cityCatchUp() { if (CT.ts) cityAccrue(Math.min(7200, Math.max(0, (Date.now() - CT.ts) / 1000))); CT.ts = Date.now(); }
const CW = CN * TW, CHh = CN * TH + 220, COX = CN * TW / 2, COY = 170;
const isoXY = (i, j) => [(i - j) * TW / 2 + COX, (i + j) * TH / 2 + COY];
function tileOf(x, y) { const a = (x - COX) / (TW / 2), b = (y - COY) / (TH / 2); return [Math.round((a + b) / 2), Math.round((b - a) / 2)]; }
const walkable = (x, y) => { const [i, j] = tileOf(x, y); const t = ter(i, j); return t && t !== 'sea'; };
let CFX = [];
function collectB(b, quiet) {
  const v = Math.floor(b.c || 0); if (v < 1) return 0;
  b.c -= v; addGold(v); stat('collect', v);
  if (!quiet) { const [x, y] = isoXY(b.i, b.j); CFX.push({ t: 'txt', txt: '+' + nf(v), x, y: y - 70, life: 1, c: '#ffd54a' }); for (let n = 0; n < 3; n++) CFX.push({ t: 'img', img: 'coin', x: x + rnd(-20, 20), y: y - 50, life: 0.7 + n * 0.1, s: 24, vy: -70 }); sfx('coin'); }
  return v;
}
function collectAll(quiet) { let s = 0; for (const b of CT.b) s += collectB(b, true); if (s && !quiet) { toast(`Thu được ${nf(s)} xu`); sfx('coin'); } saveGold(); return s; }

// ---- armies (live; only your own troops are saved)
let UN = [], warReady = false; // every unit on the map: { k, team, camp, x, y, hp, max, atk, cdT, ord, post, sel }
const trainYard = k => ({ linh: 'linh', cung: 'ban', ngua: 'ngua', voi: 'voi', tky: 'tky', tuong: 'tuong' })[EU[k].b];
// Map 4 troops can be stronger than the shared base stats (kỵ binh as tough as a war elephant, on both sides)
const MY_BOOST = { ky: { hp: 650, atk: 20, vsB: 1.5 } };
function mkUnit(k, team, x, y, m = 1, extra = {}) {
  const d = MY_BOOST[k] ? { ...EU[k], ...MY_BOOST[k] } : EU[k];
  const hpM = team > 0 ? (R('qs', 5) ? 1.15 : 1) * (1 + 0.2 * Math.max(0, bLv(trainYard(k)) - 1)) : m * 1.1;
  const atkM = team > 0 ? 1 + 0.2 * bLv('ren') : m;
  const hp = Math.round(d.hp * hpM);
  return Object.assign({ k, team, x, y, hp, max: hp, vsB: d.vsB, atk: d.atk * atkM, cdT: rnd(0, 0.6), hurt: 0, seed: rnd(0, 6), moving: false, ord: null, post: [x, y], sel: false }, extra);
}
function spawnGarrison(ci, k) {
  const C = CAMPS[ci], [fx, fy] = isoXY(...C.c);
  for (let n = 0; n < 20; n++) {
    const a = rnd(0, 7), r = rnd(70, 170), x = fx + Math.cos(a) * r, y = fy + Math.sin(a) * r * 0.55;
    if (walkable(x, y)) { UN.push(mkUnit(k, -1, x, y, C.m, { camp: ci, post: [x, y] })); return; }
  }
}
function initArmies() {
  UN = []; CT.raidOn = null; if (CT.end.on) { CT.end.run = false; CT.end.t = 30; }
  seedEnemyTowns(); wallScan();
  for (const u of CT.units || []) if (EU[u.k]) { const n = mkUnit(u.k, 1, u.x, u.y); if (u.k === 'tuong') genInit(n, u); n.hp = Math.min(n.max, u.hp || n.max); if (u.g != null && CT.camps[u.g] && CT.camps[u.g].dead) n.guard = u.g; if (u.id) n.id = u.id; if (u.h) n.hg = true; if (u.l) { n.lead = u.l; n.fo = u.fo || [rnd(-100, 100), rnd(-50, 50)]; } UN.push(n); }
  CAMPS.forEach((C, ci) => { if (CT.camps[ci].dead) return; for (const [k, n] of Object.entries(C.g)) for (let q = 0; q < n; q++) spawnGarrison(ci, k); });
}
const fortXY = ci => isoXY(...CAMPS[ci].c);
const fortAlive = ci => !CT.camps[ci].dead;
const myUnits = () => UN.filter(u => u.team > 0);
const queued = () => CT.b.reduce((s, b) => s + ((b.q && b.q.length) || 0), 0);
const generals = () => UN.filter(u => u.team > 0 && u.k === 'tuong' && u.hp > 0);
const genCap = () => CT.b.filter(b => b.k === 'tuong' && !b.ruin).reduce((s, b) => s + b.lv, 0);
const genOf = u => u.lead ? UN.find(g => g.id === u.lead && g.hp > 0) : null;
const followersOf = g => UN.filter(u => u.team > 0 && u.hp > 0 && u.lead === g.id);
function joinGeneral(g, list) {
  let n = followersOf(g).length, added = 0;
  for (const u of list) {
    if (n >= leadMax(g)) break;
    if (u === g || u.k === 'tuong' || u.lead === g.id) continue;
    const a = rnd(0, 6.28), r = rnd(50, 150);
    u.lead = g.id; u.fo = [Math.cos(a) * r, Math.sin(a) * r * 0.55]; u.guard = undefined; u.ord = null; u.sel = false; n++; added++;
  }
  return added;
}
// a new general takes up to 20 free soldiers (not guarding a fort, not with another general), nearest first
function fillGeneral(g) {
  const free = myUnits().filter(u => u.k !== 'tuong' && !u.lead && u.guard == null && !u.ord).sort((a, b) => isSp(g, b) - isSp(g, a) || Math.hypot(a.x - g.x, a.y - g.y) - Math.hypot(b.x - g.x, b.y - g.y));
  return joinGeneral(g, free);
}
function recruit(b, k, quiet) {
  const c = CU[k].cost, say = m => { if (!quiet) toast(m); return false; };
  if (b.ruin) return say('Công trình đang bị phá, hãy sửa trước');
  if (myUnits().length + queued() >= armyCap()) return say(`Quân số tối đa ${armyCap()} người. Xây thêm nhà cho dân để nuôi thêm quân.`);
  if ((b.q || []).length >= 5) return say('Mỗi nơi luyện tối đa 5 lính một lúc');
  if (k === 'tuong' && generals().length + CT.hurt.length + CT.b.reduce((s, o) => s + (o.q || []).filter(x => x.k === 'tuong').length, 0) >= genCap()) return say('Mỗi cấp Phủ tướng quân nuôi được 1 tướng. Nâng cấp hoặc xây thêm Phủ tướng.');
  if (gold() < c) return say(`Cần ${nf(c)} xu`);
  addGold(-c); (b.q = b.q || []).push({ k, t: trainT(b, k) }); if (!quiet) sfx('pop'); saveGold(); cSideKey = '';
  return true;
}
// buildings with "tự động xuất quân" on keep training troops in turn, keeping a coin reserve
const AUTO_RESERVE = 10000;
function autoRecruit() {
  for (const b of CT.b) {
    const d = CB[b.k];
    if (!d.trains || !b.auto || b.ruin || (b.q || []).length >= 2) continue;
    b.ai = ((b.ai || 0) + 1) % d.trains.length;
    let k = d.trains[b.ai];
    if (k === 'giao' && b.lv < 1) k = 'kiem';
    if (gold() - CU[k].cost < AUTO_RESERVE) continue;
    recruit(b, k, true);
  }
}
// ---- combat
function hitUnit(u, tgt, dmg) {
  dmg *= power(u) * guardedMul(tgt); battleHit(u, tgt.x, tgt.y);
  if (tgt.team > 0) dmg *= armMul(tgt);
  tgt.hp -= dmg; tgt.hurt = 0.18; if (tgt.team > 0) struck(tgt, { u });
  if (EU[u.k].ranged) CFX.push({ t: 'arrow', x: u.x, y: u.y - 26, tx: tgt.x, ty: tgt.y - 20, life: 0.3, dur: 0.3 });
  else if (Math.random() < 0.5) CFX.push({ t: 'img', img: 'collision', x: (u.x + tgt.x) / 2, y: tgt.y - 22, life: 0.2, s: 26 });
}
// a building the enemy burns down is gone for good and its tile is free again;
// only the town hall survives as a ruin you can repair (the city cannot exist without it)
let cAlarm = null; // last place where the enemy hit one of your buildings
function loseBuilding(b) {
  const [x, y] = isoXY(b.i, b.j);
  b.hp = 0; b.ruin = true; b.q = [];
  if (CT.raidOn && !isWall(b)) CT.raidOn.lost++;
  if (b.k === 'toathi') { toast('🔥 Giặc đã phá Tòa thị chính! Bấm vào để sửa.'); endlessFail(); }
  else if (isWall(b)) {
    CT.b = CT.b.filter(o => o !== b); wallScan();
    if (cInfo === b) { closeM('mCB'); cInfo = null; }
    CFX.push({ t: 'img', img: 'collision', x, y: y - 20, life: 0.6, s: 60 }, { t: 'txt', txt: 'Vỡ ' + CB[b.k].name.toLowerCase(), x, y: y - 60, life: 1.6, c: '#ff9b8f' });
  } else {
    CT.b = CT.b.filter(o => o !== b);
    if (cInfo === b) { closeM('mCB'); cInfo = null; }
    for (let n = 0; n < 4; n++) CFX.push({ t: 'img', img: n % 2 ? 'fire' : 'collision', x: x + rnd(-26, 26), y: y - rnd(10, 60), life: 0.8 + n * 0.25, s: 52, vy: -24 });
    CFX.push({ t: 'txt', txt: `Mất ${CB[b.k].name}`, x, y: y - 80, life: 2, c: '#ff9b8f' });
    toast(`🔥 Giặc đã phá hủy ${CB[b.k].name}!`);
    saveCity();
  }
  cSfx('boom', x, y); cSideKey = '';
}
function hitBuilding(u, b, dmg) {
  if (b.ruin) return;
  if (b.sh) dmg *= 1 - RING_ARMOR;
  b.hp = (b.hp ?? bHpMax(b)) - dmg;
  const [x, y] = isoXY(b.i, b.j);
  if (EU[u.k].ranged) CFX.push({ t: 'arrow', x: u.x, y: u.y - 26, tx: x, ty: y - 40, life: 0.3, dur: 0.3 });
  cAlarm = { x, y, t: cT, name: CB[b.k].name }; b.hitT = cT; battleHit(u, x, y, true);
  if (b.hp <= 0) loseBuilding(b);
}
function hitFort(u, ci, dmg) {
  const st = CT.camps[ci]; if (st.dead) return;
  const v = dmg * (u.vsB || 1) * power(u); battleHit(u, ...fortXY(ci), true);
  st.hp -= v;
  const [x, y] = fortXY(ci);
  if (EU[u.k].ranged) CFX.push({ t: 'arrow', x: u.x, y: u.y - 26, tx: x, ty: y - 60, life: 0.3, dur: 0.3 });
  if (Math.random() < 0.15) CFX.push({ t: 'txt', txt: '-' + Math.round(v), x: x + rnd(-30, 30), y: y - 90, life: 0.8, c: '#ffd54a' });
  if (st.hp <= 0) takeCamp(ci);
}
function takeCamp(ci) {
  const C = CAMPS[ci], st = CT.camps[ci];
  st.hp = 0; st.dead = true;
  UN = UN.filter(u => !(u.team < 0 && u.camp === ci && !u.raid && u.rebel == null));
  for (const u of UN) if (u.ord && u.ord.fort === ci) u.ord = null;
  const mine = ebOf(ci).filter(b => !ebMil(b));
  for (const b of mine) if (!cAt(b.i, b.j)) CT.b.push({ k: b.k, i: b.i, j: b.j, lv: 1, c: 0 });
  CT.eb = (CT.eb || []).filter(b => b.ci !== ci);
  const rw = fortReward(ci); st.won = true;
  addGold(rw); saveGold(); cSfx('cheer'); CBG = null; MINI = null; saveCity(); cSideKey = '';
  const left = CT.camps.filter(c => !c.dead).length;
  eMsg(left ? `Đã chiếm ${C.name}!` : 'Bạn đã thống nhất cả vùng đất!', `Thưởng ${nf(rw)} xu${mine.length ? `, nhận thêm ${mine.length} nhà của giặc` : ''}. Vùng đất quanh ${C.name} giờ là của bạn, có thể xây nhà cửa ở đó.` + (left ? ` Còn ${left} đạo quân giặc, chúng sẽ kéo quân đến trả thù.` : ' Mở mục Đánh giặc để thử sức với Thử thách vô tận.'), [['Tiếp tục', 'g', () => {}]]);
}
function nearestFoe(u, range) {
  if (peace()) return null;
  // enemy soldiers pick the targets they are strong against (spearmen go for horses, swordsmen for archers...)
  const vs = u.team < 0 && EU[u.k].vs;
  let best = null, bw = 1e9;
  for (const o of UN) {
    if (o.team === u.team || o.hp <= 0) continue;
    const d = Math.hypot(o.x - u.x, (o.y - u.y) * 1.4); if (d >= range) continue;
    const w = vs && vs[o.k] ? d / vs[o.k] : d;
    if (w < bw) { bw = w; best = o; }
  }
  return best;
}
// enemy goal: burn every house first, the town hall (your "thành") last. zone: only buildings in that region
function nearestBuilding(u, zone) {
  let best = null, bd = 1e9, hall = null;
  for (const b of CT.b) {
    if (b.ruin || CB[b.k].hp === 0 || isWall(b) || !owned(b.i, b.j) || (zone != null && ZONE[b.i][b.j] !== zone)) continue;
    if (b.k === 'toathi') { hall = b; continue; }
    const [x, y] = isoXY(b.i, b.j), d = Math.hypot(x - u.x, (y - u.y) * 1.4); if (d < bd) { bd = d; best = b; }
  }
  return best || hall;
}
function stepTo(u, tx, ty, dt) {
  const left = Math.hypot(tx - u.x, ty - u.y); if (left < 3) { u.moving = false; return 0; }
  if (WALL.n) [tx, ty] = wayPoint(u, tx, ty, dt);
  const d = Math.hypot(tx - u.x, ty - u.y);
  const sp = EU[u.k].sp * 1.6 * dt * (u.rush > 0 ? 1.6 : 1), a = Math.atan2(ty - u.y, tx - u.x);
  for (const off of [0, 0.7, -0.7, 1.4, -1.4]) {
    const nx = u.x + Math.cos(a + off) * Math.min(sp, d), ny = u.y + Math.sin(a + off) * Math.min(sp, d);
    if (!walkable(nx, ny)) continue;
    // the enemy cannot walk through walls and gates: he has to break them
    if (u.team < 0 && WALL.n) { const w = wallAt(nx, ny); if (w && w !== wallAt(u.x, u.y)) { strike(u, dt, () => hitBuilding(u, w, u.atk * (u.vsB || 1))); return left; } }
    u.dirR = nx > u.x; u.x = nx; u.y = ny; u.moving = true; return left;
  }
  u.moving = false; return left;
}
function strike(u, dt, fn) { u.moving = false; u.cdT -= dt; if (u.cdT > 0) return; u.cdT = EU[u.k].cd; u.lunge = 0.15; fn(); }
const dmgVs = (u, t) => u.atk * ((EU[u.k].vs && EU[u.k].vs[t.k]) || 1) * leadMul(u);
function stepUnit(u, dt) {
  const d = EU[u.k], rng = d.rng * 1.4 + 18;
  u.hurt = Math.max(0, u.hurt - dt); u.lunge = Math.max(0, (u.lunge || 0) - dt); if (u.rush > 0) u.rush -= dt;
  if (u.team > 0 && u.by && fightBack(u, dt, rng)) return;
  // soldiers sent to attack stay where the fight ends (they only go home when you call them back);
  // fort guards and Nhà thủ guards still return to their posts
  if (u.team > 0 && u.ord && !u.ord.move && u.guard == null && !u.hg) u.post = [u.x, u.y];
  // attack order on a fortress: fight the defenders on the way, then hit the walls
  if (peace() && u.ord && (u.ord.fort != null || u.ord.unit || u.ord.eb)) u.ord = null;
  // soldiers with a general fight whatever is around the general and keep close to him
  if (u.team > 0 && u.lead && !u.ord) {
    const g = genOf(u);
    if (!g) { u.lead = undefined; u.post = [u.x, u.y]; }
    else {
      if ((u.scan = (u.scan || 0) - dt) <= 0 || !u.foe || u.foe.hp <= 0) {
        u.scan = rnd(0.25, 0.4); u.foe = null; let bd = 1e9;
        if (!peace()) for (const o of UN) { if (o.team > 0 || o.hp <= 0 || Math.hypot(o.x - g.x, (o.y - g.y) * 1.4) > LEAD_R) continue; const dd = Math.hypot(o.x - u.x, o.y - u.y); if (dd < bd) { bd = dd; u.foe = o; } }
      }
      const foe = u.foe && u.foe.hp > 0 && !peace() ? u.foe : null;
      if (foe) { if (Math.hypot(foe.x - u.x, foe.y - u.y) <= rng) return strike(u, dt, () => hitUnit(u, foe, dmgVs(u, foe))); stepTo(u, foe.x, foe.y, dt); return; }
      const go = g.ord || {};
      if (go.fort != null && fortAlive(go.fort)) { const [fx, fy] = fortXY(go.fort); if (Math.hypot(fx - g.x, fy - g.y) < LEAD_R + 120) { if (Math.hypot(fx - u.x, fy - u.y) <= rng + 60) return strike(u, dt, () => hitFort(u, go.fort, u.atk * leadMul(u))); stepTo(u, fx + u.fo[0] * 0.6, fy + 30 + u.fo[1] * 0.6, dt); return; } }
      if (go.eb && CT.eb.includes(go.eb)) { const [bx, by] = isoXY(go.eb.i, go.eb.j); if (Math.hypot(bx - g.x, by - g.y) < LEAD_R) { if (Math.hypot(bx - u.x, by - u.y) <= rng + 30) return strike(u, dt, () => hitEB(u, go.eb, u.atk * leadMul(u) * (u.vsB || 1))); stepTo(u, bx + u.fo[0] * 0.4, by + 20 + u.fo[1] * 0.4, dt); return; } }
      stepTo(u, g.x + u.fo[0], g.y + u.fo[1], dt); return;
    }
  }
  if (u.team > 0 && u.ord && u.ord.eb) {
    const b = u.ord.eb;
    if (!CT.eb.includes(b)) { u.ord = null; return; }
    const near = nearestFoe(u, rng + 40);
    if (near) return strike(u, dt, () => hitUnit(u, near, dmgVs(u, near)));
    const [bx, by] = isoXY(b.i, b.j);
    if (Math.hypot(bx - u.x, by - u.y) <= rng + 30) return strike(u, dt, () => hitEB(u, b, u.atk * (u.vsB || 1)));
    stepTo(u, bx + (u.seed - 3) * 8, by + 20, dt); return;
  }
  if (u.team > 0 && u.ord && u.ord.fort != null) {
    if (!fortAlive(u.ord.fort)) { u.ord = null; return; }
    const near = nearestFoe(u, SIGHT);
    if (near) { if (Math.hypot(near.x - u.x, near.y - u.y) <= rng) return strike(u, dt, () => hitUnit(u, near, dmgVs(u, near))); stepTo(u, near.x, near.y, dt); return; }
    const [fx, fy] = fortXY(u.ord.fort);
    if (Math.hypot(fx - u.x, fy - u.y) <= rng + 60) return strike(u, dt, () => hitFort(u, u.ord.fort, u.atk));
    stepTo(u, fx + (u.seed - 3) * 10, fy + 30, dt); return;
  }
  if (u.ord && u.ord.unit) {
    const t = u.ord.unit;
    if (t.hp <= 0 || !UN.includes(t)) u.ord = null;
    else { if (Math.hypot(t.x - u.x, t.y - u.y) <= rng) return strike(u, dt, () => hitUnit(u, t, dmgVs(u, t))); stepTo(u, t.x, t.y, dt); return; }
  }
  // move order: walk there, ignoring enemies on the way
  if (u.ord && u.ord.move) {
    const [tx, ty] = u.ord.move;
    if (stepTo(u, tx, ty, dt) < 6) { u.post = [tx, ty]; u.ord = null; }
    return;
  }
  if (u.team > 0 && !u.ord && autoFort(u, dt)) return;
  const sight = u.team > 0 ? SIGHT : u.raid || u.rebel != null ? 320 : 260;
  // idle units look around a few times a second instead of every frame (the map holds hundreds of soldiers)
  if ((u.scan = (u.scan || 0) - dt) <= 0 || !u.foe || u.foe.hp <= 0) { u.scan = rnd(0.25, 0.45); u.foe = nearestFoe(u, sight); }
  const foe = u.foe && u.foe.hp > 0 && !peace() ? u.foe : null;
  if (u.team < 0 && !u.raid && u.rebel == null && foe) {
    // garrisons do not chase too far from their fortress
    const [fx, fy] = fortXY(u.camp);
    if (Math.hypot(foe.x - fx, foe.y - fy) > 520) { stepTo(u, ...u.post, dt); return; }
  }
  if (foe) {
    if (Math.hypot(foe.x - u.x, foe.y - u.y) <= rng) return strike(u, dt, () => hitUnit(u, foe, dmgVs(u, foe)));
    stepTo(u, foe.x, foe.y, dt); return;
  }
  if (u.team < 0 && u.raid) {
    const b = nearestBuilding(u);
    if (!b) { u.raid = false; return; }
    const [bx, by] = isoXY(b.i, b.j);
    if (Math.hypot(bx - u.x, by - u.y) <= rng + 30) return strike(u, dt, () => hitBuilding(u, b, u.atk * (u.vsB || 1)));
    stepTo(u, bx, by, dt); return;
  }
  // troops sent to retake a fortress first burn your buildings in that region, then take the fortress
  if (u.team < 0 && u.rebel != null) {
    if ((u.bT = (u.bT || 0) - dt) <= 0 || (u.bt && u.bt.ruin)) { u.bT = 1; u.bt = nearestBuilding(u, u.rebel); }
    const b = u.bt;
    if (b && !b.ruin) { const [bx, by] = isoXY(b.i, b.j); if (Math.hypot(bx - u.x, by - u.y) <= rng + 30) return strike(u, dt, () => hitBuilding(u, b, u.atk * (u.vsB || 1))); stepTo(u, bx, by, dt); return; }
    // then the guard post, which has to fall before they can take the fortress
    if (!fortAlive(u.rebel) && CT.camps[u.rebel].tru) { const [fx, fy] = fortXY(u.rebel); if (Math.hypot(fx - 46 - u.x, fy - u.y) <= rng + 30) return strike(u, dt, () => hitTru(u, u.rebel, u.atk * (u.vsB || 1))); stepTo(u, fx - 46 + (u.seed - 3) * 8, fy + 14, dt); return; }
  }
  stepTo(u, ...u.post, dt);
}
function towers(dt) {
  if (peace()) return;
  for (const b of CT.b) {
    const T = CB[b.k].tower; if (!T || b.ruin) continue;
    b.cd = (b.cd || 0) - dt; if (b.cd > 0) continue;
    const [x, y] = isoXY(b.i, b.j);
    let best = null, bd = TOWER_RNG;
    for (const u of UN) { if (u.team > 0) continue; const d = Math.hypot(u.x - x, (u.y - y) * 1.4); if (d < bd) { bd = d; best = u; } }
    if (!best) continue;
    b.cd = 1.1; best.hp -= T[b.lv - 1] * towerMul(); best.hurt = 0.18; cSfx('arrow', x, y); if (R('pt', 4)) secondShot(x, y, best, T[b.lv - 1]);
    CFX.push({ t: 'arrow', x, y: y - 100, tx: best.x, ty: best.y - 20, life: 0.35, dur: 0.35 });
  }
}
// ---- enemy towns: every living camp keeps building houses, barracks and towers around its fortress
const EB_TYPES = ['nha', 'nha', 'daynha', 'cho', 'bietthu', 'truong', 'linh', 'ban', 'thap', 'ngua'];
const eAt = (i, j) => (CT.eb || []).find(b => b.i === i && b.j === j);
const ebMil = b => CB[b.k].cat === 'qs';
const ebOf = ci => (CT.eb || []).filter(b => b.ci === ci);
const ebCap = ci => 6 + ci;
function ebHpMax(b) { return Math.round((CB[b.k].hp || 500) * (1 + b.ci * 0.15)); }
function enemyBuild(ci) {
  if (!fortAlive(ci) || ebOf(ci).length >= ebCap(ci)) return false;
  const [fi, fj] = CAMPS[ci].c;
  for (let n = 0; n < 40; n++) {
    const a = rnd(0, 6.28), r = rnd(2.2, 7), i = Math.round(fi + Math.cos(a) * r), j = Math.round(fj + Math.sin(a) * r);
    if (ter(i, j) !== 'land' || ZONE[i][j] !== ci || cAt(i, j) || eAt(i, j) || (Math.abs(i - fi) < 2 && Math.abs(j - fj) < 2)) continue;
    let k = EB_TYPES[Math.floor(Math.random() * EB_TYPES.length)];
    if (k === 'ngua' && ci < 2) k = 'linh';
    const b = { k, i, j, ci, lv: 1 }; b.hp = ebHpMax(b);
    (CT.eb = CT.eb || []).push(b);
    return b;
  }
  return false;
}
function seedEnemyTowns() {
  if (CT.eb) return;
  CT.eb = [];
  CAMPS.forEach((C, ci) => { for (let q = 0; q < 3 + Math.floor(ci / 2); q++) enemyBuild(ci); });
}
function hitEB(u, b, dmg) {
  b.hp -= dmg * power(u); b.hurt = 0.15;
  if (b.hp > 0) return;
  CT.eb = CT.eb.filter(o => o !== b); stat('eb', 1);
  const g = Math.max(1500, Math.round(CB[b.k].cost * 0.25));
  addGold(g); saveGold(); sfx('hit');
  const [x, y] = isoXY(b.i, b.j);
  CFX.push({ t: 'img', img: 'fire', x, y: y - 30, life: 1, s: 50, vy: -20 }, { t: 'txt', txt: '+' + nf(g), x, y: y - 70, life: 1.2, c: '#ffd54a' });
  for (const o of UN) if (o.ord && o.ord.eb === b) o.ord = null;
  saveCity();
}
function enemyTowers(dt) {
  if (peace()) return;
  for (const b of CT.eb || []) {
    if (b.k !== 'thap') continue;
    b.cd = (b.cd || 0) - dt; if (b.cd > 0) continue;
    const [x, y] = isoXY(b.i, b.j);
    let best = null, bd = TOWER_RNG;
    for (const u of UN) { if (u.team < 0) continue; const d = Math.hypot(u.x - x, (u.y - y) * 1.4); if (d < bd) { bd = d; best = u; } }
    if (!best) continue;
    b.cd = 1.3; best.hp -= 22 * CAMPS[b.ci].m * armMul(best); best.hurt = 0.18; struck(best, { eb: b });
    CFX.push({ t: 'arrow', x, y: y - 100, tx: best.x, ty: best.y - 20, life: 0.35, dur: 0.35 });
  }
}
// rebels march on a fortress you took; if nobody of yours guards it they take the region back
const CAPTURE_SEC = 25, GUARD_R = 260;
// peace mode: nobody attacks anybody; raids and rebels stop, the city just grows
const PEACE_CD = 60;
const peace = () => !!CT.peace;
function setPeace(on) {
  if (on === peace()) return;
  if ((CT.peaceCd || 0) > 0) { toast(`Vừa đổi chế độ, chờ ${Math.ceil(CT.peaceCd)} giây nữa`); return; }
  CT.peace = on; CT.peaceCd = PEACE_CD;
  if (on) {
    // raiders and rebels go home, your troops stand down
    UN = UN.filter(u => !(u.team < 0 && (u.raid || u.rebel != null))); CT.assault = null;
    for (const u of UN) if (u.ord && (u.ord.fort != null || u.ord.unit || u.ord.eb)) u.ord = null;
    CT.camps.forEach(c => c.cap = 0); CT.homeCap = 0; CT.raidOn = null; endlessStop();
    toast('🕊 Đã làm hòa: giặc không đánh ta, ta cũng không đánh giặc');
  } else {
    CT.raidT = Math.max(CT.raidT, 90); CT.rebT = Math.max(CT.rebT ?? 200, 120);
    toast('⚔️ Hết hòa bình! Giặc sẽ kéo quân đến sau 90 giây');
  }
  saveCity(); cSideKey = ''; sfx('pop');
}
function launchRebels() {
  const taken = CAMPS.map((_, i) => i).filter(i => !fortAlive(i));
  if (!taken.length) return false;
  const ci = taken[Math.floor(Math.random() * taken.length)], C = CAMPS[ci], [tx, ty] = fortXY(ci);
  // they come in from the nearest edge of the map
  const edges = [[0, rnd(0, CN - 8)], [CN - 1, rnd(0, CN - 8)], [rnd(0, CN - 1), 0]].map(([i, j]) => isoXY(i, Math.floor(j)));
  edges.sort((a, b) => Math.hypot(a[0] - tx, a[1] - ty) - Math.hypot(b[0] - tx, b[1] - ty));
  const [sx, sy] = edges[0], n = Math.min(35, 6 + ci * 3 + Math.floor(CT.t / 120));
  let made = 0;
  for (let q = 0; q < n * 4 && made < n; q++) {
    const k = pickG(C.g), x = sx + rnd(-90, 90), y = sy + rnd(-45, 45);
    if (!walkable(x, y)) continue;
    UN.push(mkUnit(k, -1, x, y, C.m * 1.1, { camp: ci, rebel: ci, post: [tx + rnd(-90, 90), ty + rnd(-20, 50)] })); made++;
  }
  if (!made) return false;
  toast(`🔥 Phiến quân kéo ${made} quân đến chiếm lại ${C.name}! Hãy để quân giữ thành.`);
  return true;
}
// ---- guard post ("trụ giữ thành") on a taken fortress: keeps a set number of your troops there
const TRU = { cost: [5000, 15000, 40000], max: [10, 20, 30], train: [8, 6, 4] };
const TRU_MIX = ['kiem', 'cung', 'giao', 'kiem', 'cung', 'ky'];
// the post is as tough as a Tháp canh of the same level (so level 3 is twenty times the base)
const truMax = t => bHpMax({ k: 'thap', lv: t.lv });
function hitTru(u, ci, dmg) {
  const st = CT.camps[ci], t = st.tru; if (!t) return;
  const [x, y] = fortXY(ci); t.hp = (t.hp ?? truMax(t)) - dmg * power(u); t.hitT = cT;
  if (EU[u.k].ranged) CFX.push({ t: 'arrow', x: u.x, y: u.y - 26, tx: x - 46, ty: y - 50, life: 0.3, dur: 0.3 });
  cAlarm = { x, y, t: cT, name: 'Trụ ' + CAMPS[ci].name }; battleHit(u, x, y, true);
  if (t.hp > 0) return;
  st.tru = null; CFX.push({ t: 'img', img: 'collision', x: x - 46, y: y - 40, life: 0.8, s: 80 }); cSfx('boom', x, y); saveCity(); cSideKey = '';
  toast(`🔥 Giặc đã phá trụ ở ${CAMPS[ci].name}!`);
}
const guardsOf = ci => UN.filter(u => u.team > 0 && u.hp > 0 && u.guard === ci);
function guardSpot(ci, q) { const [x, y] = fortXY(ci), a = q * 2.4 + rnd(-0.3, 0.3), r = 70 + (q % 3) * 45; return [x + Math.cos(a) * r, y + 40 + Math.sin(a) * r * 0.55]; }
function sendGuards(ci, list) {
  const have = guardsOf(ci).length;
  list.forEach((u, q) => { u.guard = ci; u.sel = false; let p = guardSpot(ci, have + q); if (!walkable(...p)) p = [fortXY(ci)[0], fortXY(ci)[1] + 50]; u.ord = { move: p }; });
}
function truUpdate(dt) {
  CAMPS.forEach((C, ci) => {
    const st = CT.camps[ci], t = st.tru;
    if (!t || fortAlive(ci)) return;
    const g = guardsOf(ci), [x, y] = fortXY(ci), tm = truMax(t);
    if (t.hp != null && t.hp < tm && (t.hitT == null || t.hitT > cT || cT - t.hitT > 10)) t.hp = Math.min(tm, t.hp + tm * 0.01 * dt);
    // the post shoots like a watchtower
    t.cd = (t.cd || 0) - dt;
    if (t.cd <= 0 && !peace()) {
      let best = null, bd = TOWER_RNG;
      for (const u of UN) { if (u.team > 0) continue; const d = Math.hypot(u.x - x, (u.y - y) * 1.4); if (d < bd) { bd = d; best = u; } }
      if (best) { t.cd = 1.1; best.hp -= CB.thap.tower[t.lv - 1] * towerMul(); best.hurt = 0.18; CFX.push({ t: 'arrow', x: x - 46, y: y - 80, tx: best.x, ty: best.y - 20, life: 0.35, dur: 0.35 }); }
    }
    // the post patches up its guards
    for (const u of g) if (Math.hypot(u.x - x, (u.y - y) * 1.4) < GUARD_R) u.hp = Math.min(u.max, u.hp + u.max * 0.01 * t.lv * dt);
    if (g.length >= t.n) { t.tq = 0; return; }
    // train a new guard at the post
    if (myUnits().length + queued() >= armyCap()) return;
    t.tq = (t.tq || 0) + dt;
    if (t.tq < TRU.train[t.lv - 1]) return;
    let k = TRU_MIX[(t.mi = ((t.mi || 0) + 1) % TRU_MIX.length)];
    if (k === 'ky' && t.lv < 2) k = 'giao';
    if (gold() < CU[k].cost) return;
    t.tq = 0; addGold(-CU[k].cost); saveGold();
    const [px, py] = guardSpot(ci, g.length), ok = walkable(px, py), u = mkUnit(k, 1, ok ? px : x, ok ? py : y + 50);
    u.guard = ci; u.post = [u.x, u.y]; UN.push(u); cSideKey = '';
    CFX.push({ t: 'txt', txt: '+1 ' + EU[k].name, x: u.x, y: u.y - 50, life: 1, c: '#b9f5a0' });
  });
}
function openTru(ci) {
  cInfo = { tru: ci };
  const C = CAMPS[ci], st = CT.camps[ci], t = st.tru, g = guardsOf(ci).length;
  $('cbTitle').textContent = `${C.name} · Trụ giữ thành`;
  let html;
  if (!t) html = `<div class="row"><img class="ic" src="img/shield.png" alt=""><span class="nm">Xây trụ để tự giữ thành này<br><small>Trụ tự tuyển lính ngay tại thành cho đủ số quân bạn đặt, chữa thương cho quân đứng giữ, bắn giặc như tháp canh, giặc phải phá trụ mới chiếm được thành, và có thể điều quân đang chọn tới giữ. Thành có quân giữ thì phiến quân không chiếm lại được.</small></span><button class="btn g" id="truBuild" ${gold() < TRU.cost[0] ? 'disabled' : ''}>Xây · ${nf(TRU.cost[0])}</button></div>`;
  else {
    const free = myUnits().filter(u => u.guard == null).length;
    html = `<div class="row"><img class="ic" src="img/shield.png" alt=""><span class="nm">Trụ cấp ${t.lv} · đang giữ <b>${g}/${t.n}</b> quân<br><small>Máu ${nf(Math.max(0, t.hp ?? truMax(t)))}/${nf(truMax(t))} · tối đa ${TRU.max[t.lv - 1]} quân · luyện 1 lính mỗi ${TRU.train[t.lv - 1]} giây · chữa ${t.lv}% máu/giây · bắn ${nf(CB.thap.tower[t.lv - 1] * towerMul())} sát thương${t.lv < 2 ? ' · cấp 2 mới có kỵ binh' : ''}</small></span>${t.lv < 3 ? `<button class="btn g" id="truUp" ${gold() < TRU.cost[t.lv] ? 'disabled' : ''}>Nâng cấp · ${nf(TRU.cost[t.lv])}</button>` : ''}</div>
      <div class="row"><span class="nm">Số quân cần giữ: <b>${t.n}</b><br><small>Thiếu quân thì trụ tự tuyển (trả giá lính bình thường, tính vào quân số tối đa ${armyCap()}).</small></span><button class="btn s" data-tn="-2">−2</button><button class="btn s" data-tn="2">+2</button></div>
      <div class="row"><span class="nm">Điều quân rảnh tới giữ<br><small>Có ${free} quân không giữ thành nào. Hoặc chọn quân rồi bấm vào lá cờ của thành này.</small></span><button class="btn g" id="truSend" ${free ? '' : 'disabled'}>Điều ${Math.min(free, Math.max(1, t.n - g))} quân</button></div>
      ${g ? `<div class="row"><span class="nm">Rút hết quân giữ về nhà</span><button class="btn s" id="truCall">Rút về</button></div>` : ''}`;
    if (myUnits().length + queued() >= armyCap() && g < t.n) html += '<p style="margin:4px 0 0;color:#c8372d">Đã đủ quân số tối đa, trụ không tuyển thêm được. Xây thêm nhà cho dân.</p>';
  }
  $('cbRows').innerHTML = html;
  openM('mCB');
}
function truClick(e, ci) {
  const st = CT.camps[ci];
  if (fortAlive(ci)) { closeM('mCB'); return; }
  if (e.target.closest('#truBuild')) { if (gold() < TRU.cost[0]) return; addGold(-TRU.cost[0]); st.tru = { lv: 1, n: 6 }; saveGold(); saveCity(); sfx('up'); toast('Đã xây trụ giữ thành'); }
  else if (e.target.closest('#truUp')) { const c = TRU.cost[st.tru.lv]; if (gold() < c) return; addGold(-c); st.tru.lv++; st.tru.hp = truMax(st.tru); saveGold(); saveCity(); sfx('up'); }
  else if (e.target.closest('[data-tn]')) { st.tru.n = Math.max(0, Math.min(TRU.max[st.tru.lv - 1], st.tru.n + +e.target.closest('[data-tn]').dataset.tn)); saveCity(); }
  else if (e.target.closest('#truSend')) {
    const [x, y] = fortXY(ci), free = myUnits().filter(u => u.guard == null && !(u.ord && (u.ord.fort != null || u.ord.eb))).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
    const n = Math.min(free.length, Math.max(1, st.tru.n - guardsOf(ci).length));
    sendGuards(ci, free.slice(0, n)); toast(`Điều ${n} quân tới giữ ${CAMPS[ci].name}`);
  }
  else if (e.target.closest('#truCall')) { const [x, y] = isoXY(HOME[0] + 2, HOME[1] - 3); guardsOf(ci).forEach((u, q) => { u.guard = undefined; u.ord = { move: [x + (q % 6) * 30 - 75, y + Math.floor(q / 6) * 20], run: true }; }); st.tru.n = 0; saveCity(); toast('Quân giữ thành rút về nhà'); }
  else return;
  cSideKey = ''; openTru(ci);
}
// ---- "nhà thủ": when enemies come within 15 tiles it calls the troops in that area to fight,
// (only enemies that stepped onto your land, so it never pulls troops into enemy garrisons),
// and your soldiers standing inside take 10% less damage
const DEF_R = 15, DEF_ARMOR = 0.1;
const tileF = (x, y) => { const a = (x - COX) / (TW / 2), b = (y - COY) / (TH / 2); return [(a + b) / 2, (b - a) / 2]; };
const inDef = (b, x, y) => { const [i, j] = tileF(x, y); return Math.hypot(i - b.i, j - b.j) <= DEF_R; };
function defUpdate(dt) {
  CT.defT = (CT.defT || 0) - dt; if (CT.defT > 0) return;
  CT.defT = 0.5;
  const defs = CT.b.filter(b => b.k === 'nhathu' && !b.ruin);
  ringScan(defs);
  for (const u of UN) if (u.team > 0) u.arm = defs.some(b => inDef(b, u.x, u.y)) ? DEF_ARMOR + (defs.some(b => b.on5 && inRing(b, ...tileF(u.x, u.y))) ? RING_ARMOR : 0) : 0;
  for (const b of defs) {
    b.alarm = false;
    if (peace()) continue;
    const foes = UN.filter(o => o.team < 0 && o.hp > 0 && inDef(b, o.x, o.y) && owned(...tileOf(o.x, o.y)));
    if (!foes.length) continue;
    b.alarm = true;
    // idle soldiers inside the area (not guarding a fort, not with a general) go for the nearest enemy
    for (const u of UN) {
      if (u.team < 0 || u.ord || u.lead || u.guard != null || u.k === 'tuong' || !inDef(b, u.x, u.y)) continue;
      let best = null, bd = 1e9; for (const o of foes) { const d = Math.hypot(o.x - u.x, o.y - u.y); if (d < bd) { bd = d; best = o; } }
      if (best) u.ord = { unit: best };
    }
  }
}
function defRing(c, b, col, R0 = DEF_R) {
  c.beginPath();
  for (let n = 0; n <= 48; n++) { const t = n / 48 * Math.PI * 2, [x, y] = isoXY(b.i + Math.cos(t) * R0, b.j + Math.sin(t) * R0); n ? c.lineTo(x, y) : c.moveTo(x, y); }
  c.strokeStyle = col; c.lineWidth = 3; c.setLineDash([12, 8]); c.stroke(); c.setLineDash([]);
}
// ---- "tổng tiến quân": every free soldier marches on one enemy fortress, and keeps doing so
// (new recruits included) until it falls. Optionally 20 stay home around the Nhà thủ.
const HOME_KEEP = 20;
const homeDefs = () => CT.b.filter(b => b.k === 'nhathu' && !b.ruin);
const defKey = b => b.i + ',' + b.j;
const homeGuards = d => UN.filter(u => u.team > 0 && u.hp > 0 && u.hg && (!d || u.hg === defKey(d)));
function startAssault(ci, keep) {
  if (peace()) { toast('🕊 Đang hòa bình, tắt Hòa bình rồi mới tổng tiến quân được'); return; }
  if (keep && !homeDefs().length) { toast('Chưa có Nhà thủ. Xây Nhà thủ trước để giữ 20 lính ở nhà.'); return; }
  CT.assault = { ci, keep: keep ? HOME_KEEP : 0 };
  if (!keep) for (const u of UN) u.hg = false;
  CT.asT = 0; assaultTick(true); saveCity(); cSideKey = '';
  toast(keep ? `⚔️ Giữ ${HOME_KEEP} lính ở mỗi Nhà thủ, còn lại tổng tiến quân vào ${CAMPS[ci].name}!` : `⚔️ Tổng tiến quân vào ${CAMPS[ci].name}!`);
}
function stopAssault(msg) { if (!CT.assault) return; CT.assault = null; saveCity(); cSideKey = ''; if (msg) toast(msg); }
function assaultTick(now) {
  const A = CT.assault; if (!A) return;
  if (peace()) { stopAssault(); return; }
  if (!fortAlive(A.ci)) { stopAssault(`🏳️ Đã hạ ${CAMPS[A.ci].name}, dừng tổng tiến quân`); return; }
  // free = not guarding a taken fort, not following a general (the general himself goes)
  const free = UN.filter(u => u.team > 0 && u.hp > 0 && u.guard == null && !u.lead);
  if (A.keep) {
    const defs = homeDefs(), keys = new Set(defs.map(defKey));
    if (!defs.length) { A.keep = 0; return; }
    for (const u of homeGuards()) if (!keys.has(u.hg)) u.hg = false; // its Nhà thủ is gone
    // every Nhà thủ keeps its own 20 soldiers; the nearest free soldiers fill the gaps
    for (const d of defs) {
      const [dx, dy] = isoXY(d.i, d.j), g = homeGuards(d);
      if (g.length > A.keep) { for (const u of g.slice(A.keep)) u.hg = false; continue; }
      if (g.length === A.keep) continue;
      const cand = free.filter(u => !u.hg && u.k !== 'tuong' && !(u.ord && u.ord.fort === A.ci && Math.hypot(...fortXY(A.ci).map((v, q) => v - [u.x, u.y][q])) < 600)).sort((a, b) => Math.hypot(a.x - dx, a.y - dy) - Math.hypot(b.x - dx, b.y - dy));
      for (const u of cand.slice(0, A.keep - g.length)) { const a = rnd(0, 6.28), r = rnd(60, 200); u.hg = defKey(d); u.ord = { move: [dx + Math.cos(a) * r, dy + 40 + Math.sin(a) * r * 0.55] }; }
    }
  }
  for (const u of free) if (!u.hg && (!u.ord || u.ord.move) && !(u.ord && u.ord.fort === A.ci)) { if (u.ord && u.ord.move && !now) continue; u.ord = { fort: A.ci }; u.sel = false; }
}
function openFort(ci) {
  cInfo = { fort: ci };
  const C = CAMPS[ci], st = CT.camps[ci], A = CT.assault, free = UN.filter(u => u.team > 0 && u.guard == null && !u.lead).length;
  $('cbTitle').textContent = C.name;
  const mil = ebOf(ci).filter(ebMil).length;
  let html = `<div class="row"><img class="ic" src="img/japanese-castle.png" alt=""><span class="nm">Thành còn ${nf(st.hp)}/${nf(C.hp)} máu · khoảng ${UN.filter(u => u.team < 0 && u.camp === ci && !u.raid).length} quân giữ · ${ebOf(ci).length} nhà (${mil} nhà lính)<br><small>${FSTYLE[C.st].name}: ${FSTYLE[C.st].tip}. Hạ thành thưởng ${nf(fortReward(ci))} xu và được xây ở vùng này.</small></span></div>`;
  if (A && A.ci === ci) html += `<div class="row"><span class="nm">⚔️ Đang tổng tiến quân vào thành này${A.keep ? `, giữ ${A.keep} lính ở mỗi Nhà thủ (${homeGuards().length}/${A.keep * homeDefs().length})` : ''}</span><button class="btn s" id="asStop">Dừng</button></div>`;
  html += `<div class="row"><span class="nm">⚔️ Tổng tiến quân<br><small>Toàn bộ ${free} quân rảnh (trừ quân giữ thành và quân theo tướng, tướng thì đi cùng cả đạo) kéo vào đánh, lính mới luyện xong cũng tự ra đánh liên tục cho tới khi hạ thành.</small></span><button class="btn" id="asAll">Tổng tiến quân</button></div>`;
  html += `<div class="row"><span class="nm">🛡 Giữ ${HOME_KEEP} lính ở mỗi Nhà thủ, còn lại tấn công<br><small>${homeDefs().length ? `Mỗi Nhà thủ (đang có ${homeDefs().length}) giữ ${HOME_KEEP} lính đứng quanh, cần ${HOME_KEEP * homeDefs().length} lính. Thiếu thì lính mới bổ sung trước, phần còn lại liên tục ra đánh.` : 'Cần xây Nhà thủ trước.'}</small></span><button class="btn g" id="asKeep" ${homeDefs().length ? '' : 'disabled'}>Giữ ${HOME_KEEP} + tấn công</button></div>`;
  $('cbRows').innerHTML = html;
  openM('mCB');
}
function fortClick(e, ci) {
  if (e.target.closest('#asAll')) { startAssault(ci, false); closeM('mCB'); return; }
  if (e.target.closest('#asKeep')) { startAssault(ci, true); closeM('mCB'); return; }
  if (e.target.closest('#asStop')) { stopAssault('Đã dừng tổng tiến quân'); openFort(ci); }
}
// ---- enemy war council: every so often the enemy looks for your worst-defended fortress and sends
// troops from its nearest living camp to take it back (they hold the flag 25 s like rebels do)
function fortDefense(ci) {
  const [x, y] = fortXY(ci), st = CT.camps[ci];
  const men = UN.filter(u => u.team > 0 && u.hp > 0 && Math.hypot(u.x - x, (u.y - y) * 1.4) < GUARD_R * 1.4).reduce((s, u) => s + (u.k === 'tuong' ? 8 : u.k === 'tky' ? 4 : u.k === 'voi' || u.k === 'ky' ? 3 : 1), 0);
  return men + (st.tru ? 3 * st.tru.lv : 0);
}
function enemyCouncil() {
  const taken = CAMPS.map((_, i) => i).filter(i => !fortAlive(i)), live = CAMPS.map((_, i) => i).filter(fortAlive);
  if (!taken.length || !live.length) return false;
  // forts already under attack by the enemy are left alone
  const busy = new Set(UN.filter(u => u.rebel != null).map(u => u.rebel));
  const cands = taken.filter(ci => !busy.has(ci)).map(ci => ({ ci, def: fortDefense(ci) })).sort((a, b) => a.def - b.def);
  if (!cands.length) return false;
  const { ci, def } = cands[0], [tx, ty] = fortXY(ci);
  const src = live.slice().sort((a, b) => Math.hypot(...fortXY(a).map((v, q) => v - [tx, ty][q])) - Math.hypot(...fortXY(b).map((v, q) => v - [tx, ty][q])))[0], S = CAMPS[src];
  const n = Math.min(35, Math.ceil(def * 1.5) + 5 + Math.floor(CT.t / 300));
  // no new soldiers: it sends part of the source garrison (always keeping half at home)
  const gar = UN.filter(u => u.team < 0 && u.camp === src && !u.raid && u.rebel == null).sort((a, b) => Math.hypot(a.x - tx, a.y - ty) - Math.hypot(b.x - tx, b.y - ty));
  const pulled = gar.slice(0, Math.min(n, Math.floor(gar.length / 2)));
  for (const u of pulled) { u.rebel = ci; u.post = [tx + rnd(-90, 90), ty + rnd(-20, 50)]; }
  if (pulled.length < 4) return false;
  toast(`⚠️ ${S.name} kéo ${pulled.length} quân đi phá nhà và chiếm lại ${CAMPS[ci].name}${def < 6 ? ' (thành đang giữ yếu)' : ''}!`);
  return true;
}
function rebelCapture(dt) {
  CAMPS.forEach((C, ci) => {
    const st = CT.camps[ci];
    if (fortAlive(ci)) { st.cap = 0; return; }
    const [x, y] = fortXY(ci), near = (t) => UN.some(u => u.team === t && u.hp > 0 && Math.hypot(u.x - x, (u.y - y) * 1.4) < GUARD_R);
    if (near(-1) && !near(1) && !st.tru) {
      st.cap = (st.cap || 0) + dt;
      if (st.cap >= CAPTURE_SEC) {
        st.dead = false; st.cap = 0; st.hp = Math.round(C.hp * 0.4);
        // the rebels become the new garrison
        for (const u of UN) if (u.rebel === ci) { u.rebel = undefined; u.camp = ci; u.post = [u.x, u.y]; }
        for (const u of UN) if (u.guard === ci) u.guard = undefined;
        st.tru = null;
        CBG = null; MINI = null; saveCity(); cSideKey = '';
        eMsg(`${C.name} đã bị phiến quân chiếm lại!`, 'Không có quân ta đứng giữ nên giặc đã chiếm lại thành và cả vùng đất quanh đó. Nhà cửa ở vùng này ngừng thu tiền cho đến khi bạn đánh chiếm lại.', [['Đã hiểu', 'g', () => {}]]);
      } else if (Math.floor(st.cap) % 8 === 0 && Math.floor(st.cap - dt) % 8 !== 0) toast(`⚠️ Phiến quân đang chiếm ${C.name}: ${Math.ceil(CAPTURE_SEC - st.cap)} giây nữa sẽ mất thành!`);
    } else st.cap = Math.max(0, (st.cap || 0) - dt * 2);
  });
}
// raiders that reach an unguarded home town hall loot it
function homeSiege(dt) {
  const [x, y] = isoXY(...HOME), near = t => UN.some(u => u.team === t && u.hp > 0 && (t > 0 || u.raid) && Math.hypot(u.x - x, (u.y - y) * 1.4) < GUARD_R);
  if (near(-1) && !near(1)) {
    const was = CT.homeCap || 0; CT.homeCap = was + dt;
    if (Math.floor(CT.homeCap / 8) !== Math.floor(was / 8) && CT.homeCap < CAPTURE_SEC) toast(`⚠️ Giặc đang chiếm Tòa thị chính: ${Math.ceil(CAPTURE_SEC - CT.homeCap)} giây nữa! Đưa quân về giữ nhà!`);
    if (CT.homeCap >= CAPTURE_SEC) {
      CT.homeCap = 0;
      const loot = Math.min(Math.round(gold() * 0.2), 300000), th = CT.b.find(b => b.k === 'toathi');
      addGold(-loot); saveGold();
      if (th) { th.hp = 0; th.ruin = true; th.c = 0; }
      if (CT.raidOn) CT.raidOn.lost++;
      // the raiders go home with the loot
      UN = UN.filter(u => !(u.team < 0 && u.raid && Math.hypot(u.x - x, (u.y - y) * 1.4) < GUARD_R * 1.6));
      endlessFail();
      CBG = null; saveCity(); cSideKey = ''; sfx('hit');
      eMsg('Giặc đã chiếm Tòa thị chính!', `Không có quân ta giữ nhà nên giặc cướp mất ${nf(loot)} xu, đốt Tòa thị chính rồi rút về. Hãy sửa lại và luôn để một đội quân thủ thành.`, [['Đã hiểu', 'g', () => {}]]);
    }
  } else CT.homeCap = Math.max(0, (CT.homeCap || 0) - dt * 2);
}
function launchRaid() {
  const live = CAMPS.map((_, i) => i).filter(fortAlive);
  if (!live.length) return;
  // the nearest living camps raid most often; later in the game the raids get bigger
  const ci = live[Math.random() < 0.6 ? 0 : Math.floor(Math.random() * live.length)], C = CAMPS[ci];
  const n = Math.min(40, 5 + ci * 3 + Math.floor(CT.t / 100) + ebOf(ci).filter(b => !ebMil(b)).length);
  const [fx, fy] = fortXY(ci);
  for (let q = 0; q < n; q++) {
    const k = pickG(C.g), x = fx + rnd(-60, 60), y = fy + rnd(10, 60), ok = walkable(x, y);
    UN.push(mkUnit(k, -1, ok ? x : fx, ok ? y : fy + 40, C.m, { camp: ci, raid: true }));
  }
  CT.raidOn = { lost: CT.raidOn ? CT.raidOn.lost : 0 };
  cSfx('horn'); toast(`⚠️ ${C.name} kéo ${n} quân đến đánh phá thành phố!`);
}
function warUpdate(dt) {
  CT.t += dt;
  for (const b of CT.b) {
    if (!b.q || !b.q.length || b.ruin) continue;
    b.q[0].t -= dt;
    if (b.q[0].t <= 0) {
      const k = b.q.shift().k, [x, y] = isoXY(b.i, b.j), u = mkUnit(k, 1, x + rnd(-30, 30), y + 30 + rnd(0, 20));
      u.post = [u.x, u.y]; if (CT.rally) u.ord = { move: [CT.rally[0] + rnd(-40, 40), CT.rally[1] + rnd(-20, 20)] };
      UN.push(u); stat('train', 1); cSideKey = '';
      if (k === 'tuong') { u.id = CT.gid = (CT.gid || 0) + 1; u.ord = null; genInit(u, {}); const n = fillGeneral(u); toast(`${u.nm} nhận chức, giỏi dùng ${EU[u.sp].name}, có ${n} quân theo`); }
    }
  }
  // garrisons rebuild slowly and fortresses repair themselves
  CT.regenT = (CT.regenT || 20) - dt;
  if (CT.regenT <= 0) {
    CT.regenT = 20;
    CAMPS.forEach((C, ci) => {
      if (!fortAlive(ci)) return;
      const have = UN.filter(u => u.team < 0 && u.camp === ci && !u.raid).length, mil = ebOf(ci).filter(ebMil).length, want = Object.values(C.g).reduce((s, n) => s + n, 0) + mil * 2;
      for (let q = 0; q < 1 + Math.floor(mil / 2) && have + q < want; q++) spawnGarrison(ci, pickG(C.g));
      CT.camps[ci].hp = Math.min(C.hp, CT.camps[ci].hp + C.hp * 0.01);
    });
  }
  // enemy buildings heal 1% every 40 seconds
  CT.ebHealT = (CT.ebHealT ?? 40) - dt;
  if (CT.ebHealT <= 0) { CT.ebHealT = 40; for (const b of CT.eb || []) { const m = ebHpMax(b); b.hp = Math.min(m, b.hp + m * 0.01); } }
  CT.ebT = (CT.ebT ?? 20) - dt;
  if (CT.ebT <= 0) { CT.ebT = rnd(12, 22); const live = CAMPS.map((_, i) => i).filter(i => fortAlive(i) && ebOf(i).length < ebCap(i)); if (live.length) enemyBuild(live[Math.floor(Math.random() * live.length)]); }
  if (!peace() && CT.camps.some(c => c.dead)) { CT.aiT = (CT.aiT ?? 90) - dt; if (CT.aiT <= 0) { CT.aiT = rnd(60, 100); enemyCouncil(); } }
  CT.asT = (CT.asT || 0) - dt; if (CT.asT <= 0) { CT.asT = 1; assaultTick(); }
  CT.arT = (CT.arT || 1) - dt; if (CT.arT <= 0) { CT.arT = 1; autoRecruit(); }
  CT.peaceCd = Math.max(0, (CT.peaceCd || 0) - dt);
  if (!peace() && !CT.end.on && CT.camps.some(c => c.dead)) {
    CT.rebT = (CT.rebT ?? 200) - dt;
    if (CT.rebT <= 30 && CT.rebT + dt > 30) toast('⚠️ Có tin phiến quân sắp kéo đến các thành đã chiếm!');
    if (CT.rebT <= 0) { CT.rebT = rnd(150, 260); launchRebels(); }
  }
  if (!peace()) { rebelCapture(dt); homeSiege(dt); }
  truUpdate(dt); repairTick(dt); defUpdate(dt); warPlus(dt);
  const before = CT.raidT;
  if (!peace()) CT.raidT -= dt;
  if (before > 30 && CT.raidT <= 30 && CT.camps.some(c => !c.dead)) toast('⚠️ Giặc sắp kéo quân đến đánh trong 30 giây!');
  if (CT.raidT <= 0) { CT.raidT = Math.max(60, 150 - CT.t / 30); launchRaid(); }
  // upkeep
  CT.upT -= dt;
  if (CT.upT <= 0) {
    CT.upT = 60;
    const cost = Math.round(myUnits().reduce((s, u) => s + CU[u.k].cost * upkeepRate(), 0));
    if (cost) {
      if (gold() >= cost) { addGold(-cost); CFX.push({ t: 'txt', txt: `Lương quân -${nf(cost)}`, x: isoXY(...HOME)[0], y: isoXY(...HOME)[1] - 140, life: 1.6, c: '#ff9b8f' }); }
      else { const u = myUnits()[0]; if (u) { u.hp = 0; toast('Không đủ tiền trả lương, một người lính đã bỏ đi!'); } }
    }
  }
  for (const u of UN) if (u.hp > 0) stepUnit(u, dt);
  towers(dt); enemyTowers(dt);
  for (let k = UN.length - 1; k >= 0; k--) {
    const u = UN[k]; if (u.hp > 0) continue;
    UN.splice(k, 1);
    CFX.push({ t: 'img', img: 'skull', x: u.x, y: u.y - 20, life: 0.7, s: 30, vy: -30 });
    if (u.team < 0) { const g = killReward(u); addGold(g); stat('kill', 1); genXp(u); CFX.push({ t: 'txt', txt: '+' + nf(g), x: u.x, y: u.y - 44, life: 0.9, c: '#ffd54a' }); }
    else { cSideKey = ''; if (u.k === 'tuong') genDown(u); }
  }
}
// ---- auto play: collect coins, repair, keep a balanced army at home
let cAutoT = 0;
function cityAuto(dt) {
  cAutoT -= dt; if (cAutoT > 0) return;
  cAutoT = 2;
  collectAll(true);
  for (const b of CT.b) if (b.ruin && gold() > CB[b.k].cost * 0.3 + 40000) repairB(b, true);
  const want = { kiem: 4, giao: 2, cung: 4, ky: 2, voi: 1 }, mine = myUnits(), opts = [];
  for (const b of CT.b) if (CB[b.k].trains && !b.ruin && (b.q || []).length < 2) for (const k of CB[b.k].trains) opts.push([b, k]);
  if (opts.length && gold() > 30000 && mine.length + queued() < armyCap()) {
    opts.sort((p, q) => mine.filter(u => u.k === p[1]).length / want[p[1]] - mine.filter(u => u.k === q[1]).length / want[q[1]]);
    recruit(...opts[0]);
  }
}
const repairSec = b => b.k === 'toathi' ? 60 : Math.round(Math.min(75, 20 + CB[b.k].cost / 4000));
function repairB(b, quiet) {
  if (b.fix) return;
  const c = Math.round(CB[b.k].cost * 0.3 + (b.k === 'toathi' ? 20000 : 0));
  if (gold() < c) { if (!quiet) toast(`Cần ${nf(c)} xu để sửa`); return; }
  addGold(-c); b.fix = repairSec(b); b.hp = 0; saveGold(); saveCity(); cSideKey = '';
  if (!quiet) { toast(`Đang sửa ${CB[b.k].name}, mất ${b.fix} giây`); sfx('pop'); }
}
function repairTick(dt) {
  for (const b of CT.b) {
    if (!b.fix) continue;
    const tot = repairSec(b), m = bHpMax(b);
    b.fix = Math.max(0, b.fix - dt); b.hp = Math.round(m * (1 - b.fix / tot));
    if (b.fix <= 0) { delete b.fix; b.ruin = false; b.hp = m; cSideKey = ''; saveCity(); toast(`Đã sửa xong ${CB[b.k].name}`); }
  }
}

// ---- view
const ccv = $('ccv'), cctx = ccv.getContext('2d');
let CSC = 1, cZoom = 1, ccx = 0, ccy = 0, cSel = null, cHover = null, cMode = 'build', cT = 0, cars = [], cSideKey = '', cHudT = 0, cSaveT = 5;
function cfit() {
  const st = $('cStage'), cw = st.clientWidth, ch = st.clientHeight; if (!cw || !ch) return;
  ccv.width = Math.round(cw * dpr); ccv.height = Math.round(ch * dpr);
  CSC = (ch / 700) * cZoom; cCam(ccx, ccy);
}
new ResizeObserver(cfit).observe($('cStage'));
const cVW = () => ccv.width / dpr / CSC, cVH = () => ccv.height / dpr / CSC;
function cCam(x, y) { ccx = Math.max(-200, Math.min(x, CW - cVW() + 200)); ccy = Math.max(-100, Math.min(y, CHh - cVH() + 100)); }
function cLook(x, y) { cCam(x - cVW() / 2, y - cVH() / 2); }
function cZoomBy(f) { const cx = ccx + cVW() / 2, cy = ccy + cVH() / 2; cZoom = Math.max(0.22, Math.min(2, cZoom * f)); cfit(); cLook(cx, cy); }
function diamond(c, x, y, w = TW, h = TH) { c.beginPath(); c.moveTo(x, y - h / 2); c.lineTo(x + w / 2, y); c.lineTo(x, y + h / 2); c.lineTo(x - w / 2, y); c.closePath(); }
// cached ground: land blocks with side faces, beach, sea; enemy land is darker, with a red border
let CBG = null;
// the ground is drawn once into 1024px chunks, only for the parts of the map you look at
const GCH = 1024;
function gChunk(cx, cy) {
  if (!CBG) CBG = { m: new Map() };
  const key = cx + ',' + cy; let c = CBG.m.get(key);
  if (c) { CBG.m.delete(key); CBG.m.set(key, c); return c; }
  c = document.createElement('canvas'); c.width = GCH; c.height = GCH;
  const g = c.getContext('2d'), x0 = cx * GCH, y0 = cy * GCH;
  g.translate(-x0, -y0);
  const hit = (x, y) => x + TW / 2 > x0 && x - TW / 2 < x0 + GCH && y + TH / 2 + 14 > y0 && y - TH / 2 < y0 + GCH;
  for (let sd = 0; sd < CN * 2 - 1; sd++) for (let i = 0; i < CN; i++) {
    const j = sd - i; if (j < 0 || j >= CN) continue;
    const [x, y] = isoXY(i, j); if (!hit(x, y)) continue;
    let h0 = ((i * 73856093) ^ (j * 19349663)) >>> 0 || 1; const r = () => ((h0 = (h0 * 16807) % 2147483647) / 2147483647);
    const t = TER[i][j], mine = owned(i, j);
    if (t === 'sea') { diamond(g, x, y + 8); g.fillStyle = (i + j) % 2 ? '#3fa7d6' : '#47afdd'; g.fill(); continue; }
    const top = t === 'land' ? (mine ? ((i * 7 + j * 3) % 5 ? '#7cc653' : '#86cf5c') : ((i * 7 + j * 3) % 5 ? '#8fa65a' : '#98ad63')) : ((i + j) % 2 ? '#f2d99b' : '#efd391');
    const side1 = t === 'land' ? '#8a5a2e' : '#c9a86a', side2 = t === 'land' ? '#6b4423' : '#b0905a', h = 12;
    g.fillStyle = side1; g.beginPath(); g.moveTo(x - TW / 2, y); g.lineTo(x, y + TH / 2); g.lineTo(x, y + TH / 2 + h); g.lineTo(x - TW / 2, y + h); g.fill();
    g.fillStyle = side2; g.beginPath(); g.moveTo(x + TW / 2, y); g.lineTo(x, y + TH / 2); g.lineTo(x, y + TH / 2 + h); g.lineTo(x + TW / 2, y + h); g.fill();
    diamond(g, x, y); g.fillStyle = top; g.fill();
    if (t === 'land') { g.strokeStyle = '#ffffff1c'; g.lineWidth = 1; g.stroke(); for (let n = 0; n < 3; n++) { g.fillStyle = r() < 0.5 ? '#6ab443' : '#9ad86e'; g.fillRect(x + (r() - 0.5) * 52, y + (r() - 0.5) * 16, 2, 4); } }
    else for (let n = 0; n < 4; n++) { g.fillStyle = '#d9bd7c'; g.fillRect(x + (r() - 0.5) * 56, y + (r() - 0.5) * 18, 2, 2); }
  }
  // border between your land and enemy land
  g.strokeStyle = '#ff5b4fcc'; g.lineWidth = 3; g.setLineDash([8, 6]);
  for (let i = 0; i < CN; i++) for (let j = 0; j < CN; j++) {
    if (TER[i][j] === 'sea' || !owned(i, j)) continue;
    const [x, y] = isoXY(i, j); if (!hit(x, y)) continue;
    for (const [a, b2, xa, ya, xb, yb] of [[1, 0, 0, -1, 1, 0], [0, 1, 1, 0, 0, 1], [-1, 0, 0, 1, -1, 0], [0, -1, -1, 0, 0, -1]])
      if (ter(i + a, j + b2) && TER[i + a][j + b2] !== 'sea' && !owned(i + a, j + b2)) { g.beginPath(); g.moveTo(x + xa * TW / 2, y + ya * TH / 2); g.lineTo(x + xb * TW / 2, y + yb * TH / 2); g.stroke(); }
  }
  CBG.m.set(key, c);
  while (CBG.m.size > 36) CBG.m.delete(CBG.m.keys().next().value);
  return c;
}
function drawGround(c, vx, vy, vw, vh) {
  for (let cy = Math.max(0, Math.floor(vy / GCH)); cy * GCH < Math.min(CHh, vy + vh); cy++)
    for (let cx = Math.max(0, Math.floor(vx / GCH)); cx * GCH < Math.min(CW, vx + vw); cx++) c.drawImage(gChunk(cx, cy), cx * GCH, cy * GCH);
}
// minimap
let MINI = null; const MW = 240, MH = 120;
function miniBase() {
  if (MINI) return MINI;
  const c = document.createElement('canvas'); c.width = MW * 2; c.height = MH * 2; const g = c.getContext('2d'); g.scale(2, 2);
  for (let i = 0; i < CN; i++) for (let j = 0; j < CN; j++) {
    const t = TER[i][j], x = (i - j) / CN * MW / 2 + MW / 2, y = (i + j + 1) / CN * MH / 2;
    g.fillStyle = t === 'sea' ? '#3fa7d6' : t === 'sand' ? '#efd391' : owned(i, j) ? '#6fbf47' : '#9b8a5a';
    const hw = MW / CN / 2 + 0.3, hh = MH / CN / 2 + 0.2; g.beginPath(); g.moveTo(x, y - hh); g.lineTo(x + hw, y); g.lineTo(x, y + hh); g.lineTo(x - hw, y); g.fill();
  }
  MINI = c; return c;
}
const miniK = cw => cw < 760 ? 0.5 : 0.9;
const miniPos = (cw, ch) => [16, ch - MH * miniK(cw) - (cw < 760 ? 108 : 18)];
const toMini = (x, y) => [x / CW * MW, (y - COY + TH / 2) / (CN * TH) * MH];
function drawRoad(c, b) {
  const [x, y] = isoXY(b.i, b.j);
  diamond(c, x, y, TW * 0.98, TH * 0.98); c.fillStyle = '#7d7f86'; c.fill();
  diamond(c, x, y, TW * 0.8, TH * 0.8); c.fillStyle = '#8f9199'; c.fill();
  const link = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, d]) => { const n = cAt(b.i + a, b.j + d); return n && n.k === 'duong'; });
  c.strokeStyle = '#f5f1dc'; c.lineWidth = 2; c.setLineDash([6, 6]);
  for (const [a, d] of link) { const [nx, ny] = isoXY(b.i + a, b.j + d); c.beginPath(); c.moveTo(x, y); c.lineTo((x + nx) / 2, (y + ny) / 2); c.stroke(); }
  c.setLineDash([]);
}
function cBar(c, x, y, w, p, col, h = 6) { c.fillStyle = '#0008'; rr(x, y, w, h, h / 2, c); c.fill(); c.fillStyle = col; rr(x + 1, y + 1, (w - 2) * Math.max(0, Math.min(1, p)), h - 2, h / 2 - 1, c); c.fill(); }
function cText(c, t, x, y, size, col) { c.font = `800 ${size}px "Baloo 2",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = '#3b2412'; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); }
function drawUnitC(c, u) {
  const d = EU[u.k], s = d.size * 0.85, bob = u.moving ? Math.abs(Math.sin(cT * 9 + u.seed)) * 3 : 0;
  shadow(u.x, u.y, s * 0.32, s * 0.1, 0.28, c);
  c.fillStyle = u.team > 0 ? '#2f6fd6aa' : '#c8372daa'; c.beginPath(); c.ellipse(u.x, u.y, s * 0.28, s * 0.09, 0, 0, 7); c.fill();
  if (u.rush > 0) { c.strokeStyle = '#ff7a1f'; c.lineWidth = 3; c.beginPath(); c.ellipse(u.x, u.y, s * 0.34, s * 0.12, 0, 0, 7); c.stroke(); }
  if (u.sel) { c.strokeStyle = '#ffd54a'; c.lineWidth = 3; c.beginPath(); c.ellipse(u.x, u.y, s * 0.4, s * 0.14, 0, 0, 7); c.stroke(); }
  if (u.hurt > 0) c.globalAlpha = 0.6;
  const lx = u.lunge > 0 ? (u.dirR ? 5 : -5) : 0;
  spr(d.img, u.x + lx, u.y - s * 0.42 - bob, s, !!u.dirR, c);
  if (d.ranged) spr('bow-and-arrow', u.x + (u.dirR ? 1 : -1) * s * 0.3, u.y - s * 0.38 - bob, s * 0.45, !u.dirR, c);
  c.globalAlpha = 1;
  const px = u.x - s * 0.3, py = u.y - s * 0.95 - bob;
  c.fillStyle = '#5a3a1e'; c.fillRect(px - 1, py, 2, 14);
  c.fillStyle = u.team > 0 ? '#2f6fd6' : '#c8372d'; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 11, py + 4); c.lineTo(px, py + 8); c.fill();
  if (u.hp < u.max) cBar(c, u.x - s * 0.3, u.y - s - bob, s * 0.6, u.hp / u.max, u.team > 0 ? '#4fb2ff' : '#ff5b4f', 5);
  if (u.k === 'tuong' && u.team > 0) {
    c.strokeStyle = '#ffd54a99'; c.lineWidth = 1.5; c.setLineDash([5, 5]); c.beginPath(); c.ellipse(u.x, u.y, LEAD_R * 0.55, LEAD_R * 0.55 / 1.4, 0, 0, 7); c.stroke(); c.setLineDash([]);
    spr('crown', u.x, u.y - s * 1.12 - bob, 24, false, c);
    cText(c, `${u.nm} · cấp ${genLv(u)} · ${followersOf(u).length}/${leadMax(u)}`, u.x, u.y + 16, 12, '#ffd54a');
  }
  if (u.k === 'trum') { spr('crown', u.x, u.y - s * 0.98 - bob, 52, false, c); cText(c, `Trùm giặc · ${nf(Math.max(0, u.hp))}`, u.x, u.y + 22, 16, '#ffb3ab'); }
  if (u.arm && u.team > 0) spr('shield', u.x - s * 0.32, u.y - 6, 12, false, c);
  if (u.k !== 'tuong' && u.lead && u.team > 0) { c.fillStyle = '#ffd54a'; c.beginPath(); c.arc(u.x + s * 0.3, u.y - 4, 3, 0, 7); c.fill(); }
}
function drawEB(c, o) {
  const d = CB[o.k], [x, y] = isoXY(o.i, o.j), s = d.cat === 'qs' ? 104 : 90, sh = o.hurt > 0 ? (Math.random() - 0.5) * 4 : 0;
  o.hurt = Math.max(0, (o.hurt || 0) - 0.016);
  shadow(x, y + 8, s * 0.36, s * 0.12, 0.25, c);
  if (o.k === 'thap') { c.fillStyle = '#6e5f55'; rr(x - 18 + sh, y - 110, 36, 112, 4, c); c.fill(); c.fillStyle = '#8c7d70'; for (let n = 0; n < 3; n++) { rr(x - 21 + n * 15 + sh, y - 120, 11, 14, 2, c); c.fill(); } spr('crossed-swords', x + sh, y - 60, 30, false, c); }
  else if (d.cat === 'qs') { c.fillStyle = '#5a3020'; diamond(c, x, y + 2, TW * 0.9, TH * 0.9); c.fill(); c.fillStyle = '#9a6a4b'; diamond(c, x, y, TW * 0.8, TH * 0.8); c.fill(); c.fillStyle = '#7a1f1a'; c.beginPath(); c.moveTo(x - 40 + sh, y - 50); c.lineTo(x + sh, y - 86); c.lineTo(x + 40 + sh, y - 50); c.fill(); c.fillStyle = '#c9a27a'; rr(x - 34 + sh, y - 50, 68, 50, 6, c); c.fill(); spr(d.img, x + sh, y - 30, 56, false, c); }
  else spr(d.img, x + sh, y - s * 0.38, s, false, c);
  // red banner: this belongs to the enemy
  c.fillStyle = '#5a3a1e'; c.fillRect(x + 22, y - s * 0.85, 3, 30); c.fillStyle = '#c8372d'; c.beginPath(); c.moveTo(x + 25, y - s * 0.85); c.lineTo(x + 45, y - s * 0.85 + 7); c.lineTo(x + 25, y - s * 0.85 + 14); c.fill();
  if (d.cat === 'qs') cText(c, d.name + ' giặc', x, y + 16, 12, '#ffb3ab');
  const hm = ebHpMax(o); if (o.hp < hm) cBar(c, x - 30, y - s * 0.95, 60, o.hp / hm, '#ff5b4f');
}
function cDraw(dt) {
  const c = cctx, cw = ccv.width / dpr, ch = ccv.height / dpr, vw = cVW(), vh = cVH();
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.fillStyle = '#2a7fb3'; c.fillRect(0, 0, cw, ch);
  c.setTransform(dpr * CSC, 0, 0, dpr * CSC, -ccx * CSC * dpr, -ccy * CSC * dpr);
  const inView = (x, y, m = 140) => x > ccx - m && x < ccx + vw + m && y > ccy - m && y < ccy + vh + m * 1.5;
  c.strokeStyle = '#ffffff40'; c.lineWidth = 2;
  for (let n = 0; n < 80; n++) { const wx = (n * 397) % CW, wy = (n * 233) % CHh + Math.sin(cT + n) * 4; if (!inView(wx, wy, 30)) continue; c.beginPath(); c.moveTo(wx, wy); c.quadraticCurveTo(wx + 12, wy - 6, wx + 24, wy); c.stroke(); }
  drawGround(c, ccx, ccy, vw, vh);
  for (const b of CT.b) if (b.k === 'duong') { const [x, y] = isoXY(b.i, b.j); if (inView(x, y)) drawRoad(c, b); }
  if (CT.rally) spr('triangular-flag', CT.rally[0], CT.rally[1] - 20, 34, false, c);
  for (const b of CT.b) if (b.k === 'nhathu' && !b.ruin && (b.alarm || (cHover && cHover[0] === b.i && cHover[1] === b.j))) defRing(c, b, b.alarm ? '#ff5b4fbb' : '#5fe36aaa');
  if (cHover && cMode === 'build' && cSel === 'nhathu' && !UN.some(u => u.sel)) { defRing(c, { i: cHover[0], j: cHover[1] }, '#5fe36aaa'); defRing(c, { i: cHover[0], j: cHover[1] }, '#ffd54a', RING_R); }
  if (cHover && cMode === 'build' && cSel && !UN.some(u => u.sel)) {
    const [i, j] = cHover, [x, y] = isoXY(i, j), ok = fits(cSel, i, j);
    diamond(c, x, y); c.fillStyle = ok ? '#5fe36a66' : '#ff5b4f55'; c.fill(); c.strokeStyle = ok ? '#2f9e3a' : '#c8372d'; c.lineWidth = 2; c.stroke();
  } else if (cHover && cMode === 'del') { const [x, y] = isoXY(...cHover); diamond(c, x, y); c.strokeStyle = '#c8372d'; c.lineWidth = 3; c.stroke(); }
  if (cMode === 'build' && cSel && !UN.some(u => u.sel)) {
    const on = CB[cSel].on, used = new Set(CT.b.map(b => b.i * CN + b.j));
    c.beginPath();
    for (let i = 0; i < CN; i++) for (let j = 0; j < CN; j++) {
      if ((on === 'ground' ? TER[i][j] === 'sea' : on !== 'any' && TER[i][j] !== on) || !owned(i, j) || used.has(i * CN + j)) continue;
      const [x, y] = isoXY(i, j); if (!inView(x, y, 50)) continue;
      const w = TW * 0.42, h = TH * 0.42; c.moveTo(x, y - h); c.lineTo(x + w, y); c.lineTo(x, y + h); c.lineTo(x - w, y); c.closePath();
    }
    c.fillStyle = '#ffffff30'; c.fill(); c.strokeStyle = '#ffffff70'; c.lineWidth = 1.5; c.stroke();
  }
  // everything standing on the ground, back to front
  const list = [];
  for (const b of CT.b) if (b.k !== 'duong') { const [x, y] = isoXY(b.i, b.j); if (inView(x, y)) list.push([y, 0, b]); }
  for (const [i, j, n] of TER.deco) if (!cAt(i, j) && !eAt(i, j)) { const [x, y] = isoXY(i, j); if (inView(x, y)) list.push([y - 2, 1, [x, y, n]]); }
  for (const car of cars) if (inView(car.x, car.y)) list.push([car.y, 2, car]);
  for (const w of PEDS) if (inView(w.x, w.y)) list.push([w.y + 2, 6, w]);
  for (const b of CT.eb || []) { const [x, y] = isoXY(b.i, b.j); if (inView(x, y)) list.push([y, 5, b]); }
  for (const u of UN) if (inView(u.x, u.y)) list.push([u.y + 4, 3, u]);
  CAMPS.forEach((C, ci) => { const [x, y] = fortXY(ci); if (inView(x, y, 260)) list.push([y + 10, 4, ci]); });
  list.sort((p, q) => p[0] - q[0]);
  for (const [, t, o] of list) {
    if (t === 1) { const [x, y, n] = o; shadow(x, y + 4, 18, 6, 0.2, c); spr(n, x, y - 16, n === 'rock' ? 34 : 50, false, c); continue; }
    if (t === 2) { spr(o.img, o.x, o.y - 10, 30, o.dx < 0, c); continue; }
    if (t === 3) { drawUnitC(c, o); continue; }
    if (t === 6) { shadow(o.x, o.y, 7, 2.5, 0.25, c); spr(o.img, o.x, o.y - 12 - Math.abs(Math.sin(cT * 7 + o.s)) * 2, 27, o.dx > 0, c); continue; }
    if (t === 5) { drawEB(c, o); continue; }
    if (t === 4) {
      const ci = o, C = CAMPS[ci], st = CT.camps[ci], [x, y] = fortXY(ci);
      if (st.dead) {
        c.strokeStyle = st.cap > 0 ? '#ff5b4f' : '#2f6fd688'; c.lineWidth = 2; c.setLineDash([6, 6]); c.beginPath(); c.ellipse(x, y, GUARD_R, GUARD_R / 1.4, 0, 0, 7); c.stroke(); c.setLineDash([]);
        spr('triangular-flag', x, y - 30, 50, false, c); cText(c, C.name, x, y + 26, 14, '#d7f0c4');
        if (st.tru) {
          const px = x - 46;
          shadow(px, y + 6, 22, 8, 0.3, c);
          c.fillStyle = '#8f8678'; rr(px - 12, y - 78, 24, 82, 4, c); c.fill(); c.fillStyle = '#b3aa9b'; rr(px - 16, y - 88, 32, 12, 3, c); c.fill();
          c.fillStyle = '#2f6fd6'; c.beginPath(); c.moveTo(px - 10, y - 70); c.lineTo(px + 10, y - 70); c.lineTo(px + 10, y - 36); c.lineTo(px, y - 28); c.lineTo(px - 10, y - 36); c.fill();
          spr('shield', px, y - 54, 18, false, c);
          if (st.tru.hp != null && st.tru.hp < truMax(st.tru)) cBar(c, px - 26, y - 102, 52, Math.max(0, st.tru.hp) / truMax(st.tru), '#4fb2ff');
          const g = guardsOf(ci).length; cText(c, `Trụ ${'★'.repeat(st.tru.lv)} · ${g}/${st.tru.n} quân`, x, y + 44, 13, g >= st.tru.n ? '#b9f5a0' : '#ffd54a');
        } else cText(c, 'Bấm cờ để xây trụ giữ thành', x, y + 44, 12, '#fff6df');
        if (st.cap > 0) { cBar(c, x - 60, y - 70, 120, st.cap / CAPTURE_SEC, '#ff5b4f', 10); cText(c, 'Phiến quân đang chiếm!', x, y - 84, 14, '#ffd9d4'); }
        continue;
      }
      shadow(x, y + 10, 90, 24, 0.3, c);
      c.fillStyle = '#6e5f55'; diamond(c, x, y, TW * 2.2, TH * 2.2); c.fill();
      spr('japanese-castle', x, y - 80, 190, false, c);
      c.fillStyle = '#5a3a1e'; c.fillRect(x + 50, y - 190, 4, 50); c.fillStyle = '#c8372d'; c.beginPath(); c.moveTo(x + 54, y - 190); c.lineTo(x + 88, y - 180); c.lineTo(x + 54, y - 168); c.fill();
      cBar(c, x - 80, y - 205, 160, st.hp / C.hp, '#ff5b4f', 12);
      cText(c, `${C.name} · ${nf(st.hp)}`, x, y - 236, 16, '#fff6df'); cText(c, FSTYLE[C.st].name, x, y - 217, 13, '#ffd54a');
      if (FSTYLE[C.st].tw) for (const q of [-78, 78]) { c.fillStyle = '#6e5f55'; rr(x + q - 14, y - 84, 28, 92, 4, c); c.fill(); c.fillStyle = '#8c7d70'; for (let n = 0; n < 3; n++) { rr(x + q - 17 + n * 12, y - 94, 9, 13, 2, c); c.fill(); } spr('bow-and-arrow', x + q, y - 48, 24, false, c); }
      if (st.hp / C.hp < 0.5) spr('fire', x + 20 * Math.sin(cT * 2), y - 90, 44, false, c);
      continue;
    }
    if (isWall(o)) { drawWall(c, o); continue; }
    const d = CB[o.k], [x, y] = isoXY(o.i, o.j), sea = d.on === 'sea';
    const s = (d.size || (d.inc >= 60 || d.pop >= 40 || d.cat === 'qs' ? 104 : o.k === 'cay' ? 60 : 90)) * (1 + (o.lv - 1) * 0.08);
    const bob = sea ? Math.sin(cT * 2 + o.i) * 3 : 0;
    shadow(x, y + 8, s * 0.36, s * 0.12, sea ? 0.15 : 0.25, c);
    if (d.cat === 'qs' && o.k !== 'thap') { c.fillStyle = '#8a5a2e'; diamond(c, x, y + 2, TW * 0.9, TH * 0.9); c.fill(); c.fillStyle = '#c99a5b'; diamond(c, x, y, TW * 0.8, TH * 0.8); c.fill(); c.fillStyle = '#6b4423'; c.beginPath(); c.moveTo(x - 40, y - 50); c.lineTo(x, y - 86); c.lineTo(x + 40, y - 50); c.fill(); c.fillStyle = '#e0c08a'; rr(x - 34, y - 50, 68, 50, 6, c); c.fill(); }
    if (o.ruin) c.globalAlpha = 0.45;
    if (o.k === 'thap') { c.fillStyle = '#8f8678'; rr(x - 18, y - 110, 36, 112, 4, c); c.fill(); c.fillStyle = '#b3aa9b'; for (let n = 0; n < 3; n++) { rr(x - 21 + n * 15, y - 120, 11, 14, 2, c); c.fill(); } spr('shield', x, y - 60, 34, false, c); }
    else if (d.cat === 'qs') spr(d.img, x, y - 30, 56, false, c);
    else spr(d.img, x, y - s * 0.38 + bob, s, sea && Math.sin(cT * 0.3 + o.j) > 0, c);
    c.globalAlpha = 1;
    if (o.k === 'toathi' && CT.homeCap > 0) { c.strokeStyle = '#ff5b4f'; c.lineWidth = 2; c.setLineDash([6, 6]); c.beginPath(); c.ellipse(x, y, GUARD_R, GUARD_R / 1.4, 0, 0, 7); c.stroke(); c.setLineDash([]); cBar(c, x - 70, y - 175, 140, CT.homeCap / CAPTURE_SEC, '#ff5b4f', 12); cText(c, 'Giặc đang chiếm nhà!', x, y - 192, 15, '#ffd9d4'); }
    if (o.ruin && o.fix) { spr('building-construction', x, y - 40, 46, false, c); cBar(c, x - 34, y - 80, 68, 1 - o.fix / repairSec(o), '#5fe36a', 8); cText(c, `Đang sửa ${Math.ceil(o.fix)}s`, x, y + 14, 12, '#d7f0c4'); continue; }
    if (o.ruin) { spr('fire', x, y - 40 + Math.sin(cT * 6) * 3, 46, false, c); cText(c, 'Bấm để sửa', x, y + 14, 12, '#ffd9d4'); continue; }
    if (d.cat === 'qs') cText(c, d.name + (o.auto ? ' 🤖' : ''), x, y + 16, 12, o.auto ? '#b9f5a0' : '#fff6df');
    if (o.lv > 1) cText(c, '★'.repeat(o.lv), x, y + (d.cat === 'qs' ? 30 : 18), 12, '#ffd54a');
    const hpm = bHpMax(o); if (hpm && (o.hp ?? hpm) < hpm) cBar(c, x - 30, y - s * 0.95, 60, (o.hp ?? hpm) / hpm, '#4fb2ff');
    if (o.q && o.q.length) { cBar(c, x - 30, y - 100, 60, 1 - o.q[0].t / trainT(o, o.q[0].k), '#ffd54a'); cText(c, '' + o.q.length, x + 40, y - 98, 12, '#fff6df'); }
    if (d.on === 'land' && d.inc && o.k !== 'toathi' && !nearRoad(o)) spr('construction', x + 30, y - 10, 22, false, c);
    const v = bInc(o);
    if (v && o.c >= Math.max(5, v * 8)) {
      const by = y - s * 0.85 - Math.abs(Math.sin(cT * 3 + o.i)) * 5;
      c.fillStyle = '#fff6df'; c.strokeStyle = '#c9a15e'; c.lineWidth = 2; rr(x - 18, by - 16, 36, 30, 12, c); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(x - 5, by + 13); c.lineTo(x, by + 20); c.lineTo(x + 5, by + 13); c.fill();
      spr('coin', x, by - 1, 24, false, c);
    }
  }
  drawShip(c, inView); drawSky(c, vw, vh, inView);
  c.globalAlpha = 0.5; for (let n = 0; n < 6; n++) { const x = ((cT * 12 + n * 640) % (CW + 300)) - 150, y = 80 + n * 300; if (inView(x, y, 200)) spr('cloud', x, y, 140, false, c); } c.globalAlpha = 1;
  for (let k = CFX.length - 1; k >= 0; k--) {
    const f = CFX[k]; f.life -= dt; if (f.t === 'txt') f.y -= 30 * dt; if (f.vy) f.y += f.vy * dt;
    if (f.life <= 0) { CFX.splice(k, 1); continue; }
    if (f.t === 'arrow') {
      const p = 1 - f.life / f.dur, x = f.x + (f.tx - f.x) * p, y = f.y + (f.ty - f.y) * p - Math.sin(p * Math.PI) * 26;
      c.save(); c.translate(x, y); c.rotate(Math.atan2(f.ty - f.y, f.tx - f.x)); c.strokeStyle = '#4a2f15'; c.lineWidth = 2; c.beginPath(); c.moveTo(-10, 0); c.lineTo(7, 0); c.stroke(); c.fillStyle = '#ddd'; c.beginPath(); c.moveTo(11, 0); c.lineTo(5, -3); c.lineTo(5, 3); c.fill(); c.restore();
      continue;
    }
    c.globalAlpha = Math.min(1, f.life * 2);
    if (f.t === 'txt') cText(c, f.txt, f.x, f.y, 17, f.c); else spr(f.img, f.x, f.y, f.s, false, c);
    c.globalAlpha = 1;
  }
  if (!peace() && UN.some(u => u.sel && u.team > 0)) drawNearRings(c);
  drawWarFx(c);
  if (cdrag && cdrag.box) {
    const { x0, y0, x1, y1 } = cdrag;
    c.fillStyle = '#ffd54a22'; c.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0));
    c.strokeStyle = '#ffd54a'; c.lineWidth = 2 / CSC; c.setLineDash([8 / CSC, 5 / CSC]); c.strokeRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0)); c.setLineDash([]);
  }
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawRain(c, cw, ch, dt);
  // minimap
  const [mx0, my0] = miniPos(cw, ch), mk = miniK(cw), mx = 0, my = 0;
  c.save(); c.translate(mx0, my0); c.scale(mk, mk);
  c.fillStyle = '#12324acc'; rr(-9, -9, MW + 18, MH + 18, 16, c); c.fill(); c.strokeStyle = '#ffffffb0'; c.lineWidth = 2.5; c.stroke();
  c.drawImage(miniBase(), mx, my, MW, MH);
  for (const u of UN) { const [a, b] = toMini(u.x, u.y); c.fillStyle = u.team > 0 ? '#4fb2ff' : '#ff5b4f'; c.fillRect(mx + a - 1, my + b - 1, 2.5, 2.5); }
  CAMPS.forEach((C, ci) => { const [a, b] = toMini(...fortXY(ci)); c.fillStyle = CT.camps[ci].dead ? '#d7f0c4' : '#c8372d'; c.beginPath(); c.arc(mx + a, my + b, 4, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1; c.stroke(); });
  const [va, vb] = toMini(ccx, ccy), [vc, vd] = toMini(ccx + vw, ccy + vh);
  c.strokeStyle = '#fff6df'; c.lineWidth = 1.5; c.strokeRect(mx + va, my + vb, vc - va, vd - vb);
  c.restore();
}
// little cars on the roads
function stepCars(dt) {
  const roads = CT.b.filter(b => b.k === 'duong');
  const want = Math.min(16, Math.floor(roads.length / 3));
  while (cars.length < want) { const r = roads[Math.floor(Math.random() * roads.length)]; const [x, y] = isoXY(r.i, r.j); cars.push({ i: r.i, j: r.j, x, y, dx: 1, img: ['automobile', 'racing-car', 'delivery-truck', 'motor-scooter'][cars.length % 4] }); }
  cars.length = Math.min(cars.length, want);
  for (const car of cars) {
    if (!car.to) { const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, d]) => cAt(car.i + a, car.j + d)).filter(n => n && n.k === 'duong'); if (!nb.length) continue; car.to = nb[Math.floor(Math.random() * nb.length)]; }
    const [tx, ty] = isoXY(car.to.i, car.to.j), d = Math.hypot(tx - car.x, ty - car.y);
    if (d < 2) { car.i = car.to.i; car.j = car.to.j; car.to = null; continue; }
    car.dx = tx - car.x; car.x += (tx - car.x) / d * 40 * dt; car.y += (ty - car.y) / d * 40 * dt;
  }
}
function cityUpdate(dt) {
  if (!CT.open) return;
  if (!warReady) { initArmies(); warReady = true; }
  cT += dt;
  cityAccrue(dt); CT.ts = Date.now();
  stepCars(dt);
  warUpdate(dt); lifeUpdate(dt);
  if (AUTO.on) cityAuto(dt);
  cSaveT -= dt; if (cSaveT <= 0) { cSaveT = 5; saveCity(); saveGold(); }
}
// ---- input: drag to pan, tap to build / collect / select troops / give orders
let cdrag = null;
const cWorld = e => { const r = ccv.getBoundingClientRect(); return [(e.clientX - r.left) / CSC + ccx, (e.clientY - r.top) / CSC + ccy, e.clientX - r.left, e.clientY - r.top]; };
function inMini(sx, sy) { const [mx, my] = miniPos(ccv.width / dpr, ccv.height / dpr); const k = miniK(ccv.width / dpr), a = (sx - mx) / k, b = (sy - my) / k; return a > 0 && a < MW && b > 0 && b < MH ? [a / MW * CW, b / MH * CN * TH + COY - TH / 2] : null; }
ccv.addEventListener('pointerdown', e => {
  if (e.button === 2) return;
  ccv.setPointerCapture(e.pointerId);
  const [, , sx, sy] = cWorld(e), m = inMini(sx, sy);
  if (m) { cLook(...m); cdrag = { mini: true }; return; }
  // Ctrl (or ⌘) + drag: draw a box to select your troops inside it
  if (e.ctrlKey || e.metaKey) { const [wx, wy] = cWorld(e); cdrag = { box: true, add: e.shiftKey, x0: wx, y0: wy, x1: wx, y1: wy }; return; }
  // with a wall or a road in hand, dragging builds a whole line instead of moving the map
  if (cMode === 'build' && LINES.has(cSel) && !UN.some(u => u.sel)) { const [wx, wy] = cWorld(e), t = tileOf(wx, wy); if (ter(...t)) { cdrag = { line: true, a: t, z: t }; return; } }
  cdrag = { sx: e.clientX, sy: e.clientY, cx: ccx, cy: ccy, moved: false };
});
ccv.addEventListener('pointermove', e => {
  const [wx, wy, sx, sy] = cWorld(e);
  const t = tileOf(wx, wy); cHover = ter(...t) ? t : null;
  if (!cdrag) return;
  if (cdrag.mini) { const m = inMini(sx, sy); if (m) cLook(...m); return; }
  if (cdrag.line) { if (ter(...t)) cdrag.z = t; return; }
  if (cdrag.box) { cdrag.x1 = wx; cdrag.y1 = wy; return; }
  if (Math.hypot(e.clientX - cdrag.sx, e.clientY - cdrag.sy) > 8) cdrag.moved = true;
  if (cdrag.moved) cCam(cdrag.cx - (e.clientX - cdrag.sx) / CSC, cdrag.cy - (e.clientY - cdrag.sy) / CSC);
});
ccv.addEventListener('pointerup', e => { const d = cdrag; cdrag = null; if (d && d.box) { boxSelect(d); return; } if (d && d.line && lineTiles(d.a, d.z).length > 1) { buildLine(d); return; } if (!d || d.mini || d.moved) return; const [wx, wy] = cWorld(e); cityClick(wx, wy); });
ccv.addEventListener('pointerleave', () => { cHover = null; });
ccv.addEventListener('wheel', e => { e.preventDefault(); if (e.shiftKey) cCam(ccx + e.deltaY, ccy); else cZoomBy(e.deltaY < 0 ? 1.1 : 0.9); }, { passive: false });
addEventListener('keydown', e => {
  if ($('city').hidden || document.querySelector('.modal.on')) return;
  if (e.key === 'Escape') cCancel();
  // A or Ctrl+A selects the whole army (and never highlights the page text)
  if (e.key.toLowerCase() === 'a') { e.preventDefault(); selectAll(); }
});
// Esc or right click: drop the building in hand, leave delete/rally mode, deselect troops
function cCancel() { for (const u of UN) u.sel = false; cSel = null; cMode = 'build'; cDrawer = null; cSideKey = ''; cHud(); }
ccv.addEventListener('contextmenu', e => { e.preventDefault(); cCancel(); });
function boxSelect(d) {
  const xa = Math.min(d.x0, d.x1), xb = Math.max(d.x0, d.x1), ya = Math.min(d.y0, d.y1), yb = Math.max(d.y0, d.y1);
  const small = xb - xa < 8 && yb - ya < 8;
  const hit = myUnits().filter(u => { const cy = u.y - EU[u.k].size * 0.4; return small ? Math.hypot(u.x - d.x0, cy - d.y0) < 30 : u.x >= xa && u.x <= xb && cy >= ya - 20 && cy <= yb + 20; });
  if (small) { for (const u of hit.slice(0, 1)) u.sel = !u.sel; return; }
  if (!d.add) for (const u of UN) u.sel = false;
  for (const u of hit) u.sel = true;
  cSel = null; cMode = 'build'; cSideKey = '';
  toast(hit.length ? `Đã chọn ${myUnits().filter(u => u.sel).length} quân trong vùng` : 'Không có quân ta trong vùng này');
}
// "Gọi quân về thành": the army is split evenly between your home town and every fortress you took.
// Soldiers sent to a taken fortress become its guards. Generals' men follow their general; Nhà thủ guards stay put.
function callHome() {
  stopAssault();
  const units = myUnits().filter(u => !u.lead && !u.hg);
  if (!units.length) { toast('Chưa có quân'); return; }
  const dest = [{ ci: -1, xy: isoXY(HOME[0] + 2, HOME[1] - 3) }, ...CAMPS.map((_, ci) => ci).filter(ci => !fortAlive(ci)).map(ci => ({ ci, xy: fortXY(ci) }))];
  const cap = Math.ceil(units.length / dest.length);
  for (const d of dest) d.n = 0;
  // generals and their bands first so a band is not split, then the rest, nearest free spot first
  units.sort((a, b) => (b.k === 'tuong') - (a.k === 'tuong'));
  for (const u of units) {
    const d = dest.filter(d => d.n < cap).sort((a, b) => Math.hypot(a.xy[0] - u.x, a.xy[1] - u.y) - Math.hypot(b.xy[0] - u.x, b.xy[1] - u.y))[0];
    const q = d.n++, a = q * 2.4, r = 50 + (q % 4) * 35;
    let p = [d.xy[0] + Math.cos(a) * r, d.xy[1] + 40 + Math.sin(a) * r * 0.55]; if (!walkable(...p)) p = [d.xy[0], d.xy[1] + 50];
    u.sel = false; u.guard = d.ci >= 0 && u.k !== 'tuong' ? d.ci : undefined; u.ord = { move: p, run: true };
  }
  toast(dest.length > 1 ? `Chia ${units.length} quân đều về nhà và ${dest.length - 1} thành đã chiếm (khoảng ${cap} quân mỗi nơi)` : 'Toàn quân rút về giữ thành');
}
function selectAll() { const m = myUnits(); const on = !m.every(u => u.sel); for (const u of m) u.sel = on; if (!m.length) toast('Chưa có quân. Xây Doanh trại rồi bấm vào để tuyển lính.'); }
function cityClick(wx, wy) {
  if (cMode === 'rain') { castRain(wx, wy); return; }
  const sel0 = myUnits().filter(u => u.sel), gsel = new Set(sel0.filter(u => u.k === 'tuong').map(u => u.id));
  const sel = sel0.filter(u => !(u.lead && gsel.has(u.lead)));
  const hitU = UN.filter(u => Math.hypot(u.x - wx, u.y - EU[u.k].size * 0.4 - wy) < 30).sort((a, b) => Math.hypot(a.x - wx, a.y - wy) - Math.hypot(b.x - wx, b.y - wy))[0];
  const fort = CAMPS.findIndex((C, ci) => { if (!fortAlive(ci)) return false; const [x, y] = fortXY(ci); return Math.abs(wx - x) < 100 && wy > y - 180 && wy < y + 40; });
  if (hitU && hitU.team > 0 && hitU.k === 'tuong' && sel.some(u => u.k !== 'tuong' && u.lead !== hitU.id)) {
    const n = joinGeneral(hitU, sel.filter(u => u.k !== 'tuong'));
    toast(n ? `${n} quân theo tướng (${followersOf(hitU).length}/${leadMax(hitU)})` : `${hitU.nm} đã đủ ${leadMax(hitU)} quân`); for (const u of UN) u.sel = false; return;
  }
  if (hitU && hitU.team > 0) { hitU.sel = !hitU.sel; return; }
  const taken = CAMPS.findIndex((C, ci) => { if (fortAlive(ci)) return false; const [x, y] = fortXY(ci); return Math.abs(wx - x) < 55 && wy > y - 95 && wy < y + 20; });
  if (sel.length && taken >= 0 && !(hitU && hitU.team < 0)) { sendGuards(taken, sel); toast(`${sel.length} quân tới giữ ${CAMPS[taken].name}`); return; }
  if (sel.length) {
    for (const u of sel) { u.guard = undefined; u.lead = undefined; u.hg = false; }
    if (peace() && (fort >= 0 || (hitU && hitU.team < 0) || eAt(...tileOf(wx, wy)))) { toast('🕊 Đang hòa bình, không thể đánh giặc. Tắt Hòa bình trong mục Quân đội để đánh.'); return; }
    const ebT = !hitU && eAt(...tileOf(wx, wy));
    if (ebT && !peace()) { for (const u of sel) u.ord = { eb: ebT }; toast(`Phá ${CB[ebT.k].name} của giặc!`); return; }
    if (hitU && hitU.team < 0) { for (const u of sel) u.ord = { unit: hitU }; toast(`Tấn công ${EU[hitU.k].name} giặc!`); return; }
    if (fort >= 0) { for (const u of sel) u.ord = { fort }; toast(`Toàn quân đánh ${CAMPS[fort].name}!`); return; }
    if (!walkable(wx, wy)) { toast('Quân bộ không đi trên biển được'); return; }
    const n = sel.length, cols = Math.ceil(Math.sqrt(n));
    sel.forEach((u, q) => { u.sent = true; u.by = null; u.freeT = cT + 3; u.ord = { move: [wx + (q % cols - cols / 2) * 34, wy + (Math.floor(q / cols) - cols / 2) * 22] }; });
    CFX.push({ t: 'img', img: 'triangular-flag', x: wx, y: wy - 16, life: 0.8, s: 30 });
    return;
  }
  if (taken >= 0) { openTru(taken); return; }
  if (fort >= 0) { openFort(fort); return; }
  if (hitU) { toast(`${EU[hitU.k].name} giặc. Chọn quân rồi bấm vào nó để đánh.`); return; }
  { const eb = eAt(...tileOf(wx, wy)); if (eb) { toast(`${CB[eb.k].name} của ${CAMPS[eb.ci].name} (${nf(Math.max(0, eb.hp))} máu). Chọn quân rồi bấm vào để phá, có thưởng xu.`); openFort(eb.ci); return; } }
  if (!cSel && cMode === 'build' && shipHit(wx, wy)) { openPort(); return; }
  const [i, j] = tileOf(wx, wy); if (!ter(i, j)) return;
  const b = cAt(i, j);
  if (cMode === 'rally') { CT.rally = [wx, wy]; cMode = 'build'; cSideKey = ''; toast('Lính mới luyện xong sẽ tự ra điểm tập kết này'); return; }
  if (cMode === 'del') {
    if (!b || b.k === 'toathi') return;
    const back = Math.round(bCost(b.k) * 0.5); collectB(b, true);
    CT.b.splice(CT.b.indexOf(b), 1); addGold(back); saveCity(); saveGold(); toast(`Đã phá dỡ ${CB[b.k].name}, hoàn ${nf(back)} xu`); cSideKey = ''; return;
  }
  if (cSel === 'cong' && b && (b.k === 'duong' || b.k === 'tuongda') && gold() >= bCost('cong')) { CT.b.splice(CT.b.indexOf(b), 1); addGold(b.k === 'tuongda' ? bCost('tuongda') : 0); }
  else if (cSel && b && b.k !== 'toathi') { toast('Ô này đã có công trình, hãy chọn ô sáng khác'); return; }
  if (b && cAt(i, j)) { if (b.ruin) { openCB(b); return; } if (collectB(b)) { saveGold(); return; } if (b.k !== 'duong') openCB(b); return; }
  if (!owned(i, j)) { toast(`Vùng đất này do ${CAMPS[ZONE[i][j]].name} chiếm giữ. Đánh chiếm thành đó mới xây được ở đây.`); return; }
  if (!cSel) return;
  const d = CB[cSel];
  if (d.req && cPop() < d.req) { toast(`${d.name} cần thành phố có ${d.req} dân`); return; }
  if (!fits(cSel, i, j)) { toast(d.on === 'sea' ? `${d.name} phải xây trên biển` : d.on === 'sand' ? `${d.name} phải xây trên bãi cát` : `Chỗ này không xây ${d.name} được`); return; }
  if (gold() < bCost(cSel)) { toast(`Cần ${nf(bCost(cSel))} xu`); return; }
  addGold(-bCost(cSel)); CT.b.push({ k: cSel, i, j, lv: 1, c: 0 }); stat('build', 1); saveCity(); saveGold(); cSideKey = '';
  const [x, y] = isoXY(i, j); CFX.push({ t: 'img', img: 'sparkles', x, y: y - 30, life: 0.9, s: 80 }); sfx(cSel === 'duong' ? 'pop' : 'up');
}
let cInfo = null;
const upCost = b => Math.round((bCost(b.k) || 50000) * CLV.cost[b.lv - 1]);
$('cbRows').addEventListener('click', e => {
  if (!cInfo) return;
  if (cInfo.tru != null) { truClick(e, cInfo.tru); return; }
  if (cInfo.fort != null) { fortClick(e, cInfo.fort); return; }
  if (cInfo.food) { foodClick(e); return; }
  if (cInfo.port) { portClick(e); return; }
  const b = cInfo;
  if (e.target.closest('#cbFix')) { repairB(b); openCB(b); return; }
  if (e.target.closest('#cbAuto')) { b.auto = !b.auto; saveCity(); toast(b.auto ? `${CB[b.k].name}: bật tự động xuất quân` : `${CB[b.k].name}: tắt tự động xuất quân`); openCB(b); return; }
  if (e.target.closest('#cbRing')) { buildDefRing(b); openCB(b); return; }
  if (e.target.closest('#cbWalls')) { upgradeWalls(b.lv); openCB(b); return; }
  if (foodClick(e, true) || portClick(e, true) || resClick(e)) { openCB(b); return; }
  const r = e.target.closest('[data-rec]'); if (r) { recruit(b, r.dataset.rec); openCB(b); return; }
  const fl = e.target.closest('[data-fill]'); if (fl) { const g = generals().find(x => x.id === +fl.dataset.fill); if (g) { const n = fillGeneral(g); toast(n ? `Thêm ${n} quân theo tướng` : 'Không còn quân rảnh (quân đang giữ thành hoặc đang có lệnh không bị lấy)'); } openCB(b); return; }
  if (!e.target.closest('#cbUp')) return;
  const c = upCost(b); if (b.lv >= 3 || gold() < c) return;
  addGold(-c); b.lv++; b.hp = bHpMax(b); saveCity(); saveGold(); sfx('up'); cSideKey = ''; openCB(b);
});
// ---- side panel and HUD
const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
$('cIn').onclick = () => cZoomBy(1.2);
$('cOut').onclick = () => cZoomBy(0.83);
$('cMenuBtn').onclick = () => showMenu();
function enterCity() {
  if (S && !$('game').hidden) saveFree();
  if (freeData && !farmLive()) { newFree(freeData); S.paused = true; }
  cityCatchUp();
  if (!warReady) { initArmies(); warReady = true; }
  $('menu').hidden = true; $('game').hidden = true; $('empire').hidden = true; $('city').hidden = false; document.body.classList.add('playing');
  if (AU.musicOn) setMusic(true);
  cSideKey = ''; cDrawer = null; cAlarm = null;
  requestAnimationFrame(() => { cfit(); const [x, y] = isoXY(HOME[0] + 2, HOME[1] - 3); cLook(x, y); cHud(); });
  if (!CT.seen) {
    CT.seen = true; saveCity();
    openM('mCityHow');
  }
}
function cityMenuSub() {
  const can = empCanOpen();
  $('m4Sub').textContent = CT.open ? `Đã chiếm ${CT.camps.filter(c => c.dead).length}/${CAMPS.length} thành giặc · ${nf(cPop())} dân · ${nf(cInc() * 60)} xu/phút`
    : can ? `Mở bằng ${nf(CITY_OPEN_COST)} xu · xây thành phố, luyện quân, đánh chiếm ${CAMPS.length} đạo quân giặc` : '🔒 Phá đảo màn 10 (hoặc trang trại cấp tối đa) để mở';
  $('m4Btn').classList.toggle('locked', !CT.open && !can);
}
$('m4Btn').onclick = () => {
  if (CT.open) { enterCity(); return; }
  if (!empCanOpen()) { eMsg('Map 4 chưa mở', 'Hãy phá đảo màn 10 trong Chơi theo màn, hoặc đưa Nông trại của tôi lên cấp tối đa, để mở Map 4.', [['Đã hiểu', 'g', () => {}]]); return; }
  eMsg('Mở Map 4: Thành phố Biển', `Dùng ${nf(CITY_OPEN_COST)} xu (bạn đang có ${nf(gold())} xu) để mở vùng đất ven biển. Ở đó bạn xây thành phố, luyện quân và đánh chiếm ${CAMPS.length} đạo quân giặc. Độ khó cao: lính đắt, giặc hồi quân và kéo đến đốt phá thành phố.`,
    [['Để sau', 's', () => {}], ['Mở khóa', 'g', () => {
      if (gold() < CITY_OPEN_COST) { toast(`Cần ${nf(CITY_OPEN_COST)} xu`); return; }
      addGold(-CITY_OPEN_COST); saveGold(); CT.open = true; CT.ts = Date.now(); saveCity(); sfx('up'); enterCity();
    }]]);
};
function cFrame(dt) { cDraw(dt); cHudT -= dt; if (cHudT <= 0) { cHudT = 0.25; cHud(); } }
