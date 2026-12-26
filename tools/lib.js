// Nạp các tệp js/ của game vào Node, để công cụ và bài thử dùng đúng dữ liệu và luật của game.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8');

// Các thẻ <script> trong index.html là danh sách tệp duy nhất; lọc theo thư mục con của js/
const scripts = folder =>
  [...read('index.html').matchAll(/<script src="([^"]+)"/g)]
    .map(m => m[1])
    .filter(file => file.startsWith(`js/${folder}/`));

// Chạy các tệp chung một phạm vi như trên trình duyệt rồi lấy ra những tên cần dùng
const load = (files, names, globals = {}) =>
  vm.runInNewContext(`${files.map(read).join('\n')}\n;({ ${names.join(', ')} })`, globals);

const DATA = scripts('data');
const RULES_CODE = [...DATA, ...scripts('sim')];

module.exports = { ROOT, DATA, RULES_CODE, read, load };
