// ================= Map 4 interface: HUD, bottom bar, drawers and building panel =================
// The map fills the screen. Resources float on top, the four main commands sit in the bottom dock.
// Choosing a building, selecting troops or demolishing swaps the dock for a bar that explains what
// a tap does and how to stop. Everything here only reads the city state and calls city.js.
const CTABS = [['o', 'Nhà ở', 'house'], ['tm', 'Dịch vụ', 'convenience-store'], ['vc', 'Vui chơi', 'ferris-wheel'], ['bien', 'Trên biển', 'sailboat'], ['ha', 'Đường, cây', 'palm-tree'], ['qs', 'Quân sự', 'crossed-swords'], ['pt', 'Phòng thủ', 'shield']];
const tabOf = k => k === 'thap' || k === 'nhathu' ? 'pt' : CB[k].cat;
let cDrawer = null, cTab = 'o', cDrawKey = '', cBarKey = '';
const cSet = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };
const cShow = (id, on) => { const e = $(id); if (e.hidden === on) e.hidden = !on; };
const short = n => n >= 1e9 ? (n / 1e9).toFixed(1).replace('.', ',') + ' tỷ' : n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' tr' : nf(n);
const troopKinds = ['kiem', 'giao', 'cung', 'ky', 'voi', 'tky', 'tuong'];
const upkeep = () => Math.round(myUnits().reduce((s, u) => s + CU[u.k].cost * upkeepRate(), 0));

function openDrawer(d) {
  cDrawer = cDrawer === d ? null : d;
  cMode = 'build'; if (cDrawer) cSel = null;
  if (cDrawer === 'build' || cDrawer === 'army') for (const u of UN) u.sel = false;
  cDrawKey = ''; sfx('pop'); cHud();
}
// ---- build shop
function buildCard(k, pop) {
  const d = CB[k], lock = d.req && pop < d.req;
  const t = [];
  if (d.inc) t.push(`<span class="t gold">+${nf(d.inc * 60)}/phút</span>`);
  if (d.pop) t.push(`<span class="t">+${d.pop} dân</span>`);
  if (d.joy) t.push(`<span class="t">+${d.joy} 😊</span>`);
  if (d.trains) t.push(`<span class="t">Luyện ${d.trains.map(x => EU[x].name).join(', ')}</span>`);
  if (d.tower) t.push(`<span class="t">Bắn ${d.tower[0]} sát thương</span>`);
  if (k === 'hocvien') t.push('<span class="t">Mở cây nghiên cứu</span>');
  if (k === 'cang') t.push('<span class="t">Đón tàu buôn</span>');
  if (k === 'tuongda') t.push('<span class="t">Chặn đường giặc</span><span class="t">Kéo để xây dãy</span>');
  if (k === 'cong') t.push('<span class="t">Quân ta đi qua được</span>');
  if (k === 'kholuong') t.push('<span class="t">Chứa thêm 2.000 lương</span>');
  if (k === 'nhathu') t.push('<span class="t">Gọi quân chặn giặc</span><span class="t">Xây được thành bao quanh</span>');
  if (k === 'ren') t.push('<span class="t">Quân +20% sức đánh</span>');
  if (k === 'duong') t.push('<span class="t">Nhà sát đường thu đủ tiền</span>');
  if (d.on === 'sand') t.push('<span class="t sand">Trên bãi cát</span>');
  if (d.on === 'sea') t.push('<span class="t sea">Trên biển</span>');
  return `<button class="c-card ${lock ? 'lock' : ''}" data-cb="${k}" data-cost="${bCost(k)}">
    ${d.img ? `<img src="img/${d.img}.png" alt="">` : '<i class="road" aria-hidden="true"></i>'}<b>${d.name}</b><span class="ts">${t.join('')}</span>
    <span class="price">${lock ? `<img src="img/locked.png" alt="">Cần ${d.req} dân` : ic('coin') + nf(bCost(k))}</span></button>`;
}
function drawBuild() {
  const pop = cPop();
  $('cDTitle').innerHTML = `<div class="c-tabs">${CTABS.map(([k, n, img]) => `<button data-tab="${k}" aria-pressed="${k === cTab}">${ic(img)}<span>${n}</span></button>`).join('')}<button data-cm="del" class="del"><i aria-hidden="true">🧨</i><span>Phá dỡ</span></button></div>`;
  $('cDBody').innerHTML = `<div class="c-cards">${cTab === 'pt' ? `<button class="c-card ring" data-ring="1"><img src="img/castle.png" alt=""><b>Vòng thành nhanh</b><span class="ts"><span class="t">Tự bao quanh thành phố, có sẵn cổng</span></span><span class="price blue">Xem giá</span></button>` : ''}${Object.keys(CB).filter(k => tabOf(k) === cTab).sort((a, b) => (CB[a].req || 0) - (CB[b].req || 0) || CB[a].cost - CB[b].cost).map(k => buildCard(k, pop)).join('')}</div>`;
}
// ---- army
function drawArmy() {
  const mine = myUnits(), yards = CT.b.filter(b => CB[b.k].trains && !b.ruin);
  $('cDTitle').innerHTML = `<h2>Quân đội <small>${mine.length}/${armyCap()} quân · lương ${nf(upkeep())} xu/phút</small></h2>`;
  const kinds = troopKinds.map(k => [k, mine.filter(u => u.k === k).length]).filter(([, n]) => n);
  $('cDBody').innerHTML = `<div class="c-cards">${kinds.length ? kinds.map(([k, n]) => `<button class="c-card troop" data-pick="${k}"><img src="img/${EU[k].img}.png" alt=""><span class="n">${n}</span><b>${EU[k].name}</b><span class="price blue">Chọn</span></button>`).join('')
    : `<div class="c-empty">${yards.length ? 'Chưa có quân. Chọn một nhà lính bên dưới để tuyển.' : 'Chưa có quân. Hãy xây Doanh trại trong mục Xây dựng, thẻ Quân sự.'}</div>`}
    ${yards.map(b => `<button class="c-card yard" data-yard="${b.i},${b.j}"><img src="img/${CB[b.k].img}.png" alt=""><b>${CB[b.k].name}</b><span class="ts"><span class="t">Cấp ${b.lv}${b.auto ? ' · 🤖 tự động' : ''}</span></span><span class="price green">Tuyển lính</span></button>`).join('')}</div>
    <div class="c-cmds">
      <button class="btn b" data-cm="all">${ic('crossed-swords')}Chọn toàn quân</button>
      ${generals().length ? `<button class="btn b" data-cm="gen">${ic('prince')}Chọn tướng (${generals().length})</button>` : ''}
      <button class="btn n" data-cm="home">${ic('castle')}Gọi quân về các thành</button>
      <button class="btn n" data-cm="rally">${ic('triangular-flag')}Điểm tập kết</button>
      ${CT.assault ? `<button class="btn" data-cm="asStop">Dừng đánh ${CAMPS[CT.assault.ci].name}</button>` : ''}
      <button class="btn ${peace() ? 'g' : 'n'}" data-cm="peace" aria-pressed="${peace()}"><i aria-hidden="true">🕊</i>Hòa bình: ${peace() ? 'BẬT' : 'TẮT'}</button>
    </div>`;
}
// ---- the twelve fortresses
function drawWar() {
  const sel = UN.filter(u => u.sel && u.team > 0).length;
  $('cDTitle').innerHTML = `<h2>Đánh giặc <small>${sel ? `${sel} quân đang chọn` : 'Chọn một thành để tiến quân'}${CT.assault ? ` · đang đánh ${CAMPS[CT.assault.ci].name}` : ''}</small></h2>${CT.assault ? '<button class="btn" data-cm="asStop">Dừng đánh</button>' : ''}`;
  const E1 = CT.end, all = allTaken();
  const end = `<div class="c-card fort endless ${all ? '' : 'lock'}"><img src="img/skull.png" alt=""><b>Thử thách vô tận</b><span class="ts"><span class="t">${all ? (E1.on ? `Đang ở đợt ${E1.wave}` : 'Giặc mạnh dần, trùm mỗi 5 đợt') : 'Mở khi chiếm đủ 12 thành'}</span><span class="t gold">Kỷ lục ${E1.best} đợt</span></span><button class="price ${E1.on ? 'red' : 'green'}" data-end="${E1.on ? 'stop' : 'go'}" ${all ? '' : 'disabled'}>${E1.on ? 'Dừng lại' : 'Bắt đầu'}</button></div>`;
  $('cDBody').innerHTML = `<div class="c-cards">${all ? end : ''}${CAMPS.map((C, ci) => {
    const live = fortAlive(ci), n = live ? UN.filter(u => u.team < 0 && u.camp === ci && !u.raid).length : guardsOf(ci).length;
    return `<div class="c-card fort ${live ? '' : 'mine'}"><button class="eye" data-see="${ci}" title="Xem trên bản đồ" aria-label="Xem ${C.name} trên bản đồ">👁</button>
      <img src="img/${live ? 'japanese-castle' : 'triangular-flag'}.png" alt=""><b>${C.name}</b>
      ${live ? `<span class="hp"><i data-hp="${ci}"></i></span><span class="ts"><span class="t style" title="${FSTYLE[C.st].tip}">${ic(FSTYLE[C.st].img)}${FSTYLE[C.st].name}</span><span class="t">${n} lính</span>${FSTYLE[C.st].by ? `<span class="t">Nên dùng ${FSTYLE[C.st].by.map(k => EU[k].name).join(', ')}</span>` : ''}<span class="t gold">+${nf(fortReward(ci))}</span></span><button class="price red" data-hit="${ci}">Đánh</button>`
        : `<span class="ts"><span class="t">${n ? n + ' quân ta giữ' : '⚠️ Chưa có quân giữ'}</span></span><button class="price green" data-tru="${ci}">Quản lý</button>`}</div>`;
  }).join('')}${all ? '' : end}</div>`;
}
// ---- quests
function questCard(w, q, v, n, side) {
  const done = v >= n;
  return `<div class="c-card quest ${done ? 'done' : ''} ${side ? '' : 'main'}"><img src="img/${q.img}.png" alt=""><small>${side ? 'Nhiệm vụ ngắn' : `Nhiệm vụ chính ${CT.main + 1}/${MAINQ.length}`}</small><b>${typeof q.t === 'function' ? q.t(n) : q.t}</b>
    <span class="hp"><i style="width:${Math.min(100, v / n * 100)}%"></i></span><span class="ts"><span class="t">${nf(Math.min(v, n))}/${nf(n)}</span><span class="t gold">+${nf(q.r)}</span></span>
    ${done ? `<button class="price green" data-claim="${w}">Nhận thưởng</button>` : `<div class="two">${q.go ? `<button class="price blue" data-go="${q.go}">Làm ngay</button>` : ''}${side ? `<button class="price slate" data-swap="${w}" aria-label="Đổi nhiệm vụ này">Đổi</button>` : ''}</div>`}</div>`;
}
function drawQuest() {
  const m = mainQ();
  $('cDTitle').innerHTML = `<h2>Nhiệm vụ <small>Nhận thưởng khi thanh tiến độ đầy</small></h2>`;
  $('cDBody').innerHTML = `<div class="c-cards">${m ? questCard('main', m, m.v(), m.n) : '<div class="c-empty">Bạn đã xong toàn bộ nhiệm vụ chính!</div>'}${CT.side.map((q, w) => questCard(w, { ...SIDEQ[q.k], r: q.r }, sideV(q), q.n, true)).join('')}</div>`;
}
function openGo(go) {
  if (go === 'food') { cDrawer = null; openFood(); return; }
  if (go === 'port') { cDrawer = null; openPort(); return; }
  if (go === 'res') { const h = CT.b.find(b => b.k === 'hocvien'); if (h) { cDrawer = null; openCB(h); return; } go = 'build:tm'; }
  const [d, tab] = go.split(':'); if (tab) cTab = tab; cDrawer = d; cDrawKey = '';
}
function drawDrawer() {
  cShow('cDrawer', !!cDrawer);
  for (const b of $('cDock').querySelectorAll('[data-dock]')) b.classList.toggle('on', b.dataset.dock === cDrawer);
  if (!cDrawer) { cDrawKey = ''; return; }
  const mine = myUnits();
  const key = cDrawer === 'build' ? ['b', cTab, ...Object.keys(CB).map(k => +(cPop() < (CB[k].req || 0))), CT.res.kt].join()
    : cDrawer === 'army' ? ['a', peace(), armyCap(), CT.assault && CT.assault.ci, ...troopKinds.map(k => mine.filter(u => u.k === k).length), ...CT.b.filter(b => CB[b.k].trains).map(b => b.k + b.lv + !!b.auto + !!b.ruin)].join()
      : cDrawer === 'quest' ? ['q', CT.main, mainQ() && Math.floor(mainQ().v() / mainQ().n * 50), ...CT.side.map(q => q.k + q.b + '/' + Math.floor(Math.min(1, sideV(q) / q.n) * 50))].join()
      : ['w', CT.end.on, CT.end.wave, CT.assault && CT.assault.ci, UN.filter(u => u.sel).length, ...CT.camps.map((c, ci) => c.dead ? 'x' + guardsOf(ci).length : 1)].join();
  if (key !== cDrawKey) { cDrawKey = key; $('cDrawer').dataset.kind = cDrawer; (cDrawer === 'build' ? drawBuild : cDrawer === 'army' ? drawArmy : cDrawer === 'quest' ? drawQuest : drawWar)(); }
  // cheap live parts: what you can afford, fortress health
  if (cDrawer === 'build') for (const c of $('cDBody').querySelectorAll('[data-cost]')) c.classList.toggle('poor', gold() < +c.dataset.cost);
  if (cDrawer === 'war') for (const h of $('cDBody').querySelectorAll('[data-hp]')) h.style.width = Math.max(0, CT.camps[h.dataset.hp].hp / CAMPS[h.dataset.hp].hp * 100) + '%';
}
// ---- mode bar: replaces the dock while a tap on the map means something special
function drawBar() {
  const sel = UN.filter(u => u.sel && u.team > 0);
  let key = '', html = '';
  if (cDrawer) key = '';
  else if (cMode === 'rain') { key = 'm'; html = `${ic('bow-and-arrow')}<p><b>Mưa tên</b>Bấm vào chỗ có giặc, trong vòng vàng quanh tướng</p><button class="btn n" data-bar="x">Thôi</button>`; }
  else if (sel.length) {
    const n = troopKinds.map(k => [k, sel.filter(u => u.k === k).length]).filter(x => x[1]);
    key = 's' + n.join();
    html = `<div class="chips">${n.map(([k, q]) => `<span title="${EU[k].name}">${ic(EU[k].img)}${q}</span>`).join('')}</div><p><b>Đã chọn ${sel.length} quân</b>Bấm đất để đi, bấm giặc để đánh</p><button class="btn" data-dock="war">${ic('crossed-swords')}Đánh thành</button><button class="btn n" data-bar="x">Bỏ chọn</button>`;
  } else if (cMode === 'del') { key = 'd'; html = '<i class="big" aria-hidden="true">🧨</i><p><b>Đang phá dỡ</b>Bấm vào nhà cần phá, hoàn lại 50% tiền</p><button class="btn g" data-bar="x">Xong</button>'; }
  else if (cMode === 'rally') { key = 'r'; html = `${ic('triangular-flag')}<p><b>Đặt điểm tập kết</b>Bấm bản đồ, lính mới sẽ tự ra đó</p><button class="btn n" data-bar="x">Thôi</button>`; }
  else if (cSel) {
    const d = CB[cSel], where = d.on === 'sea' ? 'ô biển sáng' : d.on === 'sand' ? 'ô bãi cát sáng' : 'ô sáng';
    const cost = bCost(cSel); key = 'b' + cSel + (gold() < cost);
    html = `${d.img ? ic(d.img) : '<i class="road" aria-hidden="true"></i>'}<p><b>${d.name} · ${nf(cost)} xu</b>${gold() < cost ? '<em>Chưa đủ xu</em>' : LINES.has(cSel) ? 'Bấm một ô, hoặc kéo để xây cả dãy' : cSel === 'cong' ? 'Bấm vào ô sáng, ô đường hoặc ô tường' : `Bấm vào ${where} để xây`}</p><button class="btn b" data-dock="build">Đổi nhà</button><button class="btn g" data-bar="x">Xong</button>`;
  }
  if (key !== cBarKey) { cBarKey = key; $('cBar').innerHTML = html; }
  cShow('cBar', !!key); cShow('cDock', !key);
}
// ---- HUD
function cHud() {
  const mine = myUnits().length, cap = armyCap(), pend = Math.floor(CT.b.reduce((s, b) => s + (b.c || 0), 0));
  cSet('cMoney', short(gold())); cSet('cInc', `+${nf(cInc() * 60)}/phút`); cSet('cPop', nf(cPop()));
  cSet('cJoy', nf(cJoy())); cSet('cJoyP', `thu +${Math.round((joyMul() - 1) * 100)}%`);
  cSet('cArmy', `${mine}/${cap}`); $('cArmyBar').style.width = Math.min(100, mine / cap * 100) + '%';
  cSet('cForts', `${CT.camps.filter(c => c.dead).length}/${CAMPS.length}`);
  cSet('cFood', short(CT.food)); cSet('cFoodS', fed() ? 'quân no +25%' : 'hết lương'); $('cFoodBtn').classList.toggle('low', !fed());
  const qn = questReady(), mq = mainQ();
  cShow('cQn', qn > 0); cSet('cQn', String(qn)); $('cQn').parentNode.classList.toggle('ready', qn > 0);
  cShow('cGoal', !!mq && !cDrawer);
  if (mq) { const v = Math.min(mq.v(), mq.n), h = `<img src="img/${mq.img}.png" alt=""><span><b>${mq.t}</b><small>${v >= mq.n ? 'Xong! Bấm để nhận thưởng' : `${nf(v)}/${nf(mq.n)}`}</small></span>`; if ($('cGoal').dataset.h !== h) { $('cGoal').dataset.h = h; $('cGoal').innerHTML = h; } $('cGoal').classList.toggle('done', v >= mq.n); }
  drawSkills(); drawNews();
  cSet('cSpeed', CT.speed === 2 ? 'x2' : 'x1'); $('cSpeed').classList.toggle('g', CT.speed === 2);
  cSet('cPend', short(pend)); $('cCollect').classList.toggle('ready', pend >= 100);
  // warnings
  const raid = !peace() && CT.camps.some(c => !c.dead), reb = !peace() && CT.camps.some(c => c.dead), rt = Math.max(0, CT.raidT), bt = Math.max(0, CT.rebT ?? 200);
  cShow('cRaid', raid || peace());
  cSet('cRaid', peace() ? '🕊 Đang hòa bình' : `⚔️ Giặc đánh nhà sau ${mmss(rt)}`);
  $('cRaid').className = 'c-alert ' + (peace() ? 'calm' : rt <= 30 ? 'hot' : '');
  const E1 = CT.end;
  cShow('cReb', reb || !!E1.on);
  cSet('cReb', E1.on ? (E1.run ? `💀 Đợt ${E1.wave} · còn ${UN.filter(u => u.wave).length} giặc` : `💀 Đợt ${E1.wave} (${waveKind(E1.wave)[0]}) sau ${mmss(Math.max(0, E1.t))}`) : `🏴 Phiến quân sau ${mmss(bt)}`);
  $('cReb').classList.toggle('hot', E1.on ? E1.run : bt <= 30);
  const fire = cAlarm && cT - cAlarm.t < 6;
  cShow('cFire', !!fire); if (fire) cSet('cFire', `🔥 ${cAlarm.name} đang bị đánh! Xem ngay`);
  if (cSideKey === '') { cSideKey = 'x'; if (cDrawer !== 'build') cDrawKey = ''; }
  drawDrawer(); drawBar();
  const q = $('cbQ'); if (q && $('mCB').classList.contains('on') && cInfo && cInfo.k) q.innerHTML = queueHtml(cInfo);
}
let cSkKey = '';
function drawSkills() {
  const on = generals().length > 0 && !cDrawer; cShow('cSkills', on); if (!on) return;
  const box = $('cSkills');
  if (cSkKey !== 'k') { cSkKey = 'k'; box.innerHTML = Object.entries(SKILLS).map(([k, s], n) => `<button data-skill="${k}" title="${s.desc}" aria-label="${s.name}: ${s.desc}"><img src="img/${s.img}.png" alt=""><i></i><em></em><b>${s.name}</b><kbd>${n + 1}</kbd></button>`).join(''); }
  for (const b of box.children) { const k = b.dataset.skill, t = CT.sk[k] || 0, txt = t > 0 ? String(Math.ceil(t)) : ''; b.classList.toggle('wait', t > 0); b.classList.toggle('on', k === 'rain' && cMode === 'rain'); b.children[1].style.height = t / SKILLS[k].cd * 100 + '%'; if (b.children[2].textContent !== txt) b.children[2].textContent = txt; }
}
$('cSkills').addEventListener('click', e => { const b = e.target.closest('[data-skill]'); if (b) useSkill(b.dataset.skill); });
$('cGoal').onclick = () => { const q = mainQ(); if (q && q.v() >= q.n) { questClaim('main'); cSideKey = ''; cHud(); } else openDrawer('quest'); };
$('cFoodBtn').onclick = openFood;
// ---- building panel
function queueHtml(b) {
  const q = b.q || []; if (!q.length) return '<small>Chưa luyện lính nào</small>';
  const p = 1 - q[0].t / trainT(b, q[0].k);
  return q.map((x, n) => `<span class="${n ? '' : 'now'}">${ic(EU[x.k].img)}${n ? '' : `<i style="width:${Math.round(Math.max(0, Math.min(1, p)) * 100)}%"></i>`}</span>`).join('') + `<small>còn ${Math.ceil(Math.max(0, q[0].t))} giây</small>`;
}
function openCB(b) {
  cInfo = b;
  const d = CB[b.k], uc = b.lv < 3 ? upCost(b) : null, hpm = bHpMax(b), hp = Math.max(0, b.hp ?? hpm);
  $('cbTitle').textContent = d.name;
  let html = `<div class="c-hero"><img src="img/${b.ruin ? 'fire' : d.img}.png" alt=""><div><div class="lv" aria-label="Cấp ${b.lv}">${'★'.repeat(b.lv)}<span>${'★'.repeat(3 - b.lv)}</span></div>${hpm ? `<div class="hp"><i style="width:${hp / hpm * 100}%"></i><em>${nf(hp)}/${nf(hpm)} máu</em></div>` : ''}</div></div>`;
  if (b.ruin && b.fix) html += `<p class="c-note">Đang sửa, còn ${Math.ceil(b.fix)} giây. Sửa xong mới hoạt động lại.</p>`;
  else if (b.ruin) {
    const rc = Math.round(d.cost * 0.3 + (b.k === 'toathi' ? 20000 : 0));
    html += `<p class="c-note bad">Đã bị giặc phá, không hoạt động. Sửa mất ${repairSec(b)} giây.</p><button class="btn g c-wide" id="cbFix" ${gold() < rc ? 'disabled' : ''}>Sửa ${ic('coin')} ${nf(rc)}</button>`;
  } else {
    const st = [];
    if (d.inc) st.push([nf(bInc(b) * 60), 'xu mỗi phút']);
    if (d.pop) st.push([nf(d.pop * b.lv), 'dân']);
    if (d.joy) st.push(['+' + d.joy * b.lv, 'hạnh phúc']);
    if (d.tower) st.push([nf(d.tower[b.lv - 1] * towerMul()), 'sát thương']);
    if (b.k === 'ren') st.push([`+${b.lv * 20}%`, 'sức đánh toàn quân']);
    if (b.k === 'nhathu') st.push([DEF_R + ' ô', 'vùng gọi quân'], [`−${Math.round((DEF_ARMOR + (b.on5 ? RING_ARMOR : 0)) * 100)}%`, b.on5 ? 'sát thương trong thành' : 'sát thương nhận vào']);
    if (b.k === 'kholuong') st.push([nf(2000 * b.lv), 'sức chứa thêm']);
    if (b.k === 'tuongda') st.push(['Chặn giặc', 'tự lành khi yên ổn']);
    if (b.k === 'cong') st.push(['Cho quân ta qua', 'giặc phải phá mới vào được']);
    if (d.trains) st.push([`+${(b.lv - 1) * 20}%`, 'máu lính'], [`+${(b.lv - 1) * 15}%`, 'tốc độ luyện']);
    html += `<div class="c-stats">${st.map(([v, t]) => `<div><b>${v}</b><small>${t}</small></div>`).join('')}</div>`;
    if (d.on === 'land' && d.inc && b.k !== 'toathi' && !nearRoad(b)) html += '<p class="c-note bad">🚧 Chưa sát đường nên chỉ thu 50%. Xây Đường ngay bên cạnh.</p>';
    if (d.trains) {
      html += `<h3>Tuyển lính <small>${myUnits().length + queued()}/${armyCap()} quân</small></h3><div class="c-recs">` + d.trains.map(k => `<button data-rec="${k}" ${gold() < CU[k].cost ? 'disabled' : ''}><img src="img/${EU[k].img}.png" alt=""><span><b>${EU[k].name}</b><small>${EU[k].desc}</small><small>Luyện ${Math.round(trainT(b, k))} giây · lương ${nf(CU[k].cost * upkeepRate())} xu/phút</small></span><span class="price green">${ic('coin')}${nf(CU[k].cost)}</span></button>`).join('') + '</div>';
      html += `<div class="c-queue" id="cbQ">${queueHtml(b)}</div>`;
      html += `<button class="c-switch" id="cbAuto" role="switch" aria-checked="${!!b.auto}"><span><b>Tự động xuất quân</b><small>Luyện lính liên tục, luôn giữ lại ${nf(AUTO_RESERVE)} xu</small></span><i></i></button>`;
      if (b.k === 'tuong') html += `<h3>Tướng <small>${generals().length}/${genCap()}</small></h3>` + (genRows() || '<p class="c-note">Chưa có tướng. Tuyển tướng ở trên.</p>');
    }
    if (b.k === 'nhathu') html += defRingHtml(b);
    if (b.k === 'kholuong') html += foodHtml();
    if (b.k === 'hocvien') html += resHtml(b);
    if (b.k === 'cang') html += shipHtml();
    if (isWall(b) && b.lv < 3) { const q = wallsAt(b.lv).length, wc = wallsCost(b.lv); html += `<button class="btn b c-wide" id="cbWalls" ${gold() < wc ? 'disabled' : ''}>Nâng cả ${q} ô cấp ${b.lv} ${ic('coin')} ${nf(wc)}</button>`; }
    html += uc != null ? `<button class="btn g c-wide" id="cbUp" ${gold() < uc ? 'disabled' : ''}>Nâng lên cấp ${b.lv + 1} ${ic('coin')} ${nf(uc)}</button>` : '<p class="c-note good">Đã đạt cấp tối đa</p>';
  }
  $('cbRows').innerHTML = html;
  openM('mCB');
}
// ---- clicks
function cCommand(w) {
  if (w === 'peace') setPeace(!peace());
  else if (w === 'asStop') stopAssault('Đã dừng tổng tiến quân');
  else if (w === 'home') { callHome(); cDrawer = null; }
  else if (w === 'all') { for (const u of UN) u.sel = false; selectAll(); if (myUnits().length) cDrawer = null; }
  else if (w === 'gen') { for (const u of UN) u.sel = u.team > 0 && u.k === 'tuong'; cDrawer = null; toast('Đã chọn tướng, cả đạo quân sẽ đi và đánh theo'); }
  else { cMode = w; cSel = null; cDrawer = null; for (const u of UN) u.sel = false; }
}
function attackFort(ci) {
  const sel = myUnits().filter(u => u.sel);
  if (!sel.length) { openFort(ci); return; }
  if (peace()) { toast('🕊 Đang hòa bình. Tắt Hòa bình trong mục Quân đội để đánh.'); return; }
  for (const u of sel) { u.guard = undefined; u.hg = false; if (!sel.some(g => g.k === 'tuong' && g.id === u.lead)) { u.lead = undefined; u.ord = { fort: ci }; } }
  cDrawer = null; toast(`${sel.length} quân tiến đánh ${CAMPS[ci].name}!`);
}
document.querySelector('.c-bottom').addEventListener('click', e => {
  const at = s => { const x = e.target.closest(`[data-${s}]`); return x && x.dataset[s]; };
  let v;
  if (e.target.closest('#cCollect')) { collectAll(); }
  else if (e.target.closest('#cDClose')) { cDrawer = null; }
  else if ((v = at('dock'))) { openDrawer(v); return; }
  else if (at('bar')) { cCancel(); return; }
  else if ((v = at('tab'))) { cTab = v; $('cDBody').scrollLeft = 0; }
  else if ((v = at('cm'))) cCommand(v);
  else if ((v = at('cb'))) {
    if (cPop() < (CB[v].req || 0)) { toast(`${CB[v].name} mở khi thành phố có ${CB[v].req} dân`); return; }
    if (gold() < bCost(v)) { toast(`Cần ${nf(bCost(v))} xu để xây ${CB[v].name}`); return; }
    cSel = v; cMode = 'build'; cDrawer = null; sfx('pop');
  } else if (at('ring')) { cDrawer = null; askRing(); }
  else if ((v = at('claim'))) questClaim(v);
  else if ((v = at('swap'))) questSwap(v);
  else if ((v = at('go'))) openGo(v);
  else if ((v = at('end'))) { if (v === 'go') { endlessStart(); if (CT.end.on) cDrawer = null; } else { endlessStop(); toast(`Đã dừng thử thách. Kỷ lục: ${CT.end.best} đợt`); } }
  else if ((v = at('pick'))) { for (const u of UN) u.sel = u.team > 0 && u.k === v; cDrawer = null; }
  else if ((v = at('yard'))) { const b = cAt(...v.split(',').map(Number)); if (b) { cDrawer = null; cLook(...isoXY(b.i, b.j)); openCB(b); } }
  else if ((v = at('see'))) { cDrawer = null; cLook(...fortXY(+v)); }
  else if ((v = at('hit'))) attackFort(+v);
  else if ((v = at('tru'))) openTru(+v);
  else return;
  cSideKey = ''; cHud();
});
$('cFire').onclick = () => { if (cAlarm) cLook(cAlarm.x, cAlarm.y); };
$('cHomeBtn').onclick = () => cLook(...isoXY(HOME[0], HOME[1] - 1));
$('cHow').onclick = () => { paintSettings(); openM('mCityHow'); };
for (const id of ['mCB', 'mCityHow']) $(id).addEventListener('click', e => { if (e.target === $(id)) closeM(id); });
addEventListener('keydown', e => {
  if ($('city').hidden) return;
  if (e.key === 'Escape') { closeM('mCB'); closeM('mCityHow'); return; }
  if (document.querySelector('.modal.on') || e.ctrlKey || e.metaKey || e.altKey) return;
  const d = { b: 'build', q: 'army', m: 'war', n: 'quest' }[e.key.toLowerCase()], p = { ArrowUp: [0, -90], ArrowDown: [0, 90], ArrowLeft: [-120, 0], ArrowRight: [120, 0] }[e.key];
  if (d) openDrawer(d);
  if (e.key.toLowerCase() === 'x') $('cSpeed').click();
  if ('123'.includes(e.key) && generals().length) useSkill(Object.keys(SKILLS)[e.key - 1]);
  if (p) { e.preventDefault(); cCam(ccx + p[0], ccy + p[1]); }
});
