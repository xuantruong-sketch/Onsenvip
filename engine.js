let selectedSlot = -1, inChallenge = false, ultReady = true, detailHeroId = 0, detailTab = 'lv';
let hUnits = Array.of(), eUnits = Array.of();

// BỘ TẠO ÂM THANH KHÔNG CẦN FILE MP3 (WEB AUDIO API)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playSfx(type) {
  try {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination);
    let now = audioCtx.currentTime;
    if (type === 'coin') {
      osc.type = 'sine'; osc.frequency.setValueAtTime(880, now); osc.frequency.exponentialRampToValueAtTime(1320, now + 0.12);
      gain.gain.setValueAtTime(0.15, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
      osc.start(now); osc.stop(now + 0.12);
    } else if (type === 'hit') {
      osc.type = 'sawtooth'; osc.frequency.setValueAtTime(180, now); osc.frequency.exponentialRampToValueAtTime(55, now + 0.15);
      gain.gain.setValueAtTime(0.15, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
      osc.start(now); osc.stop(now + 0.15);
    } else if (type === 'win') {
      osc.type = 'triangle'; osc.frequency.setValueAtTime(523, now); osc.frequency.setValueAtTime(659, now + 0.1); osc.frequency.setValueAtTime(784, now + 0.2);
      gain.gain.setValueAtTime(0.2, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
      osc.start(now); osc.stop(now + 0.35);
    }
  } catch (e) {}
}

function addPlayerExp(amt) {
  save.playerExp += amt;
  while (save.playerExp >= save.playerLv * 100) {
    save.playerExp -= save.playerLv * 100;
    save.playerLv++;
  }
}

function getSynergyBonus() {
  let counts = {};
  activeIds().forEach(id => {
    let el = DB.find(x => x.id === id).el;
    Reflect.set(counts, el, (Reflect.get(counts, el) || 0) + 1);
  });
  let m = Math.max(0, ...Object.values(counts));
  return m >= 4 ? 0.30 : (m >= 3 ? 0.20 : (m >= 2 ? 0.10 : 0));
}

function getStats(id) {
  let b = DB.find(x => x.id === id);
  let st = Reflect.get(save.stars, id) || 1;
  let lv = Reflect.get(save.levels, id) || 1;
  let ast = Reflect.get(save.astral, id) || 0;
  let eq = Reflect.get(save.equipped, id) || { weapon: 0, armor: 0, hat: 0, boots: 0 };

  let gearAtk = (eq.weapon * 28) + (eq.hat * 18);
  let gearHp = (eq.armor * 150) + (eq.boots * 95);
  let innBonus = (save.affLv * 0.05) + (save.banquetLv * 0.05);
  let lvM = 1 + (lv - 1) * 0.12, stM = 1 + (st - 1) * 0.30, astM = 1 + ast * 0.08, syn = getSynergyBonus();

  return {
    id: b.id, name: b.name, icon: b.icon, img: b.img, el: b.el, rank: b.rank, skill: b.skill,
    star: st, lv: lv, ast: ast, eq: eq,
    maxLv: Math.min(200, save.playerLv * 15 + (st - 1) * 20),
    atk: Math.floor((b.atk * lvM * stM + gearAtk) * astM * (1 + syn + innBonus)),
    maxHp: Math.floor((b.hp * lvM * stM + gearHp) * astM * (1 + innBonus))
  };
}

function go(name, btn) {
  selectedSlot = -1; inChallenge = false; closeRooms();
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav button').forEach(b => b.classList.remove('active'));
  document.getElementById('p-' + name).classList.add('active'); btn.classList.add('active');
  if (name === 'hero') renderHeroes();
  if (name === 'adv') showFarmView();
  syncTop();
}

function syncTop() {
  document.getElementById('p-lv').innerText = save.playerLv;
  document.getElementById('gold').innerText = Math.floor(save.gold);
  document.getElementById('exp').innerText = Math.floor(save.exp);
  document.getElementById('gem').innerText = save.gem;
  document.getElementById('inn-lv').innerText = save.innLv;
  document.getElementById('inc').innerText = save.innLv * 30;
  document.getElementById('cost').innerText = save.innLv * 200;

  let pwr = 0; activeIds().forEach(id => { let s = getStats(id); pwr += s.atk * 3 + s.maxHp; });
  document.getElementById('power').innerText = pwr;

  document.getElementById('stage-txt').innerText = save.stage;
  document.getElementById('boss-stage').innerText = save.stage;
  document.getElementById('bag-cnt').innerText = save.bag.length;
  document.getElementById('rate-gold').innerText = 25 + save.stage * 14;
  document.getElementById('rate-exp').innerText = 18 + save.stage * 10;
  document.getElementById('chest-gold').innerText = save.chestGold;
  document.getElementById('chest-exp').innerText = save.chestExp;
}
function openRoom(roomName) {
  closeRooms();
  document.getElementById('room-' + roomName).style.display = 'flex';
  if (roomName === 'onsen') renderOnsenRoom();
  if (roomName === 'banquet') renderBanquetRoom();
  if (roomName === 'forge') renderForgeRoom();
  if (roomName === 'treasure') renderTreasureRoom();
  if (roomName === 'quest') renderQuestRoom();
}
function closeRooms() { document.querySelectorAll('.sub-room').forEach(r => r.style.display = 'none'); syncTop(); }

function renderOnsenRoom() {
  let h = DB.find(x => x.id === save.onsenHeroId) || DB.at(0);
  document.getElementById('onsen-hero-icon').innerHTML = renderAvatar(h, 80);
  document.getElementById('onsen-hero-name').innerText = h.name;
  document.getElementById('aff-lv').innerText = save.affLv;
  document.getElementById('aff-bonus').innerText = save.affLv * 5;
}
function interactOnsen() {
  if (save.gold < 200) return alert("Cần 200 🪙 để tặng quà tương tác!");
  save.gold -= 200; save.affLv++; playSfx('coin'); persist(); renderOnsenRoom(); syncTop();
}
function switchOnsenHero() {
  let owned = DB.filter(x => (Reflect.get(save.stars, x.id) || 0) > 0);
  let idx = owned.findIndex(x => x.id === save.onsenHeroId);
  save.onsenHeroId = owned.at((idx + 1) % owned.length).id;
  persist(); renderOnsenRoom();
}

function renderBanquetRoom() {
  document.getElementById('banq-lv').innerText = save.banquetLv;
  document.getElementById('banq-bonus').innerText = save.banquetLv * 5;
  document.getElementById('banq-cost').innerText = save.banquetLv * 300;
  let box = document.getElementById('banquet-chars'); box.innerHTML = '';
  activeIds().forEach((id, i) => {
    let s = getStats(id);
    box.innerHTML += `<div style="text-align:center;width:30%;animation:float25D 2s infinite;animation-delay:${i*0.2}s;">
      <div style="font-size:36px;">${renderAvatar(s, 42)}</div><div style="font-size:10px;background:rgba(0,0,0,0.6);border-radius:6px;padding:2px;">Cấp ${s.lv}</div>
    </div>`;
  });
}
function upgradeBanquet() {
  let cost = save.banquetLv * 300;
  if (save.gold < cost) return alert("Cần " + cost + " 🪙!");
  save.gold -= cost; save.banquetLv++; playSfx('coin'); persist(); renderBanquetRoom(); syncTop();
}

function renderForgeRoom() {
  const tIcons = { weapon: "🗡️", armor: "🛡️", hat: "👑", boots: "👢" };
  let grid = document.getElementById('forge-bag'); grid.innerHTML = '';
  if (save.bag.length === 0) grid.innerHTML = '<div style="grid-column:span 4;text-align:center;color:#888;font-size:12px;">Túi trống! Hãy vượt ải Mạo Hiểm để nhặt trang bị.</div>';
  save.bag.forEach(item => {
    grid.innerHTML += `<div style="background:#262038;border:2px solid #4d4270;border-radius:10px;padding:8px 4px;text-align:center;font-size:11px;"><div style="font-size:24px;">${Reflect.get(tIcons, item.type)}</div><b style="color:#ffd166">${GEAR_NAMES.at(item.tier)}</b></div>`;
  });
}
function quickForge() {
  const types = Array.of("weapon", "armor", "hat", "boots");
  let merged = 0;
  types.forEach(t => {
    for (let tier = 1; tier < GEAR_NAMES.length - 1; tier++) {
      let same = save.bag.filter(x => x.type === t && x.tier === tier);
      while (same.length >= 3) {
        for (let k = 0; k < 3; k++) {
          let idx = save.bag.findIndex(x => x.type === t && x.tier === tier);
          save.bag.splice(idx, 1);
        }
        save.bag.push({ type: t, tier: tier + 1 });
        merged++;
        same = save.bag.filter(x => x.type === t && x.tier === tier);
      }
    }
  });
  if (merged === 0) return alert("Cần ít nhất 3 món trang bị cùng loại & cùng phẩm chất để ghép!");
  playSfx('win'); persist(); renderForgeRoom(); syncTop();
  alert("⚒️ Ghép nhanh thành công " + merged + " trang bị bậc cao hơn!");
}

// VÒNG QUAY BÍ BẢO MEOW (8 Ô QUÀ)
function renderTreasureRoom() {
  let grid = document.getElementById('treasure-grid'); grid.innerHTML = '';
  TREASURE_POOL.forEach((item, idx) => {
    if (idx === 4) {
      grid.innerHTML += `<div style="background:linear-gradient(135deg,#ff5d8f,#9d4edd);border-radius:12px;padding:10px 4px;text-align:center;font-weight:bold;font-size:11px;display:flex;align-items:center;justify-content:center;">🐱<br>BÍ BẢO</div>`;
    }
    grid.innerHTML += `<div style="background:#211c30;border:2px solid #ff9e00;border-radius:12px;padding:8px 4px;text-align:center;font-size:11px;">
      <div style="font-size:24px;">${item.icon}</div><b>${item.label}</b>
    </div>`;
  });
}
function spinTreasure() {
  if (save.gem < 150) return alert("Cần 150 💎 để quay Bí Bảo!");
  save.gem -= 150;
  let winItem = TREASURE_POOL.at(Math.floor(Math.random() * TREASURE_POOL.length));
  if (winItem.type === 'gold') save.gold += winItem.val;
  else if (winItem.type === 'exp') save.exp += winItem.val;
  else if (winItem.type === 'gem') save.gem += winItem.val;
  else if (winItem.type === 'gear') save.bag.push({ type: winItem.gType, tier: winItem.tier });
  playSfx('win'); persist(); syncTop();
  alert("🎉 Quay Bí Bảo trúng: " + winItem.label + "!");
}

// NHIỆM VỤ & THÀNH TỰU
function renderQuestRoom() {
  const quests = Array.of(
    { id: "q1", title: "Triệu hồi Gacha 5 lần", cur: save.totalPulls, req: 5, rew: 500 },
    { id: "q2", title: "Chiến thắng Khiêu Chiến 3 ải", cur: save.totalWins, req: 3, rew: 600 },
    { id: "q3", title: "Nâng Quán Trọ lên Cấp 3", cur: save.innLv, req: 3, rew: 400 },
    { id: "q4", title: "Tăng Hảo Cảm Suối lên Cấp 3", cur: save.affLv, req: 3, rew: 500 }
  );
  let box = document.getElementById('quest-list'); box.innerHTML = '';
  quests.forEach(q => {
    let claimed = save.claimedQuests.includes(q.id);
    let done = q.cur >= q.req;
    box.innerHTML += `<div style="background:#211c30;border:1px solid #4d4270;border-radius:12px;padding:10px;display:flex;justify-content:space-between;align-items:center;">
      <div><b style="font-size:12px;">${q.title}</b><div style="font-size:11px;color:#ffd166;">Tiến độ: ${Math.min(q.cur, q.req)}/${q.req} • Thưởng: ${q.rew}💎</div></div>
      <button style="background:${claimed ? '#333' : (done ? '#06d6a0' : '#444')};border:none;border-radius:10px;padding:6px 10px;color:#fff;font-weight:bold;font-size:11px;" onclick="claimQuest('${q.id}', ${done}, ${q.rew})">
        ${claimed ? 'Đã nhận' : (done ? 'Nhận quà' : 'Chưa xong')}
      </button>
    </div>`;
  });
}
function claimQuest(id, done, rew) {
  if (!done || save.claimedQuests.includes(id)) return;
  save.claimedQuests.push(id); save.gem += rew; playSfx('win'); persist(); syncTop(); renderQuestRoom();
}

setInterval(() => { save.gold += save.innLv * 30; syncTop(); persist(); }, 1000);
setInterval(() => { save.chestGold += (25 + save.stage * 14); save.chestExp += (18 + save.stage * 10); syncTop(); }, 2000);

function upInn() { if (save.gold >= save.innLv * 200) { save.gold -= save.innLv * 200; save.innLv++; playSfx('coin'); syncTop(); persist(); } }
function buyGem() { if (save.gold >= 1000) { save.gold -= 1000; save.gem += 300; playSfx('coin'); syncTop(); persist(); } }
function claimChest() {
  if (save.chestGold === 0 && save.chestExp === 0) return alert("Rương đang tích lũy!");
  let g = save.chestGold, e = save.chestExp; save.gold += g; save.exp += e; save.chestGold = 0; save.chestExp = 0;
  addPlayerExp(45 + save.stage * 15); playSfx('win'); persist(); syncTop();
  alert("🎁 Nhận Rương Mạo Hiểm: +" + g + " 🪙 & +" + e + " 🧪 EXP!");
}
function showFarmView() {
  inChallenge = false;
  document.getElementById('adv-farm-view').style.display = 'flex';
  document.getElementById('adv-battle-view').style.display = 'none';
  let pTeam = document.getElementById('patrol-team'); pTeam.innerHTML = '';
  activeIds().forEach(id => {
    let h = DB.find(x => x.id === id);
    pTeam.innerHTML += `<span style="font-size:32px;">${renderAvatar(h, 34)}</span>`;
  });
  pTeam.innerHTML += `<span style="font-size:26px;margin-left:10px;">⚔️👹</span>`;
}

function startChallenge() {
  inChallenge = true;
  document.getElementById('adv-farm-view').style.display = 'none';
  document.getElementById('adv-battle-view').style.display = 'flex';
  document.getElementById('b-stage').innerText = save.stage;
  document.getElementById('synergy-txt').innerText = "Hệ: +" + Math.round(getSynergyBonus() * 100) + "%";
  hUnits = Array.of();
  save.slots.forEach((id, idx) => {
    if (id > 0) {
      let s = getStats(id);
      hUnits.push({ slot: idx, icon: s.icon, img: s.img, el: s.el, atk: s.atk, hp: s.maxHp, maxHp: s.maxHp });
    }
  });
  const mPool = Array.of({ icon: "👹", el: "🔥" }, { icon: "👺", el: "🌿" }, { icon: "👻", el: "🌙" }, { icon: "🐲", el: "💧" }, { icon: "👾", el: "☀️" }, { icon: "💀", el: "🌙" });
  let count = Math.min(6, 2 + Math.floor(save.stage / 2)); eUnits = Array.of();
  for (let i = 0; i < count; i++) {
    let sc = 1 + (save.stage - 1) * 0.35, m = mPool.at((save.stage + i) % mPool.length), mHp = Math.floor((180 + i * 35) * sc);
    eUnits.push({ slot: i, icon: m.icon, img: "", el: m.el, atk: Math.floor((20 + i * 5) * sc), hp: mHp, maxHp: mHp });
  }
  drawArena();
}

function renderSlot(u, domId) {
  if (!u) return `<div class="slot empty"></div>`;
  return `<div id="${domId}" class="slot ${u.hp <= 0 ? 'dead' : ''}"><span class="s-el">${u.el}</span><div class="s-icon">${renderAvatar(u, 36)}</div><div class="hp-bg"><div class="hp-fill" style="width:${Math.max(0, u.hp / u.maxHp * 100)}%"></div></div></div>`;
}

function drawArena() {
  let hF = document.getElementById('h-front'), hB = document.getElementById('h-back'), eF = document.getElementById('e-front'), eB = document.getElementById('e-back');
  hF.innerHTML = ''; hB.innerHTML = ''; eF.innerHTML = ''; eB.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    hF.innerHTML += renderSlot(hUnits.find(u => u.slot === i), 'hs-' + i);
    hB.innerHTML += renderSlot(hUnits.find(u => u.slot === i + 3), 'hs-' + (i + 3));
    eF.innerHTML += renderSlot(eUnits.find(u => u.slot === i), 'es-' + i);
    eB.innerHTML += renderSlot(eUnits.find(u => u.slot === i + 3), 'es-' + (i + 3));
  }
}

function spawnDmg(domId, val) {
  let el = document.getElementById(domId);
  if (!el) return;
  let tag = document.createElement('div');
  tag.className = 'float-dmg'; tag.innerText = '-' + val;
  el.appendChild(tag);
  setTimeout(() => tag.remove(), 700);
}

function getFrontTarget(units) {
  let front = units.filter(u => u.hp > 0 && u.slot < 3);
  return front.length > 0 ? front.at(0) : units.filter(u => u.hp > 0).at(0);
}

setInterval(() => {
  if (!inChallenge || !document.getElementById('p-adv').classList.contains('active')) return;
  let aliveH = hUnits.filter(u => u.hp > 0), aliveE = eUnits.filter(u => u.hp > 0);
  if (aliveE.length === 0) {
    let rExp = 200 + save.stage * 60; addPlayerExp(85 + save.stage * 25);
    save.stage++; save.gem += 150; save.exp += rExp; save.totalWins++;
    const types = Array.of("weapon", "armor", "hat", "boots");
    const tLabels = { weapon: "🗡️ Vũ Khí", armor: "🛡️ Áo Giáp", hat: "👑 Mũ", boots: "👢 Giày" };
    let dropType = types.at(Math.floor(Math.random() * types.length));
    let dropTier = Math.min(GEAR_NAMES.length - 1, 1 + Math.floor(save.stage / 3));
    save.bag.push({ type: dropType, tier: dropTier });
    playSfx('win'); persist(); syncTop(); showFarmView();
    document.getElementById('modal-body').innerHTML = `<div style="color:#06d6a0;font-weight:bold;">VƯỢT ẢI ${save.stage - 1} THÀNH CÔNG!</div><div style="margin-top:6px;">💎 +150 | 🧪 +${rExp} EXP</div><div style="color:#ff9e00;margin-top:6px;">🎁 Rơi: <b>${Reflect.get(tLabels, dropType)} (${GEAR_NAMES.at(dropTier)})</b>!</div>`;
    document.getElementById('modal').style.display = 'flex'; return;
  }
  if (aliveH.length === 0) { showFarmView(); alert("💀 Thất bại! Hãy ghé Bảng Ghép hoặc bồi dưỡng Mỹ Nữ nhé!"); return; }

  let dH = 0; aliveH.forEach(u => dH += u.atk);
  let targetE = getFrontTarget(eUnits); targetE.hp -= dH;

  let dE = 0; aliveE.forEach(u => dE += u.atk);
  let targetH = getFrontTarget(hUnits); targetH.hp -= dE;

  playSfx('hit'); drawArena();
  spawnDmg('es-' + targetE.slot, dH);
  spawnDmg('hs-' + targetH.slot, dE);
}, 1400);

function castUlt() {
  if (!ultReady || !inChallenge) return;
  let tA = 0; hUnits.filter(u => u.hp > 0).forEach(u => tA += u.atk);
  let dmg = Math.floor(tA * 1.6);
  eUnits.forEach(e => { if (e.hp > 0) e.hp -= dmg; });
  playSfx('win'); drawArena();
  eUnits.forEach(e => { if (e.hp > 0) spawnDmg('es-' + e.slot, dmg); });
  ultReady = false;
  let btn = document.getElementById('ult-btn'); btn.style.opacity = "0.5"; btn.innerText = "⏳ Hồi Sách Ma Đạo (5s)...";
  setTimeout(() => { ultReady = true; btn.style.opacity = "1"; btn.innerText = "🔥 KÍCH HOẠT SÁCH MA ĐẠO (ĐÁNH LAN)"; }, 5000);
}

// GACHA, ĐỘI HÌNH & CHI TIẾT BỒI DƯỠNG
function pull(times) {
  let cost = times === 10 ? 900 : 100; if (save.gem < cost) return alert("Thiếu Kim Cương!");
  save.gem -= cost; save.totalPulls += times;
  let html = '';
  for (let i = 0; i < times; i++) {
    let r = Math.random() * 100, pool = r < 15 ? DB.filter(x => x.rank === "SSR") : (r < 45 ? DB.filter(x => x.rank === "SR") : DB.filter(x => x.rank === "R"));
    let p = pool.at(Math.floor(Math.random() * pool.length));
    let curSt = Reflect.get(save.stars, p.id) || 0;
    if (curSt === 0) {
      Reflect.set(save.stars, p.id, 1); Reflect.set(save.levels, p.id, 1); Reflect.set(save.shards, p.id, 0); Reflect.set(save.astral, p.id, 0);
      Reflect.set(save.equipped, p.id, { weapon: 0, armor: 0, hat: 0, boots: 0 });
      let eI = save.slots.indexOf(0); if (eI !== -1) save.slots.splice(eI, 1, p.id);
      html += `<div style="padding:4px;border-bottom:1px solid #333;">🆕 ${p.el} <b>${p.icon} ${p.name}</b> (${p.rank})</div>`;
    } else {
      let curSh = (Reflect.get(save.shards, p.id) || 0) + 1; Reflect.set(save.shards, p.id, curSh);
      html += `<div style="padding:4px;border-bottom:1px solid #333;">🧩 Mảnh <b>${p.icon} ${p.name}</b> (${curSh} mảnh)</div>`;
    }
  }
  playSfx('win'); document.getElementById('modal-body').innerHTML = html; document.getElementById('modal').style.display = 'flex';
  persist(); syncTop(); renderHeroes();
}

function clickSlot(idx) {
  if (selectedSlot === -1) {
    if (save.slots.at(idx) === 0) return;
    selectedSlot = idx; document.getElementById('form-guide').innerText = "✨ Đang chọn Ô " + (idx + 1) + " - Chạm ô khác để đổi!";
  } else {
    let vA = save.slots.at(selectedSlot), vB = save.slots.at(idx);
    save.slots.splice(selectedSlot, 1, vB); save.slots.splice(idx, 1, vA);
    selectedSlot = -1; document.getElementById('form-guide').innerText = "✅ Đã đổi vị trí!"; persist();
  }
  renderHeroes();
}

function toggleTeam(id, e) {
  e.stopPropagation();
  let cI = save.slots.indexOf(id);
  if (cI !== -1) { if (activeIds().length === 1) return alert("Cần ít nhất 1 tướng!"); save.slots.splice(cI, 1, 0); }
  else { let eI = save.slots.indexOf(0); if (eI === -1) return alert("Đủ 6 tướng rồi!"); save.slots.splice(eI, 1, id); }
  persist(); syncTop(); renderHeroes();
}

function renderHeroes() {
  for (let i = 0; i < 6; i++) {
    let box = document.getElementById('f-slot-' + i), id = save.slots.at(i), isSel = selectedSlot === i ? 'selected' : '';
    if (id === 0) box.innerHTML = `<div class="f-slot ${isSel}" onclick="clickSlot(${i})"><span style="font-size:11px;color:#665c8a;">+ Ô ${i + 1}</span></div>`;
    else { let s = getStats(id); box.innerHTML = `<div class="f-slot filled ${isSel}" onclick="clickSlot(${i})"><span style="font-size:24px;">${renderAvatar(s, 32)}</span><div style="flex:1;text-align:left;"><div style="font-size:10px;font-weight:bold;">${s.el} Cấp ${s.lv}</div><div style="font-size:10px;color:#ffd166;">${'★'.repeat(s.star)} • ❤️${s.maxHp}</div></div></div>`; }
  }
  let grid = document.getElementById('grid-roster'); grid.innerHTML = '';
  DB.forEach(b => {
    let st = Reflect.get(save.stars, b.id) || 0, inT = save.slots.includes(b.id), s = getStats(b.id);
    grid.innerHTML += `<div class="card ${st > 0 ? b.rank : ''}" style="opacity:${st > 0 ? 1 : 0.35}" onclick="${st > 0 ? 'openDetail(' + b.id + ')' : ''}"><span class="s-el">${b.el}</span><div style="font-size:10px;color:#06d6a0;font-weight:bold;">${st > 0 ? 'Cấp ' + s.lv : '🔒'}</div><div style="font-size:32px;margin:2px 0;">${renderAvatar(b, 44)}</div><div style="font-size:11px;font-weight:bold;">${b.name}</div><div style="font-size:10px;color:#ffd166;">${st > 0 ? '★'.repeat(st) : 'Gacha'}</div>${st > 0 ? `<button style="margin-top:4px;background:${inT ? '#2b253d' : '#ff5d8f'};border:none;border-radius:8px;color:#fff;font-size:10px;padding:4px;width:90%;" onclick="toggleTeam(${b.id}, event)">${inT ? '⬇️ Rút ra' : '⬆️ Ra trận'}</button>` : ''}</div>`;
  });
}

function openDetail(id) { detailHeroId = id; detailTab = 'lv'; renderDetail(); document.getElementById('hero-detail').style.display = 'flex'; }
function closeDetail() { document.getElementById('hero-detail').style.display = 'none'; renderHeroes(); syncTop(); }
function setDetailTab(t, btn) { detailTab = t; document.querySelectorAll('.sub-tabs button').forEach(b => b.classList.remove('active')); btn.classList.add('active'); renderDetail(); }

function autoEquip() {
  let eq = Reflect.get(save.equipped, detailHeroId);
  const types = Array.of("weapon", "armor", "hat", "boots");
  let changed = false;
  types.forEach(t => {
    let bestIdx = -1;
    let bestTier = Reflect.get(eq, t) || 0;
    save.bag.forEach((item, idx) => {
      if (item.type === t && item.tier > bestTier) {
        bestTier = item.tier;
        bestIdx = idx;
      }
    });
    if (bestIdx !== -1) {
      let oldTier = Reflect.get(eq, t) || 0;
      if (oldTier > 0) save.bag.push({ type: t, tier: oldTier });
      Reflect.set(eq, t, bestTier);
      save.bag.splice(bestIdx, 1);
      changed = true;
    }
  });
  if (!changed) return alert("Không có đồ cấp cao hơn!");
  playSfx('coin');
  persist();
  renderDetail();
  syncTop();
}

function doUpgradeLv() {
  let s = getStats(detailHeroId);
  if (s.lv >= s.maxLv) return alert("Đạt giới hạn Cấp!");
  let costG = s.lv * 150;
  let costE = s.lv * 100;
  if (save.gold < costG || save.exp < costE) {
    return alert("Cần " + costG + " 🪙 và " + costE + " 🧪!");
  }
  save.gold -= costG;
  save.exp -= costE;
  Reflect.set(save.levels, detailHeroId, s.lv + 1);
  playSfx('coin');
  persist();
  renderDetail();
  syncTop();
}

function doUpgradeStar() {
  let st = Reflect.get(save.stars, detailHeroId) || 1;
  if (st >= 5) return alert("Tối đa 5 Sao!");
  let sh = Reflect.get(save.shards, detailHeroId) || 0;
  if (sh < st) return alert("Cần " + st + " mảnh tướng trùng!");
  Reflect.set(save.shards, detailHeroId, sh - st);
  Reflect.set(save.stars, detailHeroId, st + 1);
  playSfx('win');
  persist();
  renderDetail();
  syncTop();
}

function doUpgradeAstral() {
  let ast = Reflect.get(save.astral, detailHeroId) || 0;
  let costG = (ast + 1) * 500;
  if (save.gold < costG) return alert("Cần " + costG + " 🪙!");
  save.gold -= costG;
  Reflect.set(save.astral, detailHeroId, ast + 1);
  playSfx('win');
  persist();
  renderDetail();
  syncTop();
}
function renderDetail() {
  let s = getStats(detailHeroId);
  document.getElementById('dt-rank').innerText = s.el + " " + s.rank;
  document.getElementById('dt-star').innerText = "★".repeat(s.star);
  document.getElementById('dt-icon').innerHTML = renderAvatar(s, 76);
  document.getElementById('dt-name').innerText = s.name;
  document.getElementById('dt-skill').innerText = "✨ " + s.skill;
  document.getElementById('dt-lv').innerText = s.lv;
  document.getElementById('dt-maxlv').innerText = s.maxLv;
  document.getElementById('dt-atk').innerText = s.atk;
  document.getElementById('dt-hp').innerText = s.maxHp;
  document.getElementById('dt-pwr').innerText = s.atk * 3 + s.maxHp;

  const gList = Array.of(
    { key: "weapon", icon: "🗡️", label: "Vũ Khí" },
    { key: "armor", icon: "🛡️", label: "Áo Giáp" },
    { key: "hat", icon: "👑", label: "Mũ" },
    { key: "boots", icon: "👢", label: "Giày" }
  );
  let gHtml = '';
  gList.forEach(g => {
    let tier = Reflect.get(s.eq, g.key) || 0;
    let color = tier > 0 ? '#ffd166' : '#777';
    let label = tier > 0 ? GEAR_NAMES.at(tier) : g.label;
    gHtml += `<div class="g-slot ${tier > 0 ? 'has' : ''}" onclick="autoEquip()">
      <div style="font-size:22px;">${g.icon}</div>
      <div style="font-weight:bold;color:${color}">${label}</div>
    </div>`;
  });
  document.getElementById('dt-gears').innerHTML = gHtml;

  let panel = document.getElementById('dt-panel');
  if (detailTab === 'lv') {
    panel.innerHTML = `<button class="btn" style="margin-top:0;background:#4361ee;" onclick="autoEquip()">⚡ Trang Bị Nhanh (${save.bag.length})</button>
      <button class="btn" onclick="doUpgradeLv()">⬆️ Tăng Cấp (${s.lv * 150}🪙 + ${s.lv * 100}🧪)</button>`;
  } else if (detailTab === 'star') {
    let sh = Reflect.get(save.shards, detailHeroId) || 0;
    panel.innerHTML = `<div style="font-size:12px;margin-bottom:8px;">Mảnh: <b style="color:#ffd166">${sh} / ${s.star}</b></div>
      <button class="btn" style="margin-top:0;background:linear-gradient(45deg,#ff9e00,#ff5400);" onclick="doUpgradeStar()">🌙 Đột Phá Sao</button>`;
  } else {
    panel.innerHTML = `<div style="font-size:12px;margin-bottom:8px;">Thiểm Tinh Cấp <b>${s.ast}</b> (+${s.ast * 8}%)</div>
      <button class="btn" style="margin-top:0;background:linear-gradient(45deg,#b5179e,#7209b7);" onclick="doUpgradeAstral()">🔮 Khai Mở (${(s.ast + 1) * 500}🪙)</button>`;
  }
}

syncTop();
showFarmView();

