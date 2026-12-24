# Nhật Bản: Sắc Hồng Hoa Anh Đào & Di Sản Ngàn Năm

🌸 **Website Trực Tuyến (GitHub Pages):** https://lukezhen.github.io/japan-heritage/  
⚔️ **Chơi Game Samurai Bảo Vệ Thành Cổ:** https://lukezhen.github.io/japan-heritage/games/samurai-defender.html  
⚡ **Chơi Đấu Trường Di Sản Nhật Bản:** https://lukezhen.github.io/japan-heritage/games/heritage-battle.html  
📊 **Bộ 10 Slide Thuyết Trình:** https://lukezhen.github.io/japan-heritage/presentation.html

Dự án cổng thông tin du lịch & văn hóa Nhật Bản **100% Tiếng Việt** với bảng màu chủ đạo **Hoa Anh Đào Nhật Bản (Sakura)**, kết hợp **Game hành động 2D Samurai Bảo Vệ Thành Cổ**, **Phim ngắn AI Tokyo & Chợ Đêm Matsuri** và **10 Slide thuyết trình** — chạy hoàn toàn trên web tĩnh **GitHub Pages** không cần bước build!

## Cấu Trúc Dự Án
- `index.html` — Trang chính giới thiệu Nhật Bản (Lịch sử, 4 Điểm đến & 5 Món ăn, Bộ sưu tập 12 tỉnh thành, Poster Bản đồ + Núi Phú Sĩ xuất PNG, Phim ngắn AI Matsuri, 2 Trò chơi, Cẩm nang du lịch, Bản đồ tour 3 miền, Sổ lưu niệm & Slide thuyết trình)
- `styles.css` — Hệ thống giao diện sắc **Hồng Hoa Anh Đào Nhật Bản (Sakura Aesthetic)** kèm hiệu ứng cánh hoa rơi dịu nhẹ
- `data.js` & `app.js` — Dữ liệu văn hóa Nhật Bản 100% tiếng Việt, bộ lọc 12 tỉnh thành, xuất Poster PNG, đồng bộ phim AI & nhạc Koto/Taiko, lưu bình chọn/sổ lưu niệm bằng `localStorage` và trình chiếu 10 slide
- `games/samurai-defender.html` & `games/boss-renderer.js` — **Game Hành Động 2D: Samurai Bảo Vệ Thành Cổ**
  - Hoạt ảnh Samurai đầy đủ (Đứng / Chạy / Nhảy / Chém thường) tách nền sắc nét
  - **Chiêu 1 (Cường Hóa Kiếm):** Tăng cực mạnh tốc độ đánh & Hút Máu liên tục 8 giây
  - **Chiêu Cuối (Phân Thân):** Triệu hồi đội hình Phân Thân Samurai cùng nhau tấn công
  - **Vô số đợt quái** tăng dần số lượng/HP (Oni Kiếm, Oni Ma Pháp, Oni Cung)
  - **6 Boss ngẫu nhiên mỗi 5 đợt** với bộ khung hoạt ảnh HD 60fps: Oni Đại Vương, Ninja Hắc Ám, Zoro, Rồng Hắc Ám, Phân Thân Hắc Ám, Quỷ Doremon
  - **Gacha Cuốn Bí Kíp:** Hạ Boss rơi cuộn bí kíp để mở 3 cuộn tăng/giảm chỉ số tùy người chơi chọn
- `games/heritage-battle.html` — **Đấu Trường Di Sản Nhật Bản**: Đấu trắc nghiệm thời gian thực cùng Chiến Binh Hoa Anh Đào
- `presentation.html` — Chế độ thuyết trình toàn màn hình 10 slide, điều hướng bằng phím `←` / `→` và **Xuất / In PDF** 1 chạm
- `images/`, `sprites/`, `videos/` — Toàn bộ hình ảnh Nhật Bản, 52 sprite trong suốt, phim AI 4 cảnh (Kling AI + Optical Flow), nhạc Koto/Taiko và phụ đề Tiếng Việt WebVTT
