# farm_happy
Nông trại hối hả: game nông trại chơi trên trình duyệt (HTML canvas, CSS/JS tách file).
Mở `index.html` bằng trình duyệt để chơi. Hình ảnh trong `img/` là Microsoft Fluent Emoji 3D (giấy phép MIT).

## Cấu trúc thư mục
- `index.html`: khung giao diện và các hộp thoại (modal)
- `css/style.css`: toàn bộ style giao diện
- `js/data.js`: danh sách ảnh, dữ liệu game (`ANIMALS`, `ITEMS`, `BUILD`, `LEVELS`, ...) và layout bản đồ
- `js/state.js`: lưu/tải `localStorage`, camera/view và trạng thái trang trại
- `js/actions.js`: hành động người chơi, xử lý input, gọi thú rừng và xe tải đi chợ
- `js/ui.js`: cửa hàng bên phải và các hộp thoại nâng cấp, thuê người, bệnh viện, gọi thú rừng, bán vật nuôi
- `js/game.js`: vòng lặp cập nhật logic game và HUD
- `js/render.js`: hàm vẽ canvas (đồng cỏ, vật nuôi, nhà máy, thú rừng, bảo vệ, hiệu ứng)
- `js/audio.js`: nhạc nền và hiệu ứng âm thanh (Web Audio)
- `js/auto.js`: nút "Tự động chơi" (bot nhặt hàng, lấy nước, trồng cỏ, chạy xưởng, đánh thú, chở hàng đi bán); game vẫn chạy khi chuyển tab
- `js/empire.js`: Map 2 "Đế chế": xây nhà lính, nhà cung, chuồng ngựa, trại voi, mỏ vàng, tháp canh, lò rèn, tường thành; tuyển quân đánh chiếm 10 thành giặc. Xu dùng chung với Nông trại của tôi
- `js/city.js`: Map 4 "Thành phố Biển": bản đồ isometric lớn, xây thành phố + quân sự, đánh chiếm 12 đạo quân giặc
- `js/citywar.js`: luật Map 4 phần 2: nhiệm vụ, tường và cổng (tìm đường), tiền thưởng, kỹ năng tướng, lương thực, kiểu thành, Thử thách vô tận
- `js/citylife.js`: luật Map 4 phần 3: tốc độ x2, nghiên cứu, tàu buôn, tướng có tên và cấp, sự kiện, ngày đêm, mưa, người đi bộ, âm thanh trận đánh
- `js/cityui.js` + `css/city.css`: giao diện Map 4 (thanh tài nguyên, thanh lệnh dưới, cửa hàng dạng thẻ, bảng quân đội, danh sách thành giặc, bảng công trình)
- `fonts/`: font Baloo 2 (giấy phép OFL)
- `js/screens.js`: vòng lặp chính (`loop`), chuyển màn hình và khởi động game
- `img/`: tài nguyên hình ảnh

## Tự động chơi
Bấm nút **🤖 Tự động** ở cột bên phải (có ở cả nông trại và đế chế). Khi bật, chuyển sang tab khác game vẫn tiếp tục chạy; lúc đang ở Map 2 thì nông trại cũng tự kiếm tiền.

## Map 2: Đế chế
Mở khóa sau khi phá đảo màn 10 (hoặc trang trại cấp tối đa), giá 20.000 xu. Xây công trình, tuyển quân, để quân "Phòng thủ" gom lực rồi "Tấn công" phá thành giặc.

## Map 4: Thành phố Biển
- Map 2 (Đế chế) và Map 3 tạm ẩn để làm lại sau. Map 4 mở bằng 20.000 xu sau khi phá đảo màn 10 (hoặc trang trại cấp tối đa).
- Bản đồ lớn 72x72 ô (gấp đôi bản cũ, vùng cũ nằm ở góc dưới trái, save cũ tự chuyển), 12 đạo quân giặc chiếm giữ 12 vùng. Đánh chiếm thành giặc thì được xây ở vùng đó.
- Xây Doanh trại, Trường bắn, Chuồng ngựa, Trại voi rồi bấm vào để tuyển lính (giá đắt, trả lương mỗi phút, quân số tối đa theo số dân). Tháp canh tự bắn giặc, Lò rèn tăng sức đánh.
- Chọn quân (phím A / nút "Chọn toàn quân", hoặc giữ Ctrl rồi kéo chuột khoanh vùng; thêm Shift để chọn thêm), bấm đất để đi, bấm giặc hoặc thành giặc để đánh. Esc bỏ chọn. Phím B mở Xây dựng, Q Quân đội, M Đánh giặc, phím mũi tên di chuyển bản đồ.
- Giặc hồi quân, tự sửa thành và định kỳ kéo quân đến đốt phá nhà cửa; nhà bị phá là mất hẳn.
- Mỗi nhà lính có nút Tự động xuất quân (bật/tắt riêng): tự luyện lính luân phiên, luôn giữ lại 10.000 xu.
- Nếu nhà không có quân giữ, giặc đứng trong vòng quanh Tòa thị chính 25 giây sẽ cướp 20% xu (tối đa 300.000) và đốt Tòa thị chính.
- Nút 🕊 Hòa bình (mục Quân đội): bật thì giặc, phiến quân rút về và không đánh nữa, ta cũng không đánh được giặc; tháp canh nghỉ. Mỗi lần đổi chế độ phải chờ 60 giây, tắt hòa bình thì 90 giây sau giặc mới kéo đến.
- Giá lính: kiếm sĩ 150, giáo binh 180, cung thủ 200, kỵ binh 450, voi chiến 1.200 xu (lương 1%/phút). Nhà quân sự cũng rẻ 10 lần (Doanh trại 3.000, Tháp canh 2.500...).
- Giặc tự xây thị trấn quanh thành (nhà dân, siêu thị, doanh trại, trường bắn, chuồng ngựa, tháp canh), cứ 12–22 giây một nhà, hồi 1% máu mỗi 40 giây. Nhà lính giặc tăng quân thủ và tốc độ hồi quân, tháp giặc bắn quân ta, nhà dân giặc làm đợt đánh đông hơn. Chọn quân bấm vào nhà giặc để phá (có thưởng xu). Chiếm thành thì nhà dân của giặc thành của bạn.
- Trại thiết kỵ (150.000 xu, cần 150 dân): luyện Thiết kỵ 4.000 xu/con, rất trâu, đánh mạnh, chạy nhanh.
- Phủ tướng quân (80.000 xu, cần 100 dân): mỗi cấp nuôi 1 tướng (20.000 xu). Tướng mới tự nhận tối đa 20 quân rảnh; chọn quân rồi bấm vào tướng để nhập đội. Quân theo tướng đánh mạnh hơn 20%, đánh mọi giặc trong vòng tròn vàng quanh tướng, cùng tướng đánh thành hoặc nhà giặc. Nút "Chọn tướng" ở mục Quân đội.
- Nhà bị giặc phá là mất hẳn, ô đất trống lại để xây mới. Riêng Tòa thị chính thành đống đổ nát, trả 20.000 xu và chờ 60 giây để sửa. Nhà đã đổ nát trong save cũ vẫn sửa được.
- Nhà thủ (8.000 xu, cần 10 dân): khi giặc bước vào đất ta trong bán kính 15 ô, gọi quân rảnh trong vùng ra đánh; quân ta đứng trong vùng giảm 10% sát thương nhận vào (có khiên nhỏ dưới chân). Rê chuột vào nhà thủ để xem vòng 15 ô (đỏ khi có giặc).
- Bấm vào thành giặc (hoặc nhà giặc) khi không chọn quân sẽ mở bảng thành: nút "Tổng tiến quân" (mọi quân rảnh kể cả lính mới luyện liên tục kéo vào đánh tới khi hạ thành) và nút "Giữ 20 + tấn công" (mỗi Nhà thủ giữ 20 lính đứng quanh, còn lại tấn công). Quân giữ thành ở trụ và quân theo tướng không bị kéo đi (tướng thì đi cùng cả đạo). Dừng bằng nút ở mục Quân đội hoặc Đánh giặc.
- Nút "Gọi quân về các thành": chia đều quân (trừ lính giữ Nhà thủ và quân theo tướng) về nhà và các thành đã chiếm; quân về thành đã chiếm thành quân giữ thành.
- Giặc thông minh hơn (sức mạnh không đổi): cứ 60–100 giây giặc dò thành đã chiếm nào bạn giữ yếu nhất, rút một phần quân thủ (giữ lại một nửa) của thành giặc gần nhất kéo sang, phá hết nhà trong vùng đó rồi chiếm lại thành. Quân giặc đánh nhà ta luôn phá hết nhà trước, Tòa thị chính sau cùng. Lính giặc ưu tiên đánh loại lính chúng khắc chế (giáo đánh kỵ/voi, kiếm đánh cung...).
- Trụ giữ thành: bấm lá cờ thành đã chiếm để xây trụ (5.000 xu, nâng cấp 15.000 / 40.000). Đặt số quân cần giữ (tối đa 10/20/30), trụ tự tuyển lính tại chỗ khi thiếu, chữa 1–3% máu/giây cho quân giữ, bắn giặc như tháp canh. Có nút điều quân rảnh tới giữ, hoặc chọn quân rồi bấm lá cờ. Thành bị phiến quân chiếm lại thì mất trụ.
- Phiến quân định kỳ kéo đến các thành đã chiếm; thành không có quân ta đứng trong vòng tròn 25 giây sẽ bị chiếm lại.
- Xu dùng chung với nông trại; khi ở Map 4 nông trại vẫn tự sản xuất.
- Nhiệm vụ (phím N): 20 nhiệm vụ chính dẫn dắt từ đầu tới cuối và 3 nhiệm vụ ngắn thay đổi liên tục, có nút Đổi.
- Tường thành (500 xu) và Cổng thành (2.000 xu): giặc phải phá mới vào được, hoặc đi vòng nếu gần đó có chỗ hở. Quân ta đi qua cổng. Kéo chuột để xây cả dãy tường hoặc đường; "Vòng thành nhanh" tự bao quanh thành phố. Tường và nhà tự lành khi 10 giây không bị đánh.
- Tiền thưởng: hạ lính được 40–95% giá lính đó. Thưởng chiếm thành tăng gấp đôi, chiếm lại thành cũ được 20%.
- Kỹ năng tướng (phím 1, 2, 3): Xung phong (45 giây chờ), Mưa tên (40 giây), Hồi máu (60 giây), tác dụng quanh mọi tướng.
- Lương thực: đồ ăn trong kho nông trại được chở sang nuôi quân (tự động hoặc bấm nút), quân no đánh mạnh hơn 25%. Hết lương chỉ mất phần thưởng. Kho lương chứa thêm 2.000 mỗi cấp.
- Kiểu thành: Rừng cung, Rừng giáo, Kỵ binh, Đàn voi, Tháp dày (thành tự bắn 4 tên), Đế thành. Mục Đánh giặc ghi loại quân nên dùng.
- Thử thách vô tận: mở khi chiếm đủ 12 thành, giặc mạnh dần từng đợt, trùm mỗi 5 đợt, lưu kỷ lục. Mất Tòa thị chính là kết thúc.
- Tốc độ x2: nút x1/x2 góc trên bên phải hoặc phím X, tăng tốc cả thành phố lẫn nông trại chạy nền.
- Học viện (30.000 xu, cần 40 dân): ba nhánh Kinh tế, Quân sự, Phòng thủ, mỗi nhánh 5 bậc. Chỉ một nhánh chính lên được bậc 4 và 5, đổi nhánh thì mất hai bậc đó.
- Tàu buôn: có Bến cảng cá thì tàu ghé vài phút một lần, chờ 5 phút, mua nông sản giá gấp 2,5 lần chợ, đủ đơn có thưởng. Xe tải nông trại tự chừa lại hàng tàu cần.
- Tướng có tên, giỏi một loại quân (+25% sức đánh cho loại đó) và lên tới cấp 10 nhờ giặc bị hạ gần mình. Thua trận thì dưỡng thương 2 phút rồi trở lại, giữ nguyên cấp.
- Sự kiện: thư báo bên trái, có 90 giây để chọn một trong hai cách xử lý.
- Ngày đêm (7 phút một vòng) và mưa chỉ để đẹp, tắt được trong nút "?".
- Nút ↻ (hoặc trong nút "?"): chơi lại Map 4 từ đầu, giữ nguyên xu, nông trại và kỷ lục; phải gõ lại mã 6 ký tự để tránh bấm nhầm.
- Quân đứng không trong bán kính 12 ô quanh thành giặc sẽ tự đánh thành đó sau 2 giây (chọn quân thì thấy vòng đỏ). Trừ quân trên đất nhà, quân giữ thành và quân Nhà thủ. Hòa bình thì không đánh.
- Độ trâu: mọi công trình của ta có máu gấp 10 lần số gốc trong bảng `CB`, tháp canh và trụ cấp 3 gấp 20 lần và bắn mạnh gấp đôi. Nhà của giặc giữ nguyên.
- Trụ giữ thành có thanh máu: giặc phải phá trụ rồi mới chiếm lại được thành.
- Thành quanh Nhà thủ: bấm Nhà thủ để xây vòng tường bán kính 5 ô. Còn từ nửa số ô trở lên thì quân, nhà bên trong và chính bức tường giảm thêm 50% sát thương (quân tổng cộng giảm 60%).
- Phản công: quân ta bị đánh thì quay lại đánh kẻ đó, quân đứng gần cũng xông vào, xong thì làm tiếp lệnh cũ. Đuổi tối đa khoảng 450 điểm ảnh. Không áp dụng khi đang rút về ("Gọi quân về", "Rút về"); quân đang hành quân thì bỏ qua tháp bắn.
