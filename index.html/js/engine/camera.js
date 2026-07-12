/* =========================================================
   js/engine/camera.js
   ---------------------------------------------------------
   หน้าที่: แปลงพิกัด "โลกเกม" (world coordinates) ให้เป็นพิกัด
   "หน้าจอ" (screen coordinates) โดยให้กล้องตามติดผู้เล่นอยู่กลางจอ

   เหตุผลที่ต้องมีกล้องแยกต่างหาก:
   แผนที่เกมใหญ่กว่าหน้าจอมาก (ระบบ chunk/infinite map) ถ้าไม่มีกล้อง
   เราจะต้องคำนวณ offset ซ้ำ ๆ ในทุกไฟล์ที่วาดอะไรก็ตาม
   การรวมไว้ที่เดียวทำให้ renderer.js เรียกแค่ camera.apply() ครั้งเดียว
   ========================================================= */

const Camera = {
  x: 0, // ตำแหน่งกล้องในโลกเกม (มุมซ้ายบนของ viewport)
  y: 0,
  width: 0,
  height: 0,

  init(canvasWidth, canvasHeight) {
    this.width = canvasWidth;
    this.height = canvasHeight;
  },

  resize(canvasWidth, canvasHeight) {
    this.width = canvasWidth;
    this.height = canvasHeight;
  },

  /*
    ให้กล้อง "เกาะติด" เป้าหมาย (ปกติคือผู้เล่น) โดยจัดให้อยู่กึ่งกลางจอ
    target ต้องมี .x และ .y (world position)
  */
  follow(target) {
    this.x = target.x - this.width / 2;
    this.y = target.y - this.height / 2;

    // จำกัดขอบเขตกล้องไม่ให้ออกนอกแผนที่ (กันเห็นพื้นที่ว่างเปล่านอกแผนที่)
    const worldPixelW = GameMap.cols * GameMap.tileSize;
    const worldPixelH = GameMap.rows * GameMap.tileSize;
    this.x = Math.max(0, Math.min(this.x, worldPixelW - this.width));
    this.y = Math.max(0, Math.min(this.y, worldPixelH - this.height));
  },

  // แปลงพิกัดโลก -> พิกัดหน้าจอ
  worldToScreen(wx, wy) {
    return { x: wx - this.x, y: wy - this.y };
  }
};
