// ================= world: maps won in the empire, garrisons and rebel raids =================
// Taking strongholds in Map 2 opens new maps. A new map must keep a garrison: the old lords
// raid it every few minutes, and if the raid is stronger than the garrison the map is lost
// until it is retaken in Map 2.
const MAPS = {
  3: { name: 'Thung lũng Lúa',  img: 'sheaf-of-rice', need: 3, retake: 2, base: 18000, every: 300, desc: 'Nông trại mới, đất màu mỡ, hàng bán giá +25%' },
  4: { name: 'Thành phố Biển',  img: 'cityscape',     need: 6, retake: 5, base: 42000, every: 300, desc: 'Xây nhà cửa, khách sạn, bến cảng bên bờ biển' },
};
const RAID_GROW = 1.2, RAID_WARN = 30;
EP.gar = EP.gar || {}; EP.lost = EP.lost || {}; EP.thr = EP.thr || {};
const conquered = m => EP.stage >= MAPS[m].need;
const mapOpen = m => conquered(m) && !EP.lost[m];
const unitPow = k => { const u = EU[k], l = Math.max(1, ebl(u.b)); return u.hp * (1 + 0.2 * (l - 1)) * u.atk * (1 + 0.15 * ebl('ren')); };
const garOf = m => EP.gar[m] || (EP.gar[m] = {});
const garCount = m => Object.values(garOf(m)).reduce((s, n) => s + n, 0);
const garPow = m => Object.entries(garOf(m)).reduce((s, [k, n]) => s + unitPow(k) * n, 0);
const thrOf = m => EP.thr[m] || (EP.thr[m] = { t: MAPS[m].every, n: 0 });
const raidPow = m => Math.round(MAPS[m].base * RAID_GROW ** thrOf(m).n);
const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function garPill(m) {
  if (!mapOpen(m)) return '';
  const ok = garPow(m) >= raidPow(m), th = thrOf(m);
  return `<span class="goal ${ok ? 'ok' : ''}" style="${ok ? '' : 'background:#ffd9d4;border-color:#c8372d'}">🛡 Đồn trú ${nf(garPow(m) / 1000)}k/${nf(raidPow(m) / 1000)}k · giặc đến sau ${mmss(th.t)}</span>`;
}
let worldSaveT = 5;
function tickWorld(dt) {
  if (!EP.open) return;
  for (const m in MAPS) {
    if (!mapOpen(m)) continue;
    const th = thrOf(m), before = th.t;
    th.t -= dt;
    if (before > RAID_WARN && th.t <= RAID_WARN) toast(`⚠️ Giặc sắp đánh ${MAPS[m].name} trong ${RAID_WARN} giây! ` + (garPow(m) >= raidPow(m) ? 'Quân đồn trú đủ mạnh.' : 'Quân đồn trú chưa đủ, hãy gửi thêm!'));
    if (th.t <= 0) raid(m);
  }
  worldSaveT -= dt; if (worldSaveT <= 0) { worldSaveT = 5; saveEP(); }
}
function raid(m) {
  const th = thrOf(m), rp = raidPow(m), gp = garPow(m), M = MAPS[m];
  th.t = M.every;
  if (gp >= rp && gp > 0) {
    const f = Math.min(0.9, 0.5 * rp / gp), g = garOf(m);
    for (const k in g) g[k] = Math.max(0, g[k] - Math.round(g[k] * f));
    th.n++;
    const loot = Math.round(rp / 40); addGold(loot); saveGold();
    toast(`🛡 Quân đồn trú đã đánh lui giặc ở ${M.name}! +${nf(loot)} xu. Lần sau giặc mạnh hơn.`);
  } else {
    EP.gar[m] = {}; EP.lost[m] = true;
    toast(`🔥 ${M.name} đã bị giặc chiếm lại! Vào Map 2 để đánh chiếm lại.`);
    // kick the player out if they are standing in the lost map
    if ((+m === 3 && FARM_SLOT === 3 && S && S.mode === 'free' && !$('game').hidden) || (+m === 4 && !$('city').hidden)) {
      showMenu();
      eMsg(`${M.name} đã thất thủ`, 'Quân đồn trú không đủ mạnh nên giặc đã chiếm lại vùng đất này. Nhà cửa và tài sản vẫn còn, hãy đánh chiếm lại trong Map 2 rồi vào tiếp.',
        [['Để sau', 's', () => {}], ['Đánh chiếm lại', 'g', () => retakeMap(m)]]);
    }
  }
  saveEP();
}
// garrison panel: hire troops straight into a map, or send the troops on the battlefield
const GAR_MUL = 1.2;
function renderGar() {
  const ms = Object.keys(MAPS).filter(m => conquered(m));
  const onField = E && !E.done && !$('empire').hidden ? E.units.filter(u => u.team > 0).length : 0;
  let html = `<p style="margin:0 0 4px">Giặc cũ sẽ quay lại đánh chiếm các vùng đất mới. Giữ sức mạnh đồn trú lớn hơn sức mạnh giặc. Tuyển thẳng vào đồn giá gấp ${GAR_MUL} lần, hoặc gửi quân đang có ở chiến trường Map 2. Đang có <b>${nf(gold())} xu</b>.</p>`;
  if (!ms.length) html += `<p>Chưa chiếm được vùng đất nào. Chiếm ${ESTAGE[MAPS[3].need - 1].name} (trận ${MAPS[3].need}) để mở Map 3.</p>`;
  for (const m of ms) {
    const M = MAPS[m], g = garOf(m), th = thrOf(m);
    html += `<h3>${ic(M.img)} Map ${m}: ${M.name}</h3>`;
    if (EP.lost[m]) { html += `<div class="row"><span class="nm">🔥 Đang bị giặc chiếm<br><small>Đánh thắng để lấy lại vùng đất, nhà cửa vẫn còn nguyên.</small></span><button class="btn g" data-retake="${m}">Đánh chiếm lại</button></div>`; continue; }
    const ok = garPow(m) >= raidPow(m);
    html += `<div class="row"><span class="nm">${ok ? '✅' : '⚠️'} Sức mạnh đồn trú ${nf(garPow(m) / 1000)}k / giặc ${nf(raidPow(m) / 1000)}k<br><small>Giặc đến sau ${mmss(th.t)} · đã đánh lui ${th.n} lần · ${garCount(m)} quân: ${Object.entries(g).filter(([, n]) => n).map(([k, n]) => `${EU[k].name} ${n}`).join(', ') || 'chưa có ai'}</small></span>`
      + (onField ? `<button class="btn" data-send="${m}">Gửi ${onField} quân từ chiến trường</button>` : '') + '</div>';
    html += '<div class="row" style="gap:6px">' + Object.keys(EU).map(k => {
      const c = Math.round(EU[k].cost * GAR_MUL), can = canRecruit(k);
      return `<button class="btn ${can ? 'g' : ''}" data-gar="${m}" data-k="${k}" ${!can || gold() < c ? 'disabled' : ''} title="${can ? '' : 'Cần ' + EB[EU[k].b].name}">${ic(EU[k].img)} +5 · ${nf(c * 5)}</button>`;
    }).join('') + '</div>';
  }
  $('garRows').innerHTML = html;
}
function openGar() { renderGar(); openM('mGar'); }
$('garRows').addEventListener('click', e => {
  const r = e.target.closest('[data-retake]'); if (r) { closeM('mGar'); retakeMap(r.dataset.retake); return; }
  const s = e.target.closest('[data-send]');
  if (s && E && !E.done) {
    const m = s.dataset.send, g = garOf(m); let n = 0;
    E.units = E.units.filter(u => { if (u.team > 0) { g[u.k] = (g[u.k] || 0) + 1; n++; return false; } return true; });
    saveEP(); toast(`Đã gửi ${n} quân tới đồn ${MAPS[m].name}`); renderGar(); return;
  }
  const b = e.target.closest('[data-gar]'); if (!b) return;
  const m = b.dataset.gar, k = b.dataset.k, c = Math.round(EU[k].cost * GAR_MUL) * 5;
  if (!canRecruit(k) || gold() < c) return;
  addGold(-c); garOf(m)[k] = (garOf(m)[k] || 0) + 5; saveEP(); saveGold(); sfx('up'); renderGar();
});
function retakeMap(m) {
  if (!EP.open) return;
  enterEmpire(() => startBattle(MAPS[m].retake, +m));
}
// menu cards for maps 3 and 4
function worldMenu() {
  for (const m in MAPS) {
    const M = MAPS[m], b = $('m' + m + 'Btn'); if (!b) continue;
    const sub = $('m' + m + 'Sub');
    if (!conquered(m)) { sub.textContent = `🔒 Chiếm thành thứ ${M.need} ở Map 2 (${ESTAGE[M.need - 1].name}) để mở · ${M.desc}`; b.classList.add('locked'); continue; }
    b.classList.toggle('locked', !!EP.lost[m]);
    sub.textContent = EP.lost[m] ? '🔥 Bị giặc chiếm lại! Bấm để đánh chiếm lại' : `${M.desc} · đồn trú ${nf(garPow(m) / 1000)}k/${nf(raidPow(m) / 1000)}k · giặc đến sau ${mmss(thrOf(m).t)}`;
  }
}
function openMap(m) {
  const M = MAPS[m];
  if (!conquered(m)) { eMsg(`Map ${m}: ${M.name}`, `Vùng đất này đang do giặc giữ. Vào Map 2: Đế chế và chiếm thành thứ ${M.need} (${ESTAGE[M.need - 1].name}) để mở. ${M.desc}.`, [['Đã hiểu', 'g', () => {}]]); return; }
  if (EP.lost[m]) { eMsg(`${M.name} đang bị giặc chiếm`, 'Hãy đánh chiếm lại trong Map 2. Nhà cửa và tài sản ở đây vẫn còn nguyên.', [['Để sau', 's', () => {}], ['Đánh chiếm lại', 'g', () => retakeMap(m)]]); return; }
  if (+m === 3) { useFarm(3); startFree(); } else enterCity();
}
$('m3Btn').onclick = () => openMap(3);
$('m4Btn').onclick = () => openMap(4);
