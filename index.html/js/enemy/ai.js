/* =========================================================
   js/enemy/ai.js
   ---------------------------------------------------------
   หน้าที่: ควบคุมพฤติกรรมศัตรู 2 สถานะหลัก
   - wander: เดินสุ่มไปมาเมื่อยังไม่เห็นผู้เล่น
   - chase: ไล่ตามผู้เล่นเมื่อเข้ามาในระยะ aggroRange

   เหตุผลที่ใช้ finite-state machine (state string) แทน flag boolean
   หลายตัว: เมื่อ AI ซับซ้อนขึ้น (เพิ่ม state 'flee' ตอน HP ต่ำ,
   'attack' ตอนประชิดตัว) การเช็ค state เดียวชัดเจนกว่าการเช็ค
   boolean หลายตัวรวมกันซึ่งจะพันกันยุ่งเหยิงเร็วมาก
   ========================================================= */

const AI = {
  update(enemy, dt, player) {
    const dist = Collision.distance(
      enemy.x + enemy.width / 2, enemy.y + enemy.height / 2,
      player.x + player.width / 2, player.y + player.height / 2
    );

    // สลับ state ตามระยะห่างกับผู้เล่น
    enemy.state = dist < enemy.aggroRange ? 'chase' : 'wander';

    if (enemy.state === 'chase') {
      this.chase(enemy, dt, player);
    } else {
      this.wander(enemy, dt);
    }
  },

  chase(enemy, dt, player) {
    const dx = (player.x + player.width / 2) - (enemy.x + enemy.width / 2);
    const dy = (player.y + player.height / 2) - (enemy.y + enemy.height / 2);
    const len = Math.hypot(dx, dy) || 1;
    const moveX = (dx / len) * enemy.speed * dt;
    const moveY = (dy / len) * enemy.speed * dt;
    this.tryMove(enemy, moveX, moveY);
  },

  wander(enemy, dt) {
    // สุ่มเป้าหมายใหม่เป็นระยะ ๆ ถ้ายังไม่มีเป้าหมาย หรือถึงเป้าหมายเดิมแล้ว
    if (!enemy.wanderTarget || Collision.distance(enemy.x, enemy.y, enemy.wanderTarget.x, enemy.wanderTarget.y) < 8) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 60 + Math.random() * 80;
      enemy.wanderTarget = {
        x: enemy.x + Math.cos(angle) * dist,
        y: enemy.y + Math.sin(angle) * dist
      };
    }
    const dx = enemy.wanderTarget.x - enemy.x;
    const dy = enemy.wanderTarget.y - enemy.y;
    const len = Math.hypot(dx, dy) || 1;
    // เดินช้ากว่าตอนไล่ล่า ให้ดูสมจริงว่ากำลัง "เดินเล่น" ไม่ใช่ไล่ตาม
    const moveX = (dx / len) * enemy.speed * 0.4 * dt;
    const moveY = (dy / len) * enemy.speed * 0.4 * dt;
    this.tryMove(enemy, moveX, moveY);
  },

  // ใช้กฎการชนเดียวกับผู้เล่น (แยกแกน X/Y) เพื่อไม่ให้ศัตรูเดินทะลุกำแพง
  tryMove(enemy, moveX, moveY) {
    const newX = enemy.x + moveX;
    if (!Collision.isBoxCollidingWithMap(newX, enemy.y, enemy.width, enemy.height)) {
      enemy.x = newX;
    }
    const newY = enemy.y + moveY;
    if (!Collision.isBoxCollidingWithMap(enemy.x, newY, enemy.width, enemy.height)) {
      enemy.y = newY;
    }
  }
};
