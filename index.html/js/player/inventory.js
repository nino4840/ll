/* =========================================================
   js/player/inventory.js
   ---------------------------------------------------------
   หน้าที่: จัดการช่องเก็บไอเทมของผู้เล่น (stack ไอเทมชนิดเดียวกัน)

   เหตุผลของโครงสร้างข้อมูล:
   ใช้ array ตายตัว 8 ช่อง (slots) แต่ละช่องเก็บ {id, name, count}
   หรือ null ถ้าว่าง — เลือกใช้ array ธรรมดาแทน object/Map เพราะ
   inventoryUI.js ต้องวน loop แสดงผลตามลำดับตำแหน่งช่องบนหน้าจอ
   ซึ่ง array รักษาลำดับ index ได้ตรงไปตรงมาที่สุด
   ========================================================= */

class Inventory {
  constructor(maxSlots = 8) {
    this.maxSlots = maxSlots;
    this.slots = new Array(maxSlots).fill(null);
  }

  // เพิ่มไอเทม: ถ้ามีไอเทมชนิดเดียวกันอยู่แล้วให้ stack รวมกัน
  // ถ้าไม่มีเลยให้หาช่องว่างช่องแรก
  add(item) {
    const existing = this.slots.find(s => s && s.id === item.id);
    if (existing) {
      existing.count += item.count || 1;
      return true;
    }
    const emptyIndex = this.slots.findIndex(s => s === null);
    if (emptyIndex === -1) {
      UIMessage.show('กระเป๋าเต็ม!');
      return false; // inventory เต็ม
    }
    this.slots[emptyIndex] = { id: item.id, name: item.name, count: item.count || 1 };
    return true;
  }

  remove(itemId, amount = 1) {
    const slot = this.slots.find(s => s && s.id === itemId);
    if (!slot) return false;
    slot.count -= amount;
    if (slot.count <= 0) {
      const idx = this.slots.indexOf(slot);
      this.slots[idx] = null;
    }
    return true;
  }

  count(itemId) {
    const slot = this.slots.find(s => s && s.id === itemId);
    return slot ? slot.count : 0;
  }
}
