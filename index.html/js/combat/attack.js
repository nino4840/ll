/* =========================================================
   js/combat/attack.js
   ---------------------------------------------------------
   หน้าที่: จัดการการโจมตีของผู้เล่น — ตรวจจับว่าโดนศัตรูตัวไหนบ้าง
   ในรัศมีโจมตีตามทิศทางที่หันหน้า และสร้างเอฟเฟกต์ swing

   เหตุผลที่ใช้ "ระยะ + ทิศทางที่หันหน้า" แทน hitbox สี่เหลี่ยมตายตัว:
   ทำให้การโจมตีรู้สึกเป็นธรรมชาติกว่า (โจมตีไปทางที่หันหน้าจริง ๆ)
   และคำนวณง่ายกว่าการหมุน hitbox สี่เหลี่ยมตามมุม ซึ่งซับซ้อนโดยใช่เหตุ
   สำหรับเกม demo ระดับนี้ วงกลม + มุม (dot product) เพียงพอและเร็วกว่า
   ========================================================= */

const Combat = {
  effects: [], // เอฟเฟกต์ภาพตอน swing ดาบ (ลบตัวเองเมื่อจางหมด)
  attackCooldown: 0,
  attackRange: 55,
  attackAngle: Math.PI / 2, // มุมกว้างของการฟันดาบ (90 องศา รอบทิศทางหันหน้า)

  update(dt, player, enemies) {
    if (this.attackCooldown > 0) this.attackCooldown -= dt;

    if (Input.attackPressed && this.attackCooldown <= 0) {
      this.performAttack(player, enemies);
      this.attackCooldown = 0.4; // ป้องกันฟันรัวเกินไป (attack speed cap)
    }

    // อัปเดตเอฟเฟกต์ visual (ขยายวงแล้วจางหาย)
    this.effects = this.effects.filter(fx => {
      fx.radius += dt * 120;
      fx.alpha -= dt * 3;
      return fx.alpha > 0;
    });
  },

  performAttack(player, enemies) {
    const originX = player.x + player.width / 2;
    const originY = player.y + player.height / 2;

    // สร้างเอฟเฟกต์วงกลมตรงตำแหน่งผู้เล่น
    this.effects.push({ x: originX, y: originY, radius: 10, alpha: 1 });

    let hitCount = 0;
    for (const enemy of enemies) {
      const ex = enemy.x + enemy.width / 2;
      const ey = enemy.y + enemy.height / 2;
      const dist = Collision.distance(originX, originY, ex, ey);
      if (dist > this.attackRange) continue;

      // ตรวจว่าศัตรูอยู่ใน "มุมฟัน" ของทิศทางที่ผู้เล่นหันหน้าหรือไม่
      // ใช้ dot product ระหว่างเวกเตอร์ facing กับเวกเตอร์ไปยังศัตรู
      const toEnemyX = (ex - originX) / (dist || 1);
      const toEnemyY = (ey - originY) / (dist || 1);
      const dot = player.facing.x * toEnemyX + player.facing.y * toEnemyY;
      const angle = Math.acos(Math.max(-1, Math.min(1, dot)));

      if (angle <= this.attackAngle / 2) {
        enemy.takeDamage(player.stats.attackDamage);
        hitCount++;
      }
    }

    if (hitCount > 0) {
      // สั่นกล้องเล็กน้อยตอนโจมตีโดน เพิ่มความรู้สึก "อิมแพ็ค"
      Camera.x += (Math.random() - 0.5) * 4;
      Camera.y += (Math.random() - 0.5) * 4;
    }
  },

  draw() {
    for (const fx of this.effects) {
      Renderer.drawAttackEffect(fx);
    }
  }
};
