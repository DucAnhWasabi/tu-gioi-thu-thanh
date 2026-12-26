![Tứ Giới Thủ Thành](docs/banner.png)

# Tứ Giới Thủ Thành

Game pixel chạy trên trình duyệt, lai giữa auto battler và thủ thành. Người chơi mua tướng, ghép ba tướng giống nhau để lên sao, xếp đội hình quanh đường đi và giữ thành trước 24 vòng quái.

*A browser-based pixel game that blends auto battler and tower defense. Plain HTML, CSS and JavaScript, no libraries, no build step.*

**[Chơi ngay / Play](https://ducanhwasabi.github.io/tu-gioi-thu-thanh/)**

![Một trận đánh ở vòng 4-2](docs/gameplay.gif)

## Từ hình đến code

Mỗi nhân vật là một tệp ảnh PNG có tên trùng với id trong dữ liệu. Thêm một tướng là thêm một ảnh, một mục dữ liệu và một đoạn kỹ năng.

![Bốn kỹ năng trong game](docs/skills.gif)

Ví dụ với Thánh Gióng, id `giong`:

| Bước | Ở đâu | Nội dung |
| --- | --- | --- |
| 1. Hình | [`assets/heroes/giong.png`](assets/heroes/giong.png) | <img src="docs/giong-x6.png" width="144" alt="Thánh Gióng"> |
| 2. Chỉ số | [`js/data.js`](js/data.js) | `giong: { name: 'Thánh Gióng', cost: 5, dmg: 125, cd: 1.05, range: 1.9, mana: 5, … }` |
| 3. Kỹ năng | [`js/sim.js`](js/sim.js), hàm `cast()` | Tìm quái trong tầm, gây 260% sát thương phép và phát sự kiện `fire` |
| 4. Hiệu ứng | [`js/ui.js`](js/ui.js), hàm `events()` | Nhận sự kiện `fire`, bắn ra vòng lửa trên Canvas |

Bước 3 trong code:

```js
if (u.k === 'giong') {
  fx({ t: 'fire', r: s.range + .5 });
  for (const g of this.near(x, y, s.range + .5)) this.hurt(g, d*2.6, 'magic', u, 1);
}
```

**[Xem bảng tra cứu cả 40 tướng và 22 quái](docs/nhan-vat.md)**: mỗi dòng có hình, chỉ số và link tới đúng dòng code của kỹ năng.

## Có gì trong game

- 40 tướng, 17 hệ, 22 loại quái, trong đó có 6 trùm
- 9 bối cảnh và 9 kiểu đường đi, đổi ngẫu nhiên mỗi giai đoạn
- Vàng lợi tức, vàng theo chuỗi, vòng đi chợ, Kỳ ngộ đầu ván
- 50 Lõi nâng cấp, trong đó 15 lõi đổi hẳn kỹ năng của một tướng
- Trang bị ghép từ hai mảnh, có gợi ý món hợp cho từng tướng
- Ba loại sát thương, chọn mục tiêu cho từng tướng, bảng thống kê trong trận
- Ba mức khó, chế độ vô tận và lưu ván trên trình duyệt

| Chuẩn bị đội hình | Trong trận |
| --- | --- |
| ![Màn chuẩn bị](docs/screenshot-prep.png) | ![Trong trận ở miệng núi lửa](docs/screenshot-lava.png) |

### Tướng

![40 tướng chia theo giá](docs/heroes.png)

### Quái

![Các loại quái và trùm](docs/monsters.png)

### Bối cảnh

![9 bối cảnh](docs/worlds.png)

## Kỹ thuật

- HTML, CSS và JavaScript thuần, vẽ bàn cờ bằng Canvas 2D, không dùng thư viện.
- Luật chơi (`js/sim.js`) tách khỏi phần hiển thị (`js/ui.js`) và chỉ báo ra sự kiện, nên chạy được trong Node.js mà không cần trình duyệt.
- Nhờ vậy có bot tự chơi nhiều ván liền để đo độ khó.
- Tướng, quái và thành là tệp PNG. Bản đồ, biểu tượng và khung giao diện được vẽ bằng code lúc chạy, đổi màu theo bối cảnh.
- Công cụ `tools/build-docs.js` báo lỗi khi có tướng, quái thiếu hình hoặc hình thừa.

| Đường dẫn | Nội dung |
| --- | --- |
| `assets/` | Ảnh tướng, quái, thành |
| `js/data.js` | Tướng, quái, hệ, trang bị, lõi, kỳ ngộ, các vòng và độ khó |
| `js/sim.js` | Luật chơi, không phụ thuộc giao diện |
| `js/sprites.js` | Nạp ảnh nhân vật, tạo bản lật và bản nháy trắng |
| `js/pixel.js`, `js/art.js` | Bộ cọ pixel, bản đồ, biểu tượng, khung giao diện |
| `js/ui.js` | Hiển thị, điều khiển, hiệu ứng, âm thanh, lưu ván |
| `tools/` | Bản vẽ gốc của nhân vật, xuất PNG và tạo bảng tra cứu |
| `test/` | Bot chơi thử để cân bằng |

## Chạy trên máy

Mở `index.html` bằng trình duyệt, không cần cài đặt. Có mạng thì trang tải phông chữ từ Google Fonts, không có mạng thì dùng phông của máy.

Thử cân bằng (cần Node.js):

```
node test/bot.js 12 thuong    # số ván, mức khó: thuong, kho, acmong
node test/endless.js          # thử chế độ vô tận
```

Sửa hình hoặc thêm nhân vật:

```
node tools/export-sprites.js giong   # vẽ lại một hình từ tools/sprite-source.js
node tools/build-docs.js             # kiểm tra đủ hình và tạo lại docs/nhan-vat.md
```

Có thể sửa thẳng tệp PNG bằng Aseprite hay công cụ khác, game dùng ngay ảnh đó.

## Cách làm

Ý tưởng, yêu cầu luật chơi, chơi thử và phản hồi độ khó: [DucAnhWasabi](https://github.com/DucAnhWasabi). Code và hình pixel được tạo cùng Claude (AI) qua nhiều vòng chơi thử và chỉnh sửa.
