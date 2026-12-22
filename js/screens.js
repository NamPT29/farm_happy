// ================= loop =================
let last = performance.now(), lastSim = performance.now();
// one simulation step; bg = the tab is hidden (only runs while auto play is on)
function simulate(dt, bg) {
  const modal = !bg && document.querySelector('.modal.on');
  if (S && !$('game').hidden) { if (!S.paused && !S.done && !modal) update(dt); return; }
  if (E && !$('empire').hidden) { if (!E.paused && !E.done && !modal) eUpdate(dt); }
  else if (!$('city').hidden) { for (let n = CT.speed === 2 ? 2 : 1; n > 0; n--) { cityUpdate(dt); farmBehind(dt); } return; } // x2 speeds up both the city and the farm feeding it
  else return;
  farmBehind(dt);
}
// the farm keeps producing (and runs itself) while you are in the empire or the city
function farmBehind(dt) {
  if (!farmLive() || S.done) return;
  MUTE = true; FARM_BG = true; try { update(dt); } finally { MUTE = false; FARM_BG = false; }
}
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; lastSim = now;
  if (S && !$('game').hidden) {
    simulate(dt);
    draw();
    hudT -= dt; if (hudT <= 0) { hudT = 0.15; updateHud(); }
  } else if (E && !$('empire').hidden) {
    simulate(dt);
    eFrame(dt);
  } else if (!$('city').hidden) {
    simulate(dt);
    cFrame(dt);
  } else simulate(dt);
  requestAnimationFrame(loop);
}
// browsers stop animation frames in background tabs; with auto play on, catch the game up from a timer
setInterval(() => {
  const now = performance.now();
  if (!document.hidden || !AUTO.on) { lastSim = now; return; }
  let el = Math.min(900, (now - lastSim) / 1000); lastSim = now;
  while (el > 0) { const s = Math.min(0.1, el); simulate(s, true); if (!$('city').hidden) cT += s; if (E && !$('empire').hidden && E.done && E.endT > 0) eFrame(s); el -= s; }
}, 1000);

// ================= screens =================
function showMenu() {
  if (S) { saveFree(); S.paused = true; }
  if (E && !E.done) { E.paused = true; saveGold(); }
  if (!$('city').hidden) { saveCity(); saveGold(); }
  $('game').hidden = true; $('empire').hidden = true; $('city').hidden = true; $('menu').hidden = false; document.body.classList.remove('playing');
  cityMenuSub();
  if (AU.ctx && AU.music) { AU.music.gain.cancelScheduledValues(AU.ctx.currentTime); AU.music.gain.setTargetAtTime(0, AU.ctx.currentTime, 0.4); }
  const m1 = map1Data(), h = HOUSES[(m1 && m1.house) || 0];
  $('freeSub').textContent = m1 ? `Chơi tiếp · ${nf(purse)} xu · đang ở ${h.name}` : 'Chăn nuôi, làm giàu, mua nhà, mua xe, mở rộng trang trại. Không có màn, không giới hạn thời gian.';
  $('levels').innerHTML = LEVELS.map((L, i) => {
    const st = save.stars[i] || 0, lock = i > save.unlocked;
    return `<button class="lv" data-lv="${i}" ${lock ? 'disabled' : ''}><b>${lock ? '🔒' : i + 1}</b>Màn ${i + 1}<div class="st">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</div></button>`;
  }).join('');
}
function enterGame() {
  $('menu').hidden = true; $('empire').hidden = true; $('city').hidden = true; $('game').hidden = false; document.body.classList.add('playing');
  $('pauseBtn').textContent = 'Tạm dừng'; ZOOM = 1; camX = 0; camY = 0; hudKey = '';
  if (AU.musicOn) setMusic(true); else if (AU.sfxOn && audioInit() && AU.ctx.state === 'suspended') AU.ctx.resume();
  requestAnimationFrame(() => { fit(); setCam(0); });
}
function startLevel(i) {
  newLevel(i); enterGame();
  $('tipTitle').textContent = `Màn ${i + 1}`;
  $('tipGoals').innerHTML = '<p style="margin:0 0 4px;font-weight:700">Mục tiêu:</p>' + S.L.goals.map(g => `<span class="goal" style="margin:2px">${goalLabel(g).replace(/ 0\//, ' ')}</span>`).join(' ');
  $('tipText').textContent = (S.L.tip || 'Hoàn thành các mục tiêu thật nhanh.') + ` Xong trước ${fmt(S.L.gold)} để được 3 sao.`;
  openM('mTip');
}
function startFree() {
  newFree(freeData); enterGame();
  if (freeData) { S.paused = false; return; }
  $('tipTitle').textContent = FARM_SLOT === 3 ? 'Map 3: Thung lũng Lúa' : 'Nông trại của tôi';
  $('tipGoals').innerHTML = '';
  if (FARM_SLOT === 3) { $('tipText').textContent = 'Vùng đất vừa chiếm được! Đất ở đây màu mỡ, hàng bán giá cao hơn 25%. Xu dùng chung với mọi map. Nhớ để quân đồn trú (trong Map 2) vì giặc cũ sẽ quay lại đánh chiếm.'; openM('mTip'); return; }
  $('tipText').textContent = 'Bạn bắt đầu với một túp lều, 2 con gà và 300 xu. Chăn nuôi, chế biến và bán hàng để làm giàu. Nút Nâng cấp mở rộng kho, xe, giếng; nút Mua sắm để mua nhà, xe, chó giữ nhà, thuê người làm. Bấm vào lô đất trống để chọn nhà máy muốn xây. Lên Cấp trang trại để mở thêm vật nuôi và nhà máy, nhà máy cấp cao dùng hàng của nhà máy khác làm nguyên liệu. Bấm biển Mở rộng bên phải đồng cỏ để có thêm đất và thêm lô xây nhà máy. Nông trại tự lưu, lần sau vào chơi tiếp.';
  openM('mTip');
}
$('freeBtn').onclick = () => { useFarm(1); startFree(); };
$('tipGo').onclick = () => { closeM('mTip'); S.paused = false; };
$('levels').addEventListener('click', e => { const b = e.target.closest('[data-lv]'); if (b && !b.disabled) startLevel(+b.dataset.lv); });
$('howBtn').onclick = () => openM('mHow');
$('pauseBtn').onclick = () => { if (!S || S.done) return; S.paused = !S.paused; $('pauseBtn').textContent = S.paused ? 'Tiếp tục' : 'Tạm dừng'; };
$('restartBtn').onclick = () => askConfirm(`Chơi lại màn ${S.lv + 1}?`, 'Mọi thứ bạn đã làm trong màn này sẽ mất và màn chơi bắt đầu lại từ đầu.', () => startLevel(S.lv));
$('menuBtn').onclick = showMenu;
$('winMenu').onclick = () => { closeM('mWin'); showMenu(); };
$('winRetry').onclick = () => { closeM('mWin'); startLevel(S.lv); };
$('winNext').onclick = () => { closeM('mWin'); startLevel(S.lv + 1); };
document.addEventListener('visibilitychange', () => { if (AU.ctx) { if (document.hidden) AU.ctx.suspend(); else if ($('menu').hidden) AU.ctx.resume(); } });
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  saveFree();
  if (AUTO.on) return; // auto play keeps going in the background
  if (S && !S.done && !$('game').hidden) { S.paused = true; $('pauseBtn').textContent = 'Tiếp tục'; }
  if (E && !E.done && !$('empire').hidden) { E.paused = true; $('ePause').textContent = 'Tiếp tục'; }
});
addEventListener('pagehide', () => { saveFree(); saveGold(); saveEP(); saveCity(); });

function start() { loadSave(); loadPurse(); loadFree(); paintAuto(); showMenu(); requestAnimationFrame(loop); }
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start();
