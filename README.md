![Tứ Giới Thủ Thành](docs/banner.png)

# Tứ Giới Thủ Thành

Game pixel chạy trên trình duyệt, lai giữa auto battler và thủ thành. Người chơi mua tướng, ghép ba tướng giống nhau để lên sao, xếp đội hình quanh đường đi và giữ thành trước 24 vòng quái.

*A browser-based pixel game that blends auto battler and tower defense. Plain HTML, CSS and JavaScript, no libraries, no build step.*

**[Chơi ngay / Play](https://ducanhwasabi.github.io/tu-gioi-thu-thanh/)**

![Một trận đánh ở vòng 4-2](docs/gameplay.gif)

## Từ hình đến code

Mỗi nhân vật là một tệp ảnh PNG có tên trùng với id trong dữ liệu. Thêm một tướng là thêm một ảnh, một mục dữ liệu và một hàm kỹ năng.

![Bốn kỹ năng trong game](docs/skills.gif)

Ví dụ với Thánh Gióng, id `giong`:

| Bước | Ở đâu | Nội dung |
| --- | --- | --- |
| 1. Hình | [`assets/heroes/giong.png`](assets/heroes/giong.png) | <img src="docs/giong-x6.png" width="144" alt="Thánh Gióng"> |
| 2. Chỉ số | [`js/data/heroes.js`](js/data/heroes.js) | `giong: { name: 'Thánh Gióng', cost: 5, dmg: 125, cd: 1.05, range: 1.9, mana: 5, … }` |
| 3. Kỹ năng | [`js/sim/skills.js`](js/sim/skills.js), hàm `giong()` | Đánh mọi quái trong tầm, gây 260% sát thương phép và phát sự kiện `fire` |
| 4. Hiệu ứng | [`js/ui/effects.js`](js/ui/effects.js), hàm `fire()` | Nhận sự kiện `fire`, bắn ra vòng lửa trên Canvas |

Bước 3 trong code, `area(r, 2.6)` nghĩa là đánh mọi quái trong bán kính `r` với 260% sát thương:

```js
// Thánh Gióng: Đòn thường lan nhẹ. Phun lửa gây 260% phép lên mọi quái quanh mình
giong({ stats, fx, area }) {
  fx({ t: 'fire', r: stats.range + 0.5 });
  area(stats.range + 0.5, 2.6);
},
```

**[Xem bảng tra cứu cả 40 tướng và 30 quái](docs/nhan-vat.md)**: mỗi dòng có hình, chỉ số và link tới đúng dòng code của kỹ năng.

## Có gì trong game

- 40 tướng, 17 hệ, 30 loại quái, trong đó có 12 trùm, 6 trùm chỉ gặp ở vô tận
- 9 bối cảnh và 9 kiểu đường đi, đổi ngẫu nhiên mỗi giai đoạn
- Vàng lợi tức, vàng theo chuỗi, vòng đi chợ, Kỳ ngộ đầu ván
- 67 Lõi nâng cấp, trong đó 15 lõi đổi hẳn kỹ năng của một tướng
- Trang bị ghép từ hai mảnh, có gợi ý món hợp cho từng tướng
- Ba loại sát thương, chọn mục tiêu cho từng tướng, bảng thống kê trong trận
- Bể tướng có hạn, quả cầu phần thưởng rơi ra ở vòng thưởng để người chơi nhặt, máy sao chép tướng
- Ba mức khó và lưu ván trên trình duyệt
- Chế độ vô tận: đầu mỗi giai đoạn chọn một trong ba cửa, mỗi cửa có bản đồ, biến dị, trùm và quà riêng

| Chuẩn bị đội hình | Trong trận |
| --- | --- |
| ![Màn chuẩn bị](docs/screenshot-prep.png) | ![Trong trận ở miệng núi lửa](docs/screenshot-lava.png) |

### Tướng

![40 tướng chia theo giá](docs/heroes.png)

### Quái

![Các loại quái và trùm](docs/monsters.png)

![Chọn một trong ba cửa ở chế độ vô tận](docs/screenshot-doors.png)

### Bối cảnh

![9 bối cảnh](docs/worlds.png)

## Kỹ thuật

- HTML, CSS và JavaScript thuần, vẽ bàn cờ bằng Canvas 2D, không dùng thư viện.
- Luật chơi (`js/sim/`) tách khỏi phần hiển thị (`js/ui/`) và chỉ báo ra sự kiện, nên chạy được trong Node.js mà không cần trình duyệt.
- Mỗi kỹ năng là một hàm riêng có tên trùng id tướng. Luật chơi chia thành bốn lớp nối nhau: `World` (bản đồ, vòng), `Team` (đội hình), `Battle` (trận đánh), `Game` (cả ván).
- Trận đấu chạy theo bước cố định 1/60 giây, nên kết quả không phụ thuộc máy nhanh hay chậm.
- Nhờ luật tách riêng nên có bot tự chơi nhiều ván liền để đo độ khó.
- Tướng, quái, thành và các mảng bản đồ (`assets/maps/`) là tệp PNG; `js/art/maps.js` ghép mảng thành bản đồ theo đường đi của từng màn. Biểu tượng và khung giao diện được vẽ bằng code lúc chạy, đổi màu theo bối cảnh.
- Công cụ `tools/build-docs.js` báo lỗi khi có tướng, quái thiếu hình hoặc hình thừa.

| Đường dẫn | Nội dung |
| --- | --- |
| `assets/` | Ảnh tướng, quái, thành |
| `js/data/` | Số liệu: tướng, quái, hệ, trang bị, lõi, kỳ ngộ, các vòng và độ khó |
| `js/sim/` | Luật chơi, không phụ thuộc giao diện; kỹ năng nằm ở `skills.js` |
| `js/art/` | Nạp ảnh nhân vật, bộ cọ pixel, bản đồ, biểu tượng, khung giao diện |
| `js/ui/` | Bảng điều khiển, vẽ bàn cờ, hiệu ứng, âm thanh, thao tác người chơi, lưu ván |
| `js/main.js` | Khởi động, màn hình chính và vòng lặp game |
| `css/style.css` | Bố cục và kiểu dáng |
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
