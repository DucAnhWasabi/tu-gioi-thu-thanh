// Nạp ảnh nhân vật từ assets/. Tên tệp trùng với id trong js/data/heroes.js và foes.js,
// ví dụ HEROES.giong dùng assets/heroes/giong.png.
const SPR = {}; // hình gốc, nhìn sang phải
const FLIP = {}; // hình lật, nhìn sang trái
const WHITE = {}; // bóng trắng [phải, trái], nháy lên khi trúng đòn

const spritePath = id =>
  id in HEROES
    ? `assets/heroes/${id}.png`
    : id in FOES
      ? `assets/monsters/${id}.png`
      : `assets/castles/${id.slice(2)}.png`; // c_viet -> castles/viet.png

const SPRITE_IDS = [...Object.keys(HEROES), ...Object.keys(FOES), ...Object.keys(THEMES).map(t => 'c_' + t)];

function addSprite(id, img) {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const layer = paint => {
    const c = mk(w, h);
    paint(c.getContext('2d'));
    return c;
  };
  SPR[id] = layer(g => g.drawImage(img, 0, 0));
  FLIP[id] = layer(g => {
    g.scale(-1, 1);
    g.drawImage(img, -w, 0);
  });
  WHITE[id] = [SPR[id], FLIP[id]].map(s =>
    layer(g => {
      g.drawImage(s, 0, 0);
      g.globalCompositeOperation = 'source-in';
      g.fillStyle = '#fff';
      g.fillRect(0, 0, w, h);
    }),
  );
}

function loadSprites() {
  return Promise.all(
    SPRITE_IDS.map(
      id =>
        new Promise((ok, fail) => {
          const img = new Image();
          img.onload = () => {
            addSprite(id, img);
            ok();
          };
          img.onerror = () => fail(new Error('Không tải được hình ' + spritePath(id)));
          img.src = spritePath(id);
        }),
    ),
  );
}
