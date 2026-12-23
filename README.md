# Japan: Timeless Echoes of Crimson & Sakura

🌐 **Live Website (GitHub Pages):** https://lukezhen.github.io/japan-heritage/  
⚔️ **Play Samurai Defender:** https://lukezhen.github.io/japan-heritage/games/samurai-defender.html  
🎴 **Play Japan Heritage Battle:** https://lukezhen.github.io/japan-heritage/games/heritage-battle.html  
📽️ **10-Slide Presentation:** https://lukezhen.github.io/japan-heritage/presentation.html

A 100% pure static **HTML5 / CSS3 / Vanilla JavaScript** Japanese cultural tourism showcase, **2D Samurai Defender Boss-Rush Action Game**, **Tokyo & Matsuri AI Short Film**, and 10-slide interactive presentation — ready to deploy directly to **GitHub Pages** with zero build steps!

## Project Structure
- `index.html` — Main Japan Heritage website (History, 4 Destinations + 5 Dishes, 12-Prefecture Art Gallery, Japan Map + Mount Fuji Poster with PNG Export, Tokyo School & Matsuri AI Film, 2 Interactive Games, How to Visit Japan, Interactive 3-Region Travel Agency Map + Reference Sheets, Guestbook, and 10-Slide Deck)
- `styles.css` — Refined White + Imperial Crimson + Warm Gold design system
- `data.js` & `app.js` — Structured Japanese content, gallery filters/lightbox, Canvas PNG poster export, synced video chapters + Koto/Taiko soundtrack, `localStorage` Poll/Guestbook/Leaderboards, and Slide Deck engine
- `games/samurai-defender.html` — **2D Action Game: Samurai Defender (Sengoku Shadow)** featuring:
  - Full custom Samurai animations (`Idle`, `Run`, `Jump`, `Attack`) sliced from your sprite sheets
  - **Chiêu 1 (Cường Hóa Kiếm):** +95% Attack Speed + Lifesteal for 8s
  - **Chiêu Cuối (Phân Thân):** Summons autonomous Samurai Shadow Clones fighting alongside you
  - **Endless Waves** with scaling monster count & HP (Oni Kiếm, Oni Ma Pháp, Oni Cung)
  - **Random Boss Every 5 Waves (6 Bosses):** Oni Đại Vương, Ninja Hắc Ám, Zoro, Rồng Hắc Ám, Phân Thân Hắc Ám, Quỷ Doremon
  - **Cuốn Bí Kíp Gacha:** Defeated bosses drop an ancient scroll to Gacha stat buffs, blood pacts, or curses (accept or skip at your choice!)
- `games/heritage-battle.html` — **Japan Heritage Battle Arena**: Real-time Sakura Guardian vs. Shadow Oni quiz duel
- `presentation.html` — Fullscreen 10-slide presentation deck with keyboard navigation (`←` / `→`) and 1-click **Export / Print PDF**
- `images/`, `sprites/`, `videos/` — All local Japan imagery, 50+ sliced transparent game sprites, and animated Tokyo/Matsuri film + Koto audio + WebVTT subtitles

## Personalize Author Name & Student ID
Edit `meta.studentName` and `meta.studentId` at the top of `data.js`.
