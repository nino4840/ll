/* =========================================================
   js/player/stats.js
   ---------------------------------------------------------
   หน้าที่: เก็บและจัดการค่าสถานะของผู้เล่น (HP, Stamina, Level, XP)

   เหตุผลที่แยก Stats ออกจาก Player class:
   ในอนาคตเมื่อเพิ่มระบบ pet.js หรือ enemy ที่ต้องมี HP เหมือนกัน
   เราสามารถ new Stats() ให้ entity ไหนก็ได้ โดยไม่ต้องผูกกับ
   โค้ดการเคลื่อนที่/inventory ของผู้เล่นโดยเฉพาะ (single responsibility)
   ========================================================= */

class Stats {
  constructor() {
    this.maxHp = 100;
    this.hp = 100;
    this.maxStamina = 100;
    this.stamina = 100;
    this.level = 1;
    this.xp = 0;
    this.xpToNextLevel = 50;
    this.attackDamage = 12;
  }

  takeDamage(amount) {
    this.hp = Math.max(0, this.hp - amount);
    return this.hp <= 0; // คืนค่า true ถ้าตาย
  }

  heal(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount);
  }

  // stamina ใช้ตอนวิ่ง/โจมตี แล้วค่อย ๆ ฟื้นเองเมื่อไม่ได้ใช้
  useStamina(amount) {
    if (this.stamina < amount) return false; // stamina ไม่พอ ทำ action ไม่ได้
    this.stamina -= amount;
    return true;
  }

  regenStamina(dt) {
    this.stamina = Math.min(this.maxStamina, this.stamina + dt * 15);
  }

  gainXp(amount) {
    this.xp += amount;
    // อาจเลเวลอัพได้หลายครั้งถ้าได้ XP เยอะมากในครั้งเดียว (เช่น ฆ่าบอส)
    while (this.xp >= this.xpToNextLevel) {
      this.xp -= this.xpToNextLevel;
      this.levelUp();
    }
  }

  levelUp() {
    this.level += 1;
    // เพิ่มค่าพลังตามเลเวล ให้เกมมีความรู้สึก "โตขึ้น"
    this.maxHp += 20;
    this.hp = this.maxHp; // ฟื้น HP เต็มตอนเลเวลอัพ เป็นรางวัลเล็ก ๆ
    this.attackDamage += 3;
    this.xpToNextLevel = Math.floor(this.xpToNextLevel * 1.3);
    UIMessage.show(`เลเวลอัพ! ตอนนี้ Lv.${this.level}`);
  }
}
