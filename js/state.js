// ================= save =================
let save = { unlocked: 0, stars: [] };
let FREE_KEY = 'nongtrai_tudo', FARM_SLOT = 1;
let freeData = null;
// one coin purse shared by every map (farms, empire, city)
const PURSE_KEY = 'nongtrai_vi';
let purse = 0, purseSet = false;
function loadPurse() {
  try { const v = JSON.parse(localStorage.getItem(PURSE_KEY) || 'null'); if (typeof v === 'number') { purse = v; purseSet = true; return; } } catch (e) {}
  try { const d = JSON.parse(localStorage.getItem('nongtrai_tudo') || 'null'); if (d && typeof d.coins === 'number') { purse = d.coins; purseSet = true; } } catch (e) {}
}
function writePurse() { purseSet = true; try { localStorage.setItem(PURSE_KEY, JSON.stringify(Math.round(purse))); } catch (e) {} }
const map1Data = () => { if (FARM_SLOT === 1) return freeData; try { return JSON.parse(localStorage.getItem('nongtrai_tudo') || 'null'); } catch (e) { return null; } };
// switch which farm save (map 1 or map 3) the farm screen uses
function useFarm(slot) {
  if (FARM_SLOT === slot) return;
  if (S && S.mode === 'free') { saveFree(); S = null; }
  FARM_SLOT = slot; FREE_KEY = slot === 3 ? 'nongtrai_tudo_m3' : 'nongtrai_tudo';
  loadFree();
}
function loadSave() {
  const hot = window.claude?.hot?.data;
  if (hot && hot.save) { save = hot.save; return; }
  try { const s = JSON.parse(localStorage.getItem('nongtrai_hoiha') || 'null'); if (s && typeof s.unlocked === 'number') save = s; } catch (e) {}
}
function writeSave() { try { localStorage.setItem('nongtrai_hoiha', JSON.stringify(save)); } catch (e) {} }
function freeSnap() {
  if (!isFree()) return freeData;
  return {
    coins: S.coins, t: S.t, water: S.water, house: S.house, up: S.up, veh: S.veh, ex: S.ex, wh: S.wh, got: S.got,
    bld: Object.fromEntries(Object.keys(S.bld).map(k => [k, { busy: 0, lv: blv(S.bld[k]) }])), slot: S.slot, flv: S.flv,
    animals: S.animals.map(a => ({ k: a.k, x: a.x, y: a.y, hunger: Math.max(0.3, a.hunger), prog: a.prog, hp: Math.round(a.hp) })),
    items: S.items.filter(i => !ITEMS[i.k].size).map(i => ({ k: i.k, x: i.x, y: i.y, life: i.life })),
    truck: { away: S.truck.away, value: S.truck.value, total: S.truck.total },
    grass: S.grass, nextBear: S.nextBear, autoWild: true, hire: S.hire, hireSpd: S.hireSpd, fac: S.fac || 0, facSpd: S.facSpd || 0, farmer: S.farmer || 0, farmerSpd: S.farmerSpd || 0, driver: S.driver || 0, guard: S.guard, guardLv: S.guardLv || 1, gdHp: S.gd.map(g => Math.round(g.hp)), hosp: S.hosp,
  };
}
function saveFree() {
  if (!isFree()) return;
  freeData = freeSnap();
  try { localStorage.setItem(FREE_KEY, JSON.stringify(freeData)); } catch (e) {}
  purse = S.coins; writePurse();
}
function loadFree() {
  const hot = window.claude?.hot?.data;
  if (hot && hot.free) { freeData = hot.free; return; }
  try { freeData = JSON.parse(localStorage.getItem(FREE_KEY) || 'null'); } catch (e) { freeData = null; }
}
window.claude?.hot?.snapshot?.(() => ({ save, free: freeSnap() }));

// ================= dom & view =================
const $ = id => document.getElementById(id);
const cv = $('cv'), ctx = cv.getContext('2d');
const dpr = Math.min(2, window.devicePixelRatio || 1);
let VW = 960, VH = 600, camX = 0, camY = 0, SC = 1, OX = 0, ZOOM = 1;
const setCam = v => { camY = H <= VH ? (H - VH) / 2 : Math.max(0, Math.min(v, H - VH)); };
const setCamX = v => { camX = VW >= W ? 0 : Math.max(0, Math.min(v, W - VW)); };
const canScroll = () => H > VH + 1 || VW < W - 1;
function fit() {
  const st = $('stage'), cw = st.clientWidth, ch = st.clientHeight;
  if (!cw || !ch) return;
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
  // show the whole farm when it stays readable; on small screens keep sprites big and pan instead
  const all = Math.min(cw / W, ch / H), legible = Math.min(0.75, ch / H, cw / 420);
  SC = Math.max(all, legible) * ZOOM;
  VW = cw / SC; VH = ch / SC; OX = VW > W ? (VW - W) / 2 : 0;
  setCam(camY); setCamX(camX);
}
new ResizeObserver(fit).observe($('stage'));
function zoomBy(f) {
  const cx = camX + Math.min(VW, W) / 2, cy = camY + VH / 2;
  ZOOM = f ? Math.max(1, Math.min(2.6, ZOOM * f)) : 1;
  fit(); setCamX(cx - VW / 2); setCam(cy - VH / 2);
}
$('zIn').onclick = () => zoomBy(1.25);
$('zOut').onclick = () => zoomBy(0.8);
$('zFit').onclick = () => zoomBy(0);

let toastT = 0;
let MUTE = false;
function toast(msg) {
  if (MUTE) return; const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200); }
function openM(id) { $(id).classList.add('on'); }
function closeM(id) { $(id).classList.remove('on'); }
document.addEventListener('click', e => { const c = e.target.closest('[data-close]'); if (c) closeM(c.dataset.close); });

// ================= state =================
function baseState(mode, L) {
  return { mode, L, t: 0, coins: L.start, water: 0, wellBusy: 0, animals: [], items: [], bears: [], fx: [],
    grass: [], wh: {}, got: {}, bld: {}, slot: {}, flv: 1, up: { kho: 0, xe: 0, gieng: 0, dat: 0 }, house: 0, veh: {}, ex: {},
    truck: { away: 0, load: {}, value: 0, total: 10 }, bearQ: [...L.bears], done: false, paused: true, killCd: 0, fullT: 0 };
}
function newLevel(i) {
  S = baseState('level', LEVELS[i]); S.lv = i;
  for (const id of S.L.bld) S.slot[LEVEL_SLOTS[id]] = id;
  layout();
  S.water = WATER_MAX();
  for (const [k, n] of Object.entries(S.L.animals)) for (let j = 0; j < n; j++) spawnAnimal(k);
  for (let j = 0; j < 3; j++) plant(rnd(PX0 + 60, PX1 - 60), rnd(PY0 + 50, PY1 - 50), true);
  buildShop(); updateHud();
}
function newFree(d) {
  S = baseState('free', FREE_L); S.lv = -1;
  Object.assign(S, { nextBear: nextWildCd(), autoWild: true, dog: { x: 430, y: WH.y + 84 }, wk: [], hire: 0, hireSpd: 0, facWk: [], fac: 0, facSpd: 0, fm: [], farmer: 0, farmerSpd: 0, driver: 0, dv: null, gd: [], guard: 0, guardLv: 1, gdHp: [], hosp: 0, saveT: 3 });
  if (d) {
    if (Array.isArray(d.gdHp)) S.gdHp = d.gdHp;
    if (typeof d.guardLv === 'number') S.guardLv = Math.max(1, Math.min(GUARD.dmgCost.length + 1, Math.round(d.guardLv)));
    for (const k of ['coins', 't', 'water', 'house', 'nextBear', 'flv', 'hire', 'hireSpd', 'fac', 'facSpd', 'farmer', 'farmerSpd', 'driver', 'guard', 'hosp']) if (typeof d[k] === 'number') S[k] = d[k];
    if (!Number.isFinite(S.nextBear) || S.nextBear > WILD_MAX_CD || S.nextBear <= 0) S.nextBear = nextWildCd();
    S.autoWild = true;
    if (d.ex && d.ex.nguoilam && !d.hire) S.hire = 1; // the old single helper becomes the first hire
    for (const k of ['veh', 'ex', 'wh', 'got', 'bld', 'slot']) if (d[k]) S[k] = d[k];
    // older saves: factories had fixed plots, and there was no farm level yet
    for (const id in S.bld) if (!Object.values(S.slot).includes(id)) S.slot[OLD_SLOTS[id] || 't0'] = id;
    for (const id in S.bld) S.flv = Math.max(S.flv, BUILD[id].lv);
    for (const a of d.animals || []) if (ANIMALS[a.k]) S.flv = Math.max(S.flv, ANIMALS[a.k].lv);
    S.up = Object.assign(S.up, d.up || {});
    if (Array.isArray(d.grass)) S.grass = d.grass;
    layout();
    (d.animals || []).forEach(a => { if (ANIMALS[a.k]) S.animals.push(mkAnimal(a.k, Math.min(a.x, PX1 - 20), Math.min(a.y, PY1 - 15), a.hunger, a.prog, typeof a.hp === 'number' ? a.hp : undefined)); });
    (d.items || []).forEach(i => { if (ITEMS[i.k]) S.items.push({ k: i.k, x: i.x, y: i.y, life: Math.min(itemLife(), i.life), born: rnd(0, 3) }); });
    if (d.truck) S.truck = { away: d.truck.away || 0, value: d.truck.value || 0, total: d.truck.total || 10, load: {} };
  } else {
    layout();
    S.water = WATER_MAX();
    for (const [k, n] of Object.entries(FREE_L.animals)) for (let j = 0; j < n; j++) spawnAnimal(k);
    for (let j = 0; j < 3; j++) plant(rnd(PX0 + 60, PX1 - 60), rnd(PY0 + 50, PY1 - 50), true);
  }
  if (purseSet) S.coins = purse; else { purse = S.coins; writePurse(); }
  buildShop(); updateHud();
}
function mkAnimal(k, x, y, hunger = 1, prog = rnd(0, 3), hp) {
  const maxHp = ANIMALS[k].hp;
  return { k, x, y, tx: x, ty: y, hunger, prog, hp: typeof hp === 'number' ? Math.max(1, Math.min(maxHp, hp)) : maxHp, maxHp, hurt: 0, dying: 0, wait: 0, eat: 0, gx: -1, gy: -1, seed: rnd(0, 6), dirR: Math.random() < 0.5 };
}
function spawnAnimal(k) {
  const a = mkAnimal(k, rnd(PX0 + 40, PX1 - 40), rnd(PY0 + 40, PY1 - 30));
  S.animals.push(a);
  S.fx.push({ t: 'img', img: 'sparkles', x: a.x, y: a.y - 10, life: 0.8, s: 50 });
}
const whCount = () => Object.entries(S.wh).reduce((s, [k, n]) => s + n * (ITEMS[k].size || 1), 0);
const animalCount = k => S.animals.filter(a => a.k === k).length;
function farmValue() {
  let v = HOUSES.slice(0, S.house + 1).reduce((s, h) => s + h.price, 0);
  for (const x of VEHICLES) if (S.veh[x.id]) v += x.price;
  for (const x of EXTRAS) if (S.ex[x.id]) v += x.price;
  v += HIRE.cost.slice(0, S.hire || 0).reduce((a, c) => a + c, 0) + HIRE.speedCost.slice(0, S.hireSpd || 0).reduce((a, c) => a + c, 0) + FARMER.cost.slice(0, S.farmer || 0).reduce((a, c) => a + c, 0) + FARMER.speedCost.slice(0, S.farmerSpd || 0).reduce((a, c) => a + c, 0) + (S.driver ? DRIVER.cost : 0) + WORKER.cost.slice(0, S.fac || 0).reduce((a, c) => a + c, 0) + WORKER.speedCost.slice(0, S.facSpd || 0).reduce((a, c) => a + c, 0) + GUARD.cost.slice(0, S.guard || 0).reduce((a, c) => a + c, 0) + GUARD.dmgCost.slice(0, (S.guardLv || 1) - 1).reduce((a, c) => a + c, 0) + (S.hosp ? HOSP.build + HOSP.up.slice(0, S.hosp - 1).reduce((a, c) => a + c, 0) : 0);
  for (const k in S.bld) { v += BUILD[k].price; for (let l = 1; l < blv(S.bld[k]); l++) v += Math.round(BUILD[k].price * BLV.cost[l - 1]); }
  v += FLV_COST.slice(0, S.flv).reduce((a, c) => a + c, 0);
  for (const k in UPG) v += UPG[k].cost.slice(0, S.up[k] || 0).reduce((s, c) => s + c, 0);
  for (const a of S.animals) v += ANIMALS[a.k].price;
  return v;
}
function goalVal(g) { return g.t === 'coins' ? S.coins : g.t === 'animal' ? animalCount(g.k) : (S.got[g.k] || 0); }
function goalLabel(g) {
  if (g.t === 'coins') return `${ic('coin')} ${nf(Math.min(S.coins, g.n))}/${nf(g.n)} xu`;
  if (g.t === 'animal') return `${ic(ANIMALS[g.k].img)} ${Math.min(goalVal(g), g.n)}/${g.n} ${ANIMALS[g.k].name}`;
  return `${ic(ITEMS[g.k].img)} ${Math.min(goalVal(g), g.n)}/${g.n} ${ITEMS[g.k].name}`;
}

