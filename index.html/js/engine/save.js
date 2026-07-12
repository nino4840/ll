/* =========================================================
   js/engine/save.js
   ---------------------------------------------------------
   หน้าที่: บันทึก/โหลดความคืบหน้าเกม

   เหตุผลที่ใช้ localStorage แทนไฟล์ saves/save1.json จริง:
   เกมนี้เป็นเว็บเกมฝั่ง client-side ล้วน ๆ (ไม่มี server หรือ backend)
   เบราว์เซอร์ไม่อนุญาตให้ JavaScript เขียนไฟล์ลงดิสก์โดยตรงเพราะ
   เหตุผลด้านความปลอดภัย localStorage คือมาตรฐานสำหรับเก็บ save data
   ฝั่ง client ถ้าต้องการ backend จริงในอนาคต ให้แก้เฉพาะฟังก์ชัน
   save()/load() สองอันนี้ให้ยิง fetch() ไปหา server แทน โดยไม่ต้อง
   แก้ไฟล์อื่นเลย (นี่คือประโยชน์ของการแยกเป็นโมดูล)
   ========================================================= */

const SaveSystem = {
  KEY: 'survivalFantasyRPG_save1',

  save(player, gameMap) {
    const data = {
      player: {
        x: player.x,
        y: player.y,
        hp: player.stats.hp,
        maxHp: player.stats.maxHp,
        stamina: player.stats.stamina,
        level: player.stats.level,
        xp: player.stats.xp,
        inventory: player.inventory.slots
      },
      mapSeed: gameMap.seed,
      savedAt: Date.now()
    };
    localStorage.setItem(this.KEY, JSON.stringify(data));
    UIMessage.show('บันทึกเกมสำเร็จ');
  },

  load() {
    const raw = localStorage.getItem(this.KEY);
    if (!raw) {
      UIMessage.show('ยังไม่มีเซฟเกม');
      return null;
    }
    try {
      return JSON.parse(raw);
    } catch (e) {
      console.error('Save data corrupted', e);
      return null;
    }
  },

  hasSave() {
    return !!localStorage.getItem(this.KEY);
  }
};
