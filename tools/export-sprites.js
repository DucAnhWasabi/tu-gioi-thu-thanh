// Xuất bản vẽ trong sprite-source.js thành tệp PNG, thêm chi tiết bằng detail.js nên to gấp đôi bản vẽ. Không cần cài thêm gói nào.
//   node tools/export-sprites.js          xuất tất cả
//   node tools/export-sprites.js giong    chỉ xuất một hình
// Tòa thành và bản đồ là tranh riêng trong assets/, không xuất từ đây.
// Hình nào đã sửa tay (Aseprite, Photoshop...) thì đừng xuất lại, vì tệp sẽ bị ghi đè.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { ROOT, DATA, load } = require('./lib');
const { detail } = require('./detail');

// Canvas tối giản: chỉ có những lệnh mà js/art/pixel.js dùng.
class MiniCanvas {
  getContext() {
    if (this.ctx) return this.ctx;
    const w = this.width;
    const h = this.height;
    const px = new Float64Array(w * h * 4); // r, g, b, a (0..1)
    const ctx = (this.ctx = {
      fillStyle: '#000000',
      fillRect(x, y, rw, rh) {
        const hex = this.fillStyle.slice(1);
        const full = hex.length < 6 ? [...hex].map(c => c + c).join('') : hex;
        const col = [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16));
        const alpha = full.length === 8 ? parseInt(full.slice(6), 16) / 255 : 1;
        if (!alpha) return;
        const x1 = Math.max(x, x + rw);
        const y1 = Math.max(y, y + rh);
        x = Math.min(x, x + rw);
        y = Math.min(y, y + rh);
        for (let j = Math.max(0, Math.floor(y)); j < Math.min(h, Math.ceil(y1)); j++)
          for (let i = Math.max(0, Math.floor(x)); i < Math.min(w, Math.ceil(x1)); i++) {
            // phần diện tích của ô pixel bị hình chữ nhật che
            const a = alpha * (Math.min(i + 1, x1) - Math.max(i, x)) * (Math.min(j + 1, y1) - Math.max(j, y));
            const p = (j * w + i) * 4;
            const A = a + px[p + 3] * (1 - a);
            for (let c = 0; c < 3; c++) px[p + c] = (col[c] * a + px[p + c] * px[p + 3] * (1 - a)) / A;
            px[p + 3] = A;
          }
      },
      getImageData: () => ({ data: Uint8ClampedArray.from(px, (v, i) => (i % 4 === 3 ? v * 255 : v)) }),
      createImageData: () => ({ data: new Uint8ClampedArray(w * h * 4) }),
      putImageData(image) {
        ctx.out = image.data;
      },
    });
    return ctx;
  }
}

function png(w, h, rgba) {
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(zlib.crc32(body), body.length + 4);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head[8] = 8;
  head[9] = 6;
  const rows = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(rgba.buffer, y * w * 4, w * 4).copy(rows, y * (w * 4 + 1) + 1);
  return Buffer.concat([
    Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'),
    chunk('IHDR', head),
    chunk('IDAT', zlib.deflateSync(rows, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const { ART, sprite, HEROES, FOES } = load(
  [...DATA, 'js/art/pixel.js', 'tools/sprite-source.js'],
  ['ART', 'sprite', 'HEROES', 'FOES'],
  { document: { createElement: () => new MiniCanvas() } },
);

const file = id => (id in HEROES ? `heroes/${id}` : id in FOES ? `monsters/${id}` : null);
const only = process.argv.slice(2);
const ids = only.length ? only : Object.keys(ART);
for (const id of ids) {
  if (!ART[id]) throw new Error(`Không có bản vẽ "${id}" trong sprite-source.js`);
  if (!file(id)) throw new Error(`"${id}" không khớp id nào trong js/data/`);
  const [w, h, draw, outline] = ART[id];
  const out = path.join(ROOT, 'assets', file(id) + '.png');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const small = sprite(w, h, draw, outline).getContext().out;
  fs.writeFileSync(out, png(w * 2, h * 2, detail(id, w, h, small)));
}
console.log(`Đã xuất ${ids.length} hình vào assets/`);
