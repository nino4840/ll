/* =========================================================
   js/ui/inventoryUI.js
   ---------------------------------------------------------
   หน้าที่: วาดช่องไอเทม (slot) ของ inventory ผู้เล่นเป็น HTML element

   เหตุผลที่ render ใหม่ทุกครั้งที่เรียก update() แทนการทำ diff/patch
   แบบ virtual DOM: inventory มีแค่ 8 ช่อง การล้างแล้วสร้างใหม่ทั้งหมด
   ทุกเฟรมที่มีการเปลี่ยนแปลงนั้นเบามาก ไม่คุ้มที่จะเพิ่มความซับซ้อน
   ของระบบ diffing สำหรับ UI ขนาดเล็กขนาดนี้
   ========================================================= */

const InventoryUI = {
  container: null,

  init() {
    this.container = document.getElementById('inventoryBar');
  },

  update(inventory) {
    this.container.innerHTML = '';
    inventory.slots.forEach((slot) => {
      const div = document.createElement('div');
      div.className = 'inventory-slot';
      if (slot) {
        // ใช้ตัวอักษรแรกของชื่อไอเทมแทนไอคอนภาพ (ไม่มีไฟล์ .png จริง)
        div.textContent = slot.name.charAt(0);
        div.title = slot.name;
        const countEl = document.createElement('span');
        countEl.className = 'count';
        countEl.textContent = slot.count > 1 ? slot.count : '';
        div.appendChild(countEl);
      }
      this.container.appendChild(div);
    });
  }
};
