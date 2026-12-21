// ================= Map 2: Đế chế =================
// A side-view battle map: spend the farm's coins to build barracks, an archery range, stables,
// an elephant camp, a gold mine, a watchtower, a forge and walls, recruit troops and march them
// against ten enemy strongholds. Coins are shared with "Nông trại của tôi".
const EMP_KEY = 'nongtrai_deche';
const EMP_OPEN_COST = 20000, ARMY_MAX = 70;
const EW = 2400, EH = 540, LANE0 = 312, LANE1 = 478;
const MYX = 120, MYF = 225, FOX = EW - 120, FOF = EW - 225, HOLD_X = 700;
// troops; vs = damage multiplier against a troop kind, vsB = against buildings
const EU = {
  kiem: { name: 'Kiếm sĩ',   img: 'person-fencing', b: 'linh', blv: 1, cost: 80,  train: 2.5, hp: 110, atk: 12, rng: 30,  cd: 1.0, sp: 42, size: 52, vs: { cung: 1.6 }, desc: 'Lính bộ cơ bản, khắc chế cung thủ' },
  giao: { name: 'Giáo binh', img: 'guard',          b: 'linh', blv: 2, cost: 100, train: 3,   hp: 100, atk: 10, rng: 42,  cd: 1.0, sp: 40, size: 52, vs: { ky: 2.6, voi: 2.6 }, desc: 'Khắc chế kỵ binh và voi chiến' },
  cung: { name: 'Cung thủ',  img: 'ninja',          b: 'cung', blv: 1, cost: 120, train: 3.5, hp: 65,  atk: 10, rng: 190, cd: 1.4, sp: 38, size: 50, ranged: true, vs: { giao: 1.4 }, desc: 'Bắn xa, đứng sau hàng lính bộ' },
  ky:   { name: 'Kỵ binh',   img: 'horse',          b: 'ngua', blv: 1, cost: 260, train: 5,   hp: 230, atk: 18, rng: 32,  cd: 1.0, sp: 82, size: 66, vs: { cung: 2.2 }, desc: 'Chạy nhanh, khắc chế cung thủ' },
  voi:  { name: 'Voi chiến', img: 'elephant',       b: 'voi',  blv: 1, cost: 700, train: 10,  hp: 650, atk: 38, rng: 42,  cd: 2.0, sp: 26, size: 90, vsB: 3, desc: 'Rất trâu, phá thành gấp 3 lần' },
};
// buildings; lv 0 = not built yet, cost[i] = price to reach level i+1
const EB = {
  linh:  { name: 'Nhà lính',    img: 'crossed-swords', cost: [5000, 12000, 30000, 70000, 140000],  desc: l => `Tuyển Kiếm sĩ${l >= 2 ? ', Giáo binh' : ' (cấp 2 mở Giáo binh)'}. Mỗi cấp: lính trâu hơn 20%, luyện nhanh hơn` },
  cung:  { name: 'Nhà cung',    img: 'bow-and-arrow',  cost: [8000, 18000, 40000, 90000, 170000],  desc: () => 'Tuyển Cung thủ. Mỗi cấp: trâu hơn 20%, luyện nhanh hơn' },
  ngua:  { name: 'Chuồng ngựa', img: 'horse',          cost: [20000, 40000, 80000, 160000, 280000], desc: () => 'Tuyển Kỵ binh. Mỗi cấp: trâu hơn 20%, luyện nhanh hơn' },
  voi:   { name: 'Trại voi',    img: 'elephant',       cost: [50000, 90000, 160000, 280000, 450000], desc: () => 'Tuyển Voi chiến. Mỗi cấp: trâu hơn 20%, luyện nhanh hơn' },
  mo:    { name: 'Mỏ vàng',     img: 'pick',           cost: [10000, 20000, 40000, 80000], vals: [3, 6, 10, 16], desc: l => `Đào thêm xu trong lúc đánh trận: ${l ? EB.mo.vals[l - 1] : 0} xu/giây` + (l < 4 ? ` (cấp ${l + 1}: ${EB.mo.vals[l]} xu/giây)` : '') },
  thap:  { name: 'Tháp canh',   img: 'shield',         cost: [15000, 30000, 60000, 120000, 240000], vals: [14, 24, 40, 60, 90], desc: l => `Bắn tên vào giặc đến gần thành: ${l ? EB.thap.vals[l - 1] : 0} sát thương` + (l < 5 ? ` (cấp ${l + 1}: ${EB.thap.vals[l]})` : '') },
  ren:   { name: 'Lò rèn',      img: 'hammer',         cost: [12000, 25000, 50000, 100000, 180000, 300000], desc: l => `Rèn vũ khí: quân ta +${l * 15}% sức đánh` + (l < 6 ? ` (cấp ${l + 1}: +${(l + 1) * 15}%)` : '') },
  tuong: { name: 'Tường thành', img: 'castle',         cost: [10000, 25000, 50000, 100000, 200000], vals: [1500, 2500, 4000, 6500, 9500, 13000], desc: l => `Máu thành: ${nf(EB.tuong.vals[l])}` + (l < 5 ? ` (cấp ${l + 1}: ${nf(EB.tuong.vals[l + 1])})` : '') },
};
// enemy strongholds; m multiplies enemy troop health and damage, wave = big attack every N seconds
const ESTAGE = [
  { name: 'Đồn giặc cỏ',          hp: 1600,  m: 1.15, types: ['kiem', 'cung'],                     cd: 8, grp: [1, 3], reward: 5000,  wave: 90 },
  { name: 'Trại cung thủ',        hp: 2300,  m: 1.3,  types: ['kiem', 'cung'],                     cd: 8, grp: [2, 3], reward: 8000,  wave: 80, tower: 12 },
  { name: 'Làng Đá Xám',          hp: 3100,  m: 1.45, types: ['kiem', 'giao', 'cung'],             cd: 7, grp: [2, 4], reward: 12000, wave: 75, tower: 16 },
  { name: 'Đèo Gió Hú',           hp: 4000,  m: 1.6,  types: ['kiem', 'cung', 'ky'],               cd: 7, grp: [2, 4], reward: 17000, wave: 70, tower: 20 },
  { name: 'Pháo đài Sông Đen',    hp: 5200,  m: 1.8,  types: ['kiem', 'giao', 'cung', 'ky'],       cd: 7, grp: [3, 4], reward: 24000, wave: 65, tower: 24 },
  { name: 'Thành Lửa Đỏ',         hp: 6500,  m: 1.9,  types: ['kiem', 'giao', 'cung', 'ky', 'voi'], cd: 6, grp: [3, 5], reward: 33000, wave: 60, tower: 28 },
  { name: 'Hẻm Núi Sắt',          hp: 8000,  m: 2.05, types: ['kiem', 'giao', 'cung', 'ky', 'voi'], cd: 6, grp: [3, 5], reward: 45000, wave: 55, tower: 34 },
  { name: 'Kinh thành Bóng Đêm',  hp: 10000, m: 1.95, types: ['kiem', 'giao', 'cung', 'ky', 'voi'], cd: 6, grp: [4, 5], reward: 60000, wave: 50, tower: 40 },
  { name: 'Cung điện Băng Giá',   hp: 12500, m: 2.05, types: ['kiem', 'giao', 'cung', 'ky', 'voi'], cd: 5, grp: [4, 6], reward: 80000, wave: 50, tower: 46 },
  { name: 'Hoàng thành Đế Vương', hp: 15000, m: 2.15, types: ['kiem', 'giao', 'cung', 'ky', 'voi'], cd: 5, grp: [4, 6], reward: 110000, wave: 45, tower: 54 },
];

// ---- progress (buildings and cleared strongholds) and the shared coin purse
let EP = { open: false, stage: 0, b: {} };
try { const p = JSON.parse(localStorage.getItem(EMP_KEY) || 'null'); if (p && typeof p.stage === 'number') EP = Object.assign(EP, p); } catch (e) {}
const saveEP = () => { try { localStorage.setItem(EMP_KEY, JSON.stringify(EP)); } catch (e) {} };
const ebl = k => EP.b[k] || 0;
const farmLive = () => S && S.mode === 'free';
const gold = () => farmLive() ? S.coins : purse;
function addGold(n) { if (farmLive()) S.coins += n; else purse += n; }
function saveGold() { if (farmLive()) saveFree(); else writePurse(); }
const empCanOpen = () => { const d = map1Data(); return (save.stars[LEVELS.length - 1] || 0) > 0 || !!(d && d.flv >= FLV_COST.length); };
const mineInc = () => ebl('mo') ? EB.mo.vals[ebl('mo') - 1] : 0;
const trainTime = k => EU[k].train * (1 - 0.15 * (ebl(EU[k].b) - 1));
const canRecruit = k => ebl(EU[k].b) >= EU[k].blv;

// ---- battle state
let E = null;
function newBattle(i, retake) {
  const st = ESTAGE[i], my = EB.tuong.vals[ebl('tuong')];
  E = { cur: i, retake: retake || 0, waveT: st.wave, t: 0, myHp: my, myMax: my, foeHp: st.hp, foeMax: st.hp, units: [], fx: [], q: { linh: [], cung: [], ngua: [], voi: [] },
    stance: 'def', foeCd: 6, incT: 0, towT: 0, ftowT: 0, panic: 0, paused: true, done: false, earned: 0, kills: 0, autoT: 0, saveT: 3, follow: false, endT: 0 };
  ecx = 0;
}
function spawnUnit(k, team) {
  const u = EU[k], m = team > 0 ? 1 + 0.2 * (ebl(u.b) - 1) : ESTAGE[E.cur].m;
  const atkM = team > 0 ? 1 + 0.15 * ebl('ren') : ESTAGE[E.cur].m;
  const hp = Math.round(u.hp * m);
  E.units.push({ k, team, x: team > 0 ? MYF + 10 : FOF - 10, y: rnd(LANE0, LANE1), hp, max: hp, atk: u.atk * atkM, cdT: rnd(0, 0.5), hurt: 0, seed: rnd(0, 6), moving: true });
}
function recruit(k) {
  if (!E || E.done) return;
  const u = EU[k];
  if (!canRecruit(k)) { toast(u.blv > 1 && ebl(u.b) ? `${EB[u.b].name} cần lên cấp ${u.blv}` : `Hãy xây ${EB[u.b].name} trước`); return; }
  const q = E.q[u.b];
  if (q.length >= 10) { toast(`${EB[u.b].name} đang luyện tối đa 10 lính`); return; }
  if (E.units.filter(o => o.team > 0).length + Object.values(E.q).reduce((s, x) => s + x.length, 0) >= ARMY_MAX) { toast(`Quân ta tối đa ${ARMY_MAX} người`); return; }
  if (gold() < u.cost) { toast(`Cần ${nf(u.cost)} xu`); return; }
  addGold(-u.cost); q.push({ k, t: trainTime(k) }); sfx('pop'); eSideKey = '';
}
function upgradeB(k) {
  const l = ebl(k), c = EB[k].cost[l];
  if (c == null) return;
  if (gold() < c) { toast(`Cần ${nf(c)} xu`); return; }
  addGold(-c); EP.b[k] = l + 1; saveEP(); saveGold(); sfx('up');
  if (k === 'tuong' && E) { const nv = EB.tuong.vals[l + 1]; E.myHp += nv - E.myMax; E.myMax = nv; }
  toast(l ? `${EB[k].name} lên cấp ${l + 1}!` : `Đã xây ${EB[k].name}!`);
  E && E.fx.push({ t: 'img', img: 'sparkles', x: bPos(k)[0], y: bPos(k)[1], life: 1.2, s: 100 });
  renderEBld(); eSideKey = '';
}

// ---- update
const pickT = types => { let k = types[Math.floor(Math.random() * types.length)]; if (k === 'voi' && Math.random() < 0.65) k = 'kiem'; return k; };
function attack(u, dt, tgt, isB) {
  u.moving = false; u.cdT -= dt;
  if (u.cdT > 0) return;
  const d = EU[u.k]; u.cdT = d.cd;
  if (d.ranged || u.k === 'voi') u.lunge = 0.2;
  const sx = u.x, sy = u.y - d.size * 0.3;
  if (isB) {
    const dmg = u.atk * (d.vsB || 1) * rnd(0.9, 1.1);
    if (u.team > 0) E.foeHp -= dmg; else E.myHp -= dmg;
    const bx = u.team > 0 ? FOF - 30 : MYF + 30;
    if (d.ranged) E.fx.push({ t: 'arrow', x: sx, y: sy, tx: bx, ty: u.y - 60, life: 0.35, dur: 0.35 });
    E.fx.push({ t: 'txt', txt: '-' + Math.round(dmg), x: bx + rnd(-20, 20), y: 250 + rnd(-20, 20), life: 0.8, c: u.team > 0 ? '#ffd54a' : '#ff6b5e' });
    if (Math.random() < 0.25) sfx('thud');
    return;
  }
  const dmg = u.atk * ((d.vs && d.vs[tgt.k]) || 1) * rnd(0.9, 1.1);
  tgt.hp -= dmg; tgt.hurt = 0.18;
  if (d.ranged) E.fx.push({ t: 'arrow', x: sx, y: sy, tx: tgt.x, ty: tgt.y - EU[tgt.k].size * 0.3, life: 0.3, dur: 0.3 });
  else E.fx.push({ t: 'img', img: 'collision', x: (u.x + tgt.x) / 2, y: tgt.y - 20, life: 0.22, s: 30 });
}
function stepUnit(u, dt) {
  const d = EU[u.k], dir = u.team;
  u.hurt = Math.max(0, u.hurt - dt); u.lunge = Math.max(0, (u.lunge || 0) - dt);
  let best = null, bd = 1e9;
  for (const o of E.units) {
    if (o.team === u.team || o.hp <= 0) continue;
    const dd = Math.abs(o.x - u.x) + Math.abs(o.y - u.y) * 0.35;
    if (dd < bd) { bd = dd; best = o; }
  }
  const sight = Math.max(d.rng + 50, 180);
  const toB = dir > 0 ? FOF - u.x : u.x - MYF;
  const hold = dir > 0 && E.stance === 'def';
  const reach = d.rng + EU[best ? best.k : 'kiem'].size * 0.25;
  if (best && bd <= reach) return attack(u, dt, best);
  if (toB <= d.rng && (!best || bd > sight)) return attack(u, dt, null, true);
  u.moving = true;
  const sp = d.sp;
  if (best && bd <= sight && !(hold && best.x > HOLD_X + 260)) {
    // close in on the enemy; archers keep their distance
    const tx = best.x - dir * (d.ranged ? d.rng * 0.85 : d.rng * 0.7), ty = best.y + (u.seed - 3) * 3;
    const dx = tx - u.x, dy = ty - u.y, l = Math.hypot(dx, dy);
    if (l > 2) { u.x += dx / l * sp * dt; u.y += dy / l * sp * dt * 0.7; } else u.moving = false;
    u.y = Math.max(LANE0, Math.min(LANE1, u.y));
    return;
  }
  if (hold) {
    const spot = HOLD_X - (d.ranged ? 90 : 0) - (u.k === 'voi' ? 40 : 0);
    if (u.x < spot - 2) u.x += sp * dt; else if (u.x > spot + 30) u.x -= sp * dt; else u.moving = false;
    return;
  }
  u.x += dir * sp * dt;
}
function towerShot(fromX, fromY, team, dmg) {
  let best = null, bd = 330;
  for (const o of E.units) {
    if (o.team === team || o.hp <= 0) continue;
    const dd = team > 0 ? o.x - MYF : FOF - o.x;
    if (dd < bd) { bd = dd; best = o; }
  }
  if (!best) return false;
  best.hp -= dmg; best.hurt = 0.18;
  E.fx.push({ t: 'arrow', x: fromX, y: fromY, tx: best.x, ty: best.y - 20, life: 0.35, dur: 0.35 });
  return true;
}
function eUpdate(dt) {
  E.t += dt;
  E.incT += dt;
  if (E.incT >= 1) { E.incT -= 1; const inc = mineInc(); if (inc) { addGold(inc); E.earned += inc; } }
  for (const bk in E.q) {
    const q = E.q[bk]; if (!q.length) continue;
    q[0].t -= dt;
    if (q[0].t <= 0) { spawnUnit(q.shift().k, 1); eSideKey = ''; }
  }
  const st = ESTAGE[E.cur];
  E.foeCd -= dt;
  if (E.foeCd <= 0) {
    E.foeCd = st.cd * Math.max(0.55, 1 - E.t / 500);
    const n = st.grp[0] + Math.floor(Math.random() * (st.grp[1] - st.grp[0] + 1));
    for (let i = 0; i < n; i++) spawnUnit(pickT(st.types), -1);
  }
  // every so often the enemy launches a big assault
  E.waveT -= dt;
  if (E.waveT <= 0) {
    E.waveT = st.wave;
    const n = 4 + E.cur + Math.floor(E.t / 120);
    for (let i = 0; i < n; i++) spawnUnit(pickT(st.types), -1);
    for (const u of E.units) if (u.team < 0 && u.x > FOF - 20) u.x -= rnd(0, 60);
    toast(`⚔️ Giặc mở đợt tấn công lớn: ${n} quân!`);
  }
  // the enemy throws in its reserves when its fort is badly hurt
  const fr = E.foeHp / E.foeMax;
  if ((E.panic === 0 && fr < 0.5) || (E.panic === 1 && fr < 0.25)) {
    E.panic++;
    for (let i = 0; i < 3 + E.cur; i++) spawnUnit(pickT(st.types), -1);
    toast('Quân giặc tung lực lượng dự bị ra giữ thành!');
  }
  for (const u of E.units) if (u.hp > 0) stepUnit(u, dt);
  if (ebl('thap')) { E.towT -= dt; if (E.towT <= 0 && towerShot(MYF + 10, 210, 1, EB.thap.vals[ebl('thap') - 1])) E.towT = 1.2; }
  if (st.tower) { E.ftowT -= dt; if (E.ftowT <= 0 && towerShot(FOF - 10, 210, -1, st.tower)) E.ftowT = 1.4; }
  for (let i = E.units.length - 1; i >= 0; i--) {
    const u = E.units[i];
    if (u.hp > 0) continue;
    E.units.splice(i, 1);
    E.fx.push({ t: 'img', img: 'skull', x: u.x, y: u.y - 20, life: 0.7, s: 34, vy: -30 });
    if (u.team < 0) {
      const b = Math.round(EU[u.k].cost * 0.3); addGold(b); E.earned += b; E.kills++;
      E.fx.push({ t: 'txt', txt: '+' + b, x: u.x, y: u.y - 46, life: 0.9, c: '#ffd54a' });
    }
  }
  for (let i = E.fx.length - 1; i >= 0; i--) { const f = E.fx[i]; f.life -= dt; if (f.t === 'txt') f.y -= 30 * dt; if (f.vy) f.y += f.vy * dt; if (f.life <= 0) E.fx.splice(i, 1); }
  if (E.foeHp <= 0) return endBattle(true);
  if (E.myHp <= 0) return endBattle(false);
  autoEmpire(dt);
  E.saveT -= dt; if (E.saveT <= 0) { E.saveT = 3; saveGold(); }
}
function endBattle(won) {
  E.done = true; E.foeHp = Math.max(0, E.foeHp); E.myHp = Math.max(0, E.myHp);
  const st = ESTAGE[E.cur], first = E.cur >= EP.stage && !E.retake;
  let rw = 0, extra = '';
  if (won) {
    rw = Math.round(st.reward * (first ? 1 : 0.35)); addGold(rw);
    const before = EP.stage;
    if (!E.retake) EP.stage = Math.max(EP.stage, Math.min(ESTAGE.length, E.cur + 1));
    if (typeof MAPS !== 'undefined') for (const m in MAPS) if (before < MAPS[m].need && EP.stage >= MAPS[m].need) { thrOf(m).t = MAPS[m].every; extra += ` 🎉 Đã mở Map ${m}: ${MAPS[m].name}! Về menu để vào, và nhớ gửi quân đồn trú.`; }
    if (E.retake && typeof MAPS !== 'undefined') { EP.lost[E.retake] = false; EP.gar[E.retake] = {}; thrOf(E.retake).t = MAPS[E.retake].every; extra += ' Hãy gửi quân đồn trú ngay, giặc sẽ quay lại sau 5 phút.'; }
    saveEP(); sfx('up');
  }
  saveGold();
  const last = E.cur >= ESTAGE.length - 1;
  eMsg(won ? (E.retake ? `Đã lấy lại ${MAPS[E.retake].name}!` : last ? 'Bạn đã thống nhất thiên hạ!' : `Chiếm được ${st.name}!`) : 'Thành của bạn đã bị phá!',
    won ? `Thưởng ${nf(rw)} xu${first ? '' : ' (đánh lại được 35% thưởng)'}. Trong trận bạn hạ ${E.kills} lính giặc và thu thêm ${nf(E.earned)} xu.${extra}`
      : `Bạn hạ được ${E.kills} lính giặc. Hãy nâng Tường thành, Tháp canh, Lò rèn hoặc tuyển thêm quân rồi đánh lại.`,
    [['Về menu', 's', showMenu], ['Chọn trận', 's', openStages], won && !last && !E.retake ? ['Trận tiếp', 'g', () => startBattle(E.cur + 1)] : ['Đánh lại', 'g', () => startBattle(E.cur, won ? 0 : E.retake)]]);
  if (AUTO.on && won && !last && !E.retake && !extra) E.endT = 4; // auto play moves on to the next stronghold
}
// auto play: recruit a balanced army while keeping a coin reserve, attack once it is strong
function autoEmpire(dt) {
  if (!AUTO.on) return;
  E.autoT -= dt; if (E.autoT > 0) return;
  E.autoT = 0.8;
  const mine = E.units.filter(u => u.team > 0), foes = E.units.filter(u => u.team < 0);
  const want = { kiem: 3, giao: foes.some(u => u.k === 'ky' || u.k === 'voi') ? 2 : 1, cung: 3, ky: 2, voi: 1 };
  const reserve = 5000;
  const queued = k => E.q[EU[k].b].filter(x => x.k === k).length;
  const opts = Object.keys(EU).filter(k => canRecruit(k) && E.q[EU[k].b].length < 3 && gold() - EU[k].cost >= reserve);
  if (opts.length && mine.length < ARMY_MAX) {
    opts.sort((a, b) => (mine.filter(u => u.k === a).length + queued(a)) / want[a] - (mine.filter(u => u.k === b).length + queued(b)) / want[b]);
    recruit(opts[0]);
  }
  const power = l => l.reduce((s, u) => s + u.hp * EU[u.k].atk, 0);
  const strong = mine.length >= 8 && power(mine) > power(foes) * 1.4;
  setStance(strong || (E.stance === 'atk' && mine.length >= 4) ? 'atk' : 'def', true);
}
function setStance(s, quiet) {
  if (!E || E.stance === s) return;
  E.stance = s; eSideKey = '';
  if (!quiet) toast(s === 'atk' ? 'Toàn quân tiến lên đánh thành giặc!' : 'Quân ta lui về giữ thành.');
}

// ---- drawing
const ecv = $('ecv'), ectx = ecv.getContext('2d');
let ESC = 1, EVW = 960, ecx = 0;
function efit() {
  const st = $('eStage'), cw = st.clientWidth, ch = st.clientHeight;
  if (!cw || !ch) return;
  ecv.width = Math.round(cw * dpr); ecv.height = Math.round(ch * dpr);
  ESC = Math.max(ch / EH, cw / EW); EVW = cw / ESC;
  ecx = Math.max(0, Math.min(ecx, EW - EVW));
}
new ResizeObserver(efit).observe($('eStage'));
const eCam = v => { ecx = Math.max(0, Math.min(v, EW - EVW)); };
function eSpr(n, x, y, s, flip) { spr(n, x, y, s, flip, ectx); }
function eLabel(t, x, y, size = 15, color = '#3b2412') {
  const c = ectx; c.font = `700 ${size}px "Baloo 2",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = color === '#fff6df' ? '#3b2412' : '#fff6df'; c.strokeText(t, x, y); c.fillStyle = color; c.fillText(t, x, y);
}
function eBar(x, y, w, p, col, h = 7) { const c = ectx; c.fillStyle = '#0007'; rr(x, y, w, h, h / 2, c); c.fill(); c.fillStyle = col; rr(x + 1, y + 1, (w - 2) * Math.max(0, Math.min(1, p)), h - 2, h / 2 - 1, c); c.fill(); }
const B_POS = { linh: [330, 232], cung: [440, 222], ngua: [550, 232], voi: [660, 222], mo: [770, 232], ren: [880, 222] };
const bPos = k => B_POS[k] || (k === 'thap' ? [MYF + 15, 215] : [MYX, 240]);
let EBG = null;
function eBackground() {
  if (EBG && EBG.ok === (imgsLeft === 0)) return EBG;
  const R = 1.5, c = document.createElement('canvas'); c.width = EW * R; c.height = EH * R; c.ok = imgsLeft === 0;
  const g = c.getContext('2d'); g.scale(R, R);
  let gr = g.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, '#8fd3f4'); gr.addColorStop(1, '#d9f1ff');
  g.fillStyle = gr; g.fillRect(0, 0, EW, 200);
  // far hills
  g.fillStyle = '#9ccf7a';
  g.beginPath(); g.moveTo(0, 200); for (let x = 0; x <= EW; x += 40) g.lineTo(x, 175 - Math.sin(x / 210) * 28 - Math.sin(x / 77) * 8); g.lineTo(EW, 200); g.fill();
  gr = g.createLinearGradient(0, 190, 0, EH); gr.addColorStop(0, '#6db544'); gr.addColorStop(1, '#4f8f2c');
  g.fillStyle = gr; g.fillRect(0, 190, EW, EH - 190);
  // the battle road
  g.fillStyle = '#c9a36a'; g.beginPath(); g.moveTo(0, 290); g.bezierCurveTo(EW * 0.3, 280, EW * 0.7, 300, EW, 290); g.lineTo(EW, 500); g.bezierCurveTo(EW * 0.7, 510, EW * 0.3, 492, 0, 500); g.fill();
  g.fillStyle = '#b48d55'; for (let i = 0; i < 260; i++) { g.globalAlpha = 0.35; g.beginPath(); g.ellipse(Math.random() * EW, 300 + Math.random() * 190, 3 + Math.random() * 6, 2, 0, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  for (let x = 40; x < EW; x += 120 + Math.random() * 90) { const s = 40 + Math.random() * 30; spr(Math.random() < 0.5 ? 'evergreen-tree' : 'deciduous-tree', x, 185 - s * 0.2, s, false, g); }
  for (let i = 0; i < 26; i++) spr(Math.random() < 0.5 ? 'rock' : 'shamrock', rnd(1000, EW - 300), Math.random() < 0.5 ? rnd(262, 284) : rnd(505, 530), rnd(18, 28), false, g);
  EBG = c; return c;
}
function drawFort(x, team, hp, max, lvWall) {
  const c = ectx;
  if (team > 0 && lvWall) { c.fillStyle = '#9a8f80'; rr(x - 100, 300, 200, 30 + lvWall * 4, 6, c); c.fill(); c.fillStyle = '#b9ae9e'; for (let i = 0; i < 8; i++) { rr(x - 98 + i * 25, 292, 18, 12, 3, c); c.fill(); } }
  eSpr(team > 0 ? 'castle' : 'japanese-castle', x, 230, 210, team > 0);
  // banner
  const fx = x + (team > 0 ? 40 : -40);
  c.fillStyle = '#5a3a1e'; c.fillRect(fx, 92, 4, 52);
  c.fillStyle = team > 0 ? '#2f6fd6' : '#c8372d'; c.beginPath(); c.moveTo(fx + 4, 94); c.lineTo(fx + 4 + 34 * team, 104); c.lineTo(fx + 4, 116); c.fill();
  eBar(x - 80, 108, 160, hp / max, team > 0 ? '#4fb2ff' : '#ff5b4f', 12);
  eLabel(`${nf(Math.max(0, hp))}/${nf(max)}`, x, 114, 13, '#fff6df');
  if (hp / max < 0.5) eSpr('fire', x + 30 * Math.sin(E.t * 2), 200, 40 + 6 * Math.sin(E.t * 7));
}
function drawUnit(u) {
  const d = EU[u.k], s = d.size, c = ectx;
  const ph = E.t * 9 + u.seed, bob = u.moving ? Math.abs(Math.sin(ph)) * 4 : 0;
  shadow(u.x, u.y + s * 0.42, s * 0.36, s * 0.1, 0.28, c);
  c.fillStyle = u.team > 0 ? '#2f6fd6aa' : '#c8372daa'; c.beginPath(); c.ellipse(u.x, u.y + s * 0.42, s * 0.3, s * 0.08, 0, 0, 7); c.fill();
  if (u.hurt > 0) c.globalAlpha = 0.6;
  const lx = u.lunge > 0 ? u.team * 6 : 0;
  // emoji troops face left; ours march right
  eSpr(d.img, u.x + lx, u.y - bob, s, u.team > 0);
  if (d.ranged) eSpr('bow-and-arrow', u.x + u.team * s * 0.32, u.y - bob + 4, s * 0.48, u.team < 0);
  if (u.k === 'giao') { c.strokeStyle = '#6b4423'; c.lineWidth = 3; c.beginPath(); c.moveTo(u.x - u.team * 10, u.y + 14 - bob); c.lineTo(u.x + u.team * 30, u.y - 30 - bob); c.stroke(); c.fillStyle = '#cfd6dd'; c.beginPath(); c.moveTo(u.x + u.team * 30, u.y - 40 - bob); c.lineTo(u.x + u.team * 34, u.y - 26 - bob); c.lineTo(u.x + u.team * 25, u.y - 28 - bob); c.fill(); }
  if (u.k === 'ky' || u.k === 'voi') eSpr(u.team > 0 ? 'military-helmet' : 'skull', u.x - u.team * 4, u.y - s * 0.48 - bob, s * 0.3);
  c.globalAlpha = 1;
  // small team pennant
  const px = u.x - u.team * s * 0.3, py = u.y - s * 0.55 - bob;
  c.fillStyle = '#5a3a1e'; c.fillRect(px - 1, py, 2, 16);
  c.fillStyle = u.team > 0 ? '#2f6fd6' : '#c8372d'; c.beginPath(); c.moveTo(px, py); c.lineTo(px + u.team * 12, py + 4); c.lineTo(px, py + 8); c.fill();
  if (u.hp < u.max) eBar(u.x - s * 0.3, u.y - s * 0.62 - bob, s * 0.6, u.hp / u.max, u.team > 0 ? '#4fb2ff' : '#ff5b4f', 6);
}
function eDraw() {
  const c = ectx, cw = ecv.width / dpr, ch = ecv.height / dpr;
  if (E.follow) {
    const mine = E.units.filter(u => u.team > 0);
    const front = mine.length ? Math.max(...mine.map(u => u.x)) : HOLD_X;
    eCam(ecx + (front - EVW * 0.6 - ecx) * 0.05);
  }
  c.setTransform(dpr * ESC, 0, 0, dpr * ESC, 0, 0);
  c.fillStyle = '#4f8f2c'; c.fillRect(0, 0, cw / ESC, ch / ESC);
  c.save(); c.translate(-ecx, (ch / ESC - EH) / 2);
  c.drawImage(eBackground(), 0, 0, EW, EH);
  // buildings behind the road
  for (const k of Object.keys(B_POS)) {
    const [x, y] = B_POS[k], l = ebl(k);
    if (!l) { c.globalAlpha = 0.35; eSpr('construction', x, y, 50); c.globalAlpha = 1; eLabel(EB[k].name, x, y + 36, 12, '#fff6df'); continue; }
    c.fillStyle = '#8a5a2e'; rr(x - 44, y - 34, 88, 74, 10, c); c.fill(); c.fillStyle = '#c99a5b'; rr(x - 40, y - 30, 80, 66, 8, c); c.fill();
    c.fillStyle = '#6b4423'; c.beginPath(); c.moveTo(x - 50, y - 30); c.lineTo(x, y - 56); c.lineTo(x + 50, y - 30); c.fill();
    eSpr(EB[k].img, x, y + 2, 52);
    eLabel(`${EB[k].name} ${'★'.repeat(l)}`, x, y + 48, 12, '#fff6df');
    const q = E.q[k];
    if (q && q.length) { eBar(x - 34, y - 46, 68, 1 - q[0].t / trainTime(q[0].k), '#ffd54a'); eLabel(`${q.length}`, x + 42, y - 44, 12, '#fff6df'); }
    if (k === 'mo' && !E.paused && !E.done) eSpr('coin', x + 26, y - 20 - (E.t * 30 % 20), 18);
  }
  drawFort(MYX, 1, E.myHp, E.myMax, ebl('tuong'));
  drawFort(FOX, -1, E.foeHp, E.foeMax, 0);
  if (ebl('thap')) { c.fillStyle = '#8f8678'; rr(MYF, 200, 34, 110, 4, c); c.fill(); c.fillStyle = '#b3aa9b'; for (let i = 0; i < 3; i++) { rr(MYF - 3 + i * 14, 190, 10, 14, 2, c); c.fill(); } eSpr('shield', MYF + 17, 250, 30); }
  if (ESTAGE[E.cur].tower) { c.fillStyle = '#6e5f55'; rr(FOF - 34, 200, 34, 110, 4, c); c.fill(); c.fillStyle = '#8c7b6f'; for (let i = 0; i < 3; i++) { rr(FOF - 37 + i * 14, 190, 10, 14, 2, c); c.fill(); } eSpr('skull', FOF - 17, 250, 26); }
  // hold line marker
  if (E.stance === 'def') { c.strokeStyle = '#2f6fd688'; c.setLineDash([8, 8]); c.lineWidth = 3; c.beginPath(); c.moveTo(HOLD_X + 30, 300); c.lineTo(HOLD_X + 30, 495); c.stroke(); c.setLineDash([]); }
  for (const u of E.units.slice().sort((a, b) => a.y - b.y)) drawUnit(u);
  for (const f of E.fx) {
    if (f.t === 'arrow') {
      const p = 1 - f.life / f.dur, x = f.x + (f.tx - f.x) * p, y = f.y + (f.ty - f.y) * p - Math.sin(p * Math.PI) * 30;
      const a = Math.atan2(f.ty - f.y - Math.cos(p * Math.PI) * 30 * Math.PI / 2 * 0.3, f.tx - f.x);
      c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = '#4a2f15'; c.lineWidth = 2; c.beginPath(); c.moveTo(-12, 0); c.lineTo(8, 0); c.stroke();
      c.fillStyle = '#ddd'; c.beginPath(); c.moveTo(12, 0); c.lineTo(6, -3); c.lineTo(6, 3); c.fill(); c.restore();
    } else if (f.t === 'txt') { c.globalAlpha = Math.min(1, f.life * 2); eLabel(f.txt, f.x, f.y, 14, f.c); c.globalAlpha = 1; }
    else { c.globalAlpha = Math.min(1, f.life * 3); eSpr(f.img, f.x, f.y, f.s); c.globalAlpha = 1; }
  }
  c.restore();
  // minimap
  const mw = Math.min(320, cw / ESC - 120), mx = (cw / ESC - mw) / 2, my = 8, k = mw / EW;
  c.fillStyle = '#3b2412cc'; rr(mx - 4, my - 4, mw + 8, 22, 8, c); c.fill();
  c.fillStyle = '#6db544'; c.fillRect(mx, my, mw, 14);
  for (const u of E.units) { c.fillStyle = u.team > 0 ? '#2f6fd6' : '#c8372d'; c.fillRect(mx + u.x * k - 1.5, my + 3 + (u.y - LANE0) / (LANE1 - LANE0) * 8, 3, 3); }
  c.strokeStyle = '#fff6df'; c.lineWidth = 2; c.strokeRect(mx + ecx * k, my - 1, EVW * k, 16);
  eMini = { x: mx, y: my, w: mw, k };
}
let eMini = null;

// ---- side panel and HUD
let eSideKey = '', eHudT = 0;
function eHud() {
  const st = ESTAGE[E.cur], mine = E.units.filter(u => u.team > 0).length, foes = E.units.length - mine;
  $('eMoney').innerHTML = `${ic('coin')} ${nf(gold())}`;
  $('eStageP').innerHTML = E.retake ? `${ic('fire')} Chiếm lại ${MAPS[E.retake].name}` : `${ic('crossed-swords')} Trận ${E.cur + 1}: ${st.name}`;
  $('eArmy').innerHTML = `<span style="color:#2f6fd6">🛡 ${mine}</span> · <span style="color:#c8372d">${foes} ⚔</span>`;
  $('eInc').innerHTML = `${ic('pick')} +${mineInc()}/giây`;
  $('eTime').innerHTML = `⏱ ${fmt(E.t)}`;
  const key = [Math.floor(gold() / 10), E.stance, ...Object.values(E.q).map(q => q.length), JSON.stringify(EP.b)].join();
  if (key === eSideKey) return;
  eSideKey = key;
  const recs = Object.keys(EU).map(k => {
    const u = EU[k], ok = canRecruit(k), q = E.q[u.b].filter(x => x.k === k).length;
    return `<button class="btn ${ok ? 'g' : ''}" data-rec="${k}" ${ok && gold() < u.cost ? 'disabled' : ''} title="${u.desc}">${ic(u.img)} ${u.name} <span class="p">${ok ? nf(u.cost) + (q ? ' ·' + q : '') : '🔒'}</span></button>`;
  }).join('');
  $('eSide').innerHTML = `<h3>Tuyển quân</h3>${recs}<h3>Ra lệnh</h3>
    <button class="btn ${E.stance === 'atk' ? '' : 's'}" data-st="atk" aria-pressed="${E.stance === 'atk'}">⚔️ Tấn công</button>
    <button class="btn ${E.stance === 'def' ? 'g' : 's'}" data-st="def" aria-pressed="${E.stance === 'def'}">🛡️ Phòng thủ</button>
    <h3>Đế chế</h3><button class="btn" data-eo="gar">${ic('shield')} Đồn trú</button><button class="btn" data-eo="bld">${ic('construction')} Xây dựng</button><button class="btn s" data-eo="stage">${ic('world-map')} Chọn trận</button>`;
}
$('eSide').addEventListener('click', e => {
  const r = e.target.closest('[data-rec]'); if (r) { recruit(r.dataset.rec); eHud(); return; }
  const s = e.target.closest('[data-st]'); if (s) { setStance(s.dataset.st); eHud(); return; }
  const o = e.target.closest('[data-eo]'); if (o) { if (o.dataset.eo === 'bld') { renderEBld(); openM('mEBld'); } else if (o.dataset.eo === 'gar') openGar(); else openStages(); }
});
function renderEBld() {
  $('eBldRows').innerHTML = `<p style="margin:0 0 4px">Xu dùng chung với Nông trại của tôi. Đang có <b>${nf(gold())} xu</b>.</p>` + Object.keys(EB).map(k => {
    const b = EB[k], l = ebl(k), c = b.cost[l];
    const right = c == null ? '<span class="goal ok">Tối đa</span>' : `<button class="btn g" data-eb="${k}" ${gold() < c ? 'disabled' : ''}>${l ? 'Lên cấp ' + (l + 1) : 'Xây'} · ${nf(c)}</button>`;
    return `<div class="row"><img class="ic" src="img/${b.img}.png" alt=""><span class="nm">${b.name}${l ? ' · cấp ' + l : ''}<br><small>${b.desc(l)}</small></span>${right}</div>`;
  }).join('');
}
$('eBldRows').addEventListener('click', e => { const b = e.target.closest('[data-eb]'); if (b) upgradeB(b.dataset.eb); });
function openStages() {
  closeM('mEMsg');
  $('eStageRows').innerHTML = ESTAGE.map((st, i) => {
    const lock = i > EP.stage, done = i < EP.stage;
    return `<div class="row"><span class="nm">${done ? '✅' : lock ? '🔒' : '⚔️'} Trận ${i + 1}: ${st.name}<br><small>Thành ${nf(st.hp)} máu · giặc có ${st.types.map(k => EU[k].name).join(', ')}${st.tower ? ' · có tháp canh' : ''} · thưởng ${nf(done ? Math.round(st.reward * 0.35) : st.reward)} xu</small></span>
      <button class="btn g" data-sg="${i}" ${lock ? 'disabled' : ''}>Đánh</button></div>`;
  }).join('');
  openM('mEStage');
}
$('eStageRows').addEventListener('click', e => {
  const b = e.target.closest('[data-sg]'); if (!b || b.disabled) return;
  closeM('mEStage');
  if (E && !E.done && E.t > 5) {
    eMsg('Bỏ trận đang đánh?', 'Quân đang có trên chiến trường và lính đang luyện sẽ mất (không hoàn tiền).',
      [['Ở lại', 's', () => {}], ['Đổi trận', 'g', () => startBattle(+b.dataset.sg)]]);
    return;
  }
  startBattle(+b.dataset.sg);
});
function eMsg(title, text, btns) {
  $('emTitle').textContent = title; $('emText').textContent = text;
  const acts = $('emActs'); acts.innerHTML = '';
  for (const [t, cls, fn] of btns) { const b = document.createElement('button'); b.className = 'btn ' + cls; b.textContent = t; b.onclick = () => { closeM('mEMsg'); fn(); }; acts.appendChild(b); }
  openM('mEMsg');
}

// ---- screens
function startBattle(i, retake) {
  newBattle(Math.max(0, Math.min(i, EP.stage, ESTAGE.length - 1)), retake);
  eSideKey = ''; eHud();
  const st = ESTAGE[E.cur];
  if (AUTO.on && document.hidden) { E.paused = false; return; }
  eMsg(retake ? `Đánh chiếm lại ${MAPS[retake].name}` : `Trận ${E.cur + 1}: ${st.name}`, `Phá thành giặc (${nf(st.hp)} máu) trước khi giặc phá thành bạn. Giặc có: ${st.types.map(k => EU[k].name).join(', ')}${st.tower ? ', và một tháp canh bắn tên' : ''}. Tuyển quân ở cột bên phải, để "Phòng thủ" cho quân gom lại rồi bấm "Tấn công" khi đủ mạnh.`,
    [['Bắt đầu', 'g', () => { E.paused = false; }]]);
}
function enterEmpire(after) {
  if (S && !$('game').hidden) saveFree();
  // the farm keeps producing in the background while you fight
  if (freeData && !farmLive()) { newFree(freeData); S.paused = true; }
  $('menu').hidden = true; $('game').hidden = true; $('city').hidden = true; $('empire').hidden = false; document.body.classList.add('playing');
  $('ePause').textContent = 'Tạm dừng';
  if (AU.musicOn) setMusic(true);
  requestAnimationFrame(() => { efit(); if (after) after(); else if (!E || E.done) startBattle(Math.min(EP.stage, ESTAGE.length - 1)); else { E.paused = false; eSideKey = ''; eHud(); } });
}
function empMenuSub() {
  const b = $('empBtn'); if (!b) return;
  const can = empCanOpen();
  $('empSub').textContent = EP.open ? `Đã chiếm ${EP.stage}/${ESTAGE.length} thành · xây quân, đánh chiếm thiên hạ`
    : can ? `Mở khóa bằng ${nf(EMP_OPEN_COST)} xu của Nông trại của tôi` : 'Phá đảo màn 10 (hoặc trang trại cấp tối đa) để mở';
  b.classList.toggle('locked', !EP.open && !can);
}
$('empBtn').onclick = () => {
  if (EP.open) { enterEmpire(); return; }
  if (!empCanOpen()) { eMsg('Map 2 chưa mở', 'Hãy phá đảo màn 10 trong Chơi theo màn, hoặc đưa Nông trại của tôi lên cấp tối đa, để mở Map 2: Đế chế.', [['Đã hiểu', 'g', () => {}]]); return; }
  eMsg('Mở Map 2: Đế chế', `Dùng ${nf(EMP_OPEN_COST)} xu của Nông trại của tôi (bạn đang có ${nf(gold())} xu) để mở vùng đất mới. Ở đó bạn xây nhà lính, nhà cung, chuồng ngựa, trại voi, tuyển quân và đánh chiếm 10 thành giặc. Xu dùng chung giữa nông trại và đế chế.`,
    [['Để sau', 's', () => {}], ['Mở khóa', 'g', () => {
      if (gold() < EMP_OPEN_COST) { toast(`Cần ${nf(EMP_OPEN_COST)} xu trong Nông trại của tôi`); return; }
      addGold(-EMP_OPEN_COST); saveGold(); EP.open = true; saveEP(); sfx('up'); empMenuSub(); enterEmpire();
    }]]);
};
$('ePause').onclick = () => { if (!E || E.done) return; E.paused = !E.paused; $('ePause').textContent = E.paused ? 'Tiếp tục' : 'Tạm dừng'; };
$('eMenuBtn').onclick = () => showMenu();
$('eHome').onclick = () => { E.follow = false; eCam(0); };
$('eFront').onclick = () => { E.follow = !E.follow; $('eFront').setAttribute('aria-pressed', E.follow); };
$('eFoe').onclick = () => { E.follow = false; eCam(EW); };
// drag to pan, click the minimap to jump
let edrag = null;
ecv.addEventListener('pointerdown', e => {
  if (!E) return;
  const r = ecv.getBoundingClientRect(), x = (e.clientX - r.left) / ESC, y = (e.clientY - r.top) / ESC;
  ecv.setPointerCapture(e.pointerId);
  if (eMini && x > eMini.x && x < eMini.x + eMini.w && y < eMini.y + 20) { edrag = { mm: true }; E.follow = false; eCam((x - eMini.x) / eMini.k - EVW / 2); return; }
  edrag = { sx: e.clientX, cx: ecx };
});
ecv.addEventListener('pointermove', e => {
  if (!edrag) return;
  const r = ecv.getBoundingClientRect(), x = (e.clientX - r.left) / ESC;
  if (edrag.mm) { eCam((x - eMini.x) / eMini.k - EVW / 2); return; }
  if (Math.abs(e.clientX - edrag.sx) > 6) E.follow = false;
  eCam(edrag.cx - (e.clientX - edrag.sx) / ESC);
});
ecv.addEventListener('pointerup', () => { edrag = null; });
ecv.addEventListener('pointercancel', () => { edrag = null; });
ecv.addEventListener('wheel', e => { if (!E) return; e.preventDefault(); E.follow = false; eCam(ecx + (e.deltaY + e.deltaX) * 0.9); }, { passive: false });
function eFrame(dt) {
  if (E.done && E.endT > 0 && AUTO.on) { E.endT -= dt; if (E.endT <= 0) { closeM('mEMsg'); startBattle(E.cur + 1); E.paused = false; closeM('mEMsg'); } }
  eDraw();
  eHudT -= dt; if (eHudT <= 0) { eHudT = 0.2; eHud(); }
}
