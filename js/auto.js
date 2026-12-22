// ================= auto play =================
// "Tự động chơi": a helper bot that collects goods, refills the well, plants grass, runs the
// factories, fights predators and sends the truck. With it on, the game keeps running even
// while the browser tab is in the background (see bgTick in screens.js).
const AUTO = { on: false, t: 0, truckWait: 0 };
let FARM_BG = false; // the farm runs itself while the player is on another map
try { AUTO.on = localStorage.getItem('nongtrai_auto') === '1'; } catch (e) {}
function setAuto(on) {
  AUTO.on = on;
  try { localStorage.setItem('nongtrai_auto', on ? '1' : '0'); } catch (e) {}
  paintAuto();
  if (on && S && !$('game').hidden && !S.done) { S.paused = false; $('pauseBtn').textContent = 'Tạm dừng'; }
  toast(on ? 'Đã bật tự động chơi. Chuyển sang tab khác game vẫn chạy tiếp.' : 'Đã tắt tự động chơi.');
}
function paintAuto() {
  for (const b of document.querySelectorAll('.autoBtn')) {
    if (!b.dataset.short) b.textContent = `🤖 Tự động: ${AUTO.on ? 'bật' : 'tắt'}`;
    b.setAttribute('aria-pressed', AUTO.on);
    b.classList.toggle('g', AUTO.on); b.classList.toggle('s', !AUTO.on);
  }
}
document.addEventListener('click', e => { if (e.target.closest('.autoBtn')) setAuto(!AUTO.on); });

// goods that a built factory still needs stay in the warehouse; everything else may be sold
function neededInputs() {
  const need = new Set();
  for (const id in S.bld) if (BUILD[id].x != null) need.add(BUILD[id].in);
  return need;
}
function autoTruck() {
  if (S.truck.away > 0 || $('mTruck').classList.contains('on') || (S.dv && S.dv.job)) return;
  const used = whCount();
  if (!used) return;
  const full = used >= CAP() * 0.85;
  const need = neededInputs();
  S.truck.load = {};
  for (const k of Object.keys(ITEMS).sort((a, b) => ITEMS[b].sell - ITEMS[a].sell)) if (full || !need.has(k)) loadItem(k, Math.max(0, (S.wh[k] || 0) - shipKeep(k)));
  const sz = loadSize();
  // wait for a decent load unless the warehouse is nearly full
  if (!sz || (!full && sz < Math.min(TRUCK_CAP() * 0.5, 8) && AUTO.truckWait < 25)) { unloadTruck(); return; }
  AUTO.truckWait = 0;
  S.truck.value = loadValue();
  S.truck.load = {}; S.truck.away = S.truck.total = TRUCK_TIME();
  S.fx.push({ t: 'img', img: 'dashing-away', x: TRUCK.x + TRUCK.w - 20, y: TRUCK.y + 66, life: 0.8, s: 50 });
}
function autoPlant() {
  if (!grassWanted() || S.water < 1) return;
  const empty = [];
  for (let r = 0; r < GR; r++) for (let c = 0; c < GC; c++) if (!S.grass[r][c]) empty.push([PX0 + c * CELL + CELL / 2, PY0 + r * CELL + CELL / 2]);
  if (!empty.length) return;
  // plant near the hungriest animal so it does not have to walk far
  const a = S.animals.slice().sort((p, q) => p.hunger - q.hunger)[0];
  if (a) empty.sort((p, q) => dist(p[0], p[1], a.x, a.y) - dist(q[0], q[1], a.x, a.y));
  plant(empty[0][0], empty[0][1]);
}
function autoPlay(dt) {
  if (!(AUTO.on || FARM_BG) || !S || S.done) return;
  AUTO.t -= dt; AUTO.truckWait += dt;
  if (AUTO.t > 0) return;
  AUTO.t = 0.35;
  // pick up the goods that are closest to spoiling first
  const items = S.items.slice().sort((a, b) => a.life - b.life);
  let picked = 0;
  for (const it of items) { if (picked >= 3) break; if (collect(it)) picked++; else break; }
  if (S.bears.length) hitBear(S.bears[0], isFree() ? playerClickDmg(S.bears[0]) : 1, '#ff9800');
  if (S.water <= 1 && !S.wellBusy && S.water < WATER_MAX() && S.coins >= WELL_COST + 50) clickWell();
  autoPlant();
  for (const id in S.bld) { const st = S.bld[id]; if (BUILD[id].x != null && !st.busy && S.wh[BUILD[id].in] > 0) startBatch(id); }
  autoTruck();
}
