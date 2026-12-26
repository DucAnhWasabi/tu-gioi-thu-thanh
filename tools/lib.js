// Nạp các tệp js/ của game vào Node để công cụ đọc cùng một nguồn dữ liệu với game.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const load = (files, names, globals = {}) =>
  vm.runInNewContext(files.map(read).join('\n') + `\n;({ ${names.join(', ')} })`, globals);
module.exports = { ROOT, read, load };
