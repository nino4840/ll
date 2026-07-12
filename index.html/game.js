/* =========================================================
   game.js
   ---------------------------------------------------------
   หน้าที่: จุดเริ่มต้นเกม (Main Engine) — สร้าง instance ของทุกระบบ
   แล้วส่งเข้า GameLoop.start() เพื่อเริ่มวนลูป update/render

   เหตุผลที่ไฟล์นี้ต้องถูกโหลดเป็นไฟล์สุดท้ายใน index.html:
   ทุกบรรทัดในไฟล์นี้เรียกใช้ class/object จากไฟล์อื่น (Player, Camera,
   GameMap, ...) ถ้าโหลดไฟล์นี้ก่อน ตัวแปรเหล่านั้นจะยังไม่ถูกประกาศ
   และจะเกิด ReferenceError ทันที
   ========================================================= */

let player = null;

function initGame() {
  // 1) เตรียม engine พื้นฐานก่อน (ต้องมี canvas ก่อนถึงจะรู้ขนาดจอ)
  Renderer.init();
  Input.init();
  UIMessage.init();
  HpBarUI.init();
  InventoryUI.init();

  // 2) สร้างโลกเกม
  GameMap.generate();
  Camera.init(Renderer.canvas.width, Renderer.canvas.height);

  // 3) สร้างผู้เล่นตรงกึ่งกลางแผนที่ (จุดที่ map.js เคลียร์เป็นหญ้าโล่งไว้แล้ว)
  const startX = Math.floor(GameMap.cols / 2) * GameMap.tileSize;
  const startY = Math.floor(GameMap.rows / 2) * GameMap.tileSize;
  player = new Player(startX, startY);

  // 4) ถ้ามีเซฟเก่า ให้โหลดกลับมาแทนค่าเริ่มต้น
  if (SaveSystem.hasSave()) {
    const data = SaveSystem.load();
    if (data) applySaveData(data);
  }

  // 5) เตรียมระบบศัตรู
  EnemySpawner.reset();

  // 6) ปุ่มลัด: กด F5/K เพื่อเซฟเกม (คีย์บอร์ด), หรือปุ่ม UI ในอนาคต
  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyK') SaveSystem.save(player, GameMap);
  });

  // 7) เริ่มวนลูปเกม
  GameLoop.start(update, render);

  UIMessage.show('WASD/ลูกศร = เดิน, Space = โจมตี, K = เซฟเกม');
}

function applySaveData(data) {
  player.x = data.player.x;
  player.y = data.player.y;
  player.stats.hp = data.player.hp;
  player.stats.maxHp = data.player.maxHp;
  player.stats.stamina = data.player.stamina;
  player.stats.level = data.player.level;
  player.stats.xp = data.player.xp;
  player.inventory.slots = data.player.inventory;
  GameMap.generate(data.mapSeed); // สร้างแผนที่เดิมซ้ำโดยใช้ seed เดียวกัน
}

function update(dt) {
  player.update(dt);
  Camera.follow(player);

  EnemySpawner.update(dt, player);
  Combat.update(dt, player, EnemySpawner.enemies);
  LootSystem.update(player);

  HpBarUI.update(player.stats);
  InventoryUI.update(player.inventory);
}

function render() {
  Renderer.clear();
  GameMap.draw(Renderer.ctx);
  LootSystem.draw();
  EnemySpawner.draw();
  Combat.draw();
  player.draw();
}

// เริ่มเกมทันทีที่ DOM โหลดเสร็จ
window.addEventListener('DOMContentLoaded', initGame);
