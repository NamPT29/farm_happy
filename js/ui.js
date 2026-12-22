// ================= side shop =================
function buildShop() {
  const lock = k => isFree() && ANIMALS[k].lv > S.flv;
  $('buy').innerHTML = '<h3>Mua vật nuôi</h3>' + S.L.unlock.map(k => `<button class="btn g" data-buy="${k}" ${lock(k) ? 'data-locked' : ''}>${ic(ANIMALS[k].img)} ${ANIMALS[k].name} <span class="p">${lock(k) ? '🔒 Cấp ' + ANIMALS[k].lv : nf(ANIMALS[k].price)}</span></button>`).join('')
    + (isFree() ? `<h3>Phát triển</h3><button class="btn" data-open="lv">${ic('glowing-star')} Cấp trang trại <span class="p">${S.flv}</span></button><button class="btn" data-open="up">${ic('construction')} Nâng cấp</button><button class="btn" data-open="shop">${ic('house-with-garden')} Mua sắm</button><button class="btn" data-open="hire">${ic('farmer')} Thuê người <span class="p">${(S.hire || 0) + (S.fac || 0) + (S.farmer || 0) + (S.driver || 0) + (S.guard || 0)}</span></button><button class="btn" data-open="wild">${ic('crossed-swords')} Gọi thú rừng <span class="p" id="wildBadge" hidden></span></button><button class="btn s" data-open="sell">${ic('money-bag')} Bán vật nuôi</button>` + (FARM_SLOT === 3 ? `<button class="btn" data-open="gar">${ic('shield')} Đồn trú</button>` : '') : '');
  $('restartBtn').hidden = isFree();
}
$('buy').addEventListener('click', e => {
  const o = e.target.closest('[data-open]');
  if (o && S && !S.done) {
    const w = o.dataset.open;
    if (w === 'up') { renderUp(); openM('mUp'); } else if (w === 'shop') { renderShopM(); openM('mShop'); }
    else if (w === 'lv') { renderLv(); openM('mLv'); } else if (w === 'hire') { renderHire(); openM('mHire'); }
    else if (w === 'wild') { renderWild(); openM('mWild'); } else if (w === 'gar') openGar(); else { renderSell(); openM('mSell'); }
    return;
  }
  const b = e.target.closest('[data-buy]'); if (!b || !S || S.paused || S.done) return;
  const a = ANIMALS[b.dataset.buy];
  if (b.hasAttribute('data-locked')) { toast(`${a.name} mở ở trang trại cấp ${a.lv}. Bấm "Cấp trang trại" để lên cấp.`); return; }
  if (S.coins < a.price) { toast('Không đủ tiền'); return; }
  S.coins -= a.price; spawnAnimal(b.dataset.buy); sfx('up'); saveFree(); updateHud();
});
// ---- farm level, factory picking, selling animals
const fullName = id => { const b = BUILD[id], m = maker(b.in); return `${ITEMS[b.in].name}${m ? ' (từ ' + BUILD[m].name + ')' : ''} → ${ITEMS[b.out].name}`; };
function renderLv() {
  const nx = S.flv + 1, c = FLV_COST[S.flv];
  const unl = l => [...Object.keys(ANIMALS).filter(k => ANIMALS[k].lv === l).map(k => `${ic(ANIMALS[k].img)} ${ANIMALS[k].name}`),
    ...Object.keys(BUILD).filter(k => BUILD[k].lv === l).map(k => `${ic(ITEMS[BUILD[k].out].img)} ${BUILD[k].name}`)].join(' · ');
  let html = `<p style="margin:0">Trang trại đang ở <b>cấp ${S.flv}</b>. Lên cấp để mở thêm vật nuôi và nhà máy mới.</p>`;
  html += c != null ? `<div class="row"><img class="ic" src="img/glowing-star.png" alt=""><span class="nm">Lên cấp ${nx}<br><small>Mở: ${unl(nx)}</small></span><button class="btn g" id="lvBuy" ${S.coins < c ? 'disabled' : ''}>${nf(c)} xu</button></div>`
    : '<div class="row"><span class="nm">Trang trại đã đạt cấp cao nhất!</span></div>';
  html += '<h3>Lộ trình</h3>' + FLV_COST.map((_, i) => `<div class="row"><span class="nm">${i + 1 <= S.flv ? '✅' : '🔒'} Cấp ${i + 1}<br><small>${unl(i + 1)}</small></span></div>`).join('');
  $('lvRows').innerHTML = html;
}
$('lvRows').addEventListener('click', e => {
  if (!e.target.closest('#lvBuy')) return;
  const c = FLV_COST[S.flv]; if (c == null || S.coins < c) return;
  S.coins -= c; S.flv++;
  S.fx.push({ t: 'img', img: 'glowing-star', x: W / 2, y: 300, life: 1.4, s: 140 });
  sfx('up'); toast(`Trang trại lên cấp ${S.flv}! Có vật nuôi và nhà máy mới.`);
  buildShop(); saveFree(); updateHud(); renderLv();
});
let pickSlot = null;
function openPick(key) {
  pickSlot = key;
  const rows = Object.keys(BUILD).sort((a, b) => BUILD[a].lv - BUILD[b].lv || BUILD[a].price - BUILD[b].price).map(id => {
    const b = BUILD[id], built = !!S.bld[id], locked = b.lv > S.flv;
    const right = built ? '<span class="goal ok">Đã xây</span>' : locked ? `<span class="goal">🔒 Cấp ${b.lv}</span>`
      : `<button class="btn g" data-pick="${id}" ${S.coins < b.price ? 'disabled' : ''}>${nf(b.price)} xu</button>`;
    return `<div class="row"><img class="ic" src="img/${ITEMS[b.out].img}.png" alt=""><span class="nm">${b.name}<br><small>${fullName(id)} · bán ${nf(price(b.out))} xu</small></span>${right}</div>`;
  }).join('');
  $('pickRows').innerHTML = rows; openM('mPick');
}
$('pickRows').addEventListener('click', e => {
  const btn = e.target.closest('[data-pick]'); if (!btn || !pickSlot) return;
  const id = btn.dataset.pick, b = BUILD[id];
  if (S.bld[id] || S.coins < b.price || b.lv > S.flv || S.slot[pickSlot]) return;
  S.coins -= b.price; S.slot[pickSlot] = id; S.bld[id] = { busy: 0, lv: 1 };
  layout(); closeM('mPick');
  S.fx.push({ t: 'img', img: 'sparkles', x: b.x + BW / 2, y: b.y + 50, life: 1.2, s: 110 });
  S.fx.push({ t: 'txt', txt: '-' + nf(b.price), x: b.x + BW / 2, y: b.y + 30, life: 1.2, c: '#c8372d' });
  sfx('up'); toast(`Đã xây ${b.name}!`); saveFree(); updateHud();
});
function renderHire() {
  const n = S.hire || 0, c = HIRE.cost[n], sl = S.hireSpd || 0, sc = HIRE.speedCost[sl];
  const fn = S.fac || 0, fc = WORKER.cost[fn], fsl = S.facSpd || 0, fsc = WORKER.speedCost[fsl];
  const mn = S.farmer || 0, mc = FARMER.cost[mn], msl = S.farmerSpd || 0, msc = FARMER.speedCost[msl];
  const g = S.guard || 0, gc = GUARD.cost[g];
  const glv = guardLv(), gdc = GUARD.dmgCost[glv - 1];
  const names = ['Đi bộ', 'Đi nhanh', 'Chạy'];
  let html = `<h3>Người nhặt đồ</h3><p style="margin:0">Tự đi lượm sản phẩm rơi trên đất và mang vào kho. Mỗi người nhặt một món khác nhau, càng đông càng nhanh.</p>`;
  html += `<div class="row"><img class="ic" src="img/farmer.png" alt=""><span class="nm">Đang có ${n}/${HIRE.cost.length} người<br><small>${n ? 'Tốc độ: ' + names[sl] : 'Chưa thuê ai'}</small></span>`
    + (n ? `<button class="btn s" data-fire="wk">Cho nghỉ 1 · +${nf(HIRE.cost[n - 1] * REFUND)}</button>` : '')
    + (c != null ? `<button class="btn g" data-hire="wk" ${S.coins < c ? 'disabled' : ''}>Thuê thêm · ${nf(c)} xu</button>` : '<span class="goal ok">Đủ người</span>') + '</div>';
  if (n) html += `<div class="row"><img class="ic" src="img/dashing-away.png" alt=""><span class="nm">Tốc độ nhặt: ${names[sl]}<br><small>${sc != null ? 'Lên: ' + names[sl + 1] : 'Nhanh nhất rồi'}</small></span>`
    + (sc != null ? `<button class="btn g" data-hire="spd" ${S.coins < sc ? 'disabled' : ''}>${nf(sc)} xu</button>` : '<span class="goal ok">Tối đa</span>') + '</div>';
  html += `<h3>Công nhân nhà máy</h3><p style="margin:0">Tự lấy nguyên liệu trong kho và chạy đến các nhà máy đang rảnh để sản xuất tự động (bỏ qua nhà máy cấp 4 đã tự chạy).</p>`;
  html += `<div class="row"><img class="ic" src="img/worker.png" alt=""><span class="nm">Đang có ${fn}/${WORKER.cost.length} công nhân<br><small>${fn ? 'Tốc độ: ' + names[fsl] : 'Chưa thuê ai'}</small></span>`
    + (fn ? `<button class="btn s" data-fire="fac">Cho nghỉ 1 · +${nf(WORKER.cost[fn - 1] * REFUND)}</button>` : '')
    + (fc != null ? `<button class="btn g" data-hire="fac" ${S.coins < fc ? 'disabled' : ''}>Thuê thêm · ${nf(fc)} xu</button>` : '<span class="goal ok">Đủ người</span>') + '</div>';
  if (fn) html += `<div class="row"><img class="ic" src="img/dashing-away.png" alt=""><span class="nm">Tốc độ chạy xưởng: ${names[fsl]}<br><small>${fsc != null ? 'Lên: ' + names[fsl + 1] : 'Nhanh nhất rồi'}</small></span>`
    + (fsc != null ? `<button class="btn g" data-hire="facSpd" ${S.coins < fsc ? 'disabled' : ''}>${nf(fsc)} xu</button>` : '<span class="goal ok">Tối đa</span>') + '</div>';
  html += `<h3>Nông dân</h3><p style="margin:0">Tự ra giếng lấy nước khi sắp hết (tốn ${WELL_COST} xu mỗi lần) và luôn giữ ${GRASS_KEEP.lo * 100}–${GRASS_KEEP.hi * 100}% đồng cỏ có cỏ.</p>`;
  html += `<div class="row"><img class="ic" src="img/farmer2.png" alt=""><span class="nm">Đang có ${mn}/${FARMER.cost.length} nông dân<br><small>${mn ? 'Tốc độ: ' + names[msl] : 'Chưa thuê ai'}</small></span>`
    + (mn ? `<button class="btn s" data-fire="fm">Cho nghỉ 1 · +${nf(FARMER.cost[mn - 1] * REFUND)}</button>` : '')
    + (mc != null ? `<button class="btn g" data-hire="fm" ${S.coins < mc ? 'disabled' : ''}>Thuê thêm · ${nf(mc)} xu</button>` : '<span class="goal ok">Đủ người</span>') + '</div>';
  if (mn) html += `<div class="row"><img class="ic" src="img/dashing-away.png" alt=""><span class="nm">Tốc độ nông dân: ${names[msl]}<br><small>${msc != null ? 'Lên: ' + names[msl + 1] : 'Nhanh nhất rồi'}</small></span>`
    + (msc != null ? `<button class="btn g" data-hire="fmSpd" ${S.coins < msc ? 'disabled' : ''}>${nf(msc)} xu</button>` : '<span class="goal ok">Tối đa</span>') + '</div>';
  html += `<h3>Tài xế</h3><p style="margin:0">Khi kho đầy ${DRIVER.at * 100}%, tài xế tự chất hàng đắt tiền nhất lên xe và lái ra chợ bán.</p>`;
  html += `<div class="row"><img class="ic" src="img/mechanic.png" alt=""><span class="nm">${S.driver ? 'Đã có tài xế' : 'Chưa thuê tài xế'}<br><small>Kho hiện tại: ${whCount()}/${CAP()}</small></span>`
    + (S.driver ? `<button class="btn s" data-fire="dv">Cho nghỉ · +${nf(DRIVER.cost * REFUND)}</button><span class="goal ok">Đang làm</span>` : `<button class="btn g" data-hire="dv" ${S.coins < DRIVER.cost ? 'disabled' : ''}>Thuê · ${nf(DRIVER.cost)} xu</button>`) + '</div>';
  html += `<h3>Bảo vệ diệt thú rừng</h3><p style="margin:0">Khi gấu/sư tử xuất hiện, bảo vệ lao tới đánh cho tới khi thú bị nhốt vào lồng. Sát thương lv1 là ${GUARD.dmgBase} và <b>x2 mỗi cấp</b>. Không có thú rừng thì họ đứng gác ở góc đồng cỏ.</p>`;
  html += `<div class="row"><img class="ic" src="img/police-officer.png" alt=""><span class="nm">Đang có ${g}/${GUARD.cost.length} bảo vệ<br><small>Cấp ${glv} · ${guardDmg(glv)} dame/đòn</small></span>`
    + (g ? `<button class="btn s" data-fire="gd">Cho nghỉ 1 · +${nf(GUARD.cost[g - 1] * REFUND)}</button>` : '')
    + (gc != null ? `<button class="btn g" data-hire="gd" ${S.coins < gc ? 'disabled' : ''}>Thuê thêm · ${nf(gc)} xu</button>` : '<span class="goal ok">Đủ người</span>') + '</div>';
  html += `<div class="row"><img class="ic" src="img/crossed-swords.png" alt=""><span class="nm">Nâng cấp dame bảo vệ: Cấp ${glv} (${guardDmg(glv)} dame)<br><small>${gdc != null ? `Lên cấp ${glv + 1}: ${guardDmg(glv + 1)} dame/đòn (x2)` : 'Mạnh nhất rồi'}</small></span>`
    + (gdc != null ? `<button class="btn g" data-hire="gdDmg" ${S.coins < gdc ? 'disabled' : ''}>${nf(gdc)} xu</button>` : '<span class="goal ok">Tối đa</span>') + '</div>';
  html += `<p style="margin:8px 0 0"><small>Cho nghỉ việc sẽ được hoàn lại ${REFUND * 100}% tiền thuê của người đó.</small></p>`;
  $('hireRows').innerHTML = html;
}
$('hireRows').addEventListener('click', e => {
  const h = e.target.closest('[data-hire]'), f = e.target.closest('[data-fire]');
  if (h) {
    const k = h.dataset.hire;
    if (k === 'wk') { const c = HIRE.cost[S.hire || 0]; if (c == null || S.coins < c) return; S.coins -= c; S.hire = (S.hire || 0) + 1; toast(`Đã thuê người nhặt đồ thứ ${S.hire}!`); }
    else if (k === 'spd') { const c = HIRE.speedCost[S.hireSpd || 0]; if (c == null || S.coins < c) return; S.coins -= c; S.hireSpd = (S.hireSpd || 0) + 1; toast('Người nhặt đồ đã nhanh hơn!'); }
    else if (k === 'fac') { const c = WORKER.cost[S.fac || 0]; if (c == null || S.coins < c) return; S.coins -= c; S.fac = (S.fac || 0) + 1; toast(`Đã thuê công nhân nhà máy thứ ${S.fac}!`); }
    else if (k === 'fm') { const c = FARMER.cost[S.farmer || 0]; if (c == null || S.coins < c) return; S.coins -= c; S.farmer = (S.farmer || 0) + 1; toast(`Đã thuê nông dân thứ ${S.farmer}!`); }
    else if (k === 'dv') { if (S.driver || S.coins < DRIVER.cost) return; S.coins -= DRIVER.cost; S.driver = 1; toast('Đã thuê tài xế! Kho đầy 90% là xe tự đi chợ'); }
    else if (k === 'fmSpd') { const c = FARMER.speedCost[S.farmerSpd || 0]; if (c == null || S.coins < c) return; S.coins -= c; S.farmerSpd = (S.farmerSpd || 0) + 1; toast('Nông dân đã nhanh hơn!'); }
    else if (k === 'facSpd') { const c = WORKER.speedCost[S.facSpd || 0]; if (c == null || S.coins < c) return; S.coins -= c; S.facSpd = (S.facSpd || 0) + 1; toast('Công nhân nhà máy đã chạy nhanh hơn!'); }
    else if (k === 'gdDmg') { const glv = guardLv(), c = GUARD.dmgCost[glv - 1]; if (c == null || S.coins < c) return; S.coins -= c; S.guardLv = glv + 1; toast(`Bảo vệ lên cấp ${S.guardLv}! Dame tăng thành ${guardDmg()}!`); }
    else { const c = GUARD.cost[S.guard || 0]; if (c == null || S.coins < c) return; S.coins -= c; S.guard = (S.guard || 0) + 1; toast(`Đã thuê bảo vệ thứ ${S.guard}!`); }
    sfx('up');
  } else if (f) {
    if (f.dataset.fire === 'wk' && S.hire > 0) { const r = Math.round(HIRE.cost[S.hire - 1] * REFUND); S.hire--; S.coins += r; toast(`Đã cho 1 người nhặt đồ nghỉ, nhận lại ${nf(r)} xu`); }
    else if (f.dataset.fire === 'dv' && S.driver) { const r = Math.round(DRIVER.cost * REFUND); S.driver = 0; S.dv = null; S.coins += r; toast(`Đã cho tài xế nghỉ, nhận lại ${nf(r)} xu`); }
    else if (f.dataset.fire === 'fm' && S.farmer > 0) { const r = Math.round(FARMER.cost[S.farmer - 1] * REFUND); S.farmer--; S.coins += r; toast(`Đã cho 1 nông dân nghỉ, nhận lại ${nf(r)} xu`); }
    else if (f.dataset.fire === 'fac' && S.fac > 0) { const r = Math.round(WORKER.cost[S.fac - 1] * REFUND); S.fac--; S.coins += r; toast(`Đã cho 1 công nhân nhà máy nghỉ, nhận lại ${nf(r)} xu`); }
    else if (f.dataset.fire === 'gd' && S.guard > 0) { const r = Math.round(GUARD.cost[S.guard - 1] * REFUND); S.guard--; S.coins += r; toast(`Đã cho 1 bảo vệ nghỉ, nhận lại ${nf(r)} xu`); }
    else return;
    sfx('coin');
  } else return;
  buildShop(); saveFree(); updateHud(); renderHire();
});
const healCost = g => Math.round((GUARD_HP - g.hp) * 4);
function renderHosp() {
  const lv = S.hosp, uc = HOSP.up[lv - 1];
  const stName = { post: 'Đang gác', ko: 'Bị gục', toHosp: 'Đang vào viện', hosp: 'Đang nằm viện' };
  let html = `<div class="row"><img class="ic" src="img/hospital.png" alt=""><span class="nm">Bệnh viện cấp ${lv}<br><small>Chữa khỏi hẳn trong ${HOSP.heal[lv - 1]} giây${uc != null ? ` · lên cấp ${lv + 1}: ${HOSP.heal[lv]} giây` : ''}</small></span>`
    + (uc != null ? `<button class="btn g" id="hospUp" ${S.coins < uc ? 'disabled' : ''}>${nf(uc)} xu</button>` : '<span class="goal ok">Tối đa</span>') + '</div>';
  html += '<h3>Bảo vệ</h3>' + (S.gd.length ? S.gd.map((g, i) => `<div class="row"><img class="ic" src="img/${g.hp < GUARD_HP ? 'face-with-head-bandage' : 'police-officer'}.png" alt=""><span class="nm">Bảo vệ ${i + 1} · ${Math.round(g.hp)}/${GUARD_HP} máu<br><small>${stName[g.st]}</small></span>`
    + (g.hp < GUARD_HP ? `<button class="btn" data-heal="${i}" ${S.coins < healCost(g) ? 'disabled' : ''}>Chữa ngay · ${nf(healCost(g))} xu</button>` : '<span class="goal ok">Khỏe</span>') + '</div>').join('')
    : '<p>Bạn chưa thuê bảo vệ nào.</p>');
  $('hospRows').innerHTML = html;
}
$('hospRows').addEventListener('click', e => {
  if (e.target.closest('#hospUp')) { const c = HOSP.up[S.hosp - 1]; if (c == null || S.coins < c) return; S.coins -= c; S.hosp++; sfx('up'); toast(`Bệnh viện lên cấp ${S.hosp}!`); }
  else { const b = e.target.closest('[data-heal]'); if (!b) return; const g = S.gd[+b.dataset.heal]; const c = healCost(g); if (!g || S.coins < c) return;
    S.coins -= c; g.hp = GUARD_HP; if (g.st !== 'post') { g.st = 'post'; g.x = HOSP.x + HOSP.w / 2; g.y = HOSP.y + HOSP.h - 6; } sfx('up'); toast('Bảo vệ đã khỏe hẳn!'); }
  saveFree(); updateHud(); renderHosp();
});
function renderWild() {
  const ready = S.gd.filter(g => g.st === 'post').length;
  const busy = S.gd.length - ready;
  const full = S.bears.length >= WILD_MAX;
  let html = '';
  if (!S.guard) {
    html += `<div class="row"><img class="ic" src="img/police-officer.png" alt=""><span class="nm">Chưa có bảo vệ nào<br><small>Thuê bảo vệ để tự ra đánh thú rừng (${guardDmg()} dame ở cấp 1, x2 mỗi cấp), hoặc tự bấm 5–7 lần.</small></span><button class="btn g" id="wildHire">Thuê bảo vệ</button></div>`;
  } else {
    html += `<div class="row"><img class="ic" src="img/police-officer.png" alt=""><span class="nm">Bảo vệ: ${ready}/${S.guard} đang gác · Cấp ${guardLv()} (${guardDmg()} dame)${busy ? ` (${busy} đang nghỉ/chữa thương)` : ''}<br><small>Thú rừng trên sân: ${S.bears.length}/${WILD_MAX}</small></span></div>`;
  }
  html += '<h3>Thả thú rừng ngay</h3>';
  for (const k of ['gau', 'sutu']) {
    const P = PRED[k];
    html += `<div class="row"><img class="ic" src="img/${P.img}.png" alt=""><span class="nm">${P.name}<br><small>${P.hp} máu · ${P.atkCd}s cắn 1 lần · ${P.bites} phát hạ vật nuôi · lồng bán ${nf(price(k))} xu</small></span><button class="btn" data-spawn="${k}" ${full ? 'disabled' : ''}>Gọi 1 ${P.name.toLowerCase()}</button></div>`;
  }
  html += `<div class="row"><img class="ic" src="img/crossed-swords.png" alt=""><span class="nm">Đợt thú rừng (2 Gấu + 1 Sư tử)<br><small>Thả cả đợt để bảo vệ hợp sức chiến đấu</small></span><button class="btn" data-spawn="wave" ${S.bears.length + 1 > WILD_MAX ? 'disabled' : ''}>Gọi cả đợt</button></div>`;
  html += '<h3>Tự động</h3>';
  html += `<div class="row"><img class="ic" src="img/bear.png" alt=""><span class="nm">Thú rừng tự xuất hiện: <b>Luôn bật</b><br><small>Tự ra ngẫu nhiên mỗi ${WILD_MIN}–${WILD_MAX_CD} giây (1–2 con), không cần gọi · đợt tiếp sau khoảng ${Math.max(1, Math.ceil(S.nextBear))} giây</small></span></div>`;
  $('wildRows').innerHTML = html;
}
$('wildRows').addEventListener('click', e => {
  if (!S || S.done) return;
  if (e.target.closest('#wildHire')) { closeM('mWild'); renderHire(); openM('mHire'); return; }
  const b = e.target.closest('[data-spawn]'); if (!b) return;
  const k = b.dataset.spawn;
  const list = k === 'wave' ? ['gau', 'gau', 'sutu'] : [k];
  const slots = Math.max(0, WILD_MAX - S.bears.length);
  if (!slots) { toast(`Đã có tối đa ${WILD_MAX} thú rừng trên sân!`); return; }
  const spawned = list.slice(0, slots);
  spawned.forEach((kind, i) => spawnPredator(kind, i * 38, true));
  if (S.paused) { S.paused = false; $('pauseBtn').textContent = 'Tạm dừng'; }
  sfx('thud');
  const label = k === 'wave' ? `Đợt ${spawned.length} thú rừng` : PRED[k].name;
  toast(`${label} đã xông vào!` + (S.gd.some(g => g.st === 'post') ? ' Bảo vệ đang ra đánh!' : ' Bấm liên tục để nhốt chúng!'));
  closeM('mWild'); updateHud();
});
const sellPrice = k => Math.round(ANIMALS[k].price * 0.6);
function renderSell() {
  const ks = Object.keys(ANIMALS).filter(k => animalCount(k) > 0);
  $('sellRows').innerHTML = ks.length ? ks.map(k => `<div class="row"><img class="ic" src="img/${ANIMALS[k].img}.png" alt=""><span class="nm">${ANIMALS[k].name} · đang có ${animalCount(k)}<br><small>Bán được ${nf(sellPrice(k))} xu mỗi con</small></span><button class="btn" data-sell="${k}">Bán 1 con</button></div>`).join('')
    : '<p>Bạn chưa có con vật nào.</p>';
}
$('sellRows').addEventListener('click', e => {
  const b = e.target.closest('[data-sell]'); if (!b) return;
  const k = b.dataset.sell, list = S.animals.filter(a => a.k === k); if (!list.length) return;
  const a = list.sort((p, q) => p.hunger - q.hunger)[0];
  S.animals.splice(S.animals.indexOf(a), 1);
  S.coins += sellPrice(k);
  S.fx.push({ t: 'txt', txt: '+' + nf(sellPrice(k)), x: a.x, y: a.y - 20, life: 1.4, c: '#1f7a1f' });
  S.fx.push({ t: 'img', img: 'coin', x: a.x, y: a.y, life: 0.9, s: 34, vy: -60 });
  sfx('coin'); saveFree(); updateHud(); renderSell();
});
const whText = () => Object.entries(S.wh).filter(([, n]) => n > 0).map(([k, n]) => `${ic(ITEMS[k].img)} ${n}`).join(' ') || 'trống';
function bldRow(id) {
  const b = BUILD[id], lv = blv(S.bld[id]), max = lv >= BLV.max;
  const now = `Cấp ${lv} · mỗi mẻ tối đa ${lv} ${ITEMS[b.in].name.toLowerCase()} → ${lv} ${ITEMS[b.out].name.toLowerCase()}${max ? ' · tự động chế biến' : ''}`;
  const nxt = max ? '' : `<br>Lên cấp ${lv + 1}: mỗi mẻ tối đa ${lv + 1} món${lv + 1 >= BLV.max ? ', tự động chế biến khi kho có hàng' : ''}`;
  return `<div class="row"><img class="ic" src="img/${ITEMS[b.out].img}.png" alt=""><span class="nm">${b.name}<br><small>${now}${nxt}</small></span>`
    + (max ? '<span class="goal ok">Tối đa</span>' : `<button class="btn g" data-bup="${id}" ${S.coins < bcost(id) ? 'disabled' : ''}>${nf(bcost(id))} xu</button>`) + '</div>';
}
function buyBld(id) {
  const st = S.bld[id]; if (!st || blv(st) >= BLV.max) return;
  const c = bcost(id); if (S.coins < c) { toast(`Cần ${nf(c)} xu`); return; }
  S.coins -= c; st.lv = blv(st) + 1;
  const b = BUILD[id];
  S.fx.push({ t: 'img', img: 'sparkles', x: b.x + BW / 2, y: by(b) + 50, life: 1.2, s: 110 });
  sfx('up'); toast(`${b.name} lên cấp ${st.lv}! Mỗi mẻ làm tối đa ${st.lv} món.` + (st.lv >= BLV.max ? ' Giờ nó tự chế biến.' : ''));
  saveFree(); updateHud();
}
let bldOpen = null;
function openBld(id) { bldOpen = id; $('bldTitle').textContent = BUILD[id].name; $('bldRows').innerHTML = bldRow(id); openM('mBld'); }
$('bldRows').addEventListener('click', e => { const b = e.target.closest('[data-bup]'); if (b) { buyBld(b.dataset.bup); $('bldRows').innerHTML = bldRow(bldOpen); } });
function renderUp() {
  const built = Object.keys(S.bld);
  $('upRows').innerHTML = `<p style="margin:0 0 6px"><b>Trong kho:</b> ${whText()}</p><h3>Trang trại</h3>` + Object.entries(UPG).map(([k, u]) => {
    const lv = S.up[k], max = lv >= u.cost.length;
    const now = k === 'dat' ? `Trang trại: ${u.vals[lv]}` : `Hiện có: ${u.vals[lv]} ${u.unit}` + (u.time ? `, đi chợ ${u.time[lv]} giây` : '');
    const nxt = max ? '' : k === 'dat' ? `Mở thêm đất bên phải đồng cỏ` : `Lên ${u.vals[lv + 1]} ${u.unit}` + (u.time ? `, ${u.time[lv + 1]} giây` : '');
    return `<div class="row"><img class="ic" src="img/${u.img}.png" alt=""><span class="nm">${u.name} · cấp ${lv + 1}<br><small>${now}${max ? '' : '<br>' + nxt}</small></span>`
      + (max ? '<span class="goal ok">Tối đa</span>' : `<button class="btn g" data-up="${k}" ${S.coins < u.cost[lv] ? 'disabled' : ''}>${nf(u.cost[lv])} xu</button>`) + '</div>';
  }).join('') + '<h3>Nhà máy</h3>' + (built.length ? built.map(bldRow).join('') : '<p>Bạn chưa xây xưởng nào. Bấm vào lô đất trống để xây.</p>');
  $('resetBtn').textContent = 'Xây lại nông trại từ đầu'; $('resetBtn').dataset.sure = '';
}
function renderShopM() {
  const h = S.house, nx = HOUSES[h + 1];
  let html = `<h3>Nhà ở</h3><div class="row"><img class="ic" src="img/${HOUSES[h].img}.png" alt=""><span class="nm">Đang ở: ${HOUSES[h].name}<br><small>Mỗi lần lên nhà, giá bán mọi hàng hoá tăng thêm 10%</small></span></div>`;
  html += nx ? `<div class="row"><img class="ic" src="img/${nx.img}.png" alt=""><span class="nm">${nx.name}</span><button class="btn g" data-house ${S.coins < nx.price ? 'disabled' : ''}>${nf(nx.price)} xu</button></div>`
    : '<div class="row"><span class="nm">Bạn đã ở nhà to nhất rồi!</span></div>';
  html += '<h3>Phương tiện</h3>' + VEHICLES.map(v => `<div class="row"><img class="ic" src="img/${v.img}.png" alt=""><span class="nm">${v.name}</span>` + (S.veh[v.id] ? '<span class="goal ok">Đã có</span>' : `<button class="btn g" data-veh="${v.id}" ${S.coins < v.price ? 'disabled' : ''}>${nf(v.price)} xu</button>`) + '</div>').join('');
  html += '<h3>Cho trang trại</h3>' + EXTRAS.map(v => `<div class="row"><img class="ic" src="img/${v.img}.png" alt=""><span class="nm">${v.name}<br><small>${v.desc}</small></span>` + (S.ex[v.id] ? '<span class="goal ok">Đã có</span>' : `<button class="btn g" data-ex="${v.id}" ${S.coins < v.price ? 'disabled' : ''}>${nf(v.price)} xu</button>`) + '</div>').join('');
  $('shopRows').innerHTML = html;
}
function spend(n, x, y) { S.coins -= n; S.fx.push({ t: 'txt', txt: '-' + nf(n), x, y, life: 1.2, c: '#c8372d' }); S.fx.push({ t: 'img', img: 'sparkles', x, y: y + 20, life: 1, s: 80 }); saveFree(); updateHud(); }
$('upRows').addEventListener('click', e => { const b = e.target.closest('[data-up],[data-bup]'); if (!b) return; if (b.dataset.bup) buyBld(b.dataset.bup); else buyUp(b.dataset.up); renderUp(); });
$('shopRows').addEventListener('click', e => {
  const b = e.target.closest('[data-house],[data-veh],[data-ex]'); if (!b) return;
  if (b.hasAttribute('data-house')) {
    const nx = HOUSES[S.house + 1]; if (!nx || S.coins < nx.price) return;
    S.house++; spend(nx.price, 300, WH.y + 20); toast(`Chúc mừng! Bạn đã có ${nx.name}`);
  } else if (b.dataset.veh) {
    const v = VEHICLES.find(x => x.id === b.dataset.veh); if (S.veh[v.id] || S.coins < v.price) return;
    S.veh[v.id] = 1; spend(v.price, 520, WH.y + 40); toast(`Bạn đã mua ${v.name}`);
  } else {
    const v = EXTRAS.find(x => x.id === b.dataset.ex); if (S.ex[v.id] || S.coins < v.price) return;
    S.ex[v.id] = 1; spend(v.price, W / 2, 300); toast(`Đã có ${v.name}`);
  }
  renderShopM();
});
// destructive actions need the player to retype a random 6-character code
let confirmFn = null, confirmCode = '', confirmWasPaused = false;
function askConfirm(title, text, fn) {
  const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no look-alikes such as O/0 or I/1
  confirmCode = Array.from({ length: 6 }, () => A[Math.floor(Math.random() * A.length)]).join('');
  confirmFn = fn;
  confirmWasPaused = S ? S.paused : true; if (S) S.paused = true;
  $('cfTitle').textContent = title; $('cfText').textContent = text; $('cfCode').textContent = confirmCode;
  $('cfInput').value = ''; $('cfGo').disabled = true; $('cfErr').textContent = '';
  openM('mConfirm'); setTimeout(() => $('cfInput').focus(), 50);
}
const cfMatch = () => $('cfInput').value.trim().toUpperCase() === confirmCode;
$('cfInput').addEventListener('input', () => { $('cfGo').disabled = !cfMatch(); $('cfErr').textContent = ''; });
$('cfInput').addEventListener('keydown', e => { if (e.key === 'Enter') $('cfGo').click(); });
$('cfGo').onclick = () => {
  if (!cfMatch()) { $('cfErr').textContent = 'Mã chưa đúng, hãy nhập lại cho giống mẫu.'; return; }
  closeM('mConfirm'); const f = confirmFn; confirmFn = null; if (f) f();
};
$('cfCancel').onclick = () => { closeM('mConfirm'); confirmFn = null; if (S) S.paused = confirmWasPaused; };
$('resetBtn').onclick = () => {
  closeM('mUp');
  askConfirm('Xây lại nông trại từ đầu?', 'Toàn bộ tiền, vật nuôi, nhà máy, nhà, xe và các nâng cấp sẽ bị xoá hết và không lấy lại được.', () => {
    try { localStorage.removeItem(FREE_KEY); } catch (e) {}
    freeData = null; if (FARM_SLOT === 1) { purse = FREE_L.start; writePurse(); } newFree(null); S.paused = false; toast('Đã bắt đầu nông trại mới');
  });
};
// ---- export / import save data (also accepts raw claude.ai localStorage dumps)
function parseMaybeJson(v) {
  if (typeof v !== 'string') return v;
  try { return JSON.parse(v); } catch (e) { return null; }
}
function openDataModal() {
  if (S) saveFree();
  $('dataMsg').textContent = '';
  $('dataMsg').style.color = '#1f7a1f';
  $('dataBox').value = '';
  openM('mData');
}
$('dataBtn').onclick = openDataModal;
$('upDataBtn').onclick = () => { closeM('mUp'); openDataModal(); };
$('dataExport').onclick = () => {
  if (S) saveFree();
  const payload = {
    nongtrai_hoiha: save,
    nongtrai_tudo: map1Data(),
    nongtrai_tudo_m3: (() => { if (FARM_SLOT === 3) return freeData; try { return JSON.parse(localStorage.getItem('nongtrai_tudo_m3') || 'null'); } catch (e) { return null; } })(),
    nongtrai_vi: purse, nongtrai_deche: EP, nongtrai_city: CT,
    nongtrai_audio: { m: AU.musicOn, s: AU.sfxOn },
  };
  const text = JSON.stringify(payload);
  $('dataBox').value = text;
  $('dataBox').select();
  const doneMsg = ok => {
    $('dataMsg').style.color = '#1f7a1f';
    $('dataMsg').textContent = ok ? 'Đã xuất và copy vào clipboard! Bạn có thể lưu lại để sao lưu.' : 'Đã xuất JSON bên trên — hãy bấm Ctrl+C để copy.';
  };
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => doneMsg(true), () => doneMsg(false));
  else doneMsg(false);
};
$('dataFileBtn').onclick = () => $('dataFile').click();
$('dataFile').onchange = e => {
  const f = e.target.files?.[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => { $('dataBox').value = String(r.result || ''); $('dataMsg').style.color = '#1f7a1f'; $('dataMsg').textContent = `Đã đọc file ${f.name}. Bấm "Nhập dữ liệu" để áp dụng.`; };
  r.readAsText(f);
  e.target.value = '';
};
$('dataImport').onclick = () => {
  const raw = $('dataBox').value.trim();
  if (!raw) { $('dataMsg').style.color = '#c8372d'; $('dataMsg').textContent = 'Hãy dán dữ liệu JSON vào ô trên trước.'; return; }
  let obj;
  try { obj = JSON.parse(raw); } catch (e) { $('dataMsg').style.color = '#c8372d'; $('dataMsg').textContent = 'Dữ liệu không đúng định dạng JSON. Hãy kiểm tra lại khi copy.'; return; }
  if (!obj || typeof obj !== 'object') { $('dataMsg').style.color = '#c8372d'; $('dataMsg').textContent = 'Dữ liệu không hợp lệ.'; return; }
  const nextSave = parseMaybeJson(obj.nongtrai_hoiha ?? obj.save);
  const nextFree = parseMaybeJson(obj.nongtrai_tudo ?? obj.free) ?? (typeof obj.coins === 'number' ? obj : null);
  const nextAudio = parseMaybeJson(obj.nongtrai_audio ?? obj.audio);
  let imported = [];
  if (nextSave && typeof nextSave.unlocked === 'number') {
    save = nextSave; writeSave(); imported.push(`màn ${save.unlocked + 1}`);
  }
  if (nextFree && typeof nextFree.coins === 'number') {
    useFarm(1);
    freeData = nextFree;
    try { localStorage.setItem(FREE_KEY, JSON.stringify(freeData)); } catch (e) {}
    purse = typeof obj.nongtrai_vi === 'number' ? obj.nongtrai_vi : nextFree.coins; writePurse();
    const m3 = parseMaybeJson(obj.nongtrai_tudo_m3); if (m3 && typeof m3.coins === 'number') try { localStorage.setItem('nongtrai_tudo_m3', JSON.stringify(m3)); } catch (e) {}
    const de = parseMaybeJson(obj.nongtrai_deche); if (de && typeof de.stage === 'number') { EP = Object.assign({ open: false, stage: 0, b: {}, gar: {}, lost: {}, thr: {} }, de); saveEP(); }
    const ct = parseMaybeJson(obj.nongtrai_city); if (ct && Array.isArray(ct.b)) { CT = normCity(ct); UN = []; warReady = false; CBG = null; MINI = null; saveCity(); }
    if (isFree()) { newFree(freeData); S.paused = false; $('pauseBtn').textContent = 'Tạm dừng'; }
    imported.push(`Nông trại của tôi (${nf(freeData.coins)} xu, cấp ${freeData.flv || 1})`);
  }
  if (nextAudio && typeof nextAudio.m === 'boolean') {
    AU.musicOn = nextAudio.m; AU.sfxOn = !!nextAudio.s; saveAudio(); paintAudio();
  }
  if (!imported.length) {
    $('dataMsg').style.color = '#c8372d';
    $('dataMsg').textContent = 'Không tìm thấy dữ liệu game hợp lệ trong JSON này.';
    return;
  }
  if (!S || !$('menu').hidden) showMenu();
  toast('Đã nhập: ' + imported.join(' · '));
  closeM('mData');
};

