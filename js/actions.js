// ================= actions =================
function plant(x, y, free) {
  if (!free) {
    if (S.water < 1) { toast('Hết nước! Bấm vào giếng để lấy nước'); return; }
    S.water--;
    S.fx.push({ t: 'img', img: 'droplet', x, y: y - 20, life: 0.6, s: 30 });
  }
  for (let r = 0; r < GR; r++) for (let c = 0; c < GC; c++) {
    const cx = PX0 + c * CELL + CELL / 2, cy = PY0 + r * CELL + CELL / 2;
    if (dist(cx, cy, x, y) < 44 && !S.grass[r][c]) S.grass[r][c] = 0.01; // grows in
  }
}
function dropItem(k, x, y) {
  S.items.push({ k, x: x + rnd(-10, 10), y: y + rnd(-4, 8), life: ITEMS[k].size ? 12 : itemLife(), born: S.t });
}
function collect(it) {
  const size = ITEMS[it.k].size || 1;
  if (whCount() + size > CAP()) { if (!S.fullT) { toast('Kho đầy! Hãy chở bớt hàng đi bán'); S.fullT = 3; } return false; }
  S.wh[it.k] = (S.wh[it.k] || 0) + 1;
  S.got[it.k] = (S.got[it.k] || 0) + 1;
  S.items.splice(S.items.indexOf(it), 1);
  S.fx.push({ t: 'fly', img: ITEMS[it.k].img, x: it.x, y: it.y, tx: WH.x + WH.w / 2, ty: WH.y + 40, life: 0.6, dur: 0.6 });
  sfx('pop');
  return true;
}
function clickBuilding(id) {
  const b = BUILD[id], st = S.bld[id];
  if (!S.L.bld.includes(id)) { toast('Lô đất này chưa mở ở màn này'); return; }
  if (!st) {
    if (S.coins < b.price) { toast(`Cần ${nf(b.price)} xu để xây ${b.name}`); return; }
    S.coins -= b.price; S.bld[id] = { busy: 0, lv: 1 };
    S.fx.push({ t: 'txt', txt: '-' + nf(b.price), x: b.x + BW / 2, y: by(b) + 40, life: 1.2, c: '#c8372d' });
    S.fx.push({ t: 'img', img: 'sparkles', x: b.x + BW / 2, y: by(b) + 50, life: 1, s: 90 });
    saveFree(); return;
  }
  if (st.busy > 0) { toast(`${b.name} đang làm việc`); return; }
  if (!(S.wh[b.in] > 0)) { const m = maker(b.in); toast(`Kho chưa có ${ITEMS[b.in].name}` + (m ? ` (làm ở ${BUILD[m].name})` : '')); return; }
  startBatch(id); sfx('pop');
  S.fx.push({ t: 'fly', img: ITEMS[b.in].img, x: WH.x + WH.w / 2, y: WH.y + 30, tx: b.x + BW / 2, ty: by(b) + 60, life: 0.6, dur: 0.6 });
}
// a batch takes as many inputs as the factory level allows (1 input = 1 product)
function startBatch(id) {
  const b = BUILD[id], st = S.bld[id], n = Math.min(blv(st), S.wh[b.in] || 0);
  if (n < 1) return;
  S.wh[b.in] -= n; st.n = n; st.busy = st.total = btime(id);
}
function clickWell() {
  if (S.wellBusy > 0) return;
  if (S.water >= WATER_MAX()) { toast('Giếng đã đầy nước'); return; }
  if (S.coins < WELL_COST) { toast('Không đủ tiền lấy nước'); return; }
  S.coins -= WELL_COST; S.wellBusy = WELL_TIME;
  S.fx.push({ t: 'txt', txt: '-' + WELL_COST, x: WELL.x, y: WELL.y - 40, life: 1, c: '#c8372d' });
}
function spawnPredator(kind, xOff = 0, quiet = false) {
  const P = PRED[kind];
  S.bears.push({ kind, x: PX1 + 40 + xOff, y: rnd(PY0 + 40, PY1 - 40), tx: rnd(PX0 + 80, PX1 - 80), ty: rnd(PY0 + 30, PY1 - 30), hits: 0,
    need: isFree() ? P.hp : 5 + Math.floor(S.lv / 3), dmg: P.dmg, life: 28, shake: 0, cd: P.atkCd });
  if (!quiet) toast(`${P.name} xuất hiện!` + (isFree() && S.gd.some(g => g.st === 'post') ? ' Bảo vệ đang ra đánh!' : ' Bấm liên tục để nhốt nó!'));
}
function hitBear(b, dmg = 1, txtColor = '#c8372d') {
  b.hits += dmg; b.shake = 0.2; sfx('thud');
  S.fx.push({ t: 'img', img: 'collision', x: b.x + rnd(-14, 14), y: b.y - 16 + rnd(-10, 10), life: 0.35, s: 44 });
  if (isFree()) S.fx.push({ t: 'txt', txt: '-' + dmg, x: b.x + rnd(-10, 10), y: b.y - 34, life: 0.7, c: txtColor });
  if (b.hits >= b.need) {
    const k = b.kind || 'gau';
    S.bears.splice(S.bears.indexOf(b), 1);
    dropItem(k, b.x, b.y);
    toast(`Đã nhốt ${PRED[k].name.toLowerCase()}! Nhặt lồng vào kho để bán`);
  }
}
function knockOut(g) {
  g.hp = 0; g.job = null;
  g.st = S.hosp ? 'toHosp' : 'ko';
  toast(S.hosp ? 'Một bảo vệ bị thương, đang tự đi vào bệnh viện' : 'Một bảo vệ bị đánh gục! Hãy xây bệnh viện để chữa cho anh ấy');
}
function clickHosp() {
  if (!S.hosp) {
    if (S.coins < HOSP.build) { toast(`Cần ${nf(HOSP.build)} xu để xây bệnh viện`); return; }
    S.coins -= HOSP.build; S.hosp = 1; sfx('up');
    S.fx.push({ t: 'img', img: 'sparkles', x: HOSP.x + HOSP.w / 2, y: HOSP.y + 40, life: 1.2, s: 110 });
    toast('Đã xây bệnh viện! Bảo vệ bị thương sẽ tự vào chữa'); saveFree(); updateHud(); return;
  }
  renderHosp(); openM('mHosp');
}
function buyUp(k) {
  const u = UPG[k], c = u.cost[S.up[k]];
  if (c == null) return;
  if (S.coins < c) { toast(`Cần ${nf(c)} xu`); return; }
  S.up[k]++; S.coins -= c; sfx('up');
  if (k === 'gieng') S.water = WATER_MAX();
  if (k === 'dat') {
    layout();
    setCamX(W);
    S.fx.push({ t: 'img', img: 'sparkles', x: PX1 - EXPAND / 2, y: (PY0 + PY1) / 2, life: 1.4, s: 160 });
    toast('Trang trại đã được mở rộng!');
  } else toast(`${u.name} đã lên cấp ${S.up[k] + 1}!`);
  saveFree(); updateHud();
}

// ================= input =================
let drag = null;
const toScreen = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / SC, (e.clientY - r.top) / SC]; };
const MMW = 120;
const mmScale = () => MMW / W;
const mmPos = () => [Math.min(VW, OX + W) - MMW - 10, 10 + Math.max(0, -camY)];
function inMM(x, y) { if (!canScroll()) return false; const [mx, my] = mmPos(); return x > mx && x < mx + MMW && y > my && y < my + H * mmScale(); }
function mmJump(x, y) { const [mx, my] = mmPos(), k = mmScale(); setCam((y - my) / k - VH / 2); setCamX((x - mx) / k - VW / 2); }
cv.addEventListener('pointerdown', e => {
  if (!S) return;
  const [x, y] = toScreen(e);
  cv.setPointerCapture(e.pointerId);
  if (inMM(x, y)) { drag = { mm: true }; mmJump(x, y); return; }
  drag = { sx: x, sy: y, cy: camY, cx: camX, moved: false, x: x - OX + camX, y: y + camY };
});
cv.addEventListener('pointermove', e => {
  if (!drag) return;
  const [x, y] = toScreen(e);
  if (drag.mm) { mmJump(x, y); return; }
  if (canScroll() && Math.hypot(x - drag.sx, y - drag.sy) > 10) drag.moved = true;
  if (drag.moved) { setCam(drag.cy - (y - drag.sy)); setCamX(drag.cx - (x - drag.sx)); }
});
cv.addEventListener('pointerup', () => { const d = drag; drag = null; if (d && !d.mm && !d.moved) clickAt(d.x, d.y); });
cv.addEventListener('pointercancel', () => { drag = null; });
cv.addEventListener('wheel', e => {
  if (e.ctrlKey) { e.preventDefault(); zoomBy(e.deltaY < 0 ? 1.1 : 0.9); return; }
  if (canScroll()) { e.preventDefault(); setCam(camY + e.deltaY * 0.8); setCamX(camX + e.deltaX * 0.8); }
}, { passive: false });
addEventListener('keydown', e => {
  if (!S || $('game').hidden || document.querySelector('.modal.on')) return;
  const k = e.key.toLowerCase();
  if (k === '+' || k === '=') zoomBy(1.25);
  if (k === '-') zoomBy(0.8);
  if (!canScroll()) return;
  if (k === 'arrowdown' || k === 's') { setCam(camY + 60); e.preventDefault(); }
  if (k === 'arrowup' || k === 'w') { setCam(camY - 60); e.preventDefault(); }
  if (k === 'arrowleft' || k === 'a') { setCamX(camX - 60); e.preventDefault(); }
  if (k === 'arrowright' || k === 'd') { setCamX(camX + 60); e.preventDefault(); }
});
function clickAt(x, y) {
  if (!S || S.paused || S.done) return;
  for (let i = S.items.length - 1; i >= 0; i--) { const it = S.items[i]; if (dist(x, y, it.x, it.y) < 28) { collect(it); return; } }
  for (const b of S.bears) if (dist(x, y, b.x, b.y) < 40) { hitBear(b, isFree() ? playerClickDmg(b) : 1, '#ff9800'); return; }
  if (isFree()) for (const id in S.bld) { const b = BUILD[id]; if (b.x != null && blv(S.bld[id]) < BLV.max && dist(x, y, b.x + 18, by(b) + 18) < 20) { openBld(id); return; } }
  for (const sl of SLOTS) if (x > sl.x && x < sl.x + BW && y > sl.y && y < sl.y + BH) { const id = S.slot[sl.key]; if (id) clickBuilding(id); else if (isFree()) openPick(sl.key); return; }
  if (SIGN.on && x > SIGN.x && x < SIGN.x + SIGN.w && y > SIGN.y && y < SIGN.y + SIGN.h) { buyUp('dat'); return; }
  if (isFree() && x > HOSP.x && x < HOSP.x + HOSP.w && y > HOSP.y && y < HOSP.y + HOSP.h) { clickHosp(); return; }
  if (dist(x, y, WELL.x, WELL.y) < WELL.r + 12) { clickWell(); return; }
  if (x > TRUCK.x && x < TRUCK.x + TRUCK.w && y > TRUCK.y && y < TRUCK.y + TRUCK.h) { openTruck(); return; }
  if (isFree() && x > WH.x && x < WH.x + WH.w && y > WH.y && y < WH.y + WH.h) { renderUp(); openM('mUp'); return; }
  if (x > WH.x && x < WH.x + WH.w && y > WH.y && y < WH.y + WH.h) { toast('Kho: ' + (Object.entries(S.wh).filter(([, n]) => n > 0).map(([k, n]) => ITEMS[k].name + ' ' + n).join(', ') || 'trống')); return; }
  if (x > PX0 && x < PX1 && y > PY0 && y < PY1) plant(x, y);
}

// ================= truck =================
function openTruck() {
  if (S.truck.away > 0) { toast(`Xe đang đi chợ, còn ${Math.ceil(S.truck.away)} giây`); return; }
  renderTruck(); openM('mTruck');
}
const loadSize = () => Object.entries(S.truck.load).reduce((s, [k, n]) => s + n * (ITEMS[k].size || 1), 0);
const loadValue = () => Object.entries(S.truck.load).reduce((s, [k, n]) => s + n * price(k), 0);
function renderTruck() {
  const keys = Object.keys(ITEMS).filter(k => (S.wh[k] || 0) + (S.truck.load[k] || 0) > 0);
  const xl = S.up.xe, xc = UPG.xe.cost[xl];
  const upRow = isFree() && xc != null ? `<div class="row"><img class="ic" src="img/delivery-truck.png" alt=""><span class="nm">Xe cấp ${xl + 1}: ${TRUCK_CAP()} chỗ, ${TRUCK_TIME()} giây<br><small>Lên cấp ${xl + 2}: ${UPG.xe.vals[xl + 1]} chỗ, ${UPG.xe.time[xl + 1]} giây</small></span><button class="btn g" data-up="xe" ${S.coins < xc ? 'disabled' : ''}>Nâng cấp · ${nf(xc)} xu</button></div>` : '';
  $('truckRows').innerHTML = upRow + (keys.length ? keys.map(k => `<div class="row"><img class="ic" src="img/${ITEMS[k].img}.png" alt=""><span class="nm">${ITEMS[k].name} · ${nf(price(k))} xu<br><small>Kho: ${S.wh[k] || 0} · Trên xe: ${S.truck.load[k] || 0}</small></span>
    <button class="btn s" data-tk="-1" data-k="${k}">−1</button><button class="btn" data-tk="1" data-k="${k}">+1</button><button class="btn" data-tk="all" data-k="${k}">Hết</button></div>`).join('')
    : '<p>Kho đang trống. Hãy nhặt sản phẩm trước nhé.</p>');
  $('truckSum').textContent = `Trên xe: ${loadSize()}/${TRUCK_CAP()} chỗ · Thu về: ${nf(loadValue())} xu`;
}
function loadItem(k, n) {
  const sz = ITEMS[k].size || 1;
  while (n-- > 0 && (S.wh[k] || 0) > 0 && loadSize() + sz <= TRUCK_CAP()) { S.wh[k]--; S.truck.load[k] = (S.truck.load[k] || 0) + 1; }
}
$('truckRows').addEventListener('click', e => {
  const u = e.target.closest('[data-up]'); if (u) { buyUp('xe'); renderTruck(); return; }
  const b = e.target.closest('[data-tk]'); if (!b) return;
  const k = b.dataset.k;
  if (b.dataset.tk === '1') loadItem(k, 1);
  else if (b.dataset.tk === 'all') loadItem(k, 999);
  else if ((S.truck.load[k] || 0) > 0) { S.truck.load[k]--; S.wh[k]++; }
  renderTruck();
});
$('truckAll').onclick = () => {
  // most valuable goods first
  for (const k of Object.keys(ITEMS).sort((a, b) => ITEMS[b].sell - ITEMS[a].sell)) loadItem(k, 999);
  renderTruck();
};
function unloadTruck() { for (const [k, n] of Object.entries(S.truck.load)) S.wh[k] = (S.wh[k] || 0) + n; S.truck.load = {}; }
$('truckClose').onclick = () => { unloadTruck(); closeM('mTruck'); };
$('truckGo').onclick = () => {
  if (!loadSize()) { toast('Chưa chất hàng lên xe'); return; }
  S.truck.value = loadValue();
  S.truck.load = {}; S.truck.away = S.truck.total = TRUCK_TIME(); closeM('mTruck');
  S.fx.push({ t: 'img', img: 'dashing-away', x: TRUCK.x + TRUCK.w - 20, y: TRUCK.y + 66, life: 0.8, s: 50 });
  saveFree();
};

