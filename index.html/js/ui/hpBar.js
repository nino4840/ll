/* =========================================================
   js/ui/hpBar.js
   ---------------------------------------------------------
   หน้าที่: sync ค่า HP/Stamina/Level ของผู้เล่นจาก JS ไปแสดงผลบน
   HTML overlay (ไม่ใช้ canvas วาด UI พวกนี้)

   เหตุผลที่ใช้ HTML/CSS แทนการวาด UI ด้วย canvas:
   UI แบบ bar/ปุ่ม เหมาะกับ HTML+CSS มากกว่า เพราะ CSS transition
   ทำให้แถบ HP ลื่นไหลได้ฟรีโดยไม่ต้องเขียน animation เอง และยัง
   responsive/ปรับขนาดตามหน้าจอได้ง่ายกว่าการคำนวณตำแหน่ง pixel เอง
   บน canvas — ส่วน canvas เราสงวนไว้สำหรับโลกเกมที่เปลี่ยนเร็วเท่านั้น
   ========================================================= */

const HpBarUI = {
  hpFill: null,
  staminaFill: null,
  levelText: null,

  init() {
    this.hpFill = document.getElementById('hpBarFill');
    this.staminaFill = document.getElementById('staminaBarFill');
    this.levelText = document.getElementById('levelText');
  },

  update(stats) {
    const hpPercent = Math.max(0, (stats.hp / stats.maxHp) * 100);
    const staminaPercent = Math.max(0, (stats.stamina / stats.maxStamina) * 100);
    this.hpFill.style.width = hpPercent + '%';
    this.staminaFill.style.width = staminaPercent + '%';
    this.levelText.textContent = `Lv.${stats.level} (XP ${stats.xp}/${stats.xpToNextLevel})`;
  }
};

/* =========================================================
   ระบบข้อความแจ้งเตือนกลางจอ (เก็บไอเทม/เลเวลอัพ) ใช้ร่วมกับหลายระบบ
   จึงรวมไว้เป็น global helper ตัวเดียวเรียกใช้ได้จากทุกไฟล์
   ========================================================= */
const UIMessage = {
  box: null,
  timer: null,

  init() {
    this.box = document.getElementById('messageBox');
  },

  show(text) {
    this.box.textContent = text;
    this.box.classList.add('show');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.box.classList.remove('show');
    }, 1800);
  }
};
