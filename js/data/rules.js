// Luật chung: mức khó, kinh tế, tỉ lệ cửa hàng.

// Mức khó: hp là hệ số máu, atk là sức đánh của quái, elite là cứ mấy quái có một con tinh nhuệ.
const MODES = {
  thuong: { name: 'Thường', hp: 1.34, atk: 1.42, elite: 7 },
  kho: { name: 'Khó', hp: 1.57, atk: 1.52, elite: 5 },
  acmong: { name: 'Ác mộng', hp: 2.1, atk: 1.85, elite: 4 },
};

const RULES = {
  hp: 20,
  gold: 8,
  lvl: 2,
  income: 5,
  interestMax: 5,
  reroll: 2,
  xpCost: 4,
  xpGain: 4,
  bench: 9,
  items: 3,
  tools: 3,
  gem: 0.1, // tỉ lệ một mảnh ở vòng thưởng hoặc phiên chợ là ngọc đỏ hay ngọc đen
  copyCost: [0, 3, 5], // máy sao chép nhỏ và lớn: giá tướng cao nhất chép được
  bossGold: 4,
  block: [0, 0, 1, 2],
  xpNeed: { 2: 2, 3: 6, 4: 10, 5: 20, 6: 34, 7: 48, 8: 66, 9: 80 },
  maxLvl: 10,
  pool: [0, 18, 16, 14, 12, 10], // bể tướng: số bản của mỗi tướng theo giá 1 đến 5 vàng
  farm: { hp: 0.72, spd: 0.8 }, // quái ở vòng thưởng: hệ số máu và tốc độ
  lootTime: 15, // hết quái ở vòng thưởng, chờ ngần này giây rồi tự nhặt các quả cầu còn lại
};

// Bảng tỉ lệ ra tướng 1 đến 5 vàng theo cấp. Hàng 9 cộng được 95, hàng 10 được 84, nên dùng làm trọng số rồi chia cho tổng hàng.
const ODDS = {
  2: [100, 0, 0, 0, 0],
  3: [75, 25, 0, 0, 0],
  4: [55, 30, 15, 0, 0],
  5: [45, 33, 20, 2, 0],
  6: [30, 40, 25, 5, 0],
  7: [16, 30, 43, 10, 1],
  8: [15, 20, 32, 30, 3],
  9: [10, 17, 20, 33, 15],
  10: [5, 2, 12, 40, 25],
};

const COST_COLOR = ['', '#a9b0bd', '#5fc46a', '#4aa3e8', '#c06cf0', '#ffc83a'];
const STREAK = [0, 0, 1, 1, 2, 3]; // vàng thưởng theo số vòng liền không mất máu, từ 5 vòng trở lên là 3
