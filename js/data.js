// ================= images =================
const IMGS = ['chicken', 'duck', 'ewe', 'honeybee', 'cow', 'pig', 'bear', 'dog', 'farmer', 'egg', 'yarn', 'glass-of-milk', 'croissant', 'coat', 'cheese-wedge',
  'feather', 'honey-pot', 'bacon', 'bed', 'lollipop', 'hot-dog', 'tent', 'house', 'house-with-garden', 'japanese-castle', 'castle', 'bicycle', 'motor-scooter',
  'automobile', 'racing-car', 'helicopter', 'delivery-truck', 'sunflower', 'tulip', 'fountain', 'deciduous-tree', 'evergreen-tree', 'collision', 'dashing-away',
  'locked', 'coin', 'construction', 'thought-balloon', 'herb', 'seedling', 'sparkles', 'blossom', 'hibiscus', 'mushroom', 'rock', 'shamrock',
  'red-exclamation-mark', 'droplet', 'package', 'cloud', 'bouquet', 'money-bag',
  'birthday-cake', 'pizza', 'chocolate-bar', 'dress', 'wrapped-gift', 'hamburger', 'glowing-star', 'police-officer',
  'lion', 'hospital', 'adhesive-bandage', 'face-with-head-bandage', 'crossed-swords', 'zzz', 'worker', 'farmer2',
  'bow-and-arrow', 'horse', 'elephant', 'person-fencing', 'shield', 'pick', 'gem-stone', 'crown', 'triangular-flag', 'fire', 'hammer', 'ninja', 'trophy', 'skull', 'world-map', 'robot', 'classical-building', 'dagger', 'military-helmet', 'guard', 'mechanic',
  'office-building', 'hotel', 'department-store', 'ferris-wheel', 'ship', 'passenger-ship', 'convenience-store', 'cityscape', 'beach-with-umbrella', 'palm-tree', 'sailboat', 'houses', 'school', 'bank', 'horse-racing', 'prince', 'military-medal', 'building-construction', 'roller-coaster', 'speedboat', 'stadium', 'bust-in-silhouette', 'sheaf-of-rice', 'books', 'walk1', 'walk2', 'walk3', 'walk4', 'walk5'];
const IM = {};
let imgsLeft = IMGS.length;
for (const n of IMGS) { const i = new Image(); i.onload = i.onerror = () => { imgsLeft--; }; i.src = 'img/' + n + '.png'; IM[n] = i; }
const ic = n => `<img src="img/${n}.png" alt="">`;

// ================= data =================
const WELL_COST = 10, WELL_TIME = 2.5, BLINK = 3;
// the free farm runs at a calmer pace than the timed levels
const CHILL = { prod: 1.5, hunger: 0.6, life: 30, starve: 15 };
const chill = () => S && S.mode === 'free';
const ITEM_LIFE_LV = 20;
const itemLife = () => chill() ? CHILL.life : ITEM_LIFE_LV;
const prodTime = d => d.time * (chill() ? CHILL.prod : 1);
// lv = farm level needed to buy it (free farm); production times include +2 s to keep things calm
const ANIMALS = {
  ga:  { name: 'Gà',      img: 'chicken',  price: 100,  prod: 'trung', time: 10, speed: 45, decay: 1 / 20, size: 46, lv: 1, hp: 10 },
  vit: { name: 'Vịt',     img: 'duck',     price: 300,  prod: 'long',  time: 11, speed: 50, decay: 1 / 20, size: 46, lv: 1, hp: 20 },
  cuu: { name: 'Cừu',     img: 'ewe',      price: 500,  prod: 'len',   time: 14, speed: 35, decay: 1 / 24, size: 54, lv: 2, hp: 30 },
  ong: { name: 'Đàn ong', img: 'honeybee', price: 1200, prod: 'mat',   time: 12, speed: 75, decay: 1 / 30, size: 38, right: true, fly: true, lv: 2, hp: 40 },
  bo:  { name: 'Bò',      img: 'cow',      price: 1500, prod: 'sua',   time: 17, speed: 30, decay: 1 / 26, size: 64, lv: 3, hp: 50 },
  heo: { name: 'Heo',     img: 'pig',      price: 2500, prod: 'thit',  time: 18, speed: 28, decay: 1 / 24, size: 58, lv: 3, hp: 60 },
};
const ITEMS = {
  trung:   { name: 'Trứng',       img: 'egg',           sell: 10 },
  long:    { name: 'Lông vịt',    img: 'feather',       sell: 25 },
  len:     { name: 'Len',         img: 'yarn',          sell: 40 },
  mat:     { name: 'Mật ong',     img: 'honey-pot',     sell: 70 },
  sua:     { name: 'Sữa',         img: 'glass-of-milk', sell: 100 },
  thit:    { name: 'Thịt heo',    img: 'bacon',         sell: 220 },
  banh:    { name: 'Bánh',        img: 'croissant',     sell: 35 },
  goi:     { name: 'Gối lông',    img: 'bed',           sell: 90 },
  ao:      { name: 'Áo len',      img: 'coat',          sell: 130 },
  keo:     { name: 'Kẹo mật ong', img: 'lollipop',      sell: 190 },
  phomai:  { name: 'Phô mai',     img: 'cheese-wedge',  sell: 320 },
  xucxich: { name: 'Xúc xích',    img: 'hot-dog',       sell: 600 },
  banhkem: { name: 'Bánh kem',    img: 'birthday-cake', sell: 110 },
  pizza:   { name: 'Pizza',       img: 'pizza',         sell: 850 },
  socola:  { name: 'Sô-cô-la',    img: 'chocolate-bar', sell: 480 },
  vay:     { name: 'Váy',         img: 'dress',         sell: 380 },
  qua:     { name: 'Hộp quà',     img: 'wrapped-gift',  sell: 380 },
  burger:  { name: 'Hamburger',   img: 'hamburger',     sell: 1500 },
  gau:     { name: 'Gấu trong lồng', img: 'bear',       sell: 150, size: 3 },
  sutu:    { name: 'Sư tử trong lồng', img: 'lion',     sell: 350, size: 3 },
};
// factories; the later ones use another factory's goods (a production chain)
const BUILD = {
  lobanh:   { name: 'Lò bánh',          price: 400,   in: 'trung',   out: 'banh',    time: 6,  color: '#d9822b', lv: 1 },
  goi:      { name: 'Xưởng gối',        price: 1000,  in: 'long',    out: 'goi',     time: 6,  color: '#3f8fd0', lv: 1 },
  xuongmay: { name: 'Xưởng may',        price: 1200,  in: 'len',     out: 'ao',      time: 8,  color: '#7a5bb5', lv: 2 },
  keo:      { name: 'Xưởng kẹo',        price: 2500,  in: 'mat',     out: 'keo',     time: 7,  color: '#d65aa0', lv: 2 },
  phomai:   { name: 'Xưởng phô mai',    price: 3000,  in: 'sua',     out: 'phomai',  time: 10, color: '#d8a41a', lv: 3 },
  xucxich:  { name: 'Lò xúc xích',      price: 6000,  in: 'thit',    out: 'xucxich', time: 10, color: '#a0522d', lv: 3 },
  banhkem:  { name: 'Tiệm bánh kem',    price: 8000,  in: 'banh',    out: 'banhkem', time: 8,  color: '#e8879c', lv: 4 },
  pizza:    { name: 'Lò pizza',         price: 12000, in: 'phomai',  out: 'pizza',   time: 10, color: '#c0392b', lv: 4 },
  socola:   { name: 'Tiệm sô-cô-la',    price: 15000, in: 'keo',     out: 'socola',  time: 9,  color: '#7b4a2a', lv: 5 },
  thoitrang:{ name: 'Xưởng thời trang', price: 15000, in: 'ao',      out: 'vay',     time: 10, color: '#9b59b6', lv: 5 },
  goiqua:   { name: 'Tiệm gói quà',     price: 30000, in: 'banhkem', out: 'qua',     time: 10, color: '#2e9e8f', lv: 6 },
  burger:   { name: 'Quán burger',      price: 40000, in: 'xucxich', out: 'burger',  time: 12, color: '#e67e22', lv: 6 },
};
// farm level: pay to level up, each level unlocks new animals and factories
const FLV_COST = [0, 1500, 5000, 12000, 30000, 70000];
const maker = item => Object.keys(BUILD).find(k => BUILD[k].out === item);
const BY = 24, BW = 160, BH = 104;
// factory upgrades: level N turns 1 input into N goods; the last level also runs by itself
const BLV = { speed: [1, 1, 1, 1], cost: [0.75, 2, 4], max: 4 };
const blv = st => (st && st.lv) || 1;
const btime = id => BUILD[id].time * BLV.speed[blv(S.bld[id]) - 1];
const bcost = id => Math.round(BUILD[id].price * BLV.cost[blv(S.bld[id]) - 1]);
const UPG = {
  kho:   { name: 'Kho hàng',   img: 'package',  vals: [25, 40, 60, 100, 150, 220], cost: [600, 2000, 6000, 15000, 40000], unit: 'chỗ chứa' },
  xe:    { name: 'Xe tải',     img: 'delivery-truck', vals: [20, 30, 45, 70, 110], time: [10, 8, 6, 4, 3], cost: [800, 2500, 7000, 20000], unit: 'chỗ' },
  gieng: { name: 'Giếng nước', img: 'droplet',  vals: [6, 10, 15, 25], cost: [300, 1200, 4000], unit: 'xô nước' },
  dat:   { name: 'Mở rộng trang trại', img: 'construction', vals: ['nhỏ', 'vừa', 'rộng', 'rất rộng'], cost: [4000, 15000, 50000], unit: '' },
};
const EXPAND = 180; // farm units of extra width per expansion
const HOUSES = [
  { name: 'Túp lều',  img: 'tent', price: 0 },
  { name: 'Nhà gỗ',   img: 'house', price: 2000 },
  { name: 'Nhà vườn', img: 'house-with-garden', price: 8000 },
  { name: 'Biệt thự', img: 'japanese-castle', price: 30000 },
  { name: 'Lâu đài',  img: 'castle', price: 100000 },
];
const VEHICLES = [
  { id: 'xedap',     name: 'Xe đạp',     img: 'bicycle',       price: 500 },
  { id: 'xemay',     name: 'Xe máy',     img: 'motor-scooter', price: 3000 },
  { id: 'oto',       name: 'Ô tô',       img: 'automobile',    price: 15000 },
  { id: 'sieuxe',    name: 'Siêu xe',    img: 'racing-car',    price: 60000 },
  { id: 'tructhang', name: 'Trực thăng', img: 'helicopter',    price: 200000 },
];
// hired helpers who walk around and pick up goods into the warehouse
const HIRE = { cost: [1500, 4000, 9000, 18000], speed: [100, 140, 190], speedCost: [3000, 8000] };
// factory workers walk to built factories and automatically start production batches
const WORKER = { cost: [2000, 5000, 12000, 25000], speed: [105, 145, 200], speedCost: [3500, 9000] };
// farmers fetch water at the well and plant grass by themselves
const FARMER = { cost: [1800, 4500, 10000, 22000], speed: [105, 145, 200], speedCost: [3000, 8000] };
// farmers keep this share of the pasture covered in grass: start planting below lo, stop at hi
const GRASS_KEEP = { lo: 0.7, hi: 0.8 };
// a truck driver: when the warehouse is 90% full he loads the best goods and drives to market
const DRIVER = { cost: 6000, at: 0.9 };
// guards rush at bears and beat them into a cage; damage starts at 2 (lv1) and doubles each level
const GUARD = { cost: [3000, 8000, 20000], hit: 0.45, speed: 150, dmgBase: 2, dmgCost: [2000, 5000, 12000, 30000] };
const guardLv = () => Math.max(1, (S && S.guardLv) || 1);
const guardDmg = (lv = guardLv()) => GUARD.dmgBase * (2 ** (lv - 1));
const REFUND = 0.5;
// predators of the free farm; they fight the guards before going for the animals
const PRED = {
  gau:  { name: 'Gấu',   img: 'bear', hp: 20, dmg: 1, bites: 8, atkCd: 2, size: 62 },
  sutu: { name: 'Sư tử', img: 'lion', hp: 30, dmg: 2, bites: 5, atkCd: 2, size: 66 },
};
// player click kills a bear (20 HP) in 5-7 hits (3-4 dmg) and a lion (30 HP) in 5-6 hits (5-6 dmg)
const playerClickDmg = b => (b.kind === 'sutu' ? 5 : 3) + (Math.random() < 0.5 ? 0 : 1);
const GUARD_HP = 100, WILD_MAX = 12, WILD_MIN = 15, WILD_MAX_CD = 20;
const nextWildCd = () => rnd(WILD_MIN, WILD_MAX_CD);
// hospital heals knocked-out or hurt guards; levels heal faster
const HOSP = { x: 16, y: 172, w: 144, h: 96, build: 5000, heal: [40, 25, 12], up: [6000, 15000] };
const EXTRAS = [
  { id: 'hoa',      name: 'Vườn hoa',      img: 'sunflower', price: 800,   desc: 'Cho nông trại thêm rực rỡ' },
  { id: 'cho',      name: 'Chó giữ nhà',   img: 'dog',       price: 2500,  desc: 'Tự chạy ra đánh gấu giúp bạn' },
  { id: 'dai',      name: 'Đài phun nước', img: 'fountain',  price: 12000, desc: 'Niềm tự hào của chủ trại' },
];

const LEVELS = [
  { start: 200,  animals: { ga: 2 }, unlock: ['ga'], bld: [], bears: [], gold: 90,
    goals: [{ t: 'animal', k: 'ga', n: 4 }, { t: 'collect', k: 'trung', n: 10 }],
    tip: 'Bấm vào bãi cỏ để trồng cỏ cho gà ăn. Gà no sẽ đẻ trứng, bấm vào trứng để nhặt vào kho. Mua thêm gà ở cột bên phải.' },
  { start: 500,  animals: { ga: 2 }, unlock: ['ga'], bld: ['lobanh'], bears: [], gold: 150,
    goals: [{ t: 'collect', k: 'banh', n: 5 }, { t: 'coins', n: 500 }],
    tip: 'Bấm vào lô đất trống phía trên để mua Lò bánh. Bấm vào lò để nướng trứng thành bánh. Bấm vào xe tải để bán hàng lấy tiền.' },
  { start: 500,  animals: { ga: 3 }, unlock: ['ga', 'cuu'], bld: ['lobanh'], bears: [], gold: 150,
    goals: [{ t: 'animal', k: 'cuu', n: 2 }, { t: 'collect', k: 'len', n: 5 }],
    tip: 'Cừu cho len, bán được giá gấp 4 lần trứng.' },
  { start: 700,  animals: { ga: 3 }, unlock: ['ga', 'cuu'], bld: ['lobanh', 'xuongmay'], bears: [60], gold: 210,
    goals: [{ t: 'collect', k: 'ao', n: 3 }, { t: 'coins', n: 1500 }],
    tip: 'Cẩn thận, gấu sắp tới! Bấm liên tục vào gấu để nhốt vào lồng, rồi nhặt lồng đem bán.' },
  { start: 800,  animals: { ga: 3, cuu: 1 }, unlock: ['ga', 'cuu'], bld: ['lobanh', 'xuongmay'], bears: [45, 130], gold: 240,
    goals: [{ t: 'collect', k: 'ao', n: 5 }, { t: 'collect', k: 'banh', n: 10 }, { t: 'coins', n: 2000 }] },
  { start: 1600, animals: { ga: 2 }, unlock: ['ga', 'cuu', 'bo'], bld: ['lobanh', 'xuongmay'], bears: [50, 120], gold: 220,
    goals: [{ t: 'animal', k: 'bo', n: 2 }, { t: 'collect', k: 'sua', n: 6 }],
    tip: 'Bò cho sữa, món hàng có giá trị cao.' },
  { start: 1500, animals: { ga: 2, cuu: 1, bo: 1 }, unlock: ['ga', 'cuu', 'bo'], bld: ['lobanh', 'xuongmay', 'phomai'], bears: [40, 100, 170], gold: 300,
    goals: [{ t: 'collect', k: 'phomai', n: 3 }, { t: 'coins', n: 4000 }],
    tip: 'Xưởng phô mai biến sữa thành phô mai, bán được 320 xu mỗi miếng.' },
  { start: 2000, animals: { ga: 3, cuu: 2, bo: 1 }, unlock: ['ga', 'cuu', 'bo'], bld: ['lobanh', 'xuongmay', 'phomai'], bears: [35, 90, 150, 210], gold: 360,
    goals: [{ t: 'collect', k: 'ao', n: 8 }, { t: 'collect', k: 'phomai', n: 4 }, { t: 'coins', n: 7000 }] },
  { start: 2000, animals: { ga: 3, cuu: 2, bo: 1 }, unlock: ['ga', 'cuu', 'bo'], bld: ['lobanh', 'xuongmay', 'phomai'], bears: [30, 80, 130, 180, 230], gold: 400,
    goals: [{ t: 'animal', k: 'bo', n: 4 }, { t: 'collect', k: 'banh', n: 20 }, { t: 'coins', n: 10000 }] },
  { start: 2500, animals: { ga: 4, cuu: 2, bo: 2 }, unlock: ['ga', 'cuu', 'bo'], bld: ['lobanh', 'xuongmay', 'phomai'], bears: [30, 70, 110, 150, 190, 230, 270], gold: 480,
    goals: [{ t: 'collect', k: 'phomai', n: 10 }, { t: 'collect', k: 'ao', n: 10 }, { t: 'coins', n: 15000 }],
    tip: 'Màn cuối! Gấu kéo đến liên tục, giữ chặt đàn vật nuôi nhé.' },
];
const FREE_L = { start: 300, animals: { ga: 2 }, unlock: Object.keys(ANIMALS), bld: Object.keys(BUILD), bears: [], goals: [] };
const LEVEL_SLOTS = { lobanh: 't0', xuongmay: 't1', phomai: 't2' };
const OLD_SLOTS = { lobanh: 't0', xuongmay: 't1', phomai: 't2', goi: 'b0', keo: 'b1', xucxich: 'b2' };

// ================= world layout =================
let W = 960, H = 600;
const PX0 = 175, PY0 = 165, CELL = 22;
let PX1 = 830, PY1 = 478, GC = 29, GR = 14;
const WELL = { x: 85, y: 92, r: 42 };
const WH = { x: 22, y: 492, w: 160, h: 100 };
const TRUCK = { x: 778, y: 492, w: 160, h: 100 };
const SIGN = { x: 0, y: 0, w: 0, h: 0, on: false };

let S = null;
const isFree = () => S && S.mode === 'free';
const lvlOf = k => (S && S.up ? S.up[k] || 0 : 0);
const CAP = () => UPG.kho.vals[lvlOf('kho')];
const WATER_MAX = () => UPG.gieng.vals[lvlOf('gieng')];
const TRUCK_CAP = () => UPG.xe.vals[lvlOf('xe')];
const TRUCK_TIME = () => UPG.xe.time[lvlOf('xe')];
const mult = () => isFree() ? 1 + 0.1 * S.house + (FARM_SLOT === 3 ? 0.25 : 0) : 1;
const price = k => Math.round(ITEMS[k].sell * mult());
const nf = n => Math.round(n).toLocaleString('vi-VN');
const rnd = (a, b) => a + Math.random() * (b - a);
const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
const by = b => b.y ?? BY;
let SLOTS = [];
const slotOf = id => Object.keys(S.slot).find(k => S.slot[k] === id);
const slotOn = id => !!(S && S.slot && slotOf(id) && BUILD[id].x != null);

function layout() {
  const free = isFree(), E = free ? lvlOf('dat') : 0;
  W = 960 + E * EXPAND; PX1 = 830 + E * EXPAND; PY1 = 478;
  GC = Math.floor((PX1 - PX0) / CELL); GR = Math.floor((PY1 - PY0) / CELL);
  // factory plots: a row above the pasture, and (free farm) a row below; wider farm = more plots
  const n = Math.floor((W - 375) / 200) + 1;
  SLOTS = [];
  for (let i = 0; i < n; i++) SLOTS.push({ key: 't' + i, x: 255 + i * 200, y: BY, row: 't' });
  if (free) for (let i = 0; i < n; i++) SLOTS.push({ key: 'b' + i, x: 255 + i * 200, y: PY1 + 24, row: 'b' });
  for (const id in BUILD) { delete BUILD[id].x; delete BUILD[id].y; }
  if (S && S.slot) for (const sl of SLOTS) { const id = S.slot[sl.key]; if (id) Object.assign(BUILD[id], { x: sl.x, y: sl.y, row: sl.row }); }
  WH.y = TRUCK.y = free ? PY1 + 24 + BH + 14 : 492;
  TRUCK.x = W - 182;
  H = WH.y + 112;
  SIGN.on = free && E < UPG.dat.cost.length;
  Object.assign(SIGN, { x: PX1 + 18, y: PY0 + 10, w: W - PX1 - 30, h: 190 });
  if (S && S.grass) normGrass();
  if (S && S.dog) { S.dog.home = [430, WH.y + 84]; S.wk.forEach((w, i) => { w.home = [120 + (i % 2) * 40, PY1 - 30 - Math.floor(i / 2) * 50]; }); S.facWk.forEach((w, i) => { w.home = [WH.x + 28 + i * 38, WH.y - 24]; }); S.fm.forEach((w, i) => { w.home = [165 + (i % 3) * 38, 135 + Math.floor(i / 3) * 40]; }); S.gd.forEach((g, i) => { g.home = [PX1 - 40 - i * 60, PY0 + 30]; }); }
  fit();
}
function normGrass() {
  const g = S.grass;
  while (g.length < GR) g.push([]);
  g.length = GR;
  for (const row of g) { while (row.length < GC) row.push(0); row.length = GC; }
}

