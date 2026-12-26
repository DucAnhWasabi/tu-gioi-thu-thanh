# Tứ Giới Thủ Thành

Game web một người chơi, phong cách pixel, lai giữa đấu trường chiến thuật (auto battler) và thủ thành.

## Chơi

Mở `index.html` bằng trình duyệt. Không cần cài đặt hay build. Có mạng thì trang tải phông chữ từ Google Fonts, không có mạng vẫn chơi được bằng phông của máy.

Ván đang chơi và kỷ lục lưu trong trình duyệt (localStorage).

## Cấu trúc

| Tệp | Nội dung |
| --- | --- |
| `index.html` | Khung trang và CSS |
| `js/data.js` | Tướng, quái, hệ, trang bị, lõi, kỳ ngộ, các vòng và độ khó |
| `js/sim.js` | Luật chơi, không phụ thuộc giao diện |
| `js/art.js` | Toàn bộ hình pixel, vẽ bằng code |
| `js/ui.js` | Giao diện, âm thanh, lưu ván |
| `test/` | Bot chơi thử để cân bằng |

## Cân bằng

Cần Node.js.

```
node test/bot.js 12 thuong    # số ván, mức khó: thuong, kho, acmong
node test/endless.js          # thử chế độ vô tận
```
