/* =========================================================
   js/player/movement.js
   ---------------------------------------------------------
   หน้าที่: แปลง input ทิศทาง -> การเคลื่อนที่จริงของผู้เล่น
   พร้อมตรวจชนกับแผนที่ (collision) ก่อนขยับจริง

   เหตุผลที่แยกไฟล์นี้จาก player.js:
   player.js ควรเป็นแค่ "โครงข้อมูล + ประกอบร่าง" (stats, inventory,
   sprite) ส่วน "กฎการเคลื่อนที่" (ความเร็ว, การชน, สไลด์ชนกำแพง)
   เป็นพฤติกรรมเฉพาะที่อาจซับซ้อนขึ้นเรื่อย ๆ (เช่น เพิ่ม dash,
   knockback ภายหลัง) แยกไว้จะแก้ง่ายกว่ามาก
   ========================================================= */

const Movement = {
  update(player, dt) {
    const dir = Input.direction();

    // ไม่มีการขยับ -> ไม่ต้องทำอะไรต่อ
    if (dir.x === 0 && dir.y === 0) return;

    // จำทิศทางล่าสุดที่ผู้เล่น "หันหน้า" ไว้ใช้ตอนโจมตี (attack.js)
    player.facing = { x: dir.x, y: dir.y };

    let speed = player.baseSpeed;

    // วิ่ง (shift) ใช้ stamina; ถ้า stamina หมดจะเดินความเร็วปกติแทน
    const wantsRun = Input.keys['ShiftLeft'] || Input.keys['ShiftRight'];
    if (wantsRun && player.stats.useStamina(dt * 20)) {
      speed *= 1.8;
    }

    const moveX = dir.x * speed * dt;
    const moveY = dir.y * speed * dt;

    // แยกตรวจชนแกน X และ Y ทีละแกน (ไม่ใช่พร้อมกัน)
    // เหตุผลสำคัญ: ถ้าตรวจรวมกันแล้วชน ผู้เล่นจะหยุดสนิททันทีที่ชิดกำแพง
    // แต่ถ้าแยกแกน ผู้เล่นจะ "สไลด์" ไปตามกำแพงได้ (เดินเฉียงชนกำแพงแนวตั้ง
    // ยังเดินขึ้นลงต่อได้) ทำให้การควบคุมลื่นไหลกว่ามาก
    const newX = player.x + moveX;
    if (!Collision.isBoxCollidingWithMap(newX, player.y, player.width, player.height)) {
      player.x = newX;
    }

    const newY = player.y + moveY;
    if (!Collision.isBoxCollidingWithMap(player.x, newY, player.width, player.height)) {
      player.y = newY;
    }

    // จำกัดไม่ให้ผู้เล่นเดินหลุดขอบแผนที่
    const worldW = GameMap.cols * GameMap.tileSize;
    const worldH = GameMap.rows * GameMap.tileSize;
    player.x = Math.max(0, Math.min(player.x, worldW - player.width));
    player.y = Math.max(0, Math.min(player.y, worldH - player.height));
  }
};
