/* =========================================================
   js/engine/gameLoop.js
   ---------------------------------------------------------
   หน้าที่: หัวใจของเกม — วนลูปด้วย requestAnimationFrame เพื่อ
   เรียก update() แล้วตามด้วย render() ทุกเฟรม

   เหตุผลที่คำนวณ deltaTime (dt) แทนการอัปเดตแบบ fixed ต่อเฟรม:
   คอมพิวเตอร์/มือถือแต่ละเครื่องมี refresh rate ต่างกัน (60Hz, 90Hz, 120Hz)
   ถ้าไม่คูณด้วย dt ผู้เล่นจะเดินเร็วช้าไม่เท่ากันในแต่ละเครื่อง
   การใช้ dt (หน่วยวินาที) ทำให้ "ความเร็ว" ที่กำหนดในโค้ด (pixel/วินาที)
   คงที่เสมอไม่ว่าเฟรมเรตจะเท่าไหร่ (frame-rate independent movement)
   ========================================================= */

const GameLoop = {
  lastTime: 0,
  running: false,
  updateFn: null,
  renderFn: null,

  start(updateFn, renderFn) {
    this.updateFn = updateFn;
    this.renderFn = renderFn;
    this.running = true;
    this.lastTime = performance.now();
    requestAnimationFrame(this.tick.bind(this));
  },

  tick(now) {
    if (!this.running) return;

    // dt = เวลาที่ผ่านไปตั้งแต่เฟรมก่อนหน้า หน่วยเป็นวินาที
    let dt = (now - this.lastTime) / 1000;
    this.lastTime = now;

    // ป้องกัน dt กระโดดใหญ่ผิดปกติ (เช่น สลับแท็บแล้วกลับมา)
    // ไม่งั้นผู้เล่นอาจจะ "เทเลพอร์ต" ทะลุกำแพงได้ในเฟรมเดียว
    if (dt > 0.1) dt = 0.1;

    this.updateFn(dt);
    this.renderFn();

    // เคลียร์ flag ปุ่มกดแบบ edge-trigger (attackPressed) ทุกจบเฟรม
    Input.clearFrameFlags();

    requestAnimationFrame(this.tick.bind(this));
  },

  stop() {
    this.running = false;
  }
};
