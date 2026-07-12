/* =========================================================
   js/player/player.js
   ---------------------------------------------------------
   หน้าที่: "ประกอบร่าง" ผู้เล่นจากส่วนย่อยต่าง ๆ (stats, inventory)
   และเป็นจุดที่ gameLoop เรียก update()/draw() ของผู้เล่นทุกเฟรม

   เหตุผลของการออกแบบแบบ composition (มี .stats, .inventory เป็น
   object ย่อยข้างใน) แทนการยัดทุกอย่างเป็น property เดียวหมด:
   ทำให้โค้ดแต่ละส่วนทดสอบและอ่านแยกจากกันได้ เช่น ui/hpBar.js
   สนใจแค่ player.stats ไม่ต้องรู้เรื่อง inventory เลย
   ========================================================= */

class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 28;
    this.height = 28;
    this.baseSpeed = 160; // pixel ต่อวินาที

    this.facing = { x: 0, y: 1 }; // เริ่มต้นหันหน้าลง

    this.stats = new Stats();
    this.inventory = new Inventory(8);

    this.invulnTimer = 0; // ช่วงอมตะชั่วคราวหลังโดนตี (กันโดนตีรัว ๆ)
  }

  update(dt) {
    Movement.update(this, dt);
    this.stats.regenStamina(dt);

    if (this.invulnTimer > 0) {
      this.invulnTimer -= dt;
    }
  }

  // เรียกตอนโดนศัตรูโจมตี — มีช่วง invulnerability กันโดนซ้ำในเฟรมถัดไปทันที
  takeDamage(amount) {
    if (this.invulnTimer > 0) return;
    const died = this.stats.takeDamage(amount);
    this.invulnTimer = 0.6;
    if (died) this.onDeath();
  }

  onDeath() {
    UIMessage.show('คุณเสียชีวิต... กำลังฟื้นคืนชีพที่จุดเริ่มต้น');
    // ระบบง่าย ๆ: ฟื้น HP เต็มและเทเลพอร์ตกลับจุดเกิด
    // (ระบบ respawn/penalty ที่ซับซ้อนกว่านี้ค่อยขยายภายหลัง)
    this.stats.hp = this.stats.maxHp;
    const center = { x: GameMap.cols / 2 * GameMap.tileSize, y: GameMap.rows / 2 * GameMap.tileSize };
    this.x = center.x;
    this.y = center.y;
  }

  draw() {
    Renderer.drawPlayer(this);
  }
}
