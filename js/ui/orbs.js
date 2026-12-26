// Quả cầu rơi ra ở vòng thưởng: vẽ, và nhặt khi con trỏ chạm tới. Luật nằm ở Game.drop() và Game.collect().

const ORB_FALL = 0.55; // giây quả cầu bay từ chỗ quái chết xuống đất, đáp xuống rồi mới nhặt được
const ORB_REACH = 13; // con trỏ cách tâm chừng này điểm ảnh bàn cờ là nhặt
const ORB_COLORS = {
  gold: ['#ffb52e', '#ffe27a'],
  hero: ['#3f8cff', '#a8dcff'],
  item: ['#a63cf0', '#eab4ff'],
  dup: ['#1fae8f', '#a8ffe6'],
}; // [màu, sáng]

let pointer = null; // vị trí con trỏ gần nhất, để quả cầu rơi trúng con trỏ cũng nhặt được
let refusedOrb = null; // quả cầu vừa báo "hàng chờ đầy", tránh báo lại mỗi khung hình

const orbSpot = ({ x, y }) => [Math.round(px(x)), Math.round(px(y)) + 3];

function trackPointer(e) {
  pointer = { clientX: e.clientX, clientY: e.clientY };
}

// Gọi mỗi khung hình
function collectOrbs() {
  if (!pointer || !game.orbs.length || drag?.on) return;
  const [x, y] = boardPoint(pointer).map(v => v * T);
  const orb = game.orbs.find(o => {
    const [ox, oy] = orbSpot(o);
    return o.age >= ORB_FALL && Math.hypot(ox - x, oy - y) <= ORB_REACH;
  });
  if (!orb) refusedOrb = null;
  else if (!game.collect(orb) && refusedOrb !== orb) {
    refusedOrb = orb;
    refuse('Quả cầu này có tướng mà hàng chờ đã đầy. Hãy bán bớt rồi nhặt');
  }
}

// ---- vẽ
function drawOrb(orb) {
  const [x, y] = orbSpot(orb);
  const [color, light] = ORB_COLORS[orb.t];
  const t = Math.min(1, orb.age / ORB_FALL);
  if (t < 1) {
    // bay vòng cung từ chỗ quái chết
    const fromX = px(orb.fromX);
    const fromY = px(orb.fromY);
    const cx = Math.round(fromX + (x - fromX) * t);
    const cy = Math.round(fromY + (y - fromY) * t - Math.sin(t * Math.PI) * 30);
    rect(light, cx, cy + 4, 2, 2);
    return drawBall(cx, cy, color, light);
  }
  const since = orb.age - ORB_FALL;
  const bounce = Math.round(Math.abs(Math.sin(since * 9)) * 7 * Math.max(0, 1 - since * 1.6));
  const float = calm.matches ? 0 : Math.round(Math.sin(clock * 3 + orb.x * 5) * 1.4);
  ctx.globalAlpha = 0.28 + 0.12 * Math.sin(clock * 4 + orb.x);
  rect(light, x - 4, y - 46, 9, 46); // cột sáng cho dễ thấy
  rect('#fff', x - 1, y - 40, 3, 40);
  ctx.globalAlpha = 1;
  rect('#0005', x - 6, y + 6, 13, 3);
  drawBall(x, y - bounce - 2 + float, color, light);
  if (Math.random() < 0.08) spark(x, y - 4, 1, [light, '#fff'], 14, 0.7, 16);
}

function drawBall(x, y, color, light) {
  const disc = (r, c) => {
    for (let i = -r; i <= r; i++) {
      const w = Math.round(Math.sqrt((r + 0.4) ** 2 - i * i));
      rect(c, x - w, y + i, w * 2 + 1, 1);
    }
  };
  disc(8, INK);
  disc(7, color);
  rect(light, x - 4, y + 4, 9, 1);
  rect(light, x - 2, y + 5, 5, 1);
  rect(light, x - 4, y - 4, 4, 3);
  rect('#fff', x - 4, y - 4, 2, 2);
}

// Món vừa nhặt bay lên khỏi quả cầu
function drawPrize({ x, y, type, v }, left) {
  const top = Math.round(y - 12 - (1 - left) * 18);
  ctx.globalAlpha = Math.min(1, left * 3);
  if (type === 'hero') ctx.drawImage(SPR[v], x - 12, top - 12);
  else if (type === 'item' || type === 'dup')
    ctx.drawImage(ICO[type === 'dup' ? 'dup' + v : v], x - 7, top - 7);
  else {
    ctx.drawImage(GIFT_IMG[type], x - 13, top - 6);
    digits('+' + v, x + 6, top - 3, '#ffcf5a');
  }
  ctx.globalAlpha = 1;
}
