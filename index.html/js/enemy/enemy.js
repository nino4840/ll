/* =========================================================
   js/enemy/enemy.js
   ---------------------------------------------------------
   หน้าที่: class พื้นฐานของศัตรูทุกชนิด (slime, goblin, ...)
   เก็บ HP, ตำแหน่ง, และให้ enemy/ai.js มาควบคุมพฤติกรรมการเดิน

   เหตุผลที่แยก "ข้อมูล" (enemy.js) ออกจาก "พฤติกรรม" (ai.js):
   ศัตรูแต่ละชนิดมี stat ต่างกันแต่ AI พื้นฐาน (wander/chase) เหมือนกันได้
   ถ้าจะทำบอส (boss.js) ในอนาคต ก็แค่ extend class นี้แล้วเขียน AI ใหม่
   โดยไม่ต้องเขียนระบบ HP/hitbox ซ้ำ
   ========================================================= */

const ENEMY_TYPES = {
  slime: { hp: 30, speed: 60, damage: 8, xp: 15, width: 24, height: 24, aggroRange: 140 },
  goblin: { hp: 50, speed: 90, damage: 14, xp: 30, width: 26, height: 30, aggroRange: 200 }
};

class Enemy {
  constructor(type, x, y) {
    const def = ENEMY_TYPES[type];
    this.type = type;
    this.x = x;
    this.y = y;
    this.width = def.width;
    this.height = def.height;
    this.speed = def.speed;
    this.maxHp = def.hp;
    this.hp = def.hp;
    this.damage = def.damage;
    this.xpReward = def.xp;
    this.aggroRange = def.aggroRange;

    this.state = 'wander'; // 'wander' | 'chase'
    this.wanderTarget = null;
    this.hitFlash = 0; // เวลาที่เหลือของเอฟเฟกต์กระพริบขาวตอนโดนตี
    this.attackCooldown = 0;
    this.dead = false;
  }

  takeDamage(amount) {
    this.hp -= amount;
    this.hitFlash = 0.15;
    if (this.hp <= 0) {
      this.dead = true;
    }
  }

  update(dt, player) {
    AI.update(this, dt, player);

    if (this.hitFlash > 0) this.hitFlash -= dt;
    if (this.attackCooldown > 0) this.attackCooldown -= dt;

    // ถ้าเข้าใกล้ผู้เล่นมากพอและ cooldown หมดแล้ว ให้โจมตี
    const dist = Collision.distance(
      this.x + this.width / 2, this.y + this.height / 2,
      player.x + player.width / 2, player.y + player.height / 2
    );
    if (dist < 26 && this.attackCooldown <= 0) {
      player.takeDamage(this.damage);
      this.attackCooldown = 1.0;
    }
  }

  draw() {
    Renderer.drawEnemy(this);
  }
}
