// Tạo docs/nhan-vat.md: mỗi nhân vật một dòng, nối tệp hình với dữ liệu và code kỹ năng.
//   node tools/build-docs.js
// Báo lỗi nếu có tướng, quái thiếu hình hoặc hình thừa không ai dùng.
const fs = require('fs');
const path = require('path');
const { ROOT, DATA, read, load } = require('./lib');
const { HEROES, FOES, TRAITS, AUGS, DMG } = load(DATA, ['HEROES', 'FOES', 'TRAITS', 'AUGS', 'DMG']);

// Link tới dòng khai báo mục `id` trong tệp, tính từ dòng khớp `from`
const link = (text, file, id, from) => {
  const lines = read(file).split('\n');
  const start = lines.findIndex(l => l.startsWith(from));
  const i = lines.findIndex((l, n) => n > start && new RegExp(`^  ${id}[:(]`).test(l));
  if (start < 0 || i < 0) throw new Error(`Không tìm thấy ${id} sau "${from}" trong ${file}`);
  return `[${text}](../${file}#L${i + 1})`;
};
const num = n => String(n).replace('.', ',');

for (const [dir, table] of [
  ['heroes', HEROES],
  ['monsters', FOES],
]) {
  const files = fs.readdirSync(path.join(ROOT, 'assets', dir)).map(f => f.replace('.png', ''));
  const missing = Object.keys(table).filter(k => !files.includes(k));
  const extra = files.filter(k => !(k in table));
  if (missing.length || extra.length) throw new Error(`assets/${dir}: thiếu [${missing}], thừa [${extra}]`);
}

const SKILLS = 'js/sim/skills.js';

const heroRow = ([id, h]) => {
  const core = AUGS['h_' + id];
  const stats = [
    `${h.dmg} ${DMG[h.type].name}`,
    `${num(h.cd)} giây mỗi đòn`,
    `tầm ${num(h.range)}`,
    h.hp && `${h.hp} máu`,
  ].filter(Boolean);
  const cells = [
    `<img src="../assets/heroes/${id}.png" width="72">`,
    `**${h.name}**<br>\`${id}\``,
    h.tr.map(t => TRAITS[t].name).join(', '),
    link(stats.join(', '), 'js/data/heroes.js', id, 'const HEROES'),
    `${link(h.skill, SKILLS, id, 'const SKILLS')}: ${h.desc}` +
      (core ? `<br>Khi có lõi: ${link(core.skill, SKILLS, id, 'const CORE_SKILLS')}` : ''),
  ];
  return `| ${cells.join(' | ')} |`;
};

const foeRow = ([id, f]) => {
  const stats = `${f.hp} máu, tốc độ ${num(f.spd)}, giáp ${f.armor}, kháng phép ${f.mr}`;
  // cơ chế của Nhờn Chúa nằm trong sim/battle.js
  const skill = !f.boss
    ? ''
    : id === 'nhonchua'
      ? link('kỹ năng trùm', 'js/sim/battle.js', 'splatter', 'class Battle')
      : link('kỹ năng trùm', SKILLS, id, 'const BOSS_SKILLS');
  const cells = [
    `<img src="../assets/monsters/${id}.png" width="72">`,
    `**${f.name}**${f.boss ? ' (trùm)' : ''}<br>\`${id}\``,
    link(stats, 'js/data/foes.js', id, 'const FOES'),
    [f.note, skill].filter(Boolean).join('<br>'),
  ];
  return `| ${cells.join(' | ')} |`;
};

const out = [
  '# Nhân vật: từ hình tới code',
  '',
  'Tên tệp hình trùng với id trong `js/data/heroes.js` và `js/data/foes.js`. Bấm vào chỉ số để mở dữ liệu, bấm vào tên kỹ năng để mở hàm xử lý kỹ năng đó.',
  '',
  '_Trang này do `node tools/build-docs.js` tạo ra, đừng sửa tay._',
  '',
  '## Tướng',
];
for (let cost = 1; cost <= 5; cost++)
  out.push(
    '',
    `### ${cost} vàng`,
    '',
    '| Hình | Tướng | Hệ | Chỉ số | Kỹ năng |',
    '| --- | --- | --- | --- | --- |',
    ...Object.entries(HEROES)
      .filter(([, h]) => h.cost === cost)
      .map(heroRow),
  );
out.push(
  '',
  '## Quái',
  '',
  '| Hình | Quái | Chỉ số | Đặc điểm |',
  '| --- | --- | --- | --- |',
  ...Object.entries(FOES).map(foeRow),
  '',
);
fs.writeFileSync(path.join(ROOT, 'docs/nhan-vat.md'), out.join('\n'));
console.log(`Đã tạo docs/nhan-vat.md: ${Object.keys(HEROES).length} tướng, ${Object.keys(FOES).length} quái`);
