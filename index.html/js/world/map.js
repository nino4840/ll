/* =========================================================
   js/world/map.js
   ---------------------------------------------------------
   หน้าที่: สร้างแผนที่แบบ tile-grid (biome: หญ้า/ดิน/น้ำ/หิน/ต้นไม้)
   และให้บริการตรวจสอบว่าพิกัดใดเป็นพื้นที่ทึบ (solid)

   เหตุผลที่ใช้ grid ธรรมดาแทนระบบ chunk แบบ infinite-world จริง:
   สำหรับ demo/foundation นี้ แผนที่ขนาดคงที่ (เช่น 100x100 tile)
   ก็เพียงพอให้เห็นภาพรวมระบบทั้งหมด และเข้าใจง่ายกว่ามาก
   เมื่อพร้อมขยายเป็น infinite-world ค่อยเปลี่ยนไฟล์นี้เป็นระบบ
   chunk.js ที่โหลด/ปลดแผนที่เป็นส่วน ๆ ตามตำแหน่งกล้อง (คอมเมนต์
   วิธีขยายไว้ท้ายไฟล์)
   ========================================================= */

const TILE = {
  GRASS: 0,
  DIRT: 1,
  WATER: 2,
  ROCK: 3,
  TREE: 4
};

// tile ที่เดินทะลุไม่ได้
const SOLID_TILES = new Set([TILE.WATER, TILE.ROCK, TILE.TREE]);

const GameMap = {
  tileSize: 40,
  cols: 100,
  rows: 100,
  grid: [],
  seed: 1,

  generate(seed = Math.floor(Math.random() * 100000)) {
    this.seed = seed;
    this.grid = [];

    // Pseudo-random generator แบบง่าย (deterministic ตาม seed)
    // เหตุผลที่ไม่ใช้ Math.random() ตรง ๆ: อยากให้แผนที่เดิม
    // สร้างซ้ำได้เหมือนเดิมถ้ารู้ seed (สำคัญตอนทำระบบ save/load)
    let s = seed;
    const rand = () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };

    for (let y = 0; y < this.rows; y++) {
      const row = [];
      for (let x = 0; x < this.cols; x++) {
        row.push(this.pickTile(x, y, rand));
      }
      this.grid.push(row);
    }

    // เคลียร์พื้นที่ตรงกลางแผนที่ให้เป็นหญ้าโล่ง ๆ เสมอ
    // เพื่อไม่ให้ผู้เล่นเกิดมาแล้วติดอยู่ในหินหรือน้ำตั้งแต่ต้น
    const cx = Math.floor(this.cols / 2);
    const cy = Math.floor(this.rows / 2);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        this.setTile(cx + dx, cy + dy, TILE.GRASS);
      }
    }
  },

  // เลือกชนิด tile ตามค่า noise แบบง่าย (threshold-based, ไม่ใช่ Perlin
  // noise จริงเพื่อลดความซับซ้อน แต่ยังให้ผลลัพธ์เป็นกลุ่มก้อนดูเป็นธรรมชาติ)
  pickTile(x, y, rand) {
    const n = rand();
    if (n < 0.55) return TILE.GRASS;
    if (n < 0.70) return TILE.DIRT;
    if (n < 0.80) return TILE.TREE;
    if (n < 0.90) return TILE.ROCK;
    return TILE.WATER;
  },

  getTile(col, row) {
    if (col < 0 || row < 0 || col >= this.cols || row >= this.rows) return TILE.ROCK; // นอกแผนที่ = ทึบ
    return this.grid[row][col];
  },

  setTile(col, row, value) {
    if (col < 0 || row < 0 || col >= this.cols || row >= this.rows) return;
    this.grid[row][col] = value;
  },

  isSolidAtPixel(px, py) {
    const col = Math.floor(px / this.tileSize);
    const row = Math.floor(py / this.tileSize);
    return SOLID_TILES.has(this.getTile(col, row));
  },

  // สุ่มตำแหน่ง (pixel) ที่เดินได้ ใช้ตอน spawn ศัตรู/ไอเทม
  randomWalkableTile() {
    for (let tries = 0; tries < 200; tries++) {
      const col = Math.floor(Math.random() * this.cols);
      const row = Math.floor(Math.random() * this.rows);
      if (!SOLID_TILES.has(this.getTile(col, row))) {
        return { x: col * this.tileSize, y: row * this.tileSize };
      }
    }
    return { x: 0, y: 0 };
  },

  // วาดเฉพาะ tile ที่อยู่ในมุมมองกล้อง (viewport culling)
  // เหตุผล: แผนที่ 100x100 = 10,000 ช่อง ถ้าวาดทั้งหมดทุกเฟรมจะช้ามาก
  // เราคำนวณว่ากล้องมองเห็น tile คอลัมน์/แถวไหนบ้าง แล้ววาดแค่ส่วนนั้น
  draw(ctx) {
    const startCol = Math.max(0, Math.floor(Camera.x / this.tileSize));
    const endCol = Math.min(this.cols, Math.ceil((Camera.x + Camera.width) / this.tileSize));
    const startRow = Math.max(0, Math.floor(Camera.y / this.tileSize));
    const endRow = Math.min(this.rows, Math.ceil((Camera.y + Camera.height) / this.tileSize));

    const colors = {
      [TILE.GRASS]: '#4a7c3a',
      [TILE.DIRT]: '#7a5c3a',
      [TILE.WATER]: '#3a6ea5',
      [TILE.ROCK]: '#777777',
      [TILE.TREE]: '#2d5a2d'
    };

    for (let row = startRow; row < endRow; row++) {
      for (let col = startCol; col < endCol; col++) {
        const tile = this.grid[row][col];
        const screen = Camera.worldToScreen(col * this.tileSize, row * this.tileSize);
        ctx.fillStyle = colors[tile];
        ctx.fillRect(screen.x, screen.y, this.tileSize, this.tileSize);

        // ต้นไม้: วาดวงกลมเพิ่มด้านบนให้ดูเป็นพุ่มใบ
        if (tile === TILE.TREE) {
          ctx.fillStyle = '#1e3d1e';
          ctx.beginPath();
          ctx.arc(screen.x + this.tileSize / 2, screen.y + this.tileSize / 2, this.tileSize / 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        // หิน: วาดจุดเงาให้ดูมีมิติ
        if (tile === TILE.ROCK) {
          ctx.fillStyle = '#555555';
          ctx.fillRect(screen.x + 6, screen.y + 6, this.tileSize - 16, this.tileSize - 16);
        }

        // เส้นกริดจาง ๆ ช่วยให้มองเห็นขอบ tile (debug/visual aid)
        ctx.strokeStyle = 'rgba(0,0,0,0.08)';
        ctx.strokeRect(screen.x, screen.y, this.tileSize, this.tileSize);
      }
    }
  }

  /* =========================================================
     แนวทางขยายเป็นระบบ chunk.js (infinite world) ในอนาคต:
     1. แบ่งแผนที่เป็น chunk ขนาด เช่น 16x16 tile ต่อ chunk
     2. เก็บ chunk ที่ generate แล้วใน Map object โดยใช้ key "col_row"
     3. ตอน Camera.follow() คำนวณว่าต้องโหลด chunk ไหนเพิ่ม (รอบตัวผู้เล่น)
        และ unload chunk ที่ไกลเกินระยะที่กำหนดเพื่อประหยัดหน่วยความจำ
     4. ฟังก์ชัน getTile()/isSolidAtPixel() จะเปลี่ยนไป lookup จาก
        chunk ที่เกี่ยวข้องแทนการ index grid[][] ตรง ๆ
     ========================================================= */
};
