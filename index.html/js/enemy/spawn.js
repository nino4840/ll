/* =========================================================
   js/enemy/spawn.js
   ---------------------------------------------------------
   หน้าที่: คุมจำนวนศัตรูในโลกเกม สุ่ม spawn ศัตรูใหม่เป็นระยะ ๆ
   จนกว่าจะถึงจำนวนสูงสุดที่กำหนด (maxEnemies)

   เหตุผลที่จำกัด maxEnemies และเช็คระยะห่างจากผู้เล่นตอน spawn:
   1. ป้องกัน performance ตกเพราะศัตรูเยอะเกินไป (update()/draw() ทุกตัว)
   2. ป้องกันไม่ให้ศัตรู spawn ทับหรือติดกับผู้เล่นทันที ซึ่งจะรู้สึก
      ไม่แฟร์ (โดนรุมตั้งแต่เกิด) — เราจึงบังคับ spawn ห่างจากผู้เล่น
      อย่างน้อย minSpawnDistance เสมอ
   ========================================================= */

const EnemySpawner = {
  enemies: [],
  maxEnemies: 12,
  spawnTimer: 0,
  spawnInterval: 3, // วินาที ต่อการพยายาม spawn 1 ครั้ง
  minSpawnDistance: 250,

  reset() {
    this.enemies = [];
    this.spawnTimer = 0;
  },

  update(dt, player) {
    this.spawnTimer += dt;
    if (this.spawnTimer >= this.spawnInterval) {
      this.spawnTimer = 0;
      if (this.enemies.length < this.maxEnemies) {
        this.trySpawn(player);
      }
    }

    // อัปเดตศัตรูทุกตัว และเก็บที่ตายแล้วไว้ประมวลผล loot
    for (const enemy of this.enemies) {
      enemy.update(dt, player);
    }

    // กรองศัตรูที่ตายออก พร้อมให้รางวัล XP และดรอปไอเทม
    this.enemies = this.enemies.filter(enemy => {
      if (enemy.dead) {
        player.stats.gainXp(enemy.xpReward);
        LootSystem.dropFromEnemy(enemy);
        return false;
      }
      return true;
    });
  },

  trySpawn(player) {
    const pos = GameMap.randomWalkableTile();
    const dist = Collision.distance(pos.x, pos.y, player.x, player.y);
    if (dist < this.minSpawnDistance) return; // เกิดใกล้ผู้เล่นเกินไป ข้ามรอบนี้

    const type = Math.random() < 0.6 ? 'slime' : 'goblin';
    this.enemies.push(new Enemy(type, pos.x, pos.y));
  },

  draw() {
    for (const enemy of this.enemies) {
      enemy.draw();
    }
  }
};

/* =========================================================
   ระบบ loot แบบง่าย ๆ (ปกติควรอยู่ js/enemy/loot.js แยกต่างหาก
   แต่รวมไว้ตรงนี้เพื่อลดความซับซ้อนของ dependency graph ใน demo นี้)
   ========================================================= */
const LootSystem = {
  drops: [], // ไอเทมที่ตกอยู่บนพื้น รอผู้เล่นเดินไปเก็บ

  dropFromEnemy(enemy) {
    // สุ่มว่าจะดรอปไอเทมหรือไม่ (70% โอกาส) เพื่อไม่ให้ของเกลื่อนพื้นเกินไป
    if (Math.random() > 0.7) return;
    this.drops.push({
      id: 'monster_fang',
      name: 'เขี้ยวสัตว์ร้าย',
      x: enemy.x + enemy.width / 2,
      y: enemy.y + enemy.height / 2,
      count: 1
    });
  },

  update(player) {
    this.drops = this.drops.filter(drop => {
      const dist = Collision.distance(drop.x, drop.y, player.x + player.width / 2, player.y + player.height / 2);
      if (dist < 24) {
        const added = player.inventory.add(drop);
        if (added) {
          UIMessage.show(`ได้รับ ${drop.name}`);
          return false; // เก็บแล้ว ลบออกจากพื้น
        }
      }
      return true;
    });
  },

  draw() {
    for (const drop of this.drops) {
      Renderer.drawItemDrop(drop);
    }
  }
};
