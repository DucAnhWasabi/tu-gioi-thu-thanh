// Trạng thái của giao diện và việc ghi nhớ trên trình duyệt. Trạng thái ván chơi nằm trong `game` (sim/game.js).

let game = null; // ván đang chơi
let playing = false; // false: đang ở màn hình chính
let mode = 'thuong'; // mức khó chọn cho ván mới
let speed = 1;
let paused = false;

let selected = null; // tướng đang chọn
let selectedItem = -1; // ô túi đang chọn: số thứ tự, 'tool' là kìm, -1 là không chọn
let hover = null; // đang xem thông tin: {k: tướng}, {t: hệ} hoặc {p: lõi}
let drag = null; // thao tác kéo hoặc chạm đang diễn ra
let marketPick = -1; // tướng đang chọn ở phiên chợ
let peek = false; // đang tạm đóng bảng chọn lõi để xem đội hình

// ---- localStorage có thể bị chặn (chế độ ẩn danh), khi đó game vẫn chạy nhưng không lưu
const memory = {
  get(key) {
    try {
      return localStorage.getItem('tugioi.' + key);
    } catch {
      return null;
    }
  },
  json(key) {
    try {
      return JSON.parse(this.get(key));
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      if (value === null) localStorage.removeItem('tugioi.' + key);
      else localStorage.setItem('tugioi.' + key, value);
    } catch {}
  },
};

let saved = Game.upgrade(memory.json('save')); // bản lưu gần nhất
const best = memory.json('best') || {}; // kỷ lục vô tận của từng mức khó
let muted = memory.get('mute') === '1';
let statsOpen = memory.get('stat') === '1';

function store(save) {
  saved = save;
  memory.set('save', save && JSON.stringify(save));
}

// Ghi kỷ lục vô tận, trả về true nếu là kỷ lục mới
function record() {
  if (!game.endless || game.wave <= (best[game.mode] || 0)) return false;
  best[game.mode] = game.wave;
  memory.set('best', JSON.stringify(best));
  return true;
}

// Lưu ván sau mỗi thao tác; đang đánh thì không lưu
function keep() {
  if (game.phase !== 'prep' && game.phase !== 'market') return;
  if (record()) game.newBest = true;
  store(game.save());
}
