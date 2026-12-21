// ================= drawing helpers =================
function spr(n, x, y, s, flip, c = ctx) {
  const i = IM[n]; if (!i || !i.complete || !i.naturalWidth) return;
  if (flip) { c.save(); c.translate(x, y); c.scale(-1, 1); c.drawImage(i, -s / 2, -s / 2, s, s); c.restore(); }
  else c.drawImage(i, x - s / 2, y - s / 2, s, s);
}
function rr(x, y, w, h, r, c = ctx) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function label(t, x, y, size = 15, color = '#3b2412') {
  ctx.font = `700 ${size}px "Baloo 2",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = color === '#fff6df' ? '#3b2412' : '#fff6df'; ctx.strokeText(t, x, y); ctx.fillStyle = color; ctx.fillText(t, x, y);
}
function bar(x, y, w, p, col) { ctx.fillStyle = '#0006'; rr(x, y, w, 7, 3.5); ctx.fill(); ctx.fillStyle = col; rr(x + 1, y + 1, (w - 2) * Math.max(0, Math.min(1, p)), 5, 2.5); ctx.fill(); }
function shadow(x, y, w, h = w * 0.28, a = 0.22, c = ctx) { c.fillStyle = `rgba(40,30,10,${a})`; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 7); c.fill(); }
function plaque(text, x, y, size = 14) {
  ctx.font = `700 ${size}px "Baloo 2",sans-serif`;
  const w = ctx.measureText(text).width + 18;
  ctx.fillStyle = '#6b4423'; rr(x - w / 2, y - size * 0.75, w, size * 1.5, 8); ctx.fill();
  ctx.fillStyle = '#8a5a2e'; rr(x - w / 2 + 2, y - size * 0.75 + 2, w - 4, size * 1.5 - 5, 6); ctx.fill();
  ctx.fillStyle = '#fff6df'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y);
}

// grass tuft sprite
const TUFT = document.createElement('canvas'); TUFT.width = TUFT.height = 64;
{
  const g = TUFT.getContext('2d');
  for (const [dx, c] of [[-15, '#2f7d22'], [15, '#2f7d22'], [-8, '#3f9a2e'], [8, '#3f9a2e'], [-3, '#58b83e'], [3, '#4fae38'], [0, '#6fcc52']]) {
    g.fillStyle = c; g.beginPath(); g.moveTo(32 + dx - 5, 62);
    g.quadraticCurveTo(32 + dx * 1.4, 30, 32 + dx * 1.9, 6 + Math.abs(dx) * 0.8);
    g.quadraticCurveTo(32 + dx * 1.05, 34, 32 + dx + 5, 62); g.fill();
  }
}

// cached background (ground, pasture, fence, scenery)
let BG = null, bgKey = '';
function background() {
  const key = [W, H, PX1, PY1, S.mode, FARM_SLOT, imgsLeft === 0, !!S.ex.hoa, !!S.ex.dai, SIGN.on].join();
  if (key === bgKey && BG) return BG;
  bgKey = key;
  const R = 2; BG = document.createElement('canvas'); BG.width = W * R; BG.height = H * R;
  const g = BG.getContext('2d'); g.scale(R, R);
  let seed = 7; const sr = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // meadow
  const m3 = FARM_SLOT === 3 && S.mode === 'free';
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, m3 ? '#b9c64a' : '#86c64f'); gr.addColorStop(1, m3 ? '#9fb23c' : '#6fb243'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < W * H / 260; i++) { g.fillStyle = sr() < 0.5 ? (m3 ? '#8f9e2e' : '#5f9e36') : (m3 ? '#d8d66a' : '#9bd364'); g.fillRect(sr() * W, sr() * H, 2, 5); }
  // dirt yards (top and bottom)
  const dirt = (y0, y1) => {
    const dg = g.createLinearGradient(0, y0, 0, y1); dg.addColorStop(0, '#e4c690'); dg.addColorStop(1, '#d6b277'); g.fillStyle = dg;
    g.beginPath(); g.moveTo(0, y0);
    for (let x = 0; x <= W; x += 24) g.quadraticCurveTo(x + 12, y0 + (sr() * 6 - 3), x + 24, y0);
    g.lineTo(W, y1); g.lineTo(0, y1); g.closePath(); g.fill();
    for (let i = 0; i < (y1 - y0) * W / 900; i++) { g.fillStyle = sr() < 0.5 ? '#c9a265' : '#efd7a6'; g.beginPath(); g.ellipse(sr() * W, y0 + 8 + sr() * (y1 - y0 - 10), 2 + sr() * 4, 1.5 + sr() * 2, 0, 0, 7); g.fill(); }
  };
  dirt(0, 150); dirt(PY1 + 10, H);
  // pasture with mowing stripes
  g.save(); rr(PX0 - 8, PY0 - 8, PX1 - PX0 + 16, PY1 - PY0 + 16, 18, g); g.clip();
  g.fillStyle = m3 ? '#c9d97a' : '#a5d672'; g.fillRect(PX0 - 8, PY0 - 8, PX1 - PX0 + 16, PY1 - PY0 + 16);
  g.fillStyle = m3 ? '#d6e38c' : '#b2de80'; for (let x = PX0 - 8; x < PX1 + 8; x += 60) g.fillRect(x, PY0 - 8, 30, PY1 - PY0 + 16);
  for (let i = 0; i < (PX1 - PX0) * (PY1 - PY0) / 300; i++) { g.fillStyle = sr() < 0.5 ? '#94c862' : '#c2e696'; g.fillRect(PX0 + sr() * (PX1 - PX0), PY0 + sr() * (PY1 - PY0), 2, 4); }
  g.restore();
  // fence
  const fx0 = PX0 - 14, fy0 = PY0 - 14, fx1 = PX1 + 14, fy1 = PY1 + 14;
  const rail = (x0, y0, x1, y1) => { g.strokeStyle = '#6b4423'; g.lineWidth = 5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = '#a8743f'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0 - 1); g.lineTo(x1, y1 - 1); g.stroke(); };
  for (const dy of [-6, 4]) { rail(fx0, fy0 + dy, fx1, fy0 + dy); rail(fx0, fy1 + dy, fx1, fy1 + dy); }
  for (const dx of [-3, 3]) { rail(fx0 + dx, fy0, fx0 + dx, fy1); rail(fx1 + dx, fy0, fx1 + dx, fy1); }
  const post = (x, y) => { g.fillStyle = '#5a381c'; rr(x - 4, y - 14, 8, 22, 2, g); g.fill(); g.fillStyle = '#8a5a2e'; rr(x - 3, y - 13, 5, 19, 2, g); g.fill(); };
  for (let x = fx0; x <= fx1 + 1; x += (fx1 - fx0) / Math.round((fx1 - fx0) / 46)) { post(x, fy0); post(x, fy1); }
  for (let y = fy0; y <= fy1 + 1; y += (fy1 - fy0) / Math.round((fy1 - fy0) / 46)) { post(fx0, y); post(fx1, y); }
  // scenery on both sides of the pasture
  const deco = (x, y, n, s) => { shadow(x, y + s * 0.42, s * 0.34, s * 0.1, 0.25, g); spr(n, x, y, s, sr() < 0.5, g); };
  const leftBusy = (y) => (S.ex.hoa && y > 260 && y < 420) || (S.mode === 'free' && y < 285);
  for (const [x, y, n, s] of [[60, 205, 'deciduous-tree', 84], [128, 262, 'evergreen-tree', 70], [48, 330, 'deciduous-tree', 90], [126, 400, 'deciduous-tree', 72], [56, 452, 'evergreen-tree', 66]])
    if (!leftBusy(y)) deco(x, y, n, s);
  if (S.ex.hoa) for (const [x, y, n] of [[40, 290, 'sunflower'], [80, 300, 'sunflower'], [120, 292, 'sunflower'], [52, 340, 'tulip'], [96, 350, 'bouquet'], [136, 340, 'tulip'], [40, 392, 'sunflower'], [84, 400, 'hibiscus'], [128, 392, 'sunflower']]) deco(x, y, n, 40);
  const rx = PX1 + 18, rw = W - rx;
  const right = SIGN.on ? (S.ex.dai ? [] : [[rx + rw * 0.5, 430, 'deciduous-tree', 76]]) : [[rx + rw * 0.45, 205, 'deciduous-tree', 84], [rx + rw * 0.6, 300, 'evergreen-tree', 70], [rx + rw * 0.4, 390, 'deciduous-tree', 88]];
  for (const t of S.ex.dai && !SIGN.on ? [] : right) deco(...t);
  if (S.ex.dai) { const fy = SIGN.on ? 425 : 360; shadow(rx + rw / 2, fy + 40, 46, 12, 0.25, g); spr('fountain', rx + rw / 2, fy, 96, false, g); }
  // little extras (rice sheaves in the valley)
  if (m3) for (let i = 0; i < 14; i++) { const x = sr() * W, y = 10 + sr() * 130; if (y > 60 && x > 230 && x < 830) continue; spr('sheaf-of-rice', x, y + 4, 26, false, g); }
  for (let i = 0; i < 10; i++) { const x = sr() * W, y = 10 + sr() * 130; if (y > 60 && x > 230 && x < 830) continue; spr(['blossom', 'shamrock', 'rock', 'mushroom'][i % 4], x, y + 4, 18 + sr() * 8, false, g); }
  for (let i = 0; i < 8; i++) spr(['rock', 'shamrock', 'blossom'][i % 3], 10 + sr() * (PX0 - 30), PY0 + sr() * (PY1 - PY0), 16, false, g);
  return BG;
}

function drawWell() {
  const { x, y, r } = WELL;
  shadow(x, y + r - 4, r + 6, 12, 0.25);
  ctx.fillStyle = '#7d7d7d'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  for (let i = 0; i < 12; i++) { ctx.fillStyle = i % 2 ? '#a7a7a7' : '#b9b9b9'; ctx.beginPath(); ctx.arc(x + Math.cos(i * 0.524) * (r - 7), y + Math.sin(i * 0.524) * (r - 7), 9, 0, 7); ctx.fill(); }
  const wg = ctx.createRadialGradient(x - 6, y - 6, 2, x, y, r - 15); wg.addColorStop(0, '#6cc6ff'); wg.addColorStop(1, '#1f6fc2');
  ctx.fillStyle = S.water > 0 ? wg : '#4a3a2a'; ctx.beginPath(); ctx.arc(x, y, r - 16, 0, 7); ctx.fill();
  ctx.fillStyle = '#6b4423'; ctx.fillRect(x - r - 2, y - r - 12, 7, r + 14); ctx.fillRect(x + r - 5, y - r - 12, 7, r + 14);
  const rg = ctx.createLinearGradient(0, y - r - 40, 0, y - r - 6); rg.addColorStop(0, '#e2524a'); rg.addColorStop(1, '#a52a22');
  ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(x - r - 14, y - r - 6); ctx.lineTo(x, y - r - 40); ctx.lineTo(x + r + 14, y - r - 6); ctx.closePath(); ctx.fill();
  if (S.wellBusy > 0) { bar(x - 32, y - 4, 64, 1 - S.wellBusy / WELL_TIME, '#5cc0ff'); }
  else if (S.water === 0) spr('red-exclamation-mark', x + r + 4, y - r, 34 + Math.sin(S.t * 8) * 3);
  plaque(`Giếng ${S.water}/${WATER_MAX()}`, x, y + r + 16, 13);
}
function drawBuildings() {
  for (const sl of SLOTS) {
    const id = S.slot[sl.key];
    if (!id) {
      const cx = sl.x + BW / 2, Y = sl.y;
      ctx.fillStyle = 'rgba(120,80,40,.14)'; rr(sl.x, Y, BW, BH, 14); ctx.fill();
      ctx.setLineDash([9, 7]); ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 3; rr(sl.x, Y, BW, BH, 14); ctx.stroke(); ctx.setLineDash([]);
      if (isFree()) { spr('construction', cx, Y + 38, 42); plaque('Lô trống · bấm để xây', cx, Y + 76, 12); }
      continue;
    }
    const b = BUILD[id], st = S.bld[id], open = S.L.bld.includes(id), Y = by(b), cx = b.x + BW / 2;
    if (!st) {
      ctx.fillStyle = 'rgba(120,80,40,.18)'; rr(b.x, Y, BW, BH, 14); ctx.fill();
      ctx.setLineDash([9, 7]); ctx.strokeStyle = open ? '#7a5230' : '#a89276'; ctx.lineWidth = 3; rr(b.x, Y, BW, BH, 14); ctx.stroke(); ctx.setLineDash([]);
      if (open) {
        spr(ITEMS[b.out].img, cx, Y + 34, 40);
        plaque(`Xây ${b.name}`, cx, Y + 66, 13);
        label(`${nf(b.price)} xu`, cx, Y + 90, 16, S.coins >= b.price ? '#1f7a1f' : '#c8372d');
      } else spr('locked', cx, Y + BH / 2, 44);
      continue;
    }
    shadow(cx, Y + BH - 2, BW / 2 - 4, 10, 0.28);
    // walls
    ctx.fillStyle = '#f0d9a8'; rr(b.x + 14, Y + 40, BW - 28, BH - 42, 6); ctx.fill();
    ctx.strokeStyle = '#d8bb84'; ctx.lineWidth = 1.5;
    for (let yy = Y + 52; yy < Y + BH - 4; yy += 12) { ctx.beginPath(); ctx.moveTo(b.x + 16, yy); ctx.lineTo(b.x + BW - 16, yy); ctx.stroke(); }
    // roof
    const rg = ctx.createLinearGradient(0, Y, 0, Y + 46); rg.addColorStop(0, b.color); rg.addColorStop(1, '#00000000');
    ctx.fillStyle = b.color; ctx.beginPath(); ctx.moveTo(b.x + 2, Y + 46); ctx.lineTo(b.x + 26, Y + 6); ctx.lineTo(b.x + BW - 26, Y + 6); ctx.lineTo(b.x + BW - 2, Y + 46); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(b.x + 2, Y + 40, BW - 4, 6);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.moveTo(b.x + 26, Y + 6); ctx.lineTo(b.x + BW - 26, Y + 6); ctx.lineTo(b.x + BW - 34, Y + 16); ctx.lineTo(b.x + 34, Y + 16); ctx.fill();
    // chimney + smoke
    ctx.fillStyle = '#8a4b2c'; ctx.fillRect(b.x + BW - 46, Y - 8, 14, 22);
    if (st.busy > 0) for (let i = 0; i < 3; i++) { const p = (S.t * 0.8 + i / 3) % 1; ctx.globalAlpha = 1 - p; spr('cloud', b.x + BW - 39 + p * 14, Y - 14 - p * 34, 18 + p * 18); ctx.globalAlpha = 1; }
    // door and sign
    ctx.fillStyle = '#7a4a26'; rr(cx - 13, Y + BH - 34, 26, 32, 5); ctx.fill();
    spr(ITEMS[b.in].img, b.x + 36, Y + 66, 28); spr(ITEMS[b.out].img, b.x + BW - 36, Y + 66, 34); if (blv(st) > 1) label('x' + blv(st), b.x + BW - 18, Y + 80, 15, '#c8372d'); if (st.busy > 0 && st.n) label(st.n + ' món', cx, Y + BH - 14, 12, '#1f7a1f');
    label('›', cx, Y + 62, 22);
    plaque(b.name + (blv(st) > 1 ? ' ' + '★'.repeat(blv(st) - 1) : ''), cx, Y + 28, 12);
    if (st.busy > 0) bar(b.x + 18, Y + BH - 3, BW - 36, 1 - st.busy / (st.total || b.time), '#ffcc33');
    const lv = blv(st);
    if (lv >= BLV.max) { ctx.fillStyle = '#3f8f2f'; rr(b.x + 2, Y - 4, 66, 20, 10); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '700 12px "Baloo 2",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Tự động', b.x + 35, Y + 6); }
    if (isFree() && lv < BLV.max) {
      const ok = S.coins >= bcost(id), pulse = ok ? Math.sin(S.t * 5) * 1.5 : 0;
      ctx.fillStyle = ok ? '#3f8f2f' : '#8a7a66'; ctx.beginPath(); ctx.arc(b.x + 18, Y + 18, 15 + pulse, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff6df'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = '800 17px "Baloo 2",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('⬆', b.x + 18, Y + 19);
    }
  }
}
function upBadge(x, y, ok) {
  const pulse = ok ? Math.sin(S.t * 5) * 1.5 : 0;
  ctx.fillStyle = ok ? '#3f8f2f' : '#8a7a66'; ctx.beginPath(); ctx.arc(x, y, 15 + pulse, 0, 7); ctx.fill();
  ctx.strokeStyle = '#fff6df'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = '800 17px "Baloo 2",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('⬆', x, y + 1);
}
function drawWarehouse() {
  const { x, y, w, h } = WH, c = whCount(), full = c >= CAP();
  shadow(x + w / 2, y + h - 2, w / 2, 10, 0.28);
  ctx.fillStyle = '#b3402c'; rr(x + 8, y + 30, w - 16, h - 32, 6); ctx.fill();
  ctx.strokeStyle = '#922f1f'; ctx.lineWidth = 2; for (let xx = x + 20; xx < x + w - 10; xx += 12) { ctx.beginPath(); ctx.moveTo(xx, y + 34); ctx.lineTo(xx, y + h - 4); ctx.stroke(); }
  ctx.fillStyle = '#7d2418'; ctx.beginPath(); ctx.moveTo(x - 2, y + 36); ctx.lineTo(x + 24, y + 6); ctx.lineTo(x + w - 24, y + 6); ctx.lineTo(x + w + 2, y + 36); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff6df'; rr(x + w / 2 - 26, y + 44, 52, h - 46, 4); ctx.fill();
  ctx.fillStyle = '#b3402c'; rr(x + w / 2 - 22, y + 48, 44, h - 54, 3); ctx.fill();
  ctx.strokeStyle = '#fff6df'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + w / 2 - 22, y + 48); ctx.lineTo(x + w / 2 + 22, y + h - 6); ctx.moveTo(x + w / 2 + 22, y + 48); ctx.lineTo(x + w / 2 - 22, y + h - 6); ctx.stroke();
  spr('package', x + 22, y + h - 16, 30);
  plaque(`Kho ${c}/${CAP()}`, x + w / 2, y + 22, 13);
  if (full) spr('red-exclamation-mark', x + w - 6, y + 4, 34 + Math.sin(S.t * 8) * 3);
  if (isFree() && UPG.kho.cost[S.up.kho] != null) upBadge(x + 14, y + 22, S.coins >= UPG.kho.cost[S.up.kho]);
}
function drawTruck() {
  const { x, y, w, h } = TRUCK;
  // market stall with awning
  shadow(x + w / 2, y + h - 2, w / 2, 9, 0.25);
  ctx.fillStyle = '#9c7a52'; rr(x + 6, y + 30, w - 12, h - 32, 6); ctx.fill();
  for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#fff6df' : '#2f9a6a'; ctx.beginPath(); ctx.moveTo(x + i * w / 8, y + 8); ctx.lineTo(x + (i + 1) * w / 8, y + 8); ctx.lineTo(x + (i + 1) * w / 8, y + 30); ctx.arc(x + (i + 0.5) * w / 8, y + 30, w / 16, 0, Math.PI); ctx.closePath(); ctx.fill(); }
  plaque('Chợ', x + w / 2, y + 4, 13);
  if (S.truck.away > 0) {
    label('Xe đang đi chợ', x + w / 2, y + 58, 14, '#fff6df');
    bar(x + 18, y + 72, w - 36, 1 - S.truck.away / S.truck.total, '#ffcc33');
    label(Math.ceil(S.truck.away) + ' giây', x + w / 2, y + 90, 13, '#fff6df');
  } else {
    spr('delivery-truck', x + w / 2, y + 66 + Math.sin(S.t * 3) * 0.8, 72);
    if (isFree() && UPG.xe.cost[S.up.xe] != null) upBadge(x + 16, y + 44, S.coins >= UPG.xe.cost[S.up.xe]);
    if (whCount() >= CAP() - 3) spr('red-exclamation-mark', x + w - 8, y + 26, 30 + Math.sin(S.t * 8) * 3);
  }
}
function drawFree() {
  const h = HOUSES[S.house], s = 92 + S.house * 8, hx = 300, hy = WH.y + 46;
  shadow(hx, hy + s * 0.42, s * 0.45, 11, 0.28);
  spr(h.img, hx, hy, s);
  plaque(h.name, hx, WH.y + 102, 12);
  let vx = 420;
  for (const v of VEHICLES) if (S.veh[v.id]) { shadow(vx, WH.y + 84, 28, 7, 0.25); spr(v.img, vx, WH.y + 64, v.id === 'tructhang' ? 62 : 56, true); vx += 76; }
  if (SIGN.on) {
    const { x, y, w, h: sh } = SIGN, c = UPG.dat.cost[S.up.dat], cx = x + w / 2;
    ctx.fillStyle = 'rgba(80,50,20,.16)'; rr(x, y, w, sh, 14); ctx.fill();
    ctx.setLineDash([8, 6]); ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 3; rr(x, y, w, sh, 14); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#6b4423'; ctx.fillRect(cx - 4, y + 96, 8, 70);
    ctx.fillStyle = '#8a5a2e'; rr(cx - w / 2 + 8, y + 70, w - 16, 54, 8); ctx.fill();
    spr('construction', cx, y + 40 + Math.sin(S.t * 3) * 2, 54);
    ctx.fillStyle = '#fff6df'; ctx.font = '700 15px "Baloo 2",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Mở rộng', cx, y + 86); ctx.fillStyle = S.coins >= c ? '#c8f7a4' : '#ffc0b5'; ctx.fillText(`${nf(c)} xu`, cx, y + 108);
  }
}
function drawAnimal(a) {
  const d = ANIMALS[a.k], s = d.size, moving = a.eat <= 0 && dist(a.x, a.y, a.tx, a.ty) > 3;
  const ph = S.t * 10 + a.seed;
  const hop = moving ? Math.abs(Math.sin(ph)) * 4 : 0;
  const fly = d.fly ? 14 + Math.sin(S.t * 6 + a.seed) * 4 : 0;
  const sq = (a.pop > 0 ? 1 - Math.sin(a.pop / 0.3 * Math.PI) * 0.15 : 1) + (moving ? Math.sin(ph * 2) * 0.03 : Math.sin(S.t * 2 + a.seed) * 0.015);
  shadow(a.x, a.y + s * 0.42, s * (d.fly ? 0.22 : 0.34), s * 0.09, d.fly ? 0.15 : 0.25);
  if ((a.dying > 0 && Math.floor(S.t * 6) % 2) || a.hurt > 0) ctx.globalAlpha = a.hurt > 0 ? 0.55 : 0.4;
  const flip = a.dirR !== !!d.right;
  ctx.save(); ctx.translate(a.x, a.y + s * 0.45 - hop - fly);
  if (flip) ctx.scale(-1, 1);
  if (a.eat > 0) ctx.rotate(-0.18 - Math.abs(Math.sin(a.eat * 18)) * 0.12);
  const i = IM[d.img]; if (i.complete && i.naturalWidth) ctx.drawImage(i, -s / 2, -s * sq, s, s * sq);
  ctx.restore(); ctx.globalAlpha = 1;
  let barY = a.y + s * 0.5 + 2;
  if (a.hp < a.maxHp) {
    const ratio = Math.max(0, a.hp / a.maxHp);
    bar(a.x - 18, barY, 36, ratio, ratio > 0.5 ? '#3fae4a' : ratio > 0.25 ? '#ffb300' : '#e53935');
    label(`${Math.max(0, Math.ceil(a.hp - 1e-6))}/${a.maxHp}`, a.x, barY + 12, 10, '#c8372d');
    barY += 19;
  }
  if (a.hunger < 0.35) {
    const bx = a.x + s * 0.42, byy = a.y - s * 0.55 - fly + Math.sin(S.t * 3 + a.seed) * 2;
    spr('thought-balloon', bx, byy, 34); spr('herb', bx + 1, byy - 2, 18);
    bar(a.x - 18, barY, 36, a.hunger / 0.35, a.hunger > 0.15 ? '#ffb300' : '#e53935');
  }
}
function drawBear(b) {
  const P = PRED[b.kind || 'gau'], sx = b.shake > 0 ? Math.sin(S.t * 80) * 3 : 0, bob = Math.abs(Math.sin(S.t * (b.fight ? 14 : 7))) * 3;
  shadow(b.x, b.y + 26, 24, 7, 0.3);
  spr(P.img, b.x + sx, b.y - bob, P.size);
  if (b.fight && Math.floor(S.t * 3) % 2) spr('crossed-swords', b.x, b.y - P.size * 0.62, 30);
  const left = 1 - b.hits / b.need;
  bar(b.x - 26, b.y + 32, 52, left, '#e53935');
  if (isFree()) label(`${Math.max(0, b.need - b.hits)}/${b.need}`, b.x, b.y + 46, 11, '#c8372d');
}
function drawGuard(g) {
  const s = 50;
  shadow(g.x, g.y + s * 0.42, s * 0.3, 6, 0.25);
  if (g.st === 'ko') {
    ctx.save(); ctx.translate(g.x, g.y + 10); ctx.rotate(Math.PI / 2); spr('police-officer', 0, 0, s); ctx.restore();
    spr('zzz', g.x + 20, g.y - 22 - Math.sin(S.t * 2) * 3, 26);
    if (!S.hosp && Math.floor(S.t * 2) % 2) label('Cần bệnh viện!', g.x, g.y - 40, 12, '#c8372d');
    return;
  }
  const mv = g.st === 'toHosp' ? Math.abs(Math.sin(S.t * 5)) * 2 : Math.abs(Math.sin(S.t * 10)) * 3;
  if (g.hurt > 0) ctx.globalAlpha = 0.6;
  spr(g.hp < GUARD_HP * 0.5 ? 'face-with-head-bandage' : 'police-officer', g.x, g.y - mv, g.hp < GUARD_HP * 0.5 ? 40 : s, !g.dirR);
  ctx.globalAlpha = 1;
  if (S.bears.length && g.st === 'post') label('Đứng lại!', g.x, g.y - 38, 12, '#1f4fa0');
  bar(g.x - 20, g.y + s * 0.5 + 2, 40, g.hp / GUARD_HP, g.hp > 50 ? '#3fae4a' : g.hp > 25 ? '#ffb300' : '#e53935');
}
function drawHosp() {
  const { x, y, w, h } = HOSP;
  if (!S.hosp) {
    ctx.fillStyle = 'rgba(120,80,40,.14)'; rr(x, y, w, h, 14); ctx.fill();
    ctx.setLineDash([9, 7]); ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 3; rr(x, y, w, h, 14); ctx.stroke(); ctx.setLineDash([]);
    spr('hospital', x + w / 2, y + 34, 44);
    plaque('Xây bệnh viện', x + w / 2, y + 66, 12);
    label(`${nf(HOSP.build)} xu`, x + w / 2, y + 86, 14, S.coins >= HOSP.build ? '#1f7a1f' : '#c8372d');
    return;
  }
  shadow(x + w / 2, y + h - 2, w / 2 - 6, 9, 0.28);
  spr('hospital', x + w / 2, y + h / 2 + 2, 92);
  plaque('Bệnh viện' + (S.hosp > 1 ? ' ' + '★'.repeat(S.hosp - 1) : ''), x + w / 2, y + 4, 12);
  const pts = S.gd.filter(g => g.st === 'hosp');
  pts.forEach((g, i) => { const px = x + 22 + i * 36; spr('adhesive-bandage', px, y + h - 24, 24); bar(px - 15, y + h - 8, 30, g.hp / GUARD_HP, '#3fae4a'); });
}
function drawItems() {
  for (const it of S.items) {
    if (it.life < BLINK && Math.floor(it.life * 6) % 2) continue;
    const bob = Math.sin((S.t - it.born) * 4) * 2.5, appear = Math.min(1, (S.t - it.born) * 5 + (it.born ? 0 : 1));
    shadow(it.x, it.y + 15, 14, 4, 0.2);
    if (ITEMS[it.k].size) {
      spr(ITEMS[it.k].img, it.x, it.y, 44);
      ctx.strokeStyle = '#4a2f15'; ctx.lineWidth = 4; rr(it.x - 26, it.y - 26, 52, 52, 6); ctx.stroke();
      ctx.lineWidth = 3; for (let i = -15; i <= 15; i += 10) { ctx.beginPath(); ctx.moveTo(it.x + i, it.y - 26); ctx.lineTo(it.x + i, it.y + 26); ctx.stroke(); }
      continue;
    }
    const g = ctx.createRadialGradient(it.x, it.y + bob, 2, it.x, it.y + bob, 24); g.addColorStop(0, 'rgba(255,255,230,.9)'); g.addColorStop(1, 'rgba(255,255,230,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(it.x, it.y + bob, 24, 0, 7); ctx.fill();
    spr(ITEMS[it.k].img, it.x, it.y + bob - (1 - appear) * 14, 36 * (0.5 + appear * 0.5));
  }
}
function drawFx() {
  for (const f of S.fx) {
    if (f.t === 'fly') {
      const p = 1 - f.life / f.dur, x = f.x + (f.tx - f.x) * p, y = f.y + (f.ty - f.y) * p - Math.sin(p * Math.PI) * 60;
      spr(f.img, x, y, 36 * (1 - p * 0.5));
    } else if (f.t === 'img') { ctx.globalAlpha = Math.min(1, f.life * 2); spr(f.img, f.x, f.y, f.s); ctx.globalAlpha = 1; }
    else { ctx.globalAlpha = Math.max(0, Math.min(1, f.life)); label(f.txt, f.x, f.y, 20, f.c || '#1f7a1f'); ctx.globalAlpha = 1; }
  }
}
function drawGrass() {
  for (let r = 0; r < GR; r++) for (let c = 0; c < GC; c++) {
    const v = S.grass[r][c]; if (!v) continue;
    const x = PX0 + c * CELL + CELL / 2 + ((r * 7 + c * 13) % 5) - 2, y = PY0 + r * CELL + CELL / 2, s = 30 * v;
    ctx.drawImage(TUFT, x - s / 2, y + 12 - s, s, s);
  }
}
function drawMini() {
  const k = mmScale(), [x0, y0] = mmPos(), h = H * k;
  ctx.save();
  ctx.fillStyle = '#3b2412'; rr(x0 - 4, y0 - 4, MMW + 8, h + 8, 8); ctx.fill();
  ctx.drawImage(background(), x0, y0, MMW, h);
  for (const id in BUILD) if (BUILD[id].x != null && S.bld[id]) { ctx.fillStyle = BUILD[id].color; ctx.fillRect(x0 + BUILD[id].x * k, y0 + by(BUILD[id]) * k, BW * k, BH * k); }
  ctx.fillStyle = '#b3402c'; ctx.fillRect(x0 + WH.x * k, y0 + WH.y * k, WH.w * k, WH.h * k);
  ctx.fillStyle = '#fff'; for (const a of S.animals) ctx.fillRect(x0 + a.x * k - 1.5, y0 + a.y * k - 1.5, 3, 3);
  ctx.fillStyle = '#ffcc33'; for (const it of S.items) ctx.fillRect(x0 + it.x * k - 1.5, y0 + it.y * k - 1.5, 3, 3);
  ctx.fillStyle = '#e53935'; for (const b of S.bears) { ctx.beginPath(); ctx.arc(x0 + b.x * k, y0 + b.y * k, 3.5, 0, 7); ctx.fill(); }
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  ctx.strokeRect(x0 + camX * k + 1, y0 + Math.max(0, camY) * k + 1, Math.min(W, VW) * k - 2, Math.min(H, VH) * k - 2);
  ctx.restore();
}
function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#4f7f28'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(dpr * SC, 0, 0, dpr * SC, 0, 0);
  ctx.save(); ctx.translate(OX - camX, -camY);
  ctx.drawImage(background(), 0, 0, W, H);
  drawGrass(); drawWell(); drawBuildings(); drawWarehouse(); drawTruck();
  if (isFree()) { drawFree(); drawHosp(); }
  drawItems();
  // everything that stands on the ground, back to front
  const list = S.animals.map(a => [a.y, 0, a]).concat(S.bears.map(b => [b.y, 1, b]));
  if (isFree() && S.ex.cho) list.push([S.dog.y, 2, S.dog]);
  if (isFree()) { for (const w of S.wk) list.push([w.y, 3, w]); for (const w of S.facWk) list.push([w.y, 5, w]); for (const w of S.fm) list.push([w.y, 6, w]); if (S.driver && S.dv) list.push([S.dv.y, 7, S.dv]); for (const g of S.gd) if (g.st !== 'hosp') list.push([g.y, 4, g]); }
  list.sort((p, q) => p[0] - q[0]);
  for (const [, t, o] of list) {
    if (t === 0) drawAnimal(o);
    else if (t === 1) drawBear(o);
    else if (t === 4) drawGuard(o);
    else if (t === 7) {
      const s = 48, mv = o.job ? Math.abs(Math.sin(S.t * 10)) * 3 : 0;
      shadow(o.x, o.y + s * 0.42, s * 0.3, 6, 0.25);
      spr('mechanic', o.x, o.y - mv, s, !o.dirR);
      if (o.job) label('Đi chợ!', o.x, o.y - 34, 12, '#1f7a1f');
    }
    else if (t === 6) {
      const s = 50, mv = Math.abs(Math.sin(S.t * 10)) * 3;
      shadow(o.x, o.y + s * 0.42, s * 0.3, 6, 0.25);
      spr('farmer2', o.x, o.y - mv, s, !o.dirR);
      if (o.job === 'water') spr('droplet', o.x + 18, o.y - 26 - mv, 22);
    }
    else if (t === 5) {
      const s = 48, mv = Math.abs(Math.sin(S.t * 10)) * 3;
      shadow(o.x, o.y + s * 0.42, s * 0.3, 6, 0.25);
      spr('worker', o.x, o.y - mv, s, !o.dirR);
      if (o.bld && BUILD[o.bld]) spr(ITEMS[BUILD[o.bld].in].img, o.x + (o.dirR ? 16 : -16), o.y - 20 - mv, 22);
    }
    else { const s = t === 2 ? 46 : 50, mv = Math.abs(Math.sin(S.t * 10)) * 3; shadow(o.x, o.y + s * 0.42, s * 0.3, 6, 0.25); spr(t === 2 ? 'dog' : t === 4 ? 'police-officer' : 'farmer', o.x, o.y - mv, s, t === 2 ? o.dirR : !o.dirR); if (t === 4 && S.bears.length) label('Đứng lại!', o.x, o.y - 34, 12, '#1f4fa0'); if (t === 2 && S.bears.length) label('Gâu!', o.x, o.y - 32, 13, '#c8372d'); }
  }
  drawFx();
  ctx.restore();
  if (canScroll()) {
    drawMini();
    const cx = OX + Math.min(W, VW) / 2;
    if (camY < H - VH - 2) label('▼', cx, VH - 14, 18);
    if (camY > 2) label('▲', cx, 14, 18);
  }
  if (S.paused && !S.done && !document.querySelector('.modal.on')) {
    ctx.fillStyle = '#0006'; ctx.fillRect(0, 0, VW, VH); label('Tạm dừng', VW / 2, VH / 2, 48);
  }
}

