/* =========================================================
   js/engine/renderer.js
   ---------------------------------------------------------
   หน้าที่: จัดการ canvas context เดียวของทั้งเกม และมีฟังก์ชันวาด
   รูปทรงพื้นฐาน (sprite แบบ vector/ทรงเรขาคณิต) แทนไฟล์ .png จริง

   ทำไมใช้รูปทรงเรขาคณิตแทนรูปภาพ:
   ไฟล์ zip นี้ต้องรันได้ทันทีโดยไม่พึ่งอินเทอร์เน็ตหรือไฟล์ asset
   ภายนอกที่อาจหายไป การวาดด้วย canvas API (fillRect/arc) ทำให้
   ทุกอย่าง self-contained อยู่ในโค้ด — และคุณสามารถแทนที่ฟังก์ชัน
   drawX() แต่ละอันด้วย drawImage() ภายหลังได้ง่าย ๆ เมื่อมี sprite จริง
   ========================================================= */

const Renderer = {
  canvas: null,
  ctx: null,

  init() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize());
  },

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    Camera.resize(this.canvas.width, this.canvas.height);
  },

  clear() {
    this.ctx.fillStyle = '#1a1a1a';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  },

  // วาดผู้เล่น: วงกลมตัวละคร + เส้นบอกทิศทางที่หันหน้า (แทน sprite เดินสี่ทิศ)
  drawPlayer(player) {
    const screen = Camera.worldToScreen(player.x, player.y);
    const ctx = this.ctx;

    // เงาใต้ตัวละคร ช่วยให้รู้สึกมีมิติ
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(screen.x + player.width / 2, screen.y + player.height + 4, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // ตัวละคร
    ctx.fillStyle = player.invulnTimer > 0 ? '#ffffff' : '#3498db';
    ctx.fillRect(screen.x, screen.y, player.width, player.height);

    // เส้นบอกทิศทางหันหน้า (ใช้ตอนโจมตี)
    ctx.strokeStyle = '#f1c40f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(screen.x + player.width / 2, screen.y + player.height / 2);
    ctx.lineTo(
      screen.x + player.width / 2 + player.facing.x * 20,
      screen.y + player.height / 2 + player.facing.y * 20
    );
    ctx.stroke();
  },

  drawEnemy(enemy) {
    const screen = Camera.worldToScreen(enemy.x, enemy.y);
    const ctx = this.ctx;

    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(screen.x + enemy.width / 2, screen.y + enemy.height + 3, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // สีต่างกันตามชนิดศัตรู ทำหน้าที่แทนสไปรต์ที่ต่างกัน
    const colors = { slime: '#2ecc71', goblin: '#8e6b3f' };
    ctx.fillStyle = enemy.hitFlash > 0 ? '#ffffff' : (colors[enemy.type] || '#e74c3c');
    ctx.beginPath();
    ctx.arc(screen.x + enemy.width / 2, screen.y + enemy.height / 2, enemy.width / 2, 0, Math.PI * 2);
    ctx.fill();

    // HP bar เล็กเหนือหัวศัตรู
    const barW = enemy.width;
    const hpRatio = Math.max(0, enemy.hp / enemy.maxHp);
    ctx.fillStyle = '#000';
    ctx.fillRect(screen.x, screen.y - 8, barW, 4);
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(screen.x, screen.y - 8, barW * hpRatio, 4);
  },

  // วาดเอฟเฟกต์ swing ดาบ (วงกลมโปร่งใสขยาย แล้วจางหาย)
  drawAttackEffect(effect) {
    const screen = Camera.worldToScreen(effect.x, effect.y);
    const ctx = this.ctx;
    ctx.strokeStyle = `rgba(255,255,255,${effect.alpha})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(screen.x, screen.y, effect.radius, 0, Math.PI * 2);
    ctx.stroke();
  },

  // วาดไอเทมดรอปบนพื้น (สี่เหลี่ยมข้าวหลามตัดเล็ก ๆ)
  drawItemDrop(drop) {
    const screen = Camera.worldToScreen(drop.x, drop.y);
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(screen.x, screen.y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#f39c12';
    ctx.fillRect(-6, -6, 12, 12);
    ctx.restore();
  }
};
