/* =========================================================
   js/engine/collision.js
   ---------------------------------------------------------
   หน้าที่: ฟังก์ชันช่วยตรวจสอบการชนกัน ใช้ 2 รูปแบบหลัก
   1) AABB (Axis-Aligned Bounding Box) สำหรับชนระหว่าง entity กับ entity
      เช่น ผู้เล่นชนศัตรู, ดาบชนศัตรู
   2) Tile-based สำหรับชนระหว่าง entity กับแผนที่ (กำแพง/น้ำ/หิน)

   เหตุผลที่แยกจาก movement.js:
   collision เป็น "กฎทางคณิตศาสตร์ล้วน ๆ" ไม่ควรผูกกับ logic การเดิน
   เพื่อให้ enemy.js, attack.js เอาไปใช้ตรวจชนซ้ำได้โดยไม่ต้อง copy โค้ด
   ========================================================= */

const Collision = {
  // ตรวจสอบว่ากล่องสี่เหลี่ยม 2 อันทับกันหรือไม่ (ใช้ตรวจ entity-vs-entity)
  aabbIntersect(a, b) {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  },

  // หาระยะห่างระหว่างจุด 2 จุด (ใช้บ่อยใน AI/attack range)
  distance(ax, ay, bx, by) {
    return Math.hypot(ax - bx, ay - by);
  },

  /*
    ตรวจว่า "กล่อง hitbox" ที่ตำแหน่ง (x,y,width,height) ชนกับ tile ทึบ
    (SOLID) บนแผนที่หรือไม่ โดยเช็คทั้ง 4 มุมของกล่อง
    เหตุผลที่เช็ค 4 มุมแทนจุดเดียว: ป้องกันผู้เล่นเดินทะลุกำแพงบางส่วน
    เวลาเดินแนวทแยงมุมชิดขอบ tile
  */
  isBoxCollidingWithMap(x, y, width, height) {
    const corners = [
      [x, y],
      [x + width, y],
      [x, y + height],
      [x + width, y + height]
    ];
    for (const [cx, cy] of corners) {
      if (GameMap.isSolidAtPixel(cx, cy)) return true;
    }
    return false;
  }
};
