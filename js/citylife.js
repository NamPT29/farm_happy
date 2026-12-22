// ================= Map 4 rules, part 3: city life =================
// Game speed, research, trade ships, named generals, random events, day and night, rain,
// people in the streets and battle sounds. Runs from cityUpdate through lifeUpdate.

// ---- research. Every branch goes to level 3; levels 4 and 5 only in the one branch chosen as main.
const RES = {
  kt: { name: 'Kinh tế', img: 'money-bag', t: ['Nhà cửa thu thêm 10%', 'Nhà giữ được 5 phút tiền thay vì 2', 'Giá xây và nâng cấp giảm 10%', 'Nhà cửa thu thêm 20%', 'Tàu buôn trả thêm 30%, nhà thu thêm 15%'] },
  qs: { name: 'Quân sự', img: 'crossed-swords', t: ['Luyện lính nhanh hơn 20%', 'Quân đánh mạnh hơn 10%', 'Lương quân giảm một nửa', 'Quân số tối đa tăng 20%', 'Quân thêm 15% máu và 15% sức đánh'] },
  pt: { name: 'Phòng thủ', img: 'shield', t: ['Tường và cổng thêm 30% máu', 'Tháp canh và trụ bắn mạnh hơn 30%', 'Mọi nhà thêm 30% máu', 'Tháp canh bắn 2 giặc một lúc', 'Quân đứng trên đất ta giảm 15% sát thương'] },
};
const RES_COST = [20000, 60000, 180000, 500000, 1200000], RES_TIME = [30, 60, 120, 240, 360], RES_LV = [2, 4, 5];
const R = (b, n) => !!CT && !!CT.res && CT.res[b] >= n;
const resHp = b => isWall(b) ? (R('pt', 1) ? 1.3 : 1) : R('pt', 3) ? 1.3 : 1;
const resAtk = () => (R('qs', 2) ? 1.1 : 1) * (R('qs', 5) ? 1.15 : 1);
const towerMul = () => R('pt', 2) ? 1.3 : 1;
const upkeepRate = () => UPKEEP * (R('qs', 3) ? 0.5 : 1);
const trainT = (b, k) => CU[k].train * (1 - 0.15 * (b.lv - 1)) * (R('qs', 1) ? 0.8 : 1);
const lifeInc = () => 1 + (R('kt', 1) ? 0.1 : 0) + (R('kt', 4) ? 0.2 : 0) + (R('kt', 5) ? 0.15 : 0) + (CT.buf.inc ? CT.buf.inc.m : 0);
const guardedMul = t => t.team > 0 && R('pt', 5) && owned(...tileOf(t.x, t.y)) ? 0.85 : 1;
const schoolLv = () => bLv('hocvien');
function secondShot(x, y, first, dmg) {
  let best = null, bd = TOWER_RNG;
  for (const u of UN) { if (u.team > 0 || u === first || u.hp <= 0) continue; const d = Math.hypot(u.x - x, (u.y - y) * 1.4); if (d < bd) { bd = d; best = u; } }
  if (best) { best.hp -= dmg * towerMul(); best.hurt = 0.18; CFX.push({ t: 'arrow', x, y: y - 100, tx: best.x, ty: best.y - 20, life: 0.35, dur: 0.35 }); }
}
// why the next level of a branch cannot start (empty = it can)
function resBlock(k) {
  const n = CT.res[k]; if (n >= 5) return 'Đã xong';
  if (n >= 3 && CT.res.main && CT.res.main !== k) return 'Chỉ nhánh chính lên được bậc 4, 5';
  if (n + 1 > (RES_LV[schoolLv() - 1] || 0)) return `Cần Học viện cấp ${RES_LV.findIndex(v => v >= n + 1) + 1}`;
  if (CT.res.now) return 'Đang nghiên cứu việc khác';
  return '';
}
function resStart(k) {
  const n = CT.res[k], c = RES_COST[n];
  if (resBlock(k)) { toast(resBlock(k)); return; }
  if (gold() < c) { toast(`Cần ${nf(c)} xu`); return; }
  const go = () => { if (gold() < c || resBlock(k)) return; if (n >= 3) CT.res.main = k; addGold(-c); CT.res.now = { k, t: RES_TIME[n] }; saveGold(); saveCity(); sfx('up'); toast(`Bắt đầu nghiên cứu: ${RES[k].t[n]}`); };
  if (n === 3 && !CT.res.main) { closeM('mCB'); eMsg(`Chọn ${RES[k].name} làm nhánh chính?`, `Chỉ một nhánh được lên bậc 4 và 5. Bậc 4: ${RES[k].t[3]}. Bậc 5: ${RES[k].t[4]}. Sau này có thể đổi nhánh nhưng mất hai bậc đó.`, [['Để sau', 's', () => {}], ['Chọn nhánh này', 'g', go]]); return; }
  go();
}
// new maximum health applies to what already stands, keeping the damage share
function rescale(fn) {
  const old = CT.b.map(b => b.hp == null ? null : b.hp / bHpMax(b)); fn();
  CT.b.forEach((b, q) => { if (old[q] != null) b.hp = bHpMax(b) * old[q]; });
}
function resTick(dt) {
  const N = CT.res.now; if (!N || !schoolLv()) return;
  N.t -= dt; if (N.t > 0) return;
  const hpUp = N.k === 'qs' && CT.res.qs === 4;
  rescale(() => { CT.res[N.k]++; }); CT.res.now = null;
  if (hpUp) for (const u of UN) if (u.team > 0) { u.max = Math.round(u.max * 1.15); u.hp = Math.round(u.hp * 1.15); if (u.bh) u.bh *= 1.15; }
  saveCity(); cSideKey = ''; sfx('up'); toast(`📚 Nghiên cứu xong: ${RES[N.k].t[CT.res[N.k] - 1]}`);
}
function resHtml() {
  const N = CT.res.now;
  return `<h3>Nghiên cứu <small>${CT.res.main ? 'Nhánh chính: ' + RES[CT.res.main].name : 'Bậc 4, 5 chỉ dành cho một nhánh'}</small></h3>` + Object.entries(RES).map(([k, r]) => {
    const n = CT.res[k], on = N && N.k === k, why = resBlock(k);
    return `<div class="c-res3 ${CT.res.main === k ? 'main' : ''}"><img src="img/${r.img}.png" alt=""><div><b>${r.name}</b><span class="pips" aria-label="Bậc ${n} trên 5">${[0, 1, 2, 3, 4].map(q => `<i class="${q < n ? 'on' : on && q === n ? 'now' : ''}"></i>`).join('')}</span><small>${n < 5 ? `Bậc ${n + 1}: ${r.t[n]}` : 'Đã học hết nhánh này'}</small></div>
      ${on ? `<span class="price blue" id="resNow">${mmss(Math.ceil(N.t))}</span>` : n < 5 ? (why ? `<span class="why">${why}</span>` : `<button class="price green" data-res="${k}" ${gold() < RES_COST[n] ? 'disabled' : ''}>${ic('coin')}${short(RES_COST[n])}<em>${mmss(RES_TIME[n])}</em></button>`) : ''}</div>`;
  }).join('') + (CT.res.main && !N ? `<button class="btn n c-wide" data-res="reset">Đổi nhánh chính (mất bậc 4, 5 của ${RES[CT.res.main].name})</button>` : '');
}
function resClick(e) {
  const b = e.target.closest('[data-res]'); if (!b) return false;
  if (b.dataset.res === 'reset') {
    closeM('mCB');
    eMsg('Đổi nhánh chính?', `Bậc 4 và 5 của ${RES[CT.res.main].name} sẽ mất, không hoàn xu.`, [['Giữ nguyên', 's', () => {}], ['Đổi nhánh', '', () => {
      const m = CT.res.main, hadHp = R('qs', 5) && m === 'qs';
      rescale(() => { CT.res[m] = Math.min(3, CT.res[m]); CT.res.main = null; });
      if (hadHp) for (const u of UN) if (u.team > 0) { u.max = Math.round(u.max / 1.15); u.hp = Math.min(u.max, u.hp); if (u.bh) u.bh /= 1.15; }
      saveCity(); toast('Đã bỏ nhánh chính, hãy chọn lại ở Học viện');
    }]]);
    return false;
  }
  resStart(b.dataset.res); return $('mCB').classList.contains('on');
}

// ---- trade ships: they dock at a Bến cảng and buy the farm's goods for 2,5 times the market price
const SHIP_STAY = 300;
const portB = () => CT.b.find(b => b.k === 'cang' && !b.ruin), hasPort = () => !!portB();
const shipPay = k => Math.round(price(k) * 2.5 * (R('kt', 5) ? 1.3 : 1));
const shipBonus = () => Math.round(Math.max(8000, cInc() * 60) / 500) * 500;
// goods promised to the ship: the farm's own trucks and the food wagons leave them in the warehouse
const shipKeep = k => { const s = CT.ship; if (!s || !isFree() || !CT.open) return 0; const l = s.lines.find(l => l.k === k); return l ? l.n - l.got : 0; };
function shipOrder() {
  const can = new Set(S.animals.map(a => ANIMALS[a.k].prod)); for (const id in S.bld) if (BUILD[id].x != null) can.add(BUILD[id].out);
  const list = [...can].sort((a, b) => ITEMS[b].sell - ITEMS[a].sell).slice(0, 6), lines = [];
  while (lines.length < 3 && list.length && (lines.length < 1 || Math.random() < 0.75)) { const k = list.splice(Math.floor(Math.random() * list.length), 1)[0]; lines.push({ k, n: 3 + Math.floor(Math.random() * Math.min(8, CAP() / 8)), got: 0 }); }
  return lines;
}
function shipTick(dt) {
  const s = CT.ship;
  if (!s) {
    if (!hasPort() || !farmLive()) return;
    CT.shipT = (CT.shipT ?? 40) - dt; if (CT.shipT > 0) return;
    const lines = shipOrder(); if (!lines.length) { CT.shipT = 60; return; }
    CT.ship = { t: SHIP_STAY, a: 0, lines }; CT.shipT = rnd(150, 260); saveCity(); cSfx('ship'); toast('🚢 Tàu buôn cập bến, đang hỏi mua nông sản'); return;
  }
  s.a = Math.min(1, (s.a || 0) + dt / 5); s.t -= dt;
  if (CT.shipAuto && farmLive()) for (const l of s.lines) if (l.got < l.n && S.wh[l.k] > 0) shipGive(l, true);
  if (s.t <= 0 || !hasPort()) { CT.ship = null; saveCity(); toast('🚢 Tàu buôn đã rời bến'); }
}
function shipGive(l, quiet) {
  const n = Math.min(l.n - l.got, S.wh[l.k] || 0); if (n < 1) { if (!quiet) toast(`Kho nông trại chưa có ${ITEMS[l.k].name}`); return; }
  S.wh[l.k] -= n; l.got += n; const v = n * shipPay(l.k); addGold(v); saveGold(); sfx('coin'); toast(`Giao ${n} ${ITEMS[l.k].name}, +${nf(v)} xu`);
  if (CT.ship.lines.every(x => x.got >= x.n)) {
    const b = shipBonus(); addGold(b); saveGold(); stat('ship', 1); CT.ship.t = Math.min(CT.ship.t, 6); cSfx('ship'); toast(`🚢 Đủ hàng! Tàu thưởng thêm ${nf(b)} xu`);
  }
  saveCity(); cSideKey = '';
}
function shipHtml() {
  const s = CT.ship;
  if (!farmLive()) return '<p class="c-note">Tàu mua hàng của nông trại. Vào "Nông trại của tôi" để bắt đầu nuôi trồng.</p>';
  const sw = `<button class="c-switch" id="shAuto" role="switch" aria-checked="${!!CT.shipAuto}"><span><b>Tự động giao hàng</b><small>Kho nông trại có món nào thì giao món đó</small></span><i></i></button>`;
  if (!hasPort()) return '<p class="c-note">Xây Bến cảng cá trên biển để đón tàu buôn.</p>';
  if (!s) return `<p class="c-note">Chưa có tàu. Chuyến tới cập bến sau khoảng ${mmss(Math.max(0, CT.shipT ?? 40))}.</p>${sw}`;
  return `<h3>Tàu đang chờ hàng <small>còn <span id="shipLeft">${mmss(Math.max(0, s.t))}</span></small></h3>` + s.lines.map((l, q) => { const have = S.wh[l.k] || 0, done = l.got >= l.n; return `<div class="c-res3"><img src="img/${ITEMS[l.k].img}.png" alt=""><div><b>${ITEMS[l.k].name} ${l.got}/${l.n}</b><small>${nf(shipPay(l.k))} xu mỗi món (chợ trả ${nf(price(l.k))}) · kho có ${have}</small></div>${done ? '<span class="why ok">Đã đủ</span>' : `<button class="price green" data-ship="${q}" ${have ? '' : 'disabled'}>Giao</button>`}</div>`; }).join('') + `<p class="c-note good">Giao đủ cả đơn được thưởng thêm ${nf(shipBonus())} xu</p>${sw}`;
}
function openPort() { cInfo = { port: true }; $('cbTitle').textContent = 'Tàu buôn'; $('cbRows').innerHTML = shipHtml(); openM('mCB'); }
function portClick(e, inner) {
  const b = e.target.closest('[data-ship]');
  if (b) { const l = CT.ship && CT.ship.lines[+b.dataset.ship]; if (l) shipGive(l); }
  else if (e.target.closest('#shAuto')) { CT.shipAuto = !CT.shipAuto; saveCity(); }
  else return false;
  if (!inner) openPort(); return true;
}
function shipXY() { const p = portB(), s = CT.ship; if (!p || !s) return null; const [x, y] = isoXY(p.i, p.j), a = 1 - (1 - (s.a || 0)) ** 2, out = s.t < 5 ? (5 - Math.max(0, s.t)) / 5 : 0, far = 1 - a + out * out; return [x - 120 - far * 520, y + 62 + far * 300]; }
function drawShip(c, inView) {
  const q = shipXY(); if (!q || !inView(...q, 200)) return;
  const [x, y] = q, bob = Math.sin(cT * 1.6) * 3; shadow(x, y + 22, 58, 14, 0.18, c); spr('passenger-ship', x, y - 22 + bob, 130, false, c);
  if (CT.ship.a >= 1) cText(c, `Tàu buôn · ${mmss(Math.max(0, CT.ship.t))}`, x, y + 36, 14, '#ffd54a');
}
const shipHit = (wx, wy) => { const q = shipXY(); return !!q && Math.abs(wx - q[0]) < 60 && wy > q[1] - 80 && wy < q[1] + 44; };

// ---- generals have a name, a favourite troop and grow with every enemy beaten near them
const GEN_NAMES = ['Hùng Sơn', 'Thiết Long', 'Bạch Vân', 'Mạnh Hổ', 'Thanh Lôi', 'Hắc Ưng', 'Kim Sa', 'Đại Hải', 'Hồng Liên', 'Tùng Bách', 'Ngân Hà', 'Lam Giang'];
const GEN_SP = ['kiem', 'giao', 'cung', 'ky', 'voi'], GEN_MAX = 10;
const genLv = g => Math.min(GEN_MAX, 1 + Math.floor(Math.sqrt((g.xp || 0) / 30)));
const genNeed = lv => 30 * lv * lv; // experience at which level lv + 1 starts
const leadMax = g => 18 + 2 * genLv(g);
const isSp = (g, u) => +(g.sp === u.k || (g.sp === 'ky' && u.k === 'tky'));
function leadMul(u) { if (!u.lead) return 1; const g = genOf(u); return g ? 1.2 + 0.02 * (genLv(g) - 1) + 0.25 * isSp(g, u) : 1; }
function genInit(u, from) {
  const used = new Set([...generals(), ...CT.hurt].map(g => g.nm));
  u.nm = from.nm || GEN_NAMES.filter(n => !used.has(n))[0] || 'Tướng ' + (CT.gid || 1); u.sp = from.sp || GEN_SP[Math.floor(Math.random() * GEN_SP.length)]; u.xp = from.xp || 0;
  u.bh = u.max; u.ba = u.atk; genApply(u); u.hp = u.max;
}
function genApply(u) { const l = genLv(u) - 1, p = u.hp / u.max; u.max = Math.round(u.bh * (1 + 0.1 * l)); u.atk = u.ba * (1 + 0.08 * l); u.hp = u.max * p; }
const XP_OF = { kiem: 1, giao: 1, cung: 1, ky: 3, voi: 6, tky: 8, trum: 80 };
function genXp(dead) {
  for (const g of generals()) {
    if (Math.hypot(dead.x - g.x, (dead.y - g.y) * 1.4) > LEAD_R * 1.3) continue;
    const l = genLv(g); g.xp = (g.xp || 0) + (XP_OF[dead.k] || 1);
    if (genLv(g) > l) { genApply(g); g.hp = Math.min(g.max, g.hp + g.max * 0.3); CFX.push({ t: 'txt', txt: `Lên cấp ${genLv(g)}!`, x: g.x, y: g.y - 110, life: 2, c: '#ffd54a' }, { t: 'img', img: 'glowing-star', x: g.x, y: g.y - 60, life: 1.4, s: 70, vy: -20 }); sfx('up'); toast(`⭐ ${g.nm} lên cấp ${genLv(g)}`); cSideKey = ''; }
  }
}
// a beaten general is carried home and comes back after two minutes, experience kept
function genDown(u) { CT.hurt.push({ nm: u.nm, xp: u.xp, sp: u.sp, t: 120 }); toast(`${u.nm} bị thương, về dưỡng thương 2 phút`); saveCity(); }
function genHeal(dt) {
  if (!CT.hurt.length) return;
  for (const h of CT.hurt) h.t = Math.max(0, h.t - dt);
  const h = CT.hurt[0], home = CT.b.find(b => b.k === 'tuong' && !b.ruin); if (h.t > 0 || !home) return;
  CT.hurt.shift(); const [x, y] = isoXY(home.i, home.j), u = mkUnit('tuong', 1, x, y + 30); u.id = CT.gid = (CT.gid || 0) + 1; genInit(u, h); UN.push(u); fillGeneral(u); cSideKey = ''; saveCity(); toast(`${u.nm} đã bình phục và trở lại`);
}
function genRows() {
  return generals().map(g => { const l = genLv(g), a = genNeed(l - 1), z = genNeed(l), n = followersOf(g).length; return `<div class="c-res3"><img src="img/prince.png" alt=""><div><b>${g.nm} · cấp ${l}</b><span class="xp"><i style="width:${l >= GEN_MAX ? 100 : (g.xp - a) / (z - a) * 100}%"></i></span><small>Giỏi dùng ${EU[g.sp].name} (+25% sức đánh) · quân theo +${20 + 2 * (l - 1)}% · ${n}/${leadMax(g)} quân · máu ${nf(g.hp)}/${nf(g.max)}</small></div><button class="price blue" data-fill="${g.id}" ${n >= leadMax(g) ? 'disabled' : ''}>Thêm quân</button></div>`; }).join('')
    + CT.hurt.map(h => `<div class="c-res3"><img src="img/face-with-head-bandage.png" alt=""><div><b>${h.nm} · cấp ${genLv(h)}</b><small>Đang dưỡng thương, còn ${mmss(Math.ceil(h.t))}</small></div></div>`).join('');
}

// ---- random events: a letter arrives, you have 90 seconds to pick one of two answers
const giveTroops = (k, n) => { n = Math.min(n, armyCap() - myUnits().length - queued()); const [x, y] = isoXY(HOME[0] + 2, HOME[1] - 2); for (let q = 0; q < n; q++) UN.push(mkUnit(k, 1, x + rnd(-60, 60), y + rnd(-20, 30))); cSideKey = ''; return Math.max(0, n); };
const room = n => myUnits().length + queued() + n <= armyCap();
const giveFood = n => { CT.food = Math.min(foodCap(), CT.food + n); };
const stormHit = share => { for (const b of CT.b) { const m = bHpMax(b); if (!m || b.ruin) continue; b.hp = Math.max(m * 0.1, (b.hp ?? m) - m * share); } CT.wx = { rain: 45, next: 200 }; cSfx('thunder'); cSfx('boom'); };
// each answer: [label, what it does, cost (coins), effect]; v = one minute of income (at least 3.000)
const EVENTS = {
  hoi: { name: 'Lễ hội mùa màng', img: 'party-popper', text: 'Dân trong thành muốn mở hội. Hội lớn thì khách thập phương kéo về, hội nhỏ thì tiểu thương góp tiền ngay.',
    a: v => ['Mở hội lớn', 'Nhà cửa thu thêm 40% trong 4 phút', v * 0.6, () => { CT.buf.inc = { m: 0.4, t: 240 }; }], b: v => ['Mở phiên chợ nhỏ', `Nhận ngay ${nf(v * 0.5)} xu`, 0, () => addGold(v * 0.5)] },
  bao: { name: 'Bão sắp vào bờ', img: 'rain', text: 'Mây đen kéo tới từ biển. Gia cố nhà cửa bây giờ thì yên tâm, còn không thì đành chịu trận.', bad: true,
    a: v => ['Gia cố nhà cửa', 'Bão vào nhưng không hư hại gì', v * 0.5, () => stormHit(0)], b: () => ['Chịu trận', 'Mọi công trình mất 35% máu, không sập', 0, () => stormHit(0.35)] },
  buon: { name: 'Đoàn thương nhân', img: 'camel', text: 'Một đoàn thương nhân dừng chân, bán rẻ lương thực và ngựa chiến.',
    a: v => ['Mua 600 lương', 'Rẻ bằng nửa giá thường', 6000, () => giveFood(600)], b: v => ['Mua 4 kỵ binh', 'Giá 1.000 xu, thường là 1.800', 1000, () => toast(`Nhận ${giveTroops('ky', 4)} kỵ binh`), () => room(4), 'Đã gần đủ quân số tối đa, không nhận thêm được'] },
  nan: { name: 'Dân tị nạn', img: 'luggage', text: 'Một nhóm dân chạy giặc xin vào thành. Cưu mang thì đông dân hơn, giúp họ đi tiếp thì được tiếng thơm.',
    a: () => ['Cho ở lại', 'Tốn 150 lương, thêm 12 dân mãi mãi', 0, () => { CT.food -= 150; CT.refugees = Math.min(240, (CT.refugees || 0) + 12); }, () => CT.food >= 150], b: () => ['Tặng 40 lương đi đường', 'Thêm 20 hạnh phúc trong 5 phút', 0, () => { CT.food = Math.max(0, CT.food - 40); CT.buf.joy = { n: 20, t: 300 }; }] },
  hang: { name: 'Lính giặc đào ngũ', img: 'triangular-flag', text: 'Một toán lính giặc bỏ hàng ngũ, xin theo ta hoặc đổi tin tức lấy đường về quê.', ok: () => !allTaken() && !peace(),
    a: v => ['Thu nhận', 'Thêm 5 giáo binh và 3 cung thủ', 800, () => toast(`Nhận ${giveTroops('giao', 5) + giveTroops('cung', 3)} lính`), () => room(8), 'Đã gần đủ quân số tối đa, không nhận thêm được'], b: () => ['Lấy tin tức', 'Đợt đánh nhà tiếp theo chậm lại 2 phút', 0, () => { CT.raidT += 120; }] },
  xiec: { name: 'Gánh xiếc ghé thành', img: 'circus-tent', text: 'Gánh xiếc xin dựng rạp. Mời quân sĩ xem miễn phí, hay bán vé cho dân?',
    a: v => ['Bán vé', `Nhận ${nf(v * 0.4)} xu`, 0, () => addGold(v * 0.4)], b: v => ['Mời quân sĩ xem', 'Toàn quân hồi đầy máu, tướng thêm 20 kinh nghiệm', v * 0.2, () => { for (const u of myUnits()) u.hp = u.max; for (const g of generals()) { g.xp += 20; genApply(g); g.hp = g.max; } }] },
};
const evWorth = () => Math.round(Math.max(3000, cInc() * 60) / 500) * 500;
function evTick(dt) {
  const e = CT.ev;
  if (!e) {
    CT.evT = (CT.evT ?? 150) - dt; if (CT.evT > 0) return;
    const pool = Object.keys(EVENTS).filter(k => k !== CT.evLast && (!EVENTS[k].ok || EVENTS[k].ok()));
    const id = pool[Math.floor(Math.random() * pool.length)]; CT.ev = { id, t: 90, v: evWorth() }; CT.evLast = id; CT.evT = rnd(200, 340); sfx('pop'); toast(`📜 ${EVENTS[id].name}: bấm biểu tượng bên trái để chọn`); return;
  }
  if ($('mEMsg').classList.contains('on')) return; // reading the letter stops its clock
  e.t -= dt; if (e.t > 0) return;
  CT.ev = null; if (EVENTS[e.id].bad) { EVENTS[e.id].b(e.v)[3](); toast(`${EVENTS[e.id].name}: không kịp chuẩn bị!`); }
  saveCity();
}
function openEvent() {
  const e = CT.ev; if (!e) return; const E1 = EVENTS[e.id], A = E1.a(e.v), B = E1.b(e.v);
  const pick = o => () => {
    if (CT.ev !== e) return;
    if (gold() < o[2]) { toast(`Cần ${nf(o[2])} xu`); return; }
    if (o[4] && !o[4]()) { toast(o[5] || 'Không đủ lương trong kho'); return; }
    addGold(-o[2]); CT.ev = null; o[3](); stat('event', 1); saveGold(); saveCity(); sfx('up'); cSideKey = ''; cHud();
  };
  eMsg(E1.name, E1.text, [[A[0], 'g', pick(A)], [B[0], 'b', pick(B)], ['Để sau', 's', () => {}]]);
  $('emText').insertAdjacentHTML('afterbegin', `<img class="ev" src="img/${E1.img}.png" alt="">`);
  $('emText').insertAdjacentHTML('beforeend', `<span class="opts">${[A, B].map(o => `<span><b>${o[0]}</b>${o[1]}${o[2] ? `<em>Tốn ${nf(o[2])} xu</em>` : ''}</span>`).join('')}</span>`);
}

// ---- small round notices on the left: research, ship, letter, running bonuses
function drawNews() {
  const L = [];
  if (CT.ev) L.push(['ev', EVENTS[CT.ev.id].img, mmss(Math.ceil(CT.ev.t)), EVENTS[CT.ev.id].name, 1]);
  if (CT.ship) L.push(['ship', 'passenger-ship', mmss(Math.max(0, Math.ceil(CT.ship.t))), 'Tàu buôn đang chờ hàng', farmLive() && CT.ship.lines.some(l => l.got < l.n && S.wh[l.k] > 0)]);
  if (CT.res.now) L.push(['res', 'books', mmss(Math.ceil(CT.res.now.t)), 'Đang nghiên cứu ' + RES[CT.res.now.k].name]);
  if (CT.buf.inc) L.push(['buf', 'party-popper', mmss(Math.ceil(CT.buf.inc.t)), 'Lễ hội: nhà cửa thu thêm 40%']);
  if (CT.buf.joy) L.push(['joy', 'glowing-star', mmss(Math.ceil(CT.buf.joy.t)), 'Tiếng thơm: thêm 20 hạnh phúc']);
  const box = $('cNews'), key = L.map(l => l[0] + l[1] + !!l[4]).join(); cShow('cNews', !cDrawer && L.length > 0);
  if (box.dataset.k !== key) { box.dataset.k = key; box.innerHTML = L.map(l => `<button data-news="${l[0]}" title="${l[3]}" aria-label="${l[3]}" class="${l[4] ? 'hey' : ''}"><img src="img/${l[1]}.png" alt=""><b></b></button>`).join(''); }
  L.forEach((l, q) => { const b = box.children[q].lastElementChild; if (b.textContent !== l[2]) b.textContent = l[2]; });
  const n = $('resNow'); if (n && CT.res.now) n.textContent = mmss(Math.ceil(CT.res.now.t));
  const sl = $('shipLeft'); if (sl && CT.ship) sl.textContent = mmss(Math.max(0, CT.ship.t));
}
$('cNews').addEventListener('click', e => {
  const b = e.target.closest('[data-news]'); if (!b) return; const w = b.dataset.news;
  if (w === 'ev') openEvent(); else if (w === 'ship') { const q = shipXY(); if (q) cLook(...q); openPort(); } else if (w === 'res') openGo('res'); else toast(b.title);
});
$('cSpeed').onclick = () => { CT.speed = CT.speed === 2 ? 1 : 2; saveCity(); toast(CT.speed === 2 ? 'Tốc độ x2' : 'Tốc độ thường'); cHud(); };
function paintSettings() { const v = { music: AU.musicOn, sfx: AU.sfxOn, sky: !CT.noSky }; for (const b of $('cSet').children) b.setAttribute('aria-checked', v[b.dataset.set]); }
$('cSet').addEventListener('click', e => {
  const b = e.target.closest('[data-set]'); if (!b) return; const w = b.dataset.set;
  if (w === 'music') $('musicBtn').click(); else if (w === 'sfx') $('sfxBtn').click(); else { CT.noSky = !CT.noSky; saveCity(); }
  paintSettings();
});

// ---- start the city over: everything on the map goes, the coins, the farm, the settings and the endless record stay
function restartCity() {
  const old = CT;
  CT = normCity(freshCity());
  Object.assign(CT, { open: true, seen: true, noSky: old.noSky, speed: old.speed, foodAuto: old.foodAuto, shipAuto: old.shipAuto, ts: Date.now() });
  CT.end.best = old.end.best;
  UN = []; CFX = []; RAIN = []; PEDS = []; cars = []; CBG = null; MINI = null; cInfo = null; cAlarm = null; cDrawer = null; cSel = null; cMode = 'build'; rainNow = 0; heat = 0;
  initArmies(); warReady = true; saveCity(); saveGold();
  cZoom = 1; cfit(); cLook(...isoXY(HOME[0] + 2, HOME[1] - 3)); cSideKey = ''; cDrawKey = ''; cHud(); sfx('up');
  toast(`Bắt đầu lại từ đầu với ${nf(gold())} xu`);
}
for (const b of document.querySelectorAll('[data-restart]')) b.onclick = () => {
  closeM('mCityHow'); $('mConfirm').classList.add('c-modal');
  askConfirm('Chơi lại Map 4 từ đầu?', `Mọi nhà cửa, quân lính, tướng, thành đã chiếm, nhiệm vụ và nghiên cứu sẽ mất. Bạn giữ nguyên ${nf(gold())} xu, nông trại và kỷ lục Thử thách vô tận.`, restartCity);
};

// ---- day, night and rain (only for the eyes: nothing in the fights changes)
const DAY = 420; let rainNow = 0;
const dayPhase = () => (CT.t % DAY) / DAY; // 0 = noon, 0.5 = midnight
const darkness = () => CT.noSky ? 0 : Math.max(0, Math.min(1, (0.12 - Math.cos(dayPhase() * Math.PI * 2)) / 0.75));
let GLOW = {};
function glowOf(col) {
  if (GLOW[col]) return GLOW[col];
  const g = document.createElement('canvas'); g.width = g.height = 96; const x = g.getContext('2d'), r = x.createRadialGradient(48, 48, 2, 48, 48, 48);
  r.addColorStop(0, col + 'e0'); r.addColorStop(0.35, col + '70'); r.addColorStop(1, col + '00'); x.fillStyle = r; x.fillRect(0, 0, 96, 96); return GLOW[col] = g;
}
function drawSky(c, vw, vh, inView) {
  if (CT.noSky) return;
  const d = darkness(), dusk = Math.max(0, 1 - Math.abs(Math.cos(dayPhase() * Math.PI * 2) - 0.02) / 0.35);
  if (dusk > 0) { c.fillStyle = `rgba(255,120,50,${0.16 * dusk})`; c.fillRect(ccx, ccy, vw, vh); }
  if (rainNow > 0) { c.fillStyle = `rgba(40,60,85,${0.22 * rainNow})`; c.fillRect(ccx, ccy, vw, vh); }
  if (d <= 0) return;
  c.fillStyle = `rgba(14,22,66,${0.5 * d})`; c.fillRect(ccx, ccy, vw, vh);
  c.globalCompositeOperation = 'lighter';
  const lamp = (x, y, s, a, col = '#ffc862') => { c.globalAlpha = a * d; c.drawImage(glowOf(col), x - s / 2, y - s / 2, s, s); };
  for (const b of CT.b) {
    if (b.ruin || b.k === 'cay' || b.k === 'tuongda') continue;
    const [x, y] = isoXY(b.i, b.j); if (!inView(x, y)) continue;
    if (b.k === 'duong') { if ((b.i + b.j) % 2 === 0) { lamp(x + 20, y - 8, 84, 0.3); lamp(x + 20, y - 14, 13, 0.9, '#fff2c4'); } }
    else { const big = (CB[b.k].inc || 0) >= 28; lamp(x, y - 26, big ? 170 : 130, 0.26); lamp(x - 10, y - 24, 24, 0.42, '#ffd98a'); lamp(x + 12, y - 30, 20, 0.42, '#ffd98a'); }
  }
  for (const b of CT.eb || []) { const [x, y] = isoXY(b.i, b.j); if (inView(x, y)) lamp(x, y - 24, 110, 0.45, '#ff7a3c'); }
  CAMPS.forEach((C, ci) => { const [x, y] = fortXY(ci); if (inView(x, y, 260)) lamp(x, y - 70, 300, 0.55, fortAlive(ci) ? '#ff5a3c' : '#7fb4ff'); });
  if (CT.ship) { const q = shipXY(); if (q) lamp(q[0], q[1] - 24, 170, 0.6); }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}
function drawRain(c, cw, ch, dt) {
  const want = !CT.noSky && CT.wx.rain > 0 ? 1 : 0; rainNow += Math.max(-dt / 2, Math.min(dt / 2, want - rainNow));
  rainSound(rainNow); if (rainNow <= 0.02) return;
  const n = Math.round(Math.min(220, cw * ch / 6500) * rainNow);
  c.strokeStyle = '#d5e8ffa0'; c.lineWidth = 1.4; c.beginPath();
  for (let q = 0; q < n; q++) { const s = 0.7 + (q % 7) / 14, y = (q * 97.3 + cT * 900 * s) % (ch + 40) - 20, x = ((q * 61.7 - y * 0.22) % cw + cw) % cw; c.moveTo(x, y); c.lineTo(x - 4 * s, y + 18 * s); }
  c.stroke();
}
function skyTick(dt) { const w = CT.wx; if (w.rain > 0) { w.rain -= dt; return; } w.next -= dt; if (w.next <= 0) { w.rain = rnd(40, 80); w.next = rnd(200, 380); } }

// ---- people walking along the streets; fewer at night, and everybody runs inside when raiders are near
let PEDS = [], pedT = 0;
function pedTick(dt) {
  if ((pedT -= dt) <= 0) {
    pedT = 1.5; const roads = CT.b.filter(b => b.k === 'duong'), [hx, hy] = isoXY(...HOME);
    const danger = UN.some(u => u.team < 0 && u.raid && u.hp > 0 && Math.hypot(u.x - hx, u.y - hy) < 900);
    const want = danger || roads.length < 3 ? 0 : Math.round(Math.min(44, roads.length * 1.5, cPop() / 6) * (1 - 0.65 * darkness()) * (rainNow > 0.5 ? 0.5 : 1));
    if (PEDS.length > want) PEDS.length = Math.max(want, PEDS.length - (danger ? 99 : 4));
    for (let q = 0; q < 6 && PEDS.length < want; q++) { const r = roads[Math.floor(Math.random() * roads.length)], [x, y] = isoXY(r.i, r.j); PEDS.push({ i: r.i, j: r.j, x, y, dx: 1, s: rnd(0, 6), side: Math.random() < 0.5 ? 1 : -1, sp: rnd(15, 24), img: 'walk' + (1 + Math.floor(Math.random() * 5)) }); }
  }
  for (const w of PEDS) {
    if (!w.to) {
      const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, d]) => cAt(w.i + a, w.j + d)).filter(n => n && n.k === 'duong'); if (!nb.length) continue;
      const on = nb.filter(n => !(n.i === w.pi && n.j === w.pj)); w.to = (on.length ? on : nb)[Math.floor(Math.random() * (on.length || nb.length))];
      const [ax, ay] = isoXY(w.i, w.j), [bx, by2] = isoXY(w.to.i, w.to.j), l = Math.hypot(bx - ax, by2 - ay); w.g = [bx - (by2 - ay) / l * 15 * w.side, by2 + (bx - ax) / l * 11 * w.side]; // keep to the pavement
    }
    const d = Math.hypot(w.g[0] - w.x, w.g[1] - w.y);
    if (d < 2) { w.pi = w.i; w.pj = w.j; w.i = w.to.i; w.j = w.to.j; w.to = null; continue; }
    w.dx = w.g[0] - w.x; w.x += (w.g[0] - w.x) / d * w.sp * dt; w.y += (w.g[1] - w.y) / d * w.sp * dt;
  }
}

// ---- battle sounds: made live, louder near the middle of the screen, a drum joins in when a fight gets big
const SFXT = {}; let NOISE = null, RAINS = null, heat = 0, drumT = 0;
function hiss(t, dur, vol, type, f0, f1, q = 1) {
  const c = AU.ctx; if (!NOISE) { NOISE = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = NOISE; s.loop = true;
  f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(AU.sfx); s.start(t, Math.random() * 0.8); s.stop(t + dur + 0.02);
}
const canPlay = () => AU.sfxOn && AU.ctx && AU.ctx.state === 'running' && !document.hidden && !$('city').hidden;
const GAP = { sword: 0.07, arrow: 0.09, wall: 0.16, boom: 0.3, horn: 3, ship: 3, thunder: 2, cheer: 1 };
function cSfx(k, x, y, late) {
  if (!canPlay()) return;
  const now = AU.ctx.currentTime; if (!late && now - (SFXT[k] || -9) < GAP[k]) return; SFXT[k] = now;
  let v = 1; if (x != null) { const d = Math.hypot(x - ccx - cVW() / 2, (y - ccy - cVH() / 2) * 1.4) / Math.max(600, cVW()); v = Math.max(0, 1 - d) * Math.min(1, cZoom + 0.3); if (v < 0.06) return; }
  const t = now + 0.01 + (late ? 0.18 : 0), d = AU.sfx, p = rnd(0.9, 1.12);
  if (k === 'sword') { tone(2300 * p, t, 0.11, 0.05 * v, 'triangle', 0.002, d); tone(3470 * p, t, 0.08, 0.035 * v, 'sine', 0.002, d); hiss(t, 0.05, 0.1 * v, 'highpass', 3500, 5000); }
  else if (k === 'arrow') hiss(t, 0.17, 0.16 * v, 'bandpass', 2600 * p, 700, 3);
  else if (k === 'wall') { tone(110 * p, t, 0.16, 0.3 * v, 'sine', 0.003, d); hiss(t, 0.14, 0.2 * v, 'lowpass', 900, 200); }
  else if (k === 'boom') { tone(68, t, 0.5, 0.5 * v, 'sine', 0.004, d); hiss(t, 0.6, 0.45 * v, 'lowpass', 1400, 120); }
  else if (k === 'horn') [[196, 0, 0.5], [262, 0.42, 0.95]].forEach(([f, a, l]) => { tone(f, t + a, l, 0.2, 'sawtooth', 0.07, warmHorn()); tone(f / 2, t + a, l, 0.2, 'triangle', 0.07, d); });
  else if (k === 'ship') [0, 0.02].forEach(a => { tone(147, t + a, 1.2, 0.2, 'triangle', 0.12, d); tone(185, t + a, 1.2, 0.13, 'triangle', 0.12, d); });
  else if (k === 'thunder') hiss(t, 2.2, 0.6, 'lowpass', 320, 60);
  else if (k === 'cheer') { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, t + i * 0.09, 0.6, 0.17, 'triangle', 0.005, d)); hiss(t + 0.1, 1.2, 0.12, 'bandpass', 900, 1300, 0.7); }
}
let HORN = null; const warmHorn = () => { if (!HORN) { HORN = AU.ctx.createBiquadFilter(); HORN.type = 'lowpass'; HORN.frequency.value = 950; HORN.connect(AU.sfx); } return HORN; };
function battleHit(u, x, y, solid) {
  if (!canPlay()) return;
  if (x > ccx - 200 && x < ccx + cVW() + 200 && y > ccy - 200 && y < ccy + cVH() + 200) heat = Math.min(40, heat + 1);
  cSfx(EU[u.k].ranged ? 'arrow' : solid ? 'wall' : 'sword', x, y);
}
function drumTick(dt) {
  heat = Math.max(0, heat - dt * (6 + heat * 0.35)); drumT -= dt;
  if (heat < 9 || drumT > 0 || !canPlay()) return;
  drumT = 0.46; const t = AU.ctx.currentTime + 0.02, n = drumTick.n = ((drumTick.n || 0) + 1) % 4;
  tone(n ? 82 : 62, t, 0.28, n ? 0.2 : 0.34, 'sine', 0.004, AU.sfx); if (n === 3) tone(82, t + 0.23, 0.2, 0.16, 'sine', 0.004, AU.sfx);
}
function rainSound(v) {
  if (!RAINS) { if (v <= 0.05 || !canPlay()) return; hiss(AU.ctx.currentTime, 0.02, 0.0002, 'lowpass', 400, 300); const c = AU.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = NOISE; s.loop = true; f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 0.4; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(AU.sfx); s.start(); RAINS = g; }
  const to = canPlay() ? v * 0.16 : 0; if (Math.abs((RAINS.want ?? -1) - to) > 0.01) { RAINS.want = to; RAINS.gain.setTargetAtTime(to, AU.ctx.currentTime, 0.3); }
}

// ---- called every step by cityUpdate
function lifeUpdate(dt) {
  resTick(dt); shipTick(dt); evTick(dt); genHeal(dt); skyTick(dt); pedTick(dt); drumTick(dt);
  for (const k in CT.buf) if ((CT.buf[k].t -= dt) <= 0) { delete CT.buf[k]; cSideKey = ''; }
}
