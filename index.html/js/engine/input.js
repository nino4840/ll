/* =========================================================
   js/engine/input.js
   ---------------------------------------------------------
   หน้าที่: เก็บ "สถานะ" ของปุ่มที่กดอยู่ในตัวแปรเดียว (Input.keys)
   เหตุผลที่แยกไฟล์นี้ออกมาต่างหาก:
   - ระบบอื่น (movement.js, attack.js) ไม่ควรไปฟัง event ของ
     keyboard/touch เองโดยตรง เพราะจะทำให้โค้ดกระจัดกระจาย
   - รวมเป็นจุดเดียว ทำให้สลับ input device (คีย์บอร์ด <-> จอสัมผัส)
     ได้โดยไม่ต้องแก้โค้ดผู้เล่นเลย เพราะทุกคนอ่านค่าจาก Input.direction()
   ========================================================= */

const Input = {
  keys: {},       // เก็บสถานะปุ่มที่กดอยู่ เช่น {ArrowUp: true}
  attackPressed: false, // true แค่ 1 เฟรมตอนกดปุ่มโจมตี (edge trigger)
  joystickVector: { x: 0, y: 0 }, // ทิศทางจาก joystick มือถือ (-1..1)

  init() {
    // ----- Keyboard -----
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
      if (e.code === 'Space') this.attackPressed = true;
    });
    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    // ----- ปุ่มโจมตีบนมือถือ -----
    const attackBtn = document.getElementById('attackButton');
    attackBtn.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.attackPressed = true;
    });
    attackBtn.addEventListener('mousedown', () => {
      this.attackPressed = true;
    });

    // ----- Joystick เสมือน -----
    this.initJoystick();
  },

  /*
    เหตุผลที่ทำ joystick เอง (ไม่ใช้ library):
    เกมนี้ต้องรันได้แบบ standalone ไม่พึ่งพา dependency ภายนอก
    เพื่อให้ zip ไฟล์นี้เปิดเล่นได้ทันทีแม้ไม่มีอินเทอร์เน็ต
  */
  initJoystick() {
    const zone = document.getElementById('joystickZone');
    const stick = document.getElementById('joystickStick');
    let dragging = false;
    let originX = 0, originY = 0;
    const maxDist = 35;

    const start = (clientX, clientY) => {
      dragging = true;
      const rect = zone.getBoundingClientRect();
      originX = rect.left + rect.width / 2;
      originY = rect.top + rect.height / 2;
    };

    const move = (clientX, clientY) => {
      if (!dragging) return;
      let dx = clientX - originX;
      let dy = clientY - originY;
      const dist = Math.min(Math.hypot(dx, dy), maxDist);
      const angle = Math.atan2(dy, dx);
      const sx = Math.cos(angle) * dist;
      const sy = Math.sin(angle) * dist;
      stick.style.left = 35 + sx + 'px';
      stick.style.top = 35 + sy + 'px';
      this.joystickVector.x = sx / maxDist;
      this.joystickVector.y = sy / maxDist;
    };

    const end = () => {
      dragging = false;
      stick.style.left = '35px';
      stick.style.top = '35px';
      this.joystickVector.x = 0;
      this.joystickVector.y = 0;
    };

    zone.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const t = e.touches[0];
      start(t.clientX, t.clientY);
    });
    zone.addEventListener('touchmove', (e) => {
      e.preventDefault();
      const t = e.touches[0];
      move(t.clientX, t.clientY);
    });
    zone.addEventListener('touchend', end);

    // รองรับเมาส์ด้วย (สำหรับทดสอบบน desktop)
    zone.addEventListener('mousedown', (e) => start(e.clientX, e.clientY));
    window.addEventListener('mousemove', (e) => move(e.clientX, e.clientY));
    window.addEventListener('mouseup', end);
  },

  /*
    คืนค่าทิศทางการเดินแบบ normalize (-1..1, -1..1)
    รวมทั้งคีย์บอร์ดและ joystick เข้าด้วยกันในจุดเดียว
    ทำให้ movement.js ไม่ต้องสนใจว่าผู้เล่นใช้ device ไหน
  */
  direction() {
    let x = 0, y = 0;
    if (this.keys['ArrowLeft'] || this.keys['KeyA']) x -= 1;
    if (this.keys['ArrowRight'] || this.keys['KeyD']) x += 1;
    if (this.keys['ArrowUp'] || this.keys['KeyW']) y -= 1;
    if (this.keys['ArrowDown'] || this.keys['KeyS']) y += 1;

    // ถ้า joystick ถูกใช้งาน ให้ใช้ค่าจาก joystick แทน (มือถือไม่มีคีย์บอร์ด)
    if (Math.abs(this.joystickVector.x) > 0.1 || Math.abs(this.joystickVector.y) > 0.1) {
      x = this.joystickVector.x;
      y = this.joystickVector.y;
    }

    // ทำ normalize เพื่อไม่ให้เดินทแยงมุมเร็วกว่าเดินตรง (Pythagoras)
    const len = Math.hypot(x, y);
    if (len > 1) { x /= len; y /= len; }
    return { x, y };
  },

  /* เคลียร์ flag แบบ edge-trigger ทุกจบเฟรม (เรียกจาก gameLoop) */
  clearFrameFlags() {
    this.attackPressed = false;
  }
};
