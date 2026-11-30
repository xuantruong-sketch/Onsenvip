// KHO DỮ LIỆU 12 MỸ NỮ (Để thay ảnh Anime thật, chỉ cần điền tên file vào mục img: "ten_anh.png")
const DB = Array.of(
 { id: 1, name: "Hồ Ly Tamamo", icon: "🦊", img: "tamamo_9duoi.png", el: "🔥", rank: "R", skill: "Cửu Vĩ Hồ Hỏa (Hỏa Hồ Liên Kích)", atk: 32, hp: 290 },
  { id: 2, name: "Thỏ Ngọc Kaguya", icon: "🐰", img: "", el: "💧", rank: "R", skill: "Nguyệt Tiễn (Xuyên giáp)", atk: 42, hp: 190 },
  { id: 3, name: "Tinh Linh Mộc", icon: "🧚‍♀️", img: "", el: "🌿", rank: "R", skill: "Sức Sống Rừng Xanh (Hồi máu đội)", atk: 34, hp: 240 },
  { id: 4, name: "Tiểu Hồ Điệp", icon: "🦋", img: "", el: "🌿", rank: "R", skill: "Phấn Hoa Mê Hoặc", atk: 38, hp: 210 },

  { id: 5, name: "Miêu Nữ Neko", icon: "🐱", img: "", el: "🔥", rank: "SR", skill: "Móng Vuốt Bạo Kích", atk: 72, hp: 260 },
  { id: 6, name: "Tuyết Nữ Yuki", icon: "❄️", img: "", el: "💧", rank: "SR", skill: "Bão Tuyết Đóng Băng", atk: 78, hp: 240 },
  { id: 7, name: "Nữ Kiếm Sĩ Sakura", icon: "🌸", img: "", el: "🌿", rank: "SR", skill: "Anh Đào Trảm", atk: 75, hp: 270 },
  { id: 8, name: "Hiệp Sĩ Bóng Tối", icon: "🦇", img: "", el: "🌙", rank: "SR", skill: "Hắc Ám Thôn Phệ", atk: 82, hp: 250 },

  { id: 9, name: "Valkyrie Ánh Sáng", icon: "👼", img: "", el: "☀️", rank: "SSR", skill: "Thánh Quang Phán Quyết", atk: 125, hp: 580 },
  { id: 10, name: "Ma Nữ Lilith", icon: "😈", img: "", el: "🌙", rank: "SSR", skill: "Địa Ngục Huyết Trận", atk: 145, hp: 510 },
  { id: 11, name: "Long Nữ Ryujin", icon: "🐉", img: "", el: "💧", rank: "SSR", skill: "Thủy Long Nộ Hải", atk: 155, hp: 660 },
  { id: 12, name: "Thiên Hồ Amaterasu", icon: "👘", img: "", el: "☀️", rank: "SSR", skill: "Thái Dương Thần Hỏa", atk: 170, hp: 620 }
);

// 6 PHẨN CHẤT TRANG BỊ
const GEAR_NAMES = Array.of("Sơ Cấp", "Tinh Xảo", "Quý Hiếm", "Sử Thi", "Truyền Thuyết", "Thần Thoại");

// 8 Ô PHẦN THƯỞNG VÒNG QUAY BÍ BẢO MEOW
const TREASURE_POOL = Array.of(
  { label: "500 🪙 Vàng", type: "gold", val: 500, icon: "🪙" },
  { label: "400 🧪 EXP", type: "exp", val: 400, icon: "🧪" },
  { label: "300 💎 Kim Cương", type: "gem", val: 300, icon: "💎" },
  { label: "🗡️ Vũ Khí Quý", type: "gear", gType: "weapon", tier: 2, icon: "🗡️" },
  { label: "🛡️ Giáp Quý", type: "gear", gType: "armor", tier: 2, icon: "🛡️" },
  { label: "1000 🪙 Vàng", type: "gold", val: 1000, icon: "💰" },
  { label: "👑 Mũ Sử Thi", type: "gear", gType: "hat", tier: 3, icon: "👑" },
  { label: "💎 Nổ Hũ 800💎", type: "gem", val: 800, icon: "🏆" }
);

// DỮ LIỆU LƯU TRỮ NGƯỜI CHƠI
let save = JSON.parse(localStorage.getItem('onsen_pro_v8')) || {
  playerLv: 1, playerExp: 0,
  gold: 3000, exp: 1200, gem: 2500,
  innLv: 1, banquetLv: 1, onsenHeroId: 1, affLv: 1, stage: 1,
  chestGold: 0, chestExp: 0,
  totalPulls: 0, totalWins: 0, claimedQuests: Array.of(),
  bag: Array.of(
    { type: "weapon", tier: 1 }, { type: "weapon", tier: 1 }, { type: "weapon", tier: 1 },
    { type: "armor", tier: 1 }, { type: "hat", tier: 1 }, { type: "boots", tier: 1 }
  ),
  stars: { 1: 1, 2: 1, 3: 1 },
  shards: { 1: 0, 2: 0, 3: 0 },
  levels: { 1: 1, 2: 1, 3: 1 },
  astral: { 1: 0, 2: 0, 3: 0 },
  equipped: {
    1: { weapon: 0, armor: 0, hat: 0, boots: 0 },
    2: { weapon: 0, armor: 0, hat: 0, boots: 0 },
    3: { weapon: 0, armor: 0, hat: 0, boots: 0 }
  },
  slots: Array.of(1, 0, 0, 2, 3, 0)
};

function persist() { localStorage.setItem('onsen_pro_v8', JSON.stringify(save)); }
function resetAll() { localStorage.removeItem('onsen_pro_v8'); location.reload(); }
function activeIds() { return save.slots.filter(id => id > 0); }

// Hàm hiển thị hình ảnh (Tự động dùng ảnh thật nếu có, nếu chưa có thì dùng icon)
function renderAvatar(heroObj, sizePx) {
  if (heroObj.img && heroObj.img.length > 0) {
    return `<img src="${heroObj.img}" style="width:${sizePx}px;height:${sizePx}px;border-radius:10px;object-fit:cover;">`;
  }
  return heroObj.icon;
}
