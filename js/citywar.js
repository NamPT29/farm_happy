// ================= Map 4 rules, part 2 =================
// Quests, walls and gates (with path finding), rewards, generals' skills, food from the farm,
// fortress styles and the endless challenge. city.js calls in here; cityui.js draws the panels.
const stat = (k, n) => { CT.stat[k] = (CT.stat[k] || 0) + n; };
const allTaken = () => CT.camps.every(c => c.dead);

// ---- rewards: a kill always pays less than that soldier costs, fortresses pay the big money (once in full)
const killReward = u => Math.round(CU[u.k].cost * Math.min(0.95, 0.4 * Math.sqrt(u.m || CAMPS[u.camp].m)));
const fortReward = ci => Math.round(CAMPS[ci].reward * (CT.camps[ci].won ? 0.2 : 1));

// ---- fortress styles. tw = arrows the fortress itself shoots at once
const FSTYLE = {
  deu:  { name: 'Quân đều',     img: 'crossed-swords', tip: 'đội hình nào cũng đánh được', tw: 0 },
  cung: { name: 'Rừng cung',    img: 'bow-and-arrow',  tip: 'rất nhiều cung thủ, dùng Kỵ binh hoặc Kiếm sĩ', tw: 0, by: ['ky', 'kiem'] },
  giao: { name: 'Rừng giáo',    img: 'guard',          tip: 'rất nhiều giáo binh, dùng Cung thủ, tránh Kỵ binh và Voi', tw: 0, by: ['cung'] },
  ky:   { name: 'Kỵ binh',      img: 'horse',          tip: 'nhiều kỵ binh, dùng Giáo binh', tw: 0, by: ['giao'] },
  voi:  { name: 'Đàn voi',      img: 'elephant',       tip: 'nhiều voi chiến, dùng Giáo binh', tw: 0, by: ['giao'] },
  thap: { name: 'Tháp dày',     img: 'shield',         tip: 'thành tự bắn 4 mũi tên một lúc, dùng Voi chiến phá thật nhanh', tw: 4, by: ['voi'] },
  de:   { name: 'Đế thành',     img: 'crown',          tip: 'đủ loại quân và 3 tháp tên, cần Giáo binh cùng Voi chiến', tw: 3, by: ['giao', 'voi'] },
};
function pickG(g) { let r = Math.random() * Object.values(g).reduce((a, b) => a + b, 0); for (const k in g) if ((r -= g[k]) < 0) return k; return 'kiem'; }
const fortCd = [];
function fortShots(dt) {
  if (peace()) return;
  CAMPS.forEach((C, ci) => {
    const tw = FSTYLE[C.st].tw; if (!tw || !fortAlive(ci)) return;
    fortCd[ci] = (fortCd[ci] || 0) - dt; if (fortCd[ci] > 0) return;
    fortCd[ci] = 0.4;
    const [x, y] = fortXY(ci), near = [];
    for (const u of UN) if (u.team > 0 && u.hp > 0) { const d = Math.hypot(u.x - x, (u.y - y) * 1.4); if (d < 330) near.push([d, u]); }
    if (!near.length) return;
    fortCd[ci] = 1.4; near.sort((a, b) => a[0] - b[0]);
    near.slice(0, tw).forEach(([, u], q) => {
      u.hp -= 20 * C.m * armMul(u); u.hurt = 0.18; struck(u, { fort: ci });
      CFX.push({ t: 'arrow', x: x + (q % 2 ? 78 : -78), y: y - 90, tx: u.x, ty: u.y - 20, life: 0.35, dur: 0.35 });
    });
  });
}

// ---- soldiers left standing within twelve tiles of an enemy fortress attack it by themselves.
// Not the ones who have a post to keep: fortress guards, Nhà thủ guards and everybody on home land.
// On land already taken only soldiers you sent there join in, so an army does not roll on from fortress to fortress.
const NEAR_FORT = 12, nearSaid = [];
function autoFort(u, dt) {
  if (u.guard != null || u.hg || u.lead || peace()) { u.nearT = 0; return false; }
  // look twice a second, and wait two seconds so a marching group can gather first
  if ((u.nearT = (u.nearT || 0) + dt) < 2) return false;
  u.nearT = 1.5;
  const [i, j] = tileOf(u.x, u.y); if (!ZONE[i] || ZONE[i][j] === -1 || (owned(i, j) && !u.sent)) return false;
  let ci = -1, bd = NEAR_FORT;
  CAMPS.forEach((C, q) => { const d = Math.hypot(i - C.c[0], j - C.c[1]); if (fortAlive(q) && d <= bd) { bd = d; ci = q; } });
  if (ci < 0) return false;
  u.ord = { fort: ci }; u.sent = false; u.nearT = 0;
  if (cT - (nearSaid[ci] ?? -99) > 20 || nearSaid[ci] > cT) toast(`⚔️ Quân ta ở gần ${CAMPS[ci].name}, tự tiến đánh!`);
  nearSaid[ci] = cT; return true;
}
// with soldiers selected, show how far that reaches
function drawNearRings(c) {
  c.strokeStyle = '#ffb3a8b0'; c.lineWidth = 3; c.setLineDash([14, 10]);
  CAMPS.forEach((C, ci) => { if (!fortAlive(ci)) return; const [x, y] = fortXY(ci), r = NEAR_FORT * Math.SQRT2; c.beginPath(); c.ellipse(x, y, r * TW / 2, r * TH / 2, 0, 0, 7); c.stroke(); });
  c.setLineDash([]);
}

// ---- whoever hits one of your soldiers gets hit back, whatever that soldier was doing, and comrades close by join in.
// Only a retreat ("Gọi quân về", "Rút về") is never interrupted, and a new move order gives three seconds to break away.
const BACK_FAR = 450;
const canStop = u => !(u.ord && u.ord.run) && !(u.freeT > cT && u.freeT < cT + 4);
function struck(t, by) {
  const fresh = !t.by || cT - t.byT > 1 || cT < t.byT; if (!canStop(t)) return;
  if (!t.by) t.byAt = [t.x, t.y];
  // someone on the march walks on under tower fire instead of storming the tower alone
  if (!by.u && t.ord) return;
  // keep the first attacker until he is dealt with
  if (!t.by || !by.u || !t.by.u || t.by.u.hp <= 0) t.by = by;
  t.byT = cT;
  if (!fresh || !by.u) return;
  for (const o of UN) if (o.team > 0 && o !== t && !o.by && o.hp > 0 && Math.abs(o.x - t.x) < 170 && Math.abs(o.y - t.y) < 120 && canStop(o)) { o.by = by; o.byT = cT; o.byAt = [o.x, o.y]; }
}
// true = busy hitting back this step; the old order goes on afterwards
function fightBack(u, dt, rng) {
  const by = u.by, stop = () => { u.by = null; return false; };
  if (peace() || !canStop(u) || cT < u.byT || cT - u.byT > (by.u ? 4 : 8)) return stop();
  if (u.ord && u.ord.fort != null) return stop(); // storming a fortress already fights everybody in sight
  if (Math.hypot(u.x - u.byAt[0], u.y - u.byAt[1]) > BACK_FAR) return stop();
  if (by.u) {
    const t = by.u; if (t.hp <= 0) return stop();
    if (u.ord && u.ord.unit === t) return stop();
    if (Math.hypot(t.x - u.x, t.y - u.y) <= rng) { u.byT = cT; strike(u, dt, () => hitUnit(u, t, dmgVs(u, t))); return true; }
    // somebody else is already within reach: hit him instead of running past
    if ((u.byS = (u.byS || 0) - dt) <= 0) { u.byS = 0.3; u.byN = nearestFoe(u, rng); }
    const n = u.byN; if (n && n.hp > 0 && Math.hypot(n.x - u.x, n.y - u.y) <= rng) { u.byT = cT; strike(u, dt, () => hitUnit(u, n, dmgVs(u, n))); return true; }
    stepTo(u, t.x, t.y, dt); return true;
  }
  if (nearestFoe(u, rng + 60)) return false; // soldiers first, the usual fighting takes care of them
  if (by.eb) {
    const b = by.eb; if (!CT.eb.includes(b)) return stop();
    const [x, y] = isoXY(b.i, b.j);
    if (Math.hypot(x - u.x, y - u.y) <= rng + 30) { u.byT = cT; strike(u, dt, () => hitEB(u, b, u.atk * leadMul(u) * (u.vsB || 1))); } else stepTo(u, x + (u.seed - 3) * 8, y + 20, dt);
    return true;
  }
  if (by.fort != null && fortAlive(by.fort) && !u.ord && !u.lead && u.guard == null && !u.hg) u.ord = { fort: by.fort };
  return stop();
}

// ---- walls and gates. Your soldiers use gates (and only climb a wall when there is no other way);
// the enemy walks around a gap if one is near, otherwise breaks the gate or the wall in his way.
const isWall = b => b.k === 'tuongda' || b.k === 'cong';
const LINES = new Set(['tuongda', 'duong']);
const WALL = { n: 0, key: 0, ver: 0, g: new Uint8Array(CN * CN), b: new Array(CN * CN).fill(null), box: null };
function wallScan() {
  let key = 7, n = 0;
  for (const b of CT.b) if (isWall(b) && !b.ruin) { n++; key = (Math.imul(key, 31) + (b.i * CN + b.j) * 2 + (b.k === 'cong')) | 0; }
  if (n === WALL.n && key === WALL.key) return;
  WALL.n = n; WALL.key = key; WALL.ver++; WALL.g.fill(0); WALL.b.fill(null); FIELDS.clear();
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const b of CT.b) if (isWall(b) && !b.ruin) {
    const q = b.i * CN + b.j; WALL.g[q] = b.k === 'cong' ? 2 : 1; WALL.b[q] = b;
    const [x, y] = isoXY(b.i, b.j); x0 = Math.min(x0, x - TW); x1 = Math.max(x1, x + TW); y0 = Math.min(y0, y - TH); y1 = Math.max(y1, y + TH);
  }
  WALL.box = [x0, y0, x1, y1];
}
const tileIdx = (x, y) => { const [i, j] = tileOf(x, y); return i < 0 || j < 0 || i >= CN || j >= CN ? -1 : i * CN + j; };
const wallAt = (x, y) => { const q = tileIdx(x, y); return q < 0 ? null : WALL.b[q]; };
// does the straight line hit something this side cannot walk through?
function crosses(x, y, tx, ty, mine) {
  const B = WALL.box;
  if (Math.max(x, tx) < B[0] || Math.min(x, tx) > B[2] || Math.max(y, ty) < B[1] || Math.min(y, ty) > B[3]) return false;
  const n = Math.ceil(Math.hypot(tx - x, (ty - y) * 2) / 22), from = tileIdx(x, y);
  for (let k = 1; k <= n; k++) { const q = tileIdx(x + (tx - x) * k / n, y + (ty - y) * k / n); if (q >= 0 && q !== from && (mine ? WALL.g[q] === 1 : WALL.g[q])) return true; }
  return false;
}
// a field holds, for every tile, the next tile on the cheapest way to one target; soldiers going to the same place share it
const FIELDS = new Map(); let fieldBudget = 3;
const DIRS8 = [[1, 0, 10], [-1, 0, 10], [0, 1, 10], [0, -1, 10], [1, 1, 14], [1, -1, 14], [-1, 1, 14], [-1, -1, 14]];
function fieldTo(q, mine) {
  const key = q * 2 + (mine ? 1 : 0); let f = FIELDS.get(key);
  if (f) return f;
  if (fieldBudget <= 0) return null;
  fieldBudget--;
  f = new Int16Array(CN * CN).fill(-1);
  const D = new Int32Array(CN * CN).fill(1e9), extra = mine ? [0, 500, 0] : [0, 130, 90], buckets = [[q]];
  D[q] = 0; f[q] = q;
  for (let d = 0; d < buckets.length; d++) {
    const list = buckets[d]; if (!list) continue;
    for (const c of list) {
      if (D[c] !== d) continue;
      const ci = Math.floor(c / CN), cj = c % CN, ex = extra[WALL.g[c]];
      for (const [a, b, w] of DIRS8) {
        const i = ci + a, j = cj + b; if (i < 0 || j < 0 || i >= CN || j >= CN || TER[i][j] === 'sea') continue;
        // no squeezing diagonally between two walls
        if (a && b && (WALL.g[ci * CN + j] || WALL.g[i * CN + cj] || TER[ci][j] === 'sea' || TER[i][cj] === 'sea')) continue;
        const n = i * CN + j, nd = d + w + ex;
        if (nd < D[n]) { D[n] = nd; f[n] = c; (buckets[nd] = buckets[nd] || []).push(n); }
      }
    }
    buckets[d] = null;
  }
  FIELDS.set(key, f); if (FIELDS.size > 90) FIELDS.delete(FIELDS.keys().next().value);
  return f;
}
function wayPoint(u, tx, ty, dt) {
  u.pT = (u.pT || 0) - dt;
  if (u.pT <= 0 || u.pV !== WALL.ver) {
    u.pT = rnd(0.3, 0.5); u.pV = WALL.ver; u.pf = null;
    if (crosses(u.x, u.y, tx, ty, u.team > 0)) { const q = tileIdx(tx, ty); if (q >= 0) u.pf = fieldTo(q, u.team > 0); }
  }
  if (!u.pf) return [tx, ty];
  const at = tileIdx(u.x, u.y), n = at < 0 ? -1 : u.pf[at];
  return n < 0 || n === at ? [tx, ty] : isoXY(Math.floor(n / CN), n % CN);
}
// a line from tile a to tile z: first along one side, then along the other
function lineTiles(a, z) {
  const out = [], [i0, j0] = a, [i1, j1] = z, si = Math.sign(i1 - i0), sj = Math.sign(j1 - j0);
  for (let i = i0; i !== i1; i += si) out.push([i, j0]);
  for (let j = j0; j !== j1; j += sj) out.push([i1, j]);
  out.push([i1, j1]); return out;
}
const lineFree = d => lineTiles(d.a, d.z).filter(([i, j]) => fits(cSel, i, j));
function buildLine(d) {
  const c = bCost(cSel), list = lineFree(d), n = Math.min(list.length, Math.floor(gold() / c));
  if (!list.length) { toast('Không có ô trống trên đường này'); return; }
  if (!n) { toast(`Cần ${nf(c)} xu`); return; }
  for (const [i, j] of list.slice(0, n)) CT.b.push({ k: cSel, i, j, lv: 1, c: 0 });
  addGold(-c * n); stat('build', n); wallScan(); saveCity(); saveGold(); cSideKey = ''; sfx('up');
  toast(n < list.length ? `Chỉ đủ xu xây ${n}/${list.length} ô` : `Đã xây ${n} ô ${CB[cSel].name}`);
}
// one tap: a closed ring two tiles out from the home town, with four gates
// closed line of wall around a set of tiles. Where a house stands on the line, the line goes around it.
function ringAround(inn, ok, ci, cj) {
  let ring = [];
  for (let n = 0; n < 6; n++) {
    ring = [];
    for (const q of inn) { const i = Math.floor(q / CN), j = q % CN; if (DIRS8.some(([a, c]) => ok(i + a, j + c) && !inn.has((i + a) * CN + j + c))) ring.push([i, j]); }
    const bad = ring.filter(([i, j]) => { const b = cAt(i, j); return b && !isWall(b) && b.k !== 'duong' && b.k !== 'cay'; }), size = inn.size;
    for (const [i, j] of bad) for (const [a, c] of DIRS8) if (ok(i + a, j + c) && owned(i + a, j + c)) inn.add((i + a) * CN + j + c);
    if (inn.size === size) break;
  }
  if (!ring.length) return { walls: [], gates: [], cost: 0, all: [] };
  const gates = new Set();
  // gates only where the wall runs straight through, so the ring stays closed
  const has = new Set(ring.map(([i, j]) => i * CN + j)), str = ([i, j]) => (has.has((i - 1) * CN + j) && has.has((i + 1) * CN + j)) || (has.has(i * CN + j - 1) && has.has(i * CN + j + 1));
  for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const best = ring.filter(t => str(t) && ((t[0] - ci) * a + (t[1] - cj) * c) > 0).sort((p, q) => Math.abs((p[0] - ci) * c) + Math.abs((p[1] - cj) * a) - Math.abs((q[0] - ci) * c) - Math.abs((q[1] - cj) * a))[0];
    if (best) gates.add(best[0] * CN + best[1]);
  }
  const free = ring.filter(([i, j]) => { const b = cAt(i, j); return !b || b.k === 'duong' || b.k === 'cay'; });
  const isG = ([i, j]) => { const b = cAt(i, j); return gates.has(i * CN + j) || (b && b.k === 'duong'); };
  const g = free.filter(isG), w = free.filter(t => !isG(t));
  return { walls: w, gates: g, cost: w.length * bCost('tuongda') + g.length * bCost('cong'), all: ring.map(([i, j]) => i * CN + j) };
}
const dryLand = (i, j) => { const t = ter(i, j); return t && t !== 'sea'; };
function putRing(p) {
  const put = (k, [i, j]) => { const old = cAt(i, j); if (old) CT.b.splice(CT.b.indexOf(old), 1); CT.b.push({ k, i, j, lv: 1, c: 0 }); };
  for (const t of p.walls) put('tuongda', t);
  for (const t of p.gates) put('cong', t);
  const n = p.walls.length + p.gates.length; addGold(-p.cost); stat('build', n); wallScan(); saveCity(); saveGold(); cSideKey = ''; sfx('up'); return n;
}

// ---- the fort of a Nhà thủ: a wall five tiles out. While at least half of it stands, soldiers and
// buildings inside (and the wall itself) take 50% less damage, on top of what the Nhà thủ already gives.
const RING_R = 5, RING_ARMOR = 0.5;
const armMul = u => 1 - (u.arm === true ? DEF_ARMOR : u.arm || 0);
const inRing = (b, i, j) => Math.hypot(i - b.i, j - b.j) <= RING_R + 0.6;
const defPlan = b => {
  const inn = new Set();
  for (let a = -RING_R; a <= RING_R; a++) for (let c = -RING_R; c <= RING_R; c++) if (Math.hypot(a, c) <= RING_R + 0.3 && dryLand(b.i + a, b.j + c) && owned(b.i + a, b.j + c)) inn.add((b.i + a) * CN + b.j + c);
  return ringAround(inn, dryLand, b.i, b.j);
};
function ringScan(defs) {
  const up = new Set(CT.b.filter(b => isWall(b) && !b.ruin).map(b => b.i * CN + b.j));
  for (const b of defs) { b.left5 = b.rg ? b.rg.filter(q => up.has(q)).length : 0; b.on5 = !!b.rg && b.rg.length > 0 && b.left5 >= b.rg.length / 2; }
  const on = defs.filter(b => b.on5), line = new Set(on.flatMap(b => b.rg));
  for (const o of CT.b) { const s = on.length > 0 && ((isWall(o) && line.has(o.i * CN + o.j)) || on.some(b => inRing(b, o.i, o.j))); if (s) o.sh = 1; else if (o.sh) delete o.sh; }
}
function buildDefRing(b) {
  const p = defPlan(b);
  if (gold() < p.cost) { toast(`Cần ${nf(p.cost)} xu`); return; }
  if (!p.all.length) { toast('Không có chỗ xây thành ở đây'); return; }
  b.rg = p.all; const n = putRing(p); CT.defT = 0; defUpdate(0.01);
  toast(n ? `Đã xây ${n} ô thành quanh Nhà thủ` : 'Thành quanh Nhà thủ đã khép kín');
}
function defRingHtml(b) {
  const p = defPlan(b), n = p.walls.length + p.gates.length;
  const state = b.on5 ? `<p class="c-note good">Thành đang có hiệu lực: quân và nhà bên trong giảm thêm ${RING_ARMOR * 100}% sát thương (còn ${b.left5}/${b.rg.length} ô)</p>` : b.rg ? `<p class="c-note bad">Thành vỡ quá nửa (còn ${b.left5}/${b.rg.length} ô), không còn giảm sát thương</p>` : '';
  return `<h3>Thành quanh Nhà thủ <small>bán kính ${RING_R} ô</small></h3>${state}` + (n || !b.rg ? `<p class="c-note">${b.rg ? `Vá ${n} ô còn thiếu.` : `${p.walls.length} ô tường, ${p.gates.length} cổng. Gặp nhà thì tường tự vòng ra ngoài.`} ${b.on5 ? '' : `Quân và nhà bên trong sẽ giảm thêm ${RING_ARMOR * 100}% sát thương.`}</p><button class="btn b c-wide" id="cbRing" ${gold() < p.cost ? 'disabled' : ''}>${b.rg ? 'Vá thành' : 'Xây thành'} ${ic('coin')} ${nf(p.cost)}</button>` : '');
}
function ringPlan() {
  const seeds = CT.b.filter(b => ZONE[b.i][b.j] === -1 && !isWall(b) && b.k !== 'cay' && CB[b.k].on !== 'sea'), ok = (i, j) => { const t = ter(i, j); return t && t !== 'sea'; };
  const inn = new Set();
  for (const b of seeds) for (let a = -2; a <= 2; a++) for (let c = -2; c <= 2; c++) if (ok(b.i + a, b.j + c) && owned(b.i + a, b.j + c)) inn.add((b.i + a) * CN + b.j + c);
  if (!seeds.length) return { walls: [], gates: [], cost: 0, all: [] };
  return ringAround(inn, ok, seeds.reduce((s, b) => s + b.i, 0) / seeds.length, seeds.reduce((s, b) => s + b.j, 0) / seeds.length);
}
function askRing() {
  const p = ringPlan(), n = p.walls.length + p.gates.length;
  if (!n) { toast('Thành phố đã có tường bao kín'); return; }
  eMsg('Xây vòng thành', `Bao quanh thành phố bằng ${p.walls.length} ô tường và ${p.gates.length} cổng, hết ${nf(p.cost)} xu (bạn có ${nf(gold())} xu). Quân ta đi qua cổng, giặc phải phá tường hoặc cổng mới vào được.`,
    [['Để sau', 's', () => {}], ['Xây ngay', 'g', () => {
      if (gold() < p.cost) { toast(`Cần ${nf(p.cost)} xu`); return; }
      toast(`Đã xây vòng thành ${putRing(p)} ô`);
    }]]);
}
const wallsAt = lv => CT.b.filter(b => isWall(b) && b.lv === lv);
const wallsCost = lv => wallsAt(lv).reduce((s, b) => s + upCost(b), 0);
function upgradeWalls(lv) {
  const c = wallsCost(lv), list = wallsAt(lv); if (lv >= 3 || !list.length) return;
  if (gold() < c) { toast(`Cần ${nf(c)} xu`); return; }
  addGold(-c); for (const b of list) { b.lv++; b.hp = bHpMax(b); }
  saveCity(); saveGold(); sfx('up'); toast(`${list.length} ô tường và cổng lên cấp ${lv + 1}`);
}
const WCOL = [['#c9c3b8', '#a49c8e', '#867d70'], ['#d9b98c', '#b48f5e', '#8f6d42'], ['#a9bccb', '#7f97aa', '#5d7488']];
function drawWall(c, o) {
  const [x, y] = isoXY(o.i, o.j), [top, l, r] = WCOL[o.lv - 1], gate = o.k === 'cong', h = 34 + o.lv * 4;
  const near = (a, b) => { const n = o.icon ? null : WALL.b[(o.i + a) * CN + o.j + b]; return o.icon ? o.icon(a, b) : n && o.i + a >= 0 && o.j + b >= 0 && o.i + a < CN && o.j + b < CN; };
  shadow(x, y + 5, 34, 11, 0.22, c);
  // half a wall from the middle of the tile to its edge; (a,b) is the tile direction
  const half = (a, b) => {
    const dx = (a - b) * TW / 4, dy = (a + b) * TH / 4, ox = a ? -8 : 8, oy = 4; // thickness towards the viewer
    c.fillStyle = a ? l : r; c.beginPath(); c.moveTo(x + ox, y + oy); c.lineTo(x + dx + ox, y + dy + oy); c.lineTo(x + dx + ox, y + dy + oy - h); c.lineTo(x + ox, y + oy - h); c.fill();
    c.fillStyle = top; c.beginPath(); c.moveTo(x + ox, y + oy - h); c.lineTo(x + dx + ox, y + dy + oy - h); c.lineTo(x + dx - ox, y + dy - oy - h); c.lineTo(x - ox, y - oy - h); c.fill();
    c.fillStyle = top; c.fillRect(x + dx * 0.72 + ox - 4, y + dy * 0.72 + oy - h - 8, 8, 9);
  };
  const post = (px, py, w, ph) => {
    c.fillStyle = l; c.beginPath(); c.moveTo(px - w, py); c.lineTo(px, py + w / 2); c.lineTo(px, py + w / 2 - ph); c.lineTo(px - w, py - ph); c.fill();
    c.fillStyle = r; c.beginPath(); c.moveTo(px + w, py); c.lineTo(px, py + w / 2); c.lineTo(px, py + w / 2 - ph); c.lineTo(px + w, py - ph); c.fill();
    diamond(c, px, py - ph, w * 2, w); c.fillStyle = top; c.fill();
  };
  if (!gate) {
    if (near(-1, 0)) half(-1, 0); if (near(0, -1)) half(0, -1);
    post(x, y, 13, h + 6);
    if (near(0, 1)) half(0, 1); if (near(1, 0)) half(1, 0);
  } else {
    const alongI = near(1, 0) || near(-1, 0) || !(near(0, 1) || near(0, -1)), s = alongI ? 1 : -1, ex = TW / 4 * s, ey = TH / 4;
    post(x - ex, y - ey, 11, h + 20);
    c.fillStyle = '#7a4a26'; c.beginPath(); c.moveTo(x - ex, y - ey + 3); c.lineTo(x + ex, y + ey + 3); c.lineTo(x + ex, y + ey - h); c.lineTo(x - ex, y - ey - h); c.fill();
    c.strokeStyle = '#4a2a12'; c.lineWidth = 2; for (let n = 1; n < 5; n++) { const p = n / 5 * 2 - 1; c.beginPath(); c.moveTo(x + ex * p, y + ey * p + 3); c.lineTo(x + ex * p, y + ey * p - h); c.stroke(); }
    c.strokeStyle = '#e0b04a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - ex, y - ey - h * 0.55); c.lineTo(x + ex, y + ey - h * 0.55); c.stroke();
    post(x + ex, y + ey, 11, h + 20);
    c.fillStyle = '#2f6fd6'; c.beginPath(); c.moveTo(x + ex, y + ey - h - 40); c.lineTo(x + ex + 18, y + ey - h - 34); c.lineTo(x + ex, y + ey - h - 27); c.fill(); c.fillStyle = '#5a3a1e'; c.fillRect(x + ex - 1, y + ey - h - 40, 2, 24);
  }
  const m = bHpMax(o); if ((o.hp ?? m) < m) cBar(c, x - 24, y - h - 26, 48, o.hp / m, '#4fb2ff', 5);
}

// ---- food: the army eats what the farm sends; a fed army hits 25% harder, a hungry one just loses the bonus
const FOOD_ITEMS = ['trung', 'mat', 'sua', 'thit', 'banh', 'keo', 'phomai', 'xucxich', 'banhkem', 'pizza', 'socola', 'burger'];
const FOOD_EAT = { kiem: 1, giao: 1, cung: 1, ky: 3, voi: 6, tky: 5, tuong: 10 }, FOOD_BONUS = 1.25, FOOD_BUY = [200, 4000];
const foodVal = k => Math.max(2, Math.round(ITEMS[k].sell / 5));
const foodCap = () => 300 + CT.b.filter(b => b.k === 'kholuong' && !b.ruin).reduce((s, b) => s + 2000 * b.lv, 0);
const foodNeed = () => myUnits().reduce((s, u) => s + (FOOD_EAT[u.k] || 1), 0);
const fed = () => CT.food > 0;
const power = u => (u.rush > 0 ? 1.5 : 1) * (u.team > 0 ? (CT.food > 0 ? FOOD_BONUS : 1) * resAtk() : 1);
const farmFood = () => farmLive() ? FOOD_ITEMS.filter(k => S.wh[k] > 0).map(k => [k, S.wh[k]]) : [];
// take goods out of the farm warehouse, cheapest first; keep = leave factory inputs alone
function shipFood(keep) {
  if (!farmLive()) return 0;
  const cap = foodCap(), need = keep ? neededInputs() : null; let got = 0;
  for (const [k] of farmFood().sort((a, b) => ITEMS[a[0]].sell - ITEMS[b[0]].sell)) {
    const v = foodVal(k), spare = (need && need.has(k) ? 3 : 0) + shipKeep(k);
    while (S.wh[k] > spare && CT.food + v <= cap) { S.wh[k]--; CT.food += v; got += v; }
  }
  if (got) stat('food', got);
  return got;
}
function foodTick(dt) {
  if (!peace()) CT.food = Math.max(0, CT.food - foodNeed() / 60 * dt);
  CT.food = Math.min(CT.food, foodCap());
  CT.foodT = (CT.foodT || 0) - dt;
  if (CT.foodT <= 0) { CT.foodT = 0.5; if (CT.foodAuto !== false) shipFood(true); }
}
function foodHtml() {
  const cap = foodCap(), need = foodNeed(), f = farmFood(), has = f.reduce((s, [k, n]) => s + n * foodVal(k), 0);
  return `<div class="c-stats"><div><b>${nf(CT.food)}/${nf(cap)}</b><small>lương trong kho</small></div><div><b>${nf(need)}</b><small>quân ăn mỗi phút</small></div><div><b>${need && fed() ? Math.floor(CT.food / need) + ' phút' : '—'}</b><small>còn ăn được</small></div></div>
    <p class="c-note ${fed() ? 'good' : 'bad'}">${fed() ? 'Quân đang no: sức đánh +25%' : 'Hết lương: quân mất phần thưởng +25% sức đánh'}</p>
    <h3>Kho nông trại <small>${farmLive() ? `đổi được ${nf(has)} lương` : ''}</small></h3>
    ${farmLive() ? `<div class="c-foods">${f.length ? f.map(([k, n]) => `<span>${ic(ITEMS[k].img)}${n}</span>`).join('') : '<small>Kho nông trại chưa có đồ ăn</small>'}</div>
      <button class="btn g c-wide" id="fdShip" ${has ? '' : 'disabled'}>Chở hết sang thành phố</button>
      <button class="c-switch" id="fdAuto" role="switch" aria-checked="${CT.foodAuto !== false}"><span><b>Tự động chở lương</b><small>Lấy đồ ăn nhà máy không cần tới, đầy kho thì thôi</small></span><i></i></button>`
    : '<p class="c-note">Bạn chưa có nông trại. Vào "Nông trại của tôi" ở menu để bắt đầu nuôi trồng.</p>'}
    <button class="btn b c-wide" id="fdBuy" ${gold() < FOOD_BUY[1] || CT.food >= cap ? 'disabled' : ''}>Mua ${FOOD_BUY[0]} lương ${ic('coin')} ${nf(FOOD_BUY[1])}</button>`;
}
function openFood() { cInfo = { food: true }; $('cbTitle').textContent = 'Lương thực'; $('cbRows').innerHTML = foodHtml() + (CT.b.some(b => b.k === 'kholuong') ? '' : '<p class="c-note">Xây Kho lương (mục Quân sự) để chứa thêm 2.000 lương mỗi cấp.</p>'); openM('mCB'); }
function foodClick(e, inner) {
  if (e.target.closest('#fdShip')) { const n = shipFood(false); toast(n ? `Đã chở sang ${nf(n)} lương` : 'Kho lương đã đầy'); }
  else if (e.target.closest('#fdAuto')) CT.foodAuto = CT.foodAuto === false;
  else if (e.target.closest('#fdBuy')) { if (gold() < FOOD_BUY[1]) return false; addGold(-FOOD_BUY[1]); CT.food = Math.min(foodCap(), CT.food + FOOD_BUY[0]); saveGold(); sfx('coin'); }
  else return false;
  saveCity(); if (!inner) openFood(); return true;
}

// ---- generals' skills; they work around every general, so more generals reach more soldiers
const SKILLS = {
  rush: { name: 'Xung phong', img: 'dashing-away', cd: 45, desc: 'Quân quanh tướng đánh mạnh +50%, chạy nhanh +60% trong 10 giây' },
  rain: { name: 'Mưa tên', img: 'bow-and-arrow', cd: 40, desc: 'Bấm vào bản đồ gần tướng để trút tên xuống giặc' },
  heal: { name: 'Hồi máu', img: 'adhesive-bandage', cd: 60, desc: 'Quân quanh tướng hồi 40% máu' },
};
const RAIN_R = 170, RAIN_FAR = 800; let RAIN = [];
const nearGeneral = () => { const gs = generals(); return myUnits().filter(u => gs.some(g => Math.hypot(u.x - g.x, (u.y - g.y) * 1.4) < LEAD_R)); };
function useSkill(k) {
  if (!generals().length) { toast('Cần có tướng. Xây Phủ tướng quân rồi tuyển tướng.'); return; }
  if ((CT.sk[k] || 0) > 0) { toast(`${SKILLS[k].name} còn chờ ${Math.ceil(CT.sk[k])} giây`); return; }
  if (k === 'rain') {
    if (peace()) { toast('🕊 Đang hòa bình, không thể đánh giặc'); return; }
    cMode = cMode === 'rain' ? 'build' : 'rain'; cSel = null; cDrawer = null; cSideKey = ''; cHud(); return;
  }
  const list = nearGeneral();
  if (k === 'rush') for (const u of list) u.rush = 10;
  else { if (!list.some(u => u.hp < u.max)) { toast('Quân quanh tướng đang đầy máu'); return; } for (const u of list) { u.hp = Math.min(u.max, u.hp + u.max * 0.4); CFX.push({ t: 'img', img: 'sparkles', x: u.x, y: u.y - 30, life: 0.8, s: 34, vy: -30 }); } }
  for (const g of generals()) CFX.push({ t: 'txt', txt: SKILLS[k].name + '!', x: g.x, y: g.y - 90, life: 1.5, c: '#ffd54a' });
  skillUsed(k); toast(`${SKILLS[k].name}: ${list.length} quân`);
}
function skillUsed(k) { CT.sk[k] = SKILLS[k].cd; stat('skill', 1); sfx('up'); cHud(); }
function castRain(x, y) {
  if (!generals().some(g => Math.hypot(g.x - x, g.y - y) < RAIN_FAR)) { toast('Quá xa, hãy bấm gần tướng hơn'); return; }
  RAIN.push({ x, y, n: 5, t: 0 }); cMode = 'build'; cSideKey = ''; skillUsed('rain');
}
function skillTick(dt) {
  for (const k in CT.sk) if (CT.sk[k] > 0) CT.sk[k] = Math.max(0, CT.sk[k] - dt);
  for (const r of RAIN) {
    r.t -= dt; if (r.t > 0) continue;
    r.t = 0.55; r.n--; cSfx('arrow', r.x, r.y); cSfx('arrow', r.x, r.y, true);
    for (let q = 0; q < 14; q++) { const a = rnd(0, 6.28), d = Math.sqrt(Math.random()) * RAIN_R, px = r.x + Math.cos(a) * d, py = r.y + Math.sin(a) * d / 1.4; CFX.push({ t: 'arrow', x: px - 60, y: py - 260, tx: px, ty: py, life: 0.4, dur: 0.4 }); }
    // part flat, part percentage, so it stays useful against the strongest armies; bosses only take the small part
    for (const u of UN) if (u.team < 0 && u.hp > 0 && Math.hypot(u.x - r.x, (u.y - r.y) * 1.4) < RAIN_R) { u.hp -= 25 + u.max * (u.k === 'trum' ? 0.01 : 0.07); u.hurt = 0.2; }
  }
  RAIN = RAIN.filter(r => r.n > 0);
}
function drawWarFx(c) {
  const ring = (x, y, r, col) => { c.strokeStyle = col; c.lineWidth = 3; c.setLineDash([10, 7]); c.beginPath(); c.ellipse(x, y, r, r / 1.4, 0, 0, 7); c.stroke(); c.setLineDash([]); };
  for (const r of RAIN) ring(r.x, r.y, RAIN_R, '#ff7a1f');
  if (cMode === 'rain') { if (cHover) { const [x, y] = isoXY(...cHover); c.fillStyle = '#ff7a1f33'; c.beginPath(); c.ellipse(x, y, RAIN_R, RAIN_R / 1.4, 0, 0, 7); c.fill(); ring(x, y, RAIN_R, '#ff7a1f'); } for (const g of generals()) ring(g.x, g.y, RAIN_FAR, '#ffd54a66'); }
  if (cdrag && cdrag.line) {
    const all = lineTiles(cdrag.a, cdrag.z); let n = 0;
    for (const [i, j] of all) { const [x, y] = isoXY(i, j), ok = fits(cSel, i, j); n += ok; diamond(c, x, y); c.fillStyle = ok ? '#5fe36a88' : '#ff5b4f66'; c.fill(); }
    const [x, y] = isoXY(...cdrag.z); cText(c, `${n} ô · ${nf(n * bCost(cSel))} xu`, x, y - 46, 18, n * bCost(cSel) <= gold() ? '#ffd54a' : '#ff9b8f');
  }
}

// ---- endless challenge, open once all twelve fortresses are yours
const waveM = w => 4 + 0.4 * w, waveN = w => Math.min(70, 12 + 2 * w), wavePay = w => (20000 + 8000 * w) * (w % 5 ? 1 : 3);
const WAVE_KIND = [['đủ loại quân', { kiem: 4, giao: 2, cung: 3, ky: 1 }], ['cung thủ', { cung: 7, kiem: 2 }], ['kỵ binh', { ky: 5, kiem: 3 }], ['giáo binh', { giao: 7, cung: 2 }], ['voi và TRÙM', { voi: 3, giao: 3, cung: 3 }]];
const waveKind = w => WAVE_KIND[(w - 1) % 5];
function endlessStart() {
  if (!allTaken()) { toast('Chiếm đủ 12 thành để mở Thử thách vô tận'); return; }
  if (peace()) { toast('🕊 Tắt Hòa bình trước đã'); return; }
  const th = CT.b.find(b => b.k === 'toathi'); if (th && th.ruin) { toast('Hãy sửa Tòa thị chính trước'); return; }
  Object.assign(CT.end, { on: true, run: false, wave: 1, t: 30 }); UN = UN.filter(u => u.team > 0 || u.rebel == null);
  saveCity(); cSideKey = ''; toast('Đợt 1 sẽ tới sau 30 giây. Hãy đưa quân về giữ nhà!');
}
function endlessStop() { const E1 = CT.end; if (!E1.on) return; E1.on = E1.run = false; UN = UN.filter(u => !u.wave); CT.rebT = 200; saveCity(); cSideKey = ''; }
function endlessFail() {
  const E1 = CT.end; if (!E1.on) return;
  const w = E1.wave; endlessStop();
  toast(`Thử thách kết thúc ở đợt ${w}. Kỷ lục: qua ${E1.best} đợt`);
}
function endlessWave() {
  const E1 = CT.end, w = E1.wave, spots = [[3, 36], [30, 42], [36, 57]], [sx, sy] = isoXY(...spots[Math.floor(Math.random() * 3)]), m = waveM(w);
  let made = 0;
  const add = k => { for (let q = 0; q < 12; q++) { const x = sx + rnd(-140, 140), y = sy + rnd(-70, 70); if (walkable(x, y)) { UN.push(mkUnit(k, -1, x, y, m, { camp: 11, raid: true, wave: true, m })); made++; return; } } };
  for (let q = 0; q < waveN(w); q++) add(pickG(waveKind(w)[1]));
  if (w % 5 === 0) for (let q = 0; q < 1 + Math.floor(w / 20); q++) add('trum');
  E1.run = true; CT.raidOn = { lost: 0 };
  cSfx('horn'); toast(`⚔️ Đợt ${w}: ${made} quân ${waveKind(w)[0]} đang kéo đến!`);
}
function endlessTick(dt) {
  const E1 = CT.end; if (!E1.on || peace()) return;
  if (!E1.run) { E1.t -= dt; if (E1.t <= 0) endlessWave(); return; }
  if (UN.some(u => u.wave && u.hp > 0)) return;
  const w = E1.wave, pay = wavePay(w), rec = w > E1.best;
  addGold(pay); saveGold(); stat('wave', 1); E1.best = Math.max(E1.best, w); E1.wave++; E1.run = false; E1.t = 45; sfx('up'); saveCity(); cSideKey = '';
  toast(`🏆 Qua đợt ${w}! +${nf(pay)} xu${rec ? ' · kỷ lục mới' : ''}`);
}

// ---- quests: one main line that teaches the game, plus three short ones that keep changing
const cnt = f => CT.b.filter(b => alive(b) && f(b)).length;
const forts = () => CT.camps.filter(c => c.dead).length;
const MAINQ = [
  { t: 'Xây 5 nhà sát đường', img: 'house', n: 5, v: () => cnt(b => CB[b.k].cat === 'o' && nearRoad(b)), r: 5000, go: 'build:o' },
  { t: 'Thu 1.000 xu từ nhà cửa', img: 'money-bag', n: 1000, v: () => CT.stat.collect || 0, r: 3000 },
  { t: 'Xây Doanh trại', img: 'crossed-swords', n: 1, v: () => cnt(b => b.k === 'linh'), r: 4000, go: 'build:qs' },
  { t: 'Có 8 lính', img: 'military-helmet', n: 8, v: () => myUnits().length, r: 5000, go: 'army' },
  { t: 'Xây Tháp canh', img: 'shield', n: 1, v: () => cnt(b => b.k === 'thap'), r: 4000, go: 'build:pt' },
  { t: 'Xây 20 ô tường và cổng', img: 'tuong-da', n: 20, v: () => cnt(isWall), r: 12000, go: 'build:pt' },
  { t: 'Chặn 1 đợt giặc không mất nhà', img: 'trophy', n: 1, v: () => CT.stat.clean || 0, r: 20000 },
  { t: 'Đạt 60 dân', img: 'bust-in-silhouette', n: 60, v: cPop, r: 15000, go: 'build:o' },
  { t: 'Chiếm thành đầu tiên', img: 'triangular-flag', n: 1, v: forts, r: 40000, go: 'war' },
  { t: 'Xây trụ giữ thành', img: 'castle', n: 1, v: () => CT.camps.filter(c => c.dead && c.tru).length, r: 15000, go: 'war' },
  { t: 'Chở 200 lương từ nông trại', img: 'sheaf-of-rice', n: 200, v: () => CT.stat.food || 0, r: 15000, go: 'food' },
  { t: 'Đạt 60 điểm hạnh phúc', img: 'fountain', n: 60, v: cJoy, r: 30000, go: 'build:vc' },
  { t: 'Tuyển 1 tướng quân', img: 'crown', n: 1, v: () => generals().length, r: 40000, go: 'build:qs' },
  { t: 'Xây Học viện', img: 'books', n: 1, v: () => cnt(b => b.k === 'hocvien'), r: 30000, go: 'build:tm' },
  { t: 'Nghiên cứu xong 3 bậc', img: 'scroll', n: 3, v: () => CT.res.kt + CT.res.qs + CT.res.pt, r: 60000, go: 'res' },
  { t: 'Giao hàng cho 1 chuyến tàu', img: 'passenger-ship', n: 1, v: () => CT.stat.ship || 0, r: 60000, go: 'build:bien' },
  { t: 'Dùng kỹ năng tướng 3 lần', img: 'dashing-away', n: 3, v: () => CT.stat.skill || 0, r: 30000 },
  { t: 'Chiếm 3 thành', img: 'triangular-flag', n: 3, v: forts, r: 100000, go: 'war' },
  { t: 'Chiếm 6 thành', img: 'triangular-flag', n: 6, v: forts, r: 250000, go: 'war' },
  { t: 'Chiếm 9 thành', img: 'triangular-flag', n: 9, v: forts, r: 500000, go: 'war' },
  { t: 'Thống nhất cả 12 thành', img: 'world-map', n: 12, v: forts, r: 1000000, go: 'war' },
  { t: 'Qua 5 đợt Thử thách vô tận', img: 'skull', n: 5, v: () => CT.end.best, r: 500000, go: 'war' },
  { t: 'Qua 15 đợt Thử thách vô tận', img: 'glowing-star', n: 15, v: () => CT.end.best, r: 2000000, go: 'war' },
];
const SIDEQ = {
  kill:    { t: n => `Hạ ${nf(n)} lính giặc`, img: 'crossed-swords', n: () => 10 + forts() * 8, ok: () => !allTaken() || CT.end.on, go: 'war' },
  collect: { t: n => `Thu ${nf(n)} xu từ nhà cửa`, img: 'money-bag', n: () => Math.max(1000, Math.ceil(cInc() * 240 / 1000) * 1000), ok: () => true },
  build:   { t: n => `Xây ${n} công trình`, img: 'building-construction', n: () => 5, ok: () => true, go: 'build:o' },
  train:   { t: n => `Luyện ${n} lính`, img: 'military-helmet', n: () => 5 + Math.floor(armyCap() / 20), ok: () => myUnits().length + 5 < armyCap() && CT.b.some(b => CB[b.k].trains), go: 'army' },
  eb:      { t: n => `Phá ${n} nhà của giặc`, img: 'fire', n: () => 3, ok: () => !allTaken(), go: 'war' },
  clean:   { t: () => 'Chặn 1 đợt giặc không mất nhà', img: 'shield', n: () => 1, ok: () => !allTaken() || CT.end.on, x: 2 },
  skill:   { t: n => `Dùng kỹ năng tướng ${n} lần`, img: 'crown', n: () => 3, ok: () => generals().length > 0 },
  food:    { t: n => `Chở ${nf(n)} lương từ nông trại`, img: 'sheaf-of-rice', n: () => Math.max(100, foodNeed() * 2), ok: farmLive, go: 'food' },
  ship:    { t: () => 'Giao đủ hàng cho 1 chuyến tàu', img: 'passenger-ship', n: () => 1, ok: () => farmLive() && hasPort(), go: 'port', x: 2 },
};
const mainQ = () => MAINQ[CT.main] || null;
const sideV = q => (CT.stat[q.k] || 0) - q.b;
function newSide(not) {
  const have = new Set(CT.side.map(q => q.k)), pool = Object.keys(SIDEQ).filter(k => !have.has(k) && k !== not && SIDEQ[k].ok());
  if (!pool.length) return null;
  const k = pool[Math.floor(Math.random() * pool.length)];
  return { k, n: SIDEQ[k].n(), b: CT.stat[k] || 0, r: Math.round(Math.max(3000, cInc() * 60) * (SIDEQ[k].x || 1) / 500) * 500 };
}
function questFill() { CT.side = CT.side.filter(q => SIDEQ[q.k]); while (CT.side.length < 3) { const q = newSide(); if (!q) break; CT.side.push(q); } }
const questReady = () => (mainQ() && mainQ().v() >= mainQ().n ? 1 : 0) + CT.side.filter(q => sideV(q) >= q.n).length;
function questClaim(w) {
  let r = 0;
  if (w === 'main') { const q = mainQ(); if (!q || q.v() < q.n) return; r = q.r; CT.main++; }
  else { const q = CT.side[+w]; if (!q || sideV(q) < q.n) return; r = q.r; CT.side.splice(+w, 1); const nq = newSide(q.k); if (nq) CT.side.splice(+w, 0, nq); }
  addGold(r); saveGold(); saveCity(); sfx('coin'); toast(`🏆 Hoàn thành nhiệm vụ! +${nf(r)} xu`);
}
function questSwap(w) { const old = CT.side.splice(+w, 1)[0], q = newSide(old.k); CT.side.splice(+w, 0, q || old); saveCity(); }

// ---- called every step by warUpdate
let qT = 0;
function warPlus(dt) {
  fieldBudget = 3; wallScan(); foodTick(dt); skillTick(dt); fortShots(dt); endlessTick(dt);
  // a raid is over when its last soldier is gone
  if (CT.raidOn && !UN.some(u => u.raid && u.hp > 0)) {
    if (!CT.raidOn.lost) { stat('clean', 1); toast('🛡 Đã chặn đợt giặc, không mất nhà nào!'); }
    CT.raidOn = null;
  }
  // walls and houses mend by themselves once nobody has hit them for ten seconds
  for (const b of CT.b) if (b.hp != null && !b.ruin && !b.fix) { const m = bHpMax(b); if (b.hp < m && (b.hitT == null || b.hitT > cT || cT - b.hitT > 10)) b.hp = Math.min(m, b.hp + m * 0.01 * dt); }
  if ((qT -= dt) <= 0) { qT = 1; questFill(); }
}
