// In các đường đi ra chữ: node test/maps.js  (# đường, o cảnh vật, C thành)
const { Game, LAYOUTS } = require('./bot.js');
for (const ly in LAYOUTS) {
  const g = new Game();
  g.maps[0] = { th: 'viet', ly, sd: 7 };
  g.setMap();
  const m = Array.from({ length: 7 }, (_, y) =>
    Array.from({ length: 11 }, (_, x) =>
      g.road.has(x + ',' + y)
        ? '#'
        : g.blocks.some(b => b.x == x && b.y == y)
          ? 'o'
          : g.castle[0] == x && (g.castle[1] == y || g.castle[1] - 1 == y)
            ? 'C'
            : '.',
    ).join(''),
  );
  console.log(ly, g.paths.map(p => p.len).join());
  console.log(m.join('\n'));
}
