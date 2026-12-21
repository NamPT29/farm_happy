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
- `js/screens.js`: vòng lặp chính (`loop`), chuyển màn hình và khởi động game
- `img/`: tài nguyên hình ảnh

## Tự động chơi
Bấm nút **🤖 Tự động** ở cột bên phải (có ở cả nông trại và đế chế). Khi bật, chuyển sang tab khác game vẫn tiếp tục chạy; lúc đang ở Map 2 thì nông trại cũng tự kiếm tiền.

## Map 2: Đế chế
Mở khóa sau khi phá đảo màn 10 (hoặc trang trại cấp tối đa), giá 20.000 xu. Xây công trình, tuyển quân, để quân "Phòng thủ" gom lực rồi "Tấn công" phá thành giặc.
