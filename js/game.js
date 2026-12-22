// ================= update =================
function findGrass(a) {
  let best = null, bd = 1e9;
  for (let r = 0; r < GR; r++) for (let c = 0; c < GC; c++) if (S.grass[r][c] >= 1) {
    const cx = PX0 + c * CELL + CELL / 2, cy = PY0 + r * CELL + CELL / 2, d = dist(a.x, a.y, cx, cy);
    if (d < bd) { bd = d; best = [c, r, cx, cy]; }
  }
  return best;
}
function walk(o, tx, ty, sp, dt) {
  const d = dist(o.x, o.y, tx, ty);
  if (d < 1) return 0;
  o.dirR = tx > o.x;
  const s = Math.min(sp * dt, d);
  o.x += (tx - o.x) / d * s; o.y += (ty - o.y) / d * s;
  return d - s;
}
function updateFree(dt) {
  S.nextBear -= dt;
  if (S.nextBear <= 0) {
    S.nextBear = nextWildCd();
    const slots = Math.max(0, WILD_MAX - S.bears.length);
    if (slots > 0 && S.animals.length > 0) {
      const count = Math.min(slots, Math.random() < 0.5 ? 1 : 2);
      const list = Array.from({ length: count }, () => (Math.random() < 0.5 ? 'sutu' : 'gau'));
      list.forEach((kind, i) => spawnPredator(kind, i * 38, true));
      const names = list.map(k => PRED[k].name).join(' và ');
      toast(`${names} xông vào!` + (S.gd.some(g => g.st === 'post') ? ' Bảo vệ đang ra đánh!' : ' Bấm 5–7 lần để nhốt!'));
    }
  }
  if (S.ex.cho) {
    const dog = S.dog, b = S.bears[0];
    if (b) { if (walk(dog, b.x - 26, b.y + 10, 120, dt) < 12) { dog.cd = (dog.cd || 0) - dt; if (dog.cd <= 0) { dog.cd = 0.9; hitBear(b, 1, '#8a5a2e'); } } }
    else walk(dog, dog.home[0], dog.home[1], 80, dt);
  }
  // guards: only fight predators and get treated when hurt
  while (S.gd.length < S.guard) { const hp = S.gdHp.length ? S.gdHp.shift() : GUARD_HP; S.gd.push({ x: PX1 - 40, y: PY0 + 30, dirR: false, cd: 0, hp, st: hp > 0 ? 'post' : 'ko' }); layout(); }
  S.gd.length = Math.min(S.gd.length, S.guard);
  const hx = HOSP.x + HOSP.w / 2, hy = HOSP.y + HOSP.h - 6;
  for (const g of S.gd) {
    g.hurt = Math.max(0, (g.hurt || 0) - dt);
    if (g.st === 'ko') { if (S.hosp) g.st = 'toHosp'; continue; }
    if (g.st === 'toHosp') { if (walk(g, hx, hy, 55, dt) < 6) g.st = 'hosp'; continue; }
    if (g.st === 'hosp') {
      g.hp = Math.min(GUARD_HP, g.hp + GUARD_HP / HOSP.heal[S.hosp - 1] * dt);
      if (g.hp >= GUARD_HP) { g.st = 'post'; g.x = hx; g.y = hy; toast('Một bảo vệ đã khỏe lại và quay về gác!'); }
      continue;
    }
    let tb = null, bd = 1e9;
    for (const b of S.bears) { const d = dist(g.x, g.y, b.x, b.y); if (d < bd) { bd = d; tb = b; } }
    if (tb) {
      g.job = null;
      if (walk(g, tb.x + (g.x < tb.x ? -30 : 30), tb.y + 6, GUARD.speed, dt) < 12) { g.cd -= dt; if (g.cd <= 0) { g.cd = GUARD.hit; hitBear(tb, guardDmg(), '#1f4fa0'); } }
      continue;
    }
    if (S.hosp && g.hp < 40) { g.st = 'toHosp'; continue; } // patch up between fights
    walk(g, g.home[0], g.home[1], 70, dt);
  }
  S.wk.length = Math.min(S.wk.length, S.hire);
  // helpers: each one heads for the nearest item nobody else is fetching
  while (S.wk.length < S.hire) { S.wk.push({ x: WH.x + WH.w / 2, y: WH.y - 10, dirR: true, home: [140, PY1 - 30] }); layout(); }
  const sp = HIRE.speed[S.hireSpd || 0];
  for (const w of S.wk) {
    if (w.it && !S.items.includes(w.it)) w.it = null;
    if (!w.it) {
      let best = null, bd = 1e9;
      for (const it of S.items) {
        if (S.wk.some(o => o !== w && o.it === it) || whCount() + (ITEMS[it.k].size || 1) > CAP()) continue;
        const d = dist(w.x, w.y, it.x, it.y); if (d < bd) { bd = d; best = it; }
      }
      w.it = best;
    }
    if (w.it) { if (walk(w, w.it.x, w.it.y, sp, dt) < 6) { collect(w.it); w.it = null; } }
    else walk(w, w.home[0], w.home[1], 60, dt);
  }
  // farmers: fetch water when the well is low, and plant grass where the animals need it
  S.fm.length = Math.min(S.fm.length, S.farmer || 0);
  while (S.fm.length < (S.farmer || 0)) { S.fm.push({ x: WELL.x + 70, y: WELL.y + 50, dirR: true, job: null, cd: 0, home: [165, 135] }); layout(); }
  const fmsp = FARMER.speed[S.farmerSpd || 0];
  if (S.fm.length) {
    const needGrass = grassWanted();
    let taker = S.fm.find(f => f.job === 'water');
    for (const f of S.fm) {
      f.cd = Math.max(0, f.cd - dt);
      if (f.job === 'water' || (!taker && S.water <= 1 && !S.wellBusy && S.coins >= WELL_COST)) {
        f.job = 'water'; taker = f;
        if (walk(f, WELL.x + WELL.r + 18, WELL.y + 20, fmsp, dt) < 8) {
          if (!S.wellBusy && S.water < WATER_MAX() && S.coins >= WELL_COST) { S.coins -= WELL_COST; S.wellBusy = WELL_TIME; S.fx.push({ t: 'txt', txt: '-' + WELL_COST, x: WELL.x, y: WELL.y - 40, life: 1, c: '#c8372d' }); }
          if (!S.wellBusy) { f.job = null; taker = null; }
        }
        continue;
      }
      if (needGrass && S.water >= 1) {
        let best = null, bd = 1e9;
        for (let r = 0; r < GR; r++) for (let c = 0; c < GC; c++) {
          if (S.grass[r][c]) continue;
          const cx = PX0 + c * CELL + CELL / 2, cy = PY0 + r * CELL + CELL / 2;
          if (S.fm.some(o => o !== f && o.tg && dist(o.tg[0], o.tg[1], cx, cy) < 70)) continue;
          const d = dist(f.x, f.y, cx, cy); if (d < bd) { bd = d; best = [cx, cy]; }
        }
        f.tg = best;
        if (best) {
          if (walk(f, best[0], best[1], fmsp, dt) < 8 && f.cd <= 0) { plant(best[0], best[1]); f.cd = 0.8; f.tg = null; }
          continue;
        }
      }
      f.tg = null;
      walk(f, f.home[0], f.home[1], 60, dt);
    }
  }
  // factory workers: each one heads for an idle factory that has stock in the warehouse and starts a batch
  S.facWk.length = Math.min(S.facWk.length, S.fac || 0);
  while (S.facWk.length < (S.fac || 0)) { S.facWk.push({ x: WH.x + WH.w / 2, y: WH.y - 10, dirR: true, bld: null, home: [WH.x + 28, WH.y - 24] }); layout(); }
  const fsp = WORKER.speed[S.facSpd || 0];
  for (const w of S.facWk) {
    if (w.bld) {
      const b = BUILD[w.bld], st = S.bld[w.bld];
      if (!st || b.x == null || st.busy > 0 || blv(st) >= BLV.max || !(S.wh[b.in] > 0)) w.bld = null;
    }
    if (!w.bld) {
      let best = null, bd = 1e9;
      for (const id in S.bld) {
        const b = BUILD[id], st = S.bld[id];
        if (!st || b.x == null || st.busy > 0 || blv(st) >= BLV.max) continue;
        if (S.facWk.some(o => o !== w && o.bld === id)) continue;
        const reserved = S.facWk.filter(o => o !== w && o.bld && BUILD[o.bld].in === b.in).length;
        if ((S.wh[b.in] || 0) - reserved <= 0) continue;
        const fx = b.x + BW / 2, fy = b.row === 'b' ? by(b) - 10 : BY + BH + 10;
        const d = dist(w.x, w.y, fx, fy); if (d < bd) { bd = d; best = id; }
      }
      w.bld = best;
    }
    if (w.bld) {
      const b = BUILD[w.bld], fx = b.x + BW / 2, fy = b.row === 'b' ? by(b) - 10 : BY + BH + 10;
      if (walk(w, fx, fy, fsp, dt) < 8) {
        if (S.bld[w.bld].busy <= 0 && (S.wh[b.in] || 0) > 0) {
          startBatch(w.bld); sfx('pop');
          S.fx.push({ t: 'fly', img: ITEMS[b.in].img, x: w.x, y: w.y - 16, tx: b.x + BW / 2, ty: by(b) + 60, life: 0.45, dur: 0.45 });
        }
        w.bld = null;
      }
    } else walk(w, w.home[0], w.home[1], 65, dt);
  }
  S.saveT -= dt;
  if (S.saveT <= 0) { S.saveT = 3; saveFree(); }
}
// keep 70-80% of the pasture green: plant when coverage drops under 70%, keep going until 80%
function grassWanted() {
  let n = 0; for (const row of S.grass) for (const v of row) if (v > 0) n++;
  const share = n / Math.max(1, GR * GC);
  if (share < GRASS_KEEP.lo) S.grassOn = true; else if (share >= GRASS_KEEP.hi) S.grassOn = false;
  return !!S.grassOn;
}
// the driver walks to the truck, loads the most valuable goods and sends it off
function updateDriver(dt) {
  if (!S.driver) return;
  const d = S.dv || (S.dv = { x: TRUCK.x - 20, y: TRUCK.y + 70, dirR: false, job: null });
  const home = [TRUCK.x - 24, TRUCK.y + 74];
  if (!d.job && !S.truck.away && whCount() >= CAP() * DRIVER.at && !$('mTruck').classList.contains('on')) { d.job = 'load'; toast('Kho sắp đầy! Tài xế đang chở hàng đi chợ'); }
  if (d.job === 'load') {
    if (S.truck.away) { d.job = null; return; }
    if (walk(d, TRUCK.x + 40, TRUCK.y + 60, 120, dt) < 6) {
      S.truck.load = {};
      for (const k of Object.keys(ITEMS).sort((a, b) => ITEMS[b].sell - ITEMS[a].sell)) loadItem(k, Math.max(0, (S.wh[k] || 0) - shipKeep(k)));
      if (loadSize()) {
        S.truck.value = loadValue(); S.truck.load = {}; S.truck.away = S.truck.total = TRUCK_TIME();
        S.fx.push({ t: 'img', img: 'dashing-away', x: TRUCK.x + TRUCK.w - 20, y: TRUCK.y + 66, life: 0.8, s: 50 });
      }
      d.job = null;
    }
    return;
  }
  walk(d, home[0], home[1], 60, dt);
}
function update(dt) {
  S.t += dt;
  autoPlay(dt);
  S.fullT = Math.max(0, S.fullT - dt);
  if (isFree()) { updateFree(dt); updateDriver(dt); }
  for (const row of S.grass) for (let c = 0; c < row.length; c++) if (row[c] > 0 && row[c] < 1) row[c] = Math.min(1, row[c] + dt * 3);
  if (S.wellBusy > 0) { S.wellBusy -= dt; if (S.wellBusy <= 0) { S.wellBusy = 0; S.water = WATER_MAX(); } }
  if (S.truck.away > 0) {
    S.truck.away -= dt;
    if (S.truck.away <= 0) {
      S.truck.away = 0; S.coins += S.truck.value; sfx('coin'); toast(`Xe đã về! +${nf(S.truck.value)} xu`);
      S.fx.push({ t: 'txt', txt: '+' + nf(S.truck.value), x: TRUCK.x + 80, y: TRUCK.y, life: 1.6, c: '#1f7a1f' });
      for (let i = 0; i < 6; i++) S.fx.push({ t: 'img', img: 'coin', x: TRUCK.x + 80 + rnd(-40, 40), y: TRUCK.y + rnd(0, 40), life: 0.9 + i * 0.08, s: 30, vy: -60 });
      S.truck.value = 0; saveFree();
    }
  }
  for (const id in S.bld) {
    const st = S.bld[id], b = BUILD[id];
    if (b.x == null) continue;
    if (st.busy > 0) { st.busy -= dt; if (st.busy <= 0) { st.busy = 0; const n = st.n || 1; for (let i = 0; i < n; i++) dropItem(b.out, b.x + BW / 2 + (i - (n - 1) / 2) * 30, b.row === 'b' ? by(b) - 22 : BY + BH + 22); } }
    else if (blv(st) >= BLV.max && S.wh[b.in] > 0) startBatch(id);
  }
  for (let i = S.animals.length - 1; i >= 0; i--) {
    const a = S.animals[i], d = ANIMALS[a.k];
    a.hunger -= d.decay * (chill() ? CHILL.hunger : 1) * dt;
    if (a.hunger > 0) {
      a.dying = 0; a.prog += dt;
      if (a.prog >= prodTime(d)) { a.prog = 0; a.pop = 0.3; dropItem(d.prod, a.x, a.y + 14); }
    } else {
      a.hunger = 0; a.dying += dt;
      if (a.dying > (chill() ? CHILL.starve : 8)) { S.animals.splice(i, 1); toast(`Một con ${d.name} đã chết đói!`); continue; }
    }
    if (a.pop > 0) a.pop -= dt;
    a.hurt = Math.max(0, (a.hurt || 0) - dt);
    if (a.eat > 0) { a.eat -= dt; continue; }
    if (a.gx >= 0 && !(S.grass[a.gy][a.gx] >= 1)) a.gx = -1;
    if (a.hunger < 0.45 && a.gx < 0) { const g = findGrass(a); if (g) { a.gx = g[0]; a.gy = g[1]; a.tx = g[2]; a.ty = g[3]; } }
    const dd = dist(a.x, a.y, a.tx, a.ty);
    if (dd < 3) {
      if (a.gx >= 0) { S.grass[a.gy][a.gx] = 0; a.gx = -1; a.hunger = Math.min(1, a.hunger + 0.55); a.eat = 0.7; continue; }
      if (a.wait > 0) a.wait -= dt;
      else { a.tx = rnd(PX0 + 24, PX1 - 24); a.ty = rnd(PY0 + 30, PY1 - 18); a.wait = rnd(0.3, 1.8); }
    } else walk(a, a.tx, a.ty, d.speed * (a.gx >= 0 ? 1.3 : 1), dt);
  }
  for (let i = S.items.length - 1; i >= 0; i--) {
    const it = S.items[i]; it.life -= dt;
    if (it.life <= 0) { S.items.splice(i, 1); if (ITEMS[it.k].size) toast(`${PRED[it.k].name} đã phá lồng chạy mất!`); }
  }
  while (S.bearQ.length && S.t >= S.bearQ[0]) {
    S.bearQ.shift();
    spawnPredator(isFree() && Math.random() < 0.4 ? 'sutu' : 'gau');
  }
  S.killCd = Math.max(0, S.killCd - dt);
  for (let i = S.bears.length - 1; i >= 0; i--) {
    const b = S.bears[i]; b.life -= dt; b.shake = Math.max(0, b.shake - dt);
    const P = PRED[b.kind || 'gau'];
    // a guard on duty draws the predator into a fight; it only hunts animals when no guard can stand
    const foe = isFree() ? S.gd.filter(g => g.st === 'post').sort((p, q) => dist(p.x, p.y, b.x, b.y) - dist(q.x, q.y, b.x, b.y))[0] : null;
    if (foe) {
      b.life = Math.max(b.life, 5);
      if (walk(b, foe.x + (b.x < foe.x ? -30 : 30), foe.y, 60, dt) < 40) {
        b.fight = true; b.cd -= dt;
        if (b.cd <= 0) { b.cd = P.atkCd; foe.hp -= b.dmg; foe.hurt = 0.25; S.fx.push({ t: 'txt', txt: '-' + b.dmg, x: foe.x, y: foe.y - 30, life: 0.8, c: '#c8372d' }); if (foe.hp <= 0) knockOut(foe); }
      }
      continue;
    }
    // chase and lock onto the nearest animal (bear: 8 bites, lion: 5 bites, 2s per bite)
    if (!b.prey || !S.animals.includes(b.prey)) {
      b.prey = S.animals.slice().sort((p, q) => dist(p.x, p.y, b.x, b.y) - dist(q.x, q.y, b.x, b.y))[0] || null;
    }
    const prey = b.prey;
    if (prey) {
      b.life = Math.max(b.life, 5);
      walk(b, prey.x + (b.x < prey.x ? -24 : 24), prey.y, 82, dt);
      if (dist(b.x, b.y, prey.x, prey.y) < 44) {
        b.fight = true; b.cd -= dt;
        if (b.cd <= 0) {
          const biteDmg = prey.maxHp / P.bites;
          b.cd = P.atkCd; prey.hp -= biteDmg; prey.hurt = 0.25; sfx('thud');
          const shownDmg = Math.round(biteDmg * 100) / 100;
          S.fx.push({ t: 'img', img: 'collision', x: prey.x + rnd(-8, 8), y: prey.y - 10, life: 0.3, s: 32 });
          S.fx.push({ t: 'txt', txt: '-' + shownDmg, x: prey.x, y: prey.y - 26, life: 0.75, c: '#c8372d' });
          if (prey.hp <= 1e-6) {
            const idx = S.animals.indexOf(prey);
            if (idx >= 0) S.animals.splice(idx, 1);
            b.prey = null;
            toast(`${P.name} đã hạ gục một con ${ANIMALS[prey.k].name}!`);
          }
        }
      } else b.fight = false;
      continue;
    }
    b.fight = false;
    if (b.life <= 0) { if (walk(b, PX1 + 100, b.y, 60, dt) < 30) S.bears.splice(i, 1); continue; }
    if (walk(b, b.tx, b.ty, 42, dt) < 4) { b.tx = rnd(PX0 + 30, PX1 - 30); b.ty = rnd(PY0 + 30, PY1 - 30); }
  }
  for (let i = S.fx.length - 1; i >= 0; i--) { const f = S.fx[i]; f.life -= dt; if (f.t === 'txt') f.y -= 30 * dt; if (f.vy) f.y += f.vy * dt; if (f.life <= 0) S.fx.splice(i, 1); }
  if (!isFree() && S.L.goals.every(g => goalVal(g) >= g.n)) win();
}
function win() {
  S.done = true;
  const t = S.t, g = S.L.gold, stars = t <= g ? 3 : t <= g * 1.6 ? 2 : 1;
  save.stars[S.lv] = Math.max(save.stars[S.lv] || 0, stars);
  save.unlocked = Math.max(save.unlocked, Math.min(LEVELS.length - 1, S.lv + 1));
  writeSave();
  $('winTitle').textContent = S.lv === LEVELS.length - 1 ? 'Bạn đã phá đảo!' : `Hoàn thành màn ${S.lv + 1}!`;
  $('winStars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  $('winText').textContent = `Thời gian: ${fmt(t)} · Mốc 3 sao: ${fmt(g)}`;
  $('winNext').hidden = S.lv >= LEVELS.length - 1;
  openM('mWin');
}
const fmt = t => t >= 3600 ? `${Math.floor(t / 3600)}g ${String(Math.floor(t / 60) % 60).padStart(2, '0')}p` : `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

// ================= hud =================
let hudT = 0, hudKey = '';
function updateHud() {
  const parts = [
    `${ic('coin')} ${nf(S.coins)}`,
    `⏱ ${fmt(S.t)}${!isFree() && S.t <= S.L.gold ? ' ★★★' : ''}`,
    `${ic('droplet')} ${S.water}/${WATER_MAX()}`,
    `${ic('package')} ${whCount()}/${CAP()}`,
    isFree() ? (FARM_SLOT === 3 ? `<span class="goal">${ic('sheaf-of-rice')} Thung lũng Lúa · giá +25%</span>` : '') + `<span class="goal">${ic('glowing-star')} Cấp ${S.flv}</span><span class="goal">${ic(HOUSES[S.house].img)} ${HOUSES[S.house].name}</span><span class="goal">${ic('money-bag')} Giá trị trại: ${nf(farmValue())}</span>` + (S.house ? `<span class="goal ok">Giá bán +${S.house * 10}%</span>` : '')
      : S.L.goals.map(g => `<span class="goal ${goalVal(g) >= g.n ? 'ok' : ''}">${goalLabel(g)}</span>`).join(''),
  ];
  const key = parts.join('|');
  if (key !== hudKey) {
    hudKey = key;
    $('hMoney').innerHTML = parts[0]; $('hTime').innerHTML = parts[1]; $('hWater').innerHTML = parts[2]; $('hStore').innerHTML = parts[3]; $('goals').innerHTML = parts[4];
  }
  for (const b of $('buy').querySelectorAll('[data-buy]')) b.disabled = !b.hasAttribute('data-locked') && S.coins < ANIMALS[b.dataset.buy].price;
  const wb = $('wildBadge');
  if (wb && isFree()) {
    wb.hidden = false;
    wb.textContent = S.bears.length ? `⚔️ ${S.bears.length}` : `${Math.max(1, Math.ceil(S.nextBear))}s`;
  }
}

