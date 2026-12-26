// Trang bị: mảnh, món ghép, ấn hệ và món đề xuất cho từng tướng.

// Mảnh trang bị: k kiếm, c cung, g gậy, a giáp, d đai, b bình, n găng tay, m áo choàng, r ngọc đỏ, e ngọc đen. Hai mảnh ghép thành một món, mã là hai chữ theo thứ tự này.
const PARTS = 'kcgadbnmre';

const BASIC = 'kcgadbnm';

const ITEMS = {
  k: { name: 'Lưỡi Kiếm', stat: '+15% sát thương' },
  c: { name: 'Dây Cung', stat: '+15% tốc độ đánh' },
  g: { name: 'Gậy Phép', stat: '+20% sát thương kỹ năng' },
  a: { name: 'Mảnh Giáp', stat: '+30 giáp' },
  n: { name: 'Găng Tay', stat: '+12% chí mạng (gây gấp đôi)' },
  m: { name: 'Áo Choàng', stat: '+30 kháng phép' },
  d: { name: 'Đai Máu', stat: '+20% máu' },
  b: { name: 'Bình Năng Lượng', stat: 'tích năng lượng nhanh hơn 15%' },
  r: { name: 'Ngọc Đỏ', stat: 'ghép với mảnh khác ra ấn của một hệ' },
  e: { name: 'Ngọc Đen', stat: 'ghép với mảnh khác ra ấn của một hệ' },
  re: { name: 'Vương Miện Song Ngọc', fx: 'Chỉ cần nằm trong túi là thêm 1 chỗ đặt tướng, không phải đeo' },
  rr: { name: 'Vương Miện Huyết Ngọc', fx: 'Chỉ cần nằm trong túi là thêm 1 chỗ đặt tướng, không phải đeo' },
  ee: { name: 'Vương Miện Hắc Ngọc', fx: 'Chỉ cần nằm trong túi là thêm 1 chỗ đặt tướng, không phải đeo' },
  kn: { name: 'Lưỡi Hái Máu', fx: 'Chí mạng gây gấp 3 thay vì gấp đôi' },
  km: {
    name: 'Kiếm Hút Máu',
    fx: '12% sát thương gây ra thành máu cho mình, hoặc cho tướng đỡ đòn yếu nhất nếu mình không có máu',
  },
  cn: { name: 'Cung Xuyên Tim', fx: 'Đòn đánh chí mạng nảy sang 2 quái gần đó, mỗi con 60% sát thương' },
  cm: { name: 'Cung Phá Phép', fx: 'Đòn đánh làm quái mất 40% giáp và kháng phép trong 3 giây' },
  gn: { name: 'Găng Ngọc', fx: 'Kỹ năng có 35% gây gấp đôi sát thương, kể cả sát thương chuẩn' },
  gm: { name: 'Gậy Tĩnh Điện', fx: 'Quái trong 2,5 ô mất 50% kháng phép' },
  an: { name: 'Áo Lẩn Tránh', fx: 'Né 25% đòn đánh của quái' },
  am: { name: 'Giáp Tượng Đá', fx: 'Mỗi quái đang bị chặn cho thêm 12 giáp và 12 kháng phép' },
  dn: {
    name: 'Găng Khổng Lồ',
    fx: 'Đòn đánh gây thêm sát thương chuẩn bằng 3% máu hiện tại của quái, trùm 0,6%',
  },
  dm: { name: 'Áo Choàng Sương', fx: 'Quái trong 2 ô đánh chậm hơn 30%' },
  bn: { name: 'Bình Thợ Săn', fx: 'Hạ một quái thì hồi 20% năng lượng' },
  bm: { name: 'Chén Thánh', fx: 'Mình và đồng đội trong 2 ô +20% sát thương kỹ năng' },
  nn: { name: 'Găng Quyền Vương', fx: 'Thêm 30% chí mạng' },
  nm: { name: 'Bàn Tay Ánh Sáng', fx: '+20% sát thương, 8% sát thương gây ra thành máu như Kiếm Hút Máu' },
  mm: { name: 'Vuốt Rồng', fx: 'Hồi 2,5% máu mỗi giây' },
  kk: { name: 'Thần Kiếm', fx: 'Thêm 35% sát thương' },
  kc: { name: 'Nỏ Liên Châu', fx: '25% đánh thêm một lần' },
  kg: { name: 'Kiếm Phép', fx: 'Đòn đánh gây thêm 30% sát thương phép' },
  ka: { name: 'Rìu Phá Giáp', fx: 'Bỏ qua 60% giáp và kháng phép' },
  kd: { name: 'Đao Diệt Khổng Lồ', fx: '+40% sát thương lên trùm và quái tinh nhuệ' },
  kb: { name: 'Gươm Chí Mạng', fx: '25% gây sát thương gấp đôi, tính cả kỹ năng' },
  cc: { name: 'Cung Cuồng Phong', fx: 'Mỗi đòn trong trận +3% tốc độ đánh, tối đa 45%' },
  cg: { name: 'Roi Sấm', fx: 'Cứ 3 đòn phóng sét vào 3 quái, mỗi con 80% sát thương' },
  ca: { name: 'Ống Ngắm Xa', fx: 'Tầm đánh xa thêm 0,8 ô' },
  cd: { name: 'Búa Lan', fx: 'Đòn đánh lan 35% sát thương ra xung quanh' },
  cb: { name: 'Ngọc Thời Gian', fx: 'Mỗi đòn tích gấp rưỡi năng lượng' },
  gg: { name: 'Mũ Đại Pháp Sư', fx: 'Thêm 50% sát thương kỹ năng' },
  ga: { name: 'Gương Nguyền', fx: 'Quái trúng kỹ năng chịu thêm 25% sát thương trong 3 giây' },
  gd: { name: 'Sách Lửa', fx: 'Kỹ năng đốt thêm 40% sát thương trong 3 giây' },
  gb: { name: 'Bình Vô Tận', fx: 'Vào trận đầy năng lượng, tung kỹ năng xong giữ lại một phần tư' },
  aa: { name: 'Áo Gai', fx: 'Phản lại 60% sát thương phải chịu' },
  ad: { name: 'Khiên Thành Trì', fx: 'Chặn thêm 2 quái' },
  ab: { name: 'Trống Hộ Vệ', fx: 'Đồng đội trong 2 ô đánh nhanh hơn 15%' },
  dd: { name: 'Tim Rồng', fx: 'Hồi 4% máu mỗi giây' },
  db: { name: 'Bùa Hồi Sinh', fx: 'Không bị choáng. Tướng đỡ đòn hồi sinh một lần mỗi trận' },
  bb: { name: 'Đồng Hồ Cát', fx: 'Khi tung kỹ năng, đồng đội trong 2,5 ô được 2 lượt năng lượng' },
};

const mix = (x, y) => (PARTS.indexOf(x) <= PARTS.indexOf(y) ? x + y : y + x);

const EMBLEM = {
  r: { k: 'dausi', c: 'xathu', g: 'phapsu', a: 'dodon', d: 'viet', b: 'tuonglai', n: 'cogioi', m: 'thansu' },
  e: { k: 'satthu', c: 'samac', g: 'ulinh', a: 'trung', d: 'thuy', b: 'troluc', n: 'longtoc', m: 'phudong' },
};

const EMB = {}; // mã món -> hệ

for (const q in EMBLEM)
  for (const c in EMBLEM[q]) {
    const t = EMBLEM[q][c];
    EMB[c + q] = t;
    ITEMS[c + q] = { name: 'Ấn ' + TRAITS[t].name, fx: `Người mang được tính thêm hệ ${TRAITS[t].name}` };
  }

ITEMS.ne.fx = 'Người mang được hệ Long tộc: đòn đánh đốt quái, gây thêm 80% sát thương chuẩn trong 3 giây';
ITEMS.me.fx = 'Người mang được hệ Phù Đổng: cứ 4 giây trong trận +6% sát thương, tối đa +60%';
const EMBS = Object.keys(EMB);

// Mã ấn cũ, giữ lại để bản lưu trước còn dùng được
EMB.xt = 'thansu';

EMB.xc = 'cogioi';

for (const k of ['xt', 'xc'])
  ITEMS[k] = {
    name: 'Ấn ' + TRAITS[EMB[k]].name,
    fx: `Người mang được tính thêm hệ ${TRAITS[EMB[k]].name}`,
    rare: 1,
  };

const SLOT = ['re', 'rr', 'ee'];

const REC = Object.fromEntries(
  Object.entries({
    hiepsi: 'ad am dd',
    tuongda: 'aa ad mm',
    cuagiap: 'aa mm am',
    cuongthi: 'ad am dd',
    thachsanh: 'cb km dd',
    kimquy: 'ad dd mm',
    khien: 'dd am dm',
    titan: 'dd mm am',
    nothan: 'cg cc kk',
    tute: 'cb gg cg',
    bongma: 'cg cc kk',
    thomo: 'cc kk cd',
    daotac: 'cg cd kk',
    tesla: 'gn gg gb',
    thaylang: 'cb gb bb',
    thosan: 'cg cc gb',
    bang: 'cb gb gg',
    ech: 'cg cc dn',
    nutuong: 'cc gb cb',
    tienca: 'cb bb gb',
    yta: 'cb gb cc',
    x9: 'gg kk gn',
    cungxuong: 'cg kk dn',
    ninja: 'cb kk gg',
    bastet: 'cd cg cc',
    phuthuy: 'gn gg gb',
    nguphu: 'cd cg kk',
    rongcon: 'dn gn gg',
    kysi: 'gn gg kk',
    kiemsi: 'cb cc gg',
    auco: 'cg dn cb',
    thiensu: 'gb cg dn',
    camap: 'dn kk gn',
    bocap: 'gb cc gg',
    thuytinh: 'cb gb gg',
    tuthan: 'gg cb kk',
    giong: 'gg kk cb',
    hientri: 'gg gn kk',
    ra: 'gg gn kk',
    laclong: 'gb gg cc',
  }).map(([k, v]) => [k, v.split(' ')]),
);
