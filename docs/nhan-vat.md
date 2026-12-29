# Nhân vật: từ hình tới code

Tên tệp hình trùng với id trong `js/data/heroes.js` và `js/data/foes.js`. Bấm vào chỉ số để mở dữ liệu, bấm vào tên kỹ năng để mở hàm xử lý kỹ năng đó.

_Trang này do `node tools/build-docs.js` tạo ra, đừng sửa tay._

## Tướng

### 1 vàng

| Hình | Tướng | Hệ | Chỉ số | Kỹ năng |
| --- | --- | --- | --- | --- |
| <img src="../assets/heroes/nothan.png" width="72"> | **Nỏ Thần**<br>`nothan` | Việt, Xạ thủ, Cơ giới | [12 vật lý, 0,75 giây mỗi đòn, tầm 2,8](../js/data/heroes.js#L7) | [Mưa tên](../js/sim/skills.js#L23): Bắn cùng lúc 5 quái gần thành nhất, mỗi mũi 200% sát thương.<br>Khi có lõi: [Mười mũi liên hoàn](../js/sim/skills.js#L393) |
| <img src="../assets/heroes/hiepsi.png" width="72"> | **Hiệp Sĩ**<br>`hiepsi` | Trung cổ, Đỡ đòn, Đấu sĩ | [14 vật lý, 1 giây mỗi đòn, tầm 1,3, 420 máu](../js/data/heroes.js#L20) | [Dộng khiên](../js/sim/skills.js#L29): Gây 180% và làm choáng 1,2 giây mọi quái trong tầm.<br>Khi có lõi: [Thề bảo hộ](../js/sim/skills.js#L386) |
| <img src="../assets/heroes/tute.png" width="72"> | **Nữ Tư Tế**<br>`tute` | Sa mạc, Pháp sư, Thần sứ | [15 phép, 1,1 giây mỗi đòn, tầm 2,4](../js/data/heroes.js#L35) | [Lửa mặt trời](../js/sim/skills.js#L38): Gọi nắng xuống mục tiêu, gây 210% sát thương trong một vùng. |
| <img src="../assets/heroes/tuongda.png" width="72"> | **Nhân Sư Đá**<br>`tuongda` | Sa mạc, Đỡ đòn, Thần sứ | [10 vật lý, 1,2 giây mỗi đòn, tầm 1,3, 520 máu](../js/data/heroes.js#L48) | [Hóa đá](../js/sim/skills.js#L85): Giảm 75% sát thương phải chịu trong 3 giây. |
| <img src="../assets/heroes/cuagiap.png" width="72"> | **Cua Giáp Sắt**<br>`cuagiap` | Thủy tộc, Đỡ đòn | [13 vật lý, 1,1 giây mỗi đòn, tầm 1,3, 470 máu](../js/data/heroes.js#L63) | [Kẹp càng](../js/sim/skills.js#L119): Kẹp mục tiêu, gây 260% sát thương và làm choáng 1,5 giây.<br>Khi có lõi: [Thu mình](../js/sim/skills.js#L429) |
| <img src="../assets/heroes/bongma.png" width="72"> | **Bóng Ma Nhỏ**<br>`bongma` | U linh, Pháp sư | [14 phép, 1 giây mỗi đòn, tầm 2,6](../js/data/heroes.js#L78) | [Hú hồn](../js/sim/skills.js#L126): Gây 190% sát thương lên 3 quái gần thành nhất trong tầm.<br>Khi có lõi: [Dọa vỡ mật](../js/sim/skills.js#L408) |
| <img src="../assets/heroes/daotac.png" width="72"> | **Đạo Tặc**<br>`daotac` | Trung cổ, Sát thủ | [16 vật lý, 0,8 giây mỗi đòn, tầm 1,7](../js/data/heroes.js#L91) | [Đâm lén](../js/sim/skills.js#L135): Đâm quái ít máu nhất trong tầm, gây 300% sát thương chuẩn. Hạ được thì cướp 1 vàng, tối đa 2 mỗi trận.<br>Khi có lõi: [Khoắng túi](../js/sim/skills.js#L418) |
| <img src="../assets/heroes/thomo.png" width="72"> | **Thợ Mỏ Lùn**<br>`thomo` | Trung cổ, Cơ giới | [14 vật lý, 1 giây mỗi đòn, tầm 2,3](../js/data/heroes.js#L104) | [Ném thuốc nổ](../js/sim/skills.js#L276): Gây 190% sát thương vật lý trong 1,2 ô quanh mục tiêu. |
| <img src="../assets/heroes/thaylang.png" width="72"> | **Thầy Lang**<br>`thaylang` | Việt, Trợ lực | [12 phép, 1 giây mỗi đòn, tầm 2,5](../js/data/heroes.js#L118) | [Bát thuốc nam](../js/sim/skills.js#L282): Hồi 16% máu cho tướng đỡ đòn yếu nhất và gây 150% sát thương phép lên mục tiêu. |

### 2 vàng

| Hình | Tướng | Hệ | Chỉ số | Kỹ năng |
| --- | --- | --- | --- | --- |
| <img src="../assets/heroes/bang.png" width="72"> | **Phù Thủy Băng**<br>`bang` | Trung cổ, Pháp sư | [20 phép, 1,2 giây mỗi đòn, tầm 2,5](../js/data/heroes.js#L133) | [Bão tuyết](../js/sim/skills.js#L44): Đòn thường làm chậm. Kỹ năng gây 180% và làm chậm một nửa mọi quái trong tầm. |
| <img src="../assets/heroes/thosan.png" width="72"> | **Thợ Săn Cát**<br>`thosan` | Sa mạc, Xạ thủ | [25 vật lý, 0,85 giây mỗi đòn, tầm 2,8](../js/data/heroes.js#L146) | [Tên bọ cạp](../js/sim/skills.js#L54): Độc gây 450% sát thương chuẩn trong 3 giây, mục tiêu chịu thêm 25% sát thương. Mạnh khi đánh trùm. |
| <img src="../assets/heroes/tesla.png" width="72"> | **Kỹ Sư Tesla**<br>`tesla` | Viễn tưởng, Pháp sư, Cơ giới | [20 phép, 1 giây mỗi đòn, tầm 2,5](../js/data/heroes.js#L159) | [Sét chuỗi](../js/sim/skills.js#L68): Tia sét nhảy qua tối đa 6 quái, mỗi con chịu 190% sát thương.<br>Khi có lõi: [Bão từ](../js/sim/skills.js#L436) |
| <img src="../assets/heroes/nutuong.png" width="72"> | **Nữ Tướng Mê Linh**<br>`nutuong` | Việt, Đấu sĩ | [31 vật lý, 1 giây mỗi đòn, tầm 1,8](../js/data/heroes.js#L172) | [Trống trận](../js/sim/skills.js#L106): Gây 200% lên quái trong tầm. Đồng đội trong 2,5 ô đánh nhanh hơn 35% trong 4 giây.<br>Khi có lõi: [Song kiếm](../js/sim/skills.js#L447) |
| <img src="../assets/heroes/tienca.png" width="72"> | **Nàng Tiên Cá**<br>`tienca` | Thủy tộc, Trợ lực | [19 phép, 1 giây mỗi đòn, tầm 2,6](../js/data/heroes.js#L185) | [Khúc hát biển](../js/sim/skills.js#L149): Đồng đội trong 2,5 ô được 2 lượt năng lượng, tướng đỡ đòn hồi 12% máu. |
| <img src="../assets/heroes/cuongthi.png" width="72"> | **Cương Thi**<br>`cuongthi` | U linh, Đỡ đòn | [22 vật lý, 1,2 giây mỗi đòn, tầm 1,4, 700 máu](../js/data/heroes.js#L198) | [Hút sinh khí](../js/sim/skills.js#L160): Gây 200% lên mọi quái trong tầm và hồi 25% máu.<br>Khi có lõi: [Lây nhiễm](../js/sim/skills.js#L458) |
| <img src="../assets/heroes/ech.png" width="72"> | **Ếch Phi Tiêu**<br>`ech` | Thủy tộc, Sát thủ | [23 vật lý, 0,8 giây mỗi đòn, tầm 2,4](../js/data/heroes.js#L213) | [Lưỡi tẩm độc](../js/sim/skills.js#L292): Gây 320% sát thương chuẩn lên quái nhiều máu nhất trong tầm. |
| <img src="../assets/heroes/yta.png" width="72"> | **Y Tá Nano**<br>`yta` | Viễn tưởng, Trợ lực | [17 phép, 1 giây mỗi đòn, tầm 2,5](../js/data/heroes.js#L227) | [Bầy nano](../js/sim/skills.js#L299): Tướng đỡ đòn trong 3 ô hồi 14% máu và được khiên 8% máu. |
| <img src="../assets/heroes/cungxuong.png" width="72"> | **Cung Thủ Xương**<br>`cungxuong` | U linh, Xạ thủ | [24 vật lý, 0,9 giây mỗi đòn, tầm 3](../js/data/heroes.js#L241) | [Loạt tên xương](../js/sim/skills.js#L310): Bắn 3 quái gần thành nhất, mỗi mũi 210% sát thương vật lý. |

### 3 vàng

| Hình | Tướng | Hệ | Chỉ số | Kỹ năng |
| --- | --- | --- | --- | --- |
| <img src="../assets/heroes/thachsanh.png" width="72"> | **Thạch Sanh**<br>`thachsanh` | Việt, Đỡ đòn, Đấu sĩ | [34 vật lý, 1,1 giây mỗi đòn, tầm 1,4, 900 máu](../js/data/heroes.js#L256) | [Rìu thần](../js/sim/skills.js#L91): Chém mọi quái trong tầm 240% sát thương và hồi 20% máu.<br>Khi có lõi: [Tên vàng](../js/sim/skills.js#L472) |
| <img src="../assets/heroes/x9.png" width="72"> | **Xạ Thủ X-9**<br>`x9` | Viễn tưởng, Xạ thủ | [78 vật lý, 1,6 giây mỗi đòn, tầm 4,5](../js/data/heroes.js#L271) | [Tia xuyên phá](../js/sim/skills.js#L376): Bỏ qua nửa giáp. Kỹ năng bắn tia xuyên cả bản đồ, gây 280%.<br>Khi có lõi: [Đạn nổ](../js/sim/skills.js#L465) |
| <img src="../assets/heroes/ninja.png" width="72"> | **Ninja Neon**<br>`ninja` | Viễn tưởng, Sát thủ | [30 vật lý, 0,6 giây mỗi đòn, tầm 1,8](../js/data/heroes.js#L284) | [Phi tiêu quang tử](../js/sim/skills.js#L167): Phóng phi tiêu vào 6 quái trong 3,2 ô, mỗi con chịu 160% sát thương chuẩn.<br>Khi có lõi: [Ám sát](../js/sim/skills.js#L480) |
| <img src="../assets/heroes/nguphu.png" width="72"> | **Ngư Phủ Săn Mập**<br>`nguphu` | Thủy tộc, Xạ thủ | [46 vật lý, 1,05 giây mỗi đòn, tầm 3](../js/data/heroes.js#L297) | [Lao móc](../js/sim/skills.js#L173): Gây 380% sát thương và kéo mục tiêu lùi lại 1,5 ô (trùm lùi ít hơn). |
| <img src="../assets/heroes/phuthuy.png" width="72"> | **Phù Thủy Bóng Tối**<br>`phuthuy` | U linh, Pháp sư, Trợ lực | [34 phép, 1,1 giây mỗi đòn, tầm 2,7](../js/data/heroes.js#L310) | [Lời nguyền](../js/sim/skills.js#L190): Gây 220% quanh mục tiêu, quái dính nguyền chịu thêm 25% sát thương trong 4 giây. |
| <img src="../assets/heroes/bastet.png" width="72"> | **Thần Mèo Bastet**<br>`bastet` | Sa mạc, Sát thủ, Thần sứ | [36 vật lý, 0,7 giây mỗi đòn, tầm 1,8](../js/data/heroes.js#L323) | [Vuốt thần](../js/sim/skills.js#L316): Cào mục tiêu 3 nhát, mỗi nhát 130% sát thương chuẩn. |
| <img src="../assets/heroes/kimquy.png" width="72"> | **Thần Kim Quy**<br>`kimquy` | Việt, Thủy tộc, Đỡ đòn | [26 vật lý, 1,2 giây mỗi đòn, tầm 1,4, 1050 máu](../js/data/heroes.js#L337) | [Mai thần](../js/sim/skills.js#L324): Hồi 18% máu cho mình, tạo khiên bằng 12% máu tối đa của mình cho mọi tướng đỡ đòn. |
| <img src="../assets/heroes/kiemsi.png" width="72"> | **Kiếm Sĩ Laser**<br>`kiemsi` | Viễn tưởng, Đấu sĩ, Cơ giới | [42 vật lý, 1 giây mỗi đòn, tầm 1,8](../js/data/heroes.js#L353) | [Vòng kiếm quang](../js/sim/skills.js#L334): Chém mọi quái trong tầm, gây 220% sát thương chuẩn. |

### 4 vàng

| Hình | Tướng | Hệ | Chỉ số | Kỹ năng |
| --- | --- | --- | --- | --- |
| <img src="../assets/heroes/khien.png" width="72"> | **Robot Khiên T-1**<br>`khien` | Viễn tưởng, Đỡ đòn, Cơ giới | [38 phép, 1,2 giây mỗi đòn, tầm 1,4, 1400 máu](../js/data/heroes.js#L368) | [Lá chắn từ trường](../js/sim/skills.js#L98): Tạo khiên bằng 25% máu tối đa của mình cho mọi tướng đỡ đòn trên bàn.<br>Khi có lõi: [Đại pháo](../js/sim/skills.js#L502) |
| <img src="../assets/heroes/rongcon.png" width="72"> | **Rồng Con**<br>`rongcon` | Long tộc | [64 phép, 1 giây mỗi đòn, tầm 2,6](../js/data/heroes.js#L383) | [Hơi thở rồng](../js/sim/skills.js#L113): Gây 260% sát thương phép trong một vùng rộng quanh mục tiêu.<br>Khi có lõi: [Lửa trời](../js/sim/skills.js#L492) |
| <img src="../assets/heroes/kysi.png" width="72"> | **Kỵ Sĩ Không Đầu**<br>`kysi` | U linh, Trung cổ, Đấu sĩ | [70 vật lý, 1 giây mỗi đòn, tầm 1,9](../js/data/heroes.js#L396) | [Phi nước đại](../js/sim/skills.js#L204): Lướt chém mọi quái trong 2,7 ô, gây 300% sát thương. |
| <img src="../assets/heroes/bocap.png" width="72"> | **Nữ Hoàng Bọ Cạp**<br>`bocap` | Sa mạc, Sát thủ | [58 vật lý, 0,8 giây mỗi đòn, tầm 2](../js/data/heroes.js#L409) | [Nọc chúa](../js/sim/skills.js#L210): Tiêm độc mục tiêu và 2 quái gần đó, gây 700% sát thương chuẩn trong 3 giây và khiến chúng chịu thêm 25% sát thương.<br>Khi có lõi: [Mưa nọc](../js/sim/skills.js#L509) |
| <img src="../assets/heroes/auco.png" width="72"> | **Âu Cơ**<br>`auco` | Việt, Trợ lực, Thần sứ | [50 phép, 1,1 giây mỗi đòn, tầm 2,8](../js/data/heroes.js#L422) | [Trăm trứng](../js/sim/skills.js#L222): Gây 220% lên 5 quái, tướng đỡ đòn được khiên 20% máu, đồng đội trong 3 ô được 1 lượt năng lượng. |
| <img src="../assets/heroes/thiensu.png" width="72"> | **Thiên Sứ Thánh Quang**<br>`thiensu` | Trung cổ, Thần sứ, Trợ lực | [52 phép, 1,1 giây mỗi đòn, tầm 2,8](../js/data/heroes.js#L435) | [Phước lành](../js/sim/skills.js#L340): Gây 220% sát thương phép trong 1,4 ô quanh mục tiêu, mọi tướng đỡ đòn hồi 20% máu. |
| <img src="../assets/heroes/camap.png" width="72"> | **Võ Sĩ Cá Mập**<br>`camap` | Thủy tộc, Đấu sĩ, Sát thủ | [74 vật lý, 1 giây mỗi đòn, tầm 1,8](../js/data/heroes.js#L449) | [Cú đớp](../js/sim/skills.js#L350): Gây 480% sát thương vật lý lên mục tiêu. Hạ được thì hoàn nửa năng lượng. |

### 5 vàng

| Hình | Tướng | Hệ | Chỉ số | Kỹ năng |
| --- | --- | --- | --- | --- |
| <img src="../assets/heroes/giong.png" width="72"> | **Thánh Gióng**<br>`giong` | Phù Đổng | [125 vật lý, 1,05 giây mỗi đòn, tầm 1,9](../js/data/heroes.js#L464) | [Ngựa sắt phun lửa](../js/sim/skills.js#L270): Đòn thường lan nhẹ. Phun lửa gây 260% phép lên mọi quái quanh mình.<br>Khi có lõi: [Quật roi sắt](../js/sim/skills.js#L518) |
| <img src="../assets/heroes/thuytinh.png" width="72"> | **Thủy Tinh**<br>`thuytinh` | Thủy tộc, Pháp sư | [80 phép, 1,1 giây mỗi đòn, tầm 3](../js/data/heroes.js#L477) | [Dâng nước](../js/sim/skills.js#L235): Gây 200% lên mọi quái trên bản đồ, đẩy lùi nửa ô và làm chậm 40% trong 2 giây. |
| <img src="../assets/heroes/tuthan.png" width="72"> | **Tử Thần**<br>`tuthan` | U linh, Sát thủ | [115 phép, 1 giây mỗi đòn, tầm 2,2](../js/data/heroes.js#L490) | [Gặt hồn](../js/sim/skills.js#L247): Gây 240% sát thương chuẩn lên mọi quái trong tầm. Quái thường còn dưới 15% máu bị gặt luôn. |
| <img src="../assets/heroes/ra.png" width="72"> | **Thần Ra**<br>`ra` | Nhật thần | [95 phép, 1 giây mỗi đòn, tầm 3,2](../js/data/heroes.js#L503) | [Ba mặt trời](../js/sim/skills.js#L256): Giáng ba cột nắng xuống ba quái gần thành nhất, mỗi cột gây 260% trong một vùng. |
| <img src="../assets/heroes/titan.png" width="72"> | **Titan Omega**<br>`titan` | Viễn tưởng, Đỡ đòn, Cơ giới | [85 vật lý, 1,3 giây mỗi đòn, tầm 1,6, 2600 máu](../js/data/heroes.js#L516) | [Nắm đấm sao băng](../js/sim/skills.js#L264): Gây 300% và làm choáng 1,5 giây mọi quái trong tầm. |
| <img src="../assets/heroes/laclong.png" width="72"> | **Lạc Long Quân**<br>`laclong` | Việt, Thủy tộc, Thần sứ | [110 vật lý, 1,05 giây mỗi đòn, tầm 2,4](../js/data/heroes.js#L531) | [Rồng nước](../js/sim/skills.js#L369): Phóng rồng nước xuyên cả bản đồ, gây 240% sát thương chuẩn. |
| <img src="../assets/heroes/hientri.png" width="72"> | **Đại Hiền Triết**<br>`hientri` | Trung cổ, Pháp sư, Trợ lực | [82 phép, 1,1 giây mỗi đòn, tầm 3](../js/data/heroes.js#L545) | [Thiên thạch](../js/sim/skills.js#L357): Thả thiên thạch vào chỗ đông quái nhất, gây 340% sát thương phép trong 1,7 ô và làm choáng 1 giây. |

## Quái

| Hình | Quái | Chỉ số | Đặc điểm |
| --- | --- | --- | --- |
| <img src="../assets/monsters/tom.png" width="72"> | **Tôm Binh**<br>`tom` | [62 máu, tốc độ 0,95, giáp 10, kháng phép 0](../js/data/foes.js#L5) |  |
| <img src="../assets/monsters/matroi.png" width="72"> | **Ma Trơi**<br>`matroi` | [44 máu, tốc độ 1,65, giáp 0, kháng phép 30](../js/data/foes.js#L6) | bay nhanh qua đầu tướng đỡ đòn |
| <img src="../assets/monsters/ruong.png" width="72"> | **Rương Quái**<br>`ruong` | [260 máu, tốc độ 1,05, giáp 25, kháng phép 10](../js/data/foes.js#L18) | giữ nhiều tài nguyên |
| <img src="../assets/monsters/hotinh.png" width="72"> | **Hồ Tinh Chín Đuôi** (trùm)<br>`hotinh` | [560 máu, tốc độ 0,62, giáp 15, kháng phép 20](../js/data/foes.js#L29) | thỉnh thoảng lao vút đi<br>[kỹ năng trùm](../js/sim/skills.js#L528) |
| <img src="../assets/monsters/goblin.png" width="72"> | **Goblin**<br>`goblin` | [115 máu, tốc độ 1,2, giáp 10, kháng phép 0](../js/data/foes.js#L41) |  |
| <img src="../assets/monsters/giap.png" width="72"> | **Giáp Rỗng**<br>`giap` | [210 máu, tốc độ 0,7, giáp 110, kháng phép 0](../js/data/foes.js#L42) | giáp dày, nên dùng phép |
| <img src="../assets/monsters/rong.png" width="72"> | **Rồng Đỏ** (trùm)<br>`rong` | [1600 máu, tốc độ 0,5, giáp 40, kháng phép 30](../js/data/foes.js#L53) | phun lửa làm choáng tướng<br>[kỹ năng trùm](../js/sim/skills.js#L542) |
| <img src="../assets/monsters/bohung.png" width="72"> | **Bọ Hung**<br>`bohung` | [110 máu, tốc độ 1,4, giáp 25, kháng phép 10](../js/data/foes.js#L65) | đi thành đàn |
| <img src="../assets/monsters/xacuop.png" width="72"> | **Xác Ướp**<br>`xacuop` | [400 máu, tốc độ 0,6, giáp 10, kháng phép 40](../js/data/foes.js#L76) | tự hồi máu |
| <img src="../assets/monsters/anubis.png" width="72"> | **Vệ Thần Anubis** (trùm)<br>`anubis` | [3000 máu, tốc độ 0,48, giáp 45, kháng phép 45](../js/data/foes.js#L88) | triệu hồi bọ hung<br>[kỹ năng trùm](../js/sim/skills.js#L540) |
| <img src="../assets/monsters/drone.png" width="72"> | **Drone**<br>`drone` | [170 máu, tốc độ 1,35, giáp 0, kháng phép 0](../js/data/foes.js#L100) | có khiên và bay qua đầu tướng đỡ đòn |
| <img src="../assets/monsters/robot.png" width="72"> | **Robot Hộ Vệ**<br>`robot` | [420 máu, tốc độ 0,65, giáp 90, kháng phép 20](../js/data/foes.js#L113) | giáp dày |
| <img src="../assets/monsters/slime.png" width="72"> | **Chất Nhờn**<br>`slime` | [200 máu, tốc độ 0,9, giáp 0, kháng phép 20](../js/data/foes.js#L124) | chết thì tách làm hai |
| <img src="../assets/monsters/nhon.png" width="72"> | **Nhờn Con**<br>`nhon` | [70 máu, tốc độ 1,3, giáp 0, kháng phép 0](../js/data/foes.js#L135) |  |
| <img src="../assets/monsters/doi.png" width="72"> | **Dơi Quỷ**<br>`doi` | [100 máu, tốc độ 1,9, giáp 0, kháng phép 0](../js/data/foes.js#L136) | bay rất nhanh qua đầu tướng đỡ đòn |
| <img src="../assets/monsters/xuong.png" width="72"> | **Lính Xương**<br>`xuong` | [190 máu, tốc độ 1, giáp 20, kháng phép 0](../js/data/foes.js#L148) | sống lại một lần với nửa máu |
| <img src="../assets/monsters/thay.png" width="72"> | **Thầy Mo**<br>`thay` | [260 máu, tốc độ 0,8, giáp 0, kháng phép 50](../js/data/foes.js#L159) | hồi máu cho quái xung quanh |
| <img src="../assets/monsters/khach.png" width="72"> | **Thích Khách Ảnh**<br>`khach` | [300 máu, tốc độ 1,35, giáp 20, kháng phép 20](../js/data/foes.js#L170) | lướt qua tướng đỡ đòn đầu tiên |
| <img src="../assets/monsters/golem.png" width="72"> | **Người Đá**<br>`golem` | [1100 máu, tốc độ 0,5, giáp 140, kháng phép 0](../js/data/foes.js#L181) | rất trâu, giáp cực dày |
| <img src="../assets/monsters/kraken.png" width="72"> | **Bạch Tuộc Khổng Lồ** (trùm)<br>`kraken` | [1750 máu, tốc độ 0,48, giáp 20, kháng phép 60](../js/data/foes.js#L192) | phun mực làm tướng quanh đó đánh chậm<br>[kỹ năng trùm](../js/sim/skills.js#L532) |
| <img src="../assets/monsters/vuaxuong.png" width="72"> | **Vua Xương** (trùm)<br>`vuaxuong` | [3000 máu, tốc độ 0,48, giáp 70, kháng phép 20](../js/data/foes.js#L204) | triệu hồi Lính Xương<br>[kỹ năng trùm](../js/sim/skills.js#L541) |
| <img src="../assets/monsters/mecha.png" width="72"> | **Mecha Omega** (trùm)<br>`mecha` | [5400 máu, tốc độ 0,36, giáp 70, kháng phép 50](../js/data/foes.js#L216) | phát xung điện làm choáng tướng<br>[kỹ năng trùm](../js/sim/skills.js#L543) |
| <img src="../assets/monsters/nhenchua.png" width="72"> | **Nhện Chúa** (trùm)<br>`nhenchua` | [3800 máu, tốc độ 0,44, giáp 40, kháng phép 40](../js/data/foes.js#L230) | giăng tơ khóa 4 ô đẹp trước trận, rồi trói 2 tướng bắn xa gần nó nhất<br>[kỹ năng trùm](../js/sim/skills.js#L546) |
| <img src="../assets/monsters/ocphale.png" width="72"> | **Ốc Pha Lê** (trùm)<br>`ocphale` | [3800 máu, tốc độ 0,4, giáp 40, kháng phép 40](../js/data/foes.js#L243) | cứ 5 giây đổi vỏ một lần: vỏ cam cản 75% sát thương vật lý, vỏ tím cản 75% sát thương phép<br>[kỹ năng trùm](../js/sim/skills.js#L555) |
| <img src="../assets/monsters/moctinh.png" width="72"> | **Mộc Tinh** (trùm)<br>`moctinh` | [4000 máu, tốc độ 0,38, giáp 50, kháng phép 20](../js/data/foes.js#L256) | gieo Mầm Cổ Thụ quanh mình, mầm còn sống thì hồi máu cho nó<br>[kỹ năng trùm](../js/sim/skills.js#L559) |
| <img src="../assets/monsters/nhonchua.png" width="72"> | **Nhờn Chúa** (trùm)<br>`nhonchua` | [5500 máu, tốc độ 0,44, giáp 0, kháng phép 30](../js/data/foes.js#L269) | cứ mất một phần tư máu thì văng ra 3 Chất Nhờn<br>[kỹ năng trùm](../js/sim/battle.js#L217) |
| <img src="../assets/monsters/phuong.png" width="72"> | **Phượng Hoàng Lửa** (trùm)<br>`phuong` | [3100 máu, tốc độ 0,5, giáp 20, kháng phép 40](../js/data/foes.js#L282) | bay qua đầu tướng đỡ đòn, gục thì hóa Trứng Lửa rồi sống lại một lần với nửa máu nếu trứng không vỡ trong 6 giây<br>[kỹ năng trùm](../js/sim/skills.js#L568) |
| <img src="../assets/monsters/matquy.png" width="72"> | **Nhãn Cầu Hư Không** (trùm)<br>`matquy` | [2800 máu, tốc độ 0,42, giáp 30, kháng phép 60](../js/data/foes.js#L296) | hút sạch năng lượng của tướng trong 2,5 ô quanh nó, hút càng nhiều thì khiên càng dày<br>[kỹ năng trùm](../js/sim/skills.js#L573) |
| <img src="../assets/monsters/mam.png" width="72"> | **Mầm Cổ Thụ**<br>`mam` | [300 máu, tốc độ 0, giáp 0, kháng phép 0](../js/data/foes.js#L309) | đứng yên, hồi máu cho Mộc Tinh, 9 giây thì tự héo |
| <img src="../assets/monsters/trunglua.png" width="72"> | **Trứng Lửa**<br>`trunglua` | [700 máu, tốc độ 0, giáp 20, kháng phép 20](../js/data/foes.js#L320) | không đập vỡ kịp trong 6 giây thì Phượng Hoàng sống lại |
