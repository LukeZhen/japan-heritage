(function () {
  const DATA = window.JAPAN_DATA;
  if (!DATA) return;

  const $ = (sel) => document.querySelector(sel);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  // Menu di động
  const navToggle = $('#navToggle');
  const mobileDrawer = $('#mobileDrawer');
  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    mobileDrawer.querySelectorAll('a').forEach((a) =>
      a.addEventListener('click', () => mobileDrawer.classList.remove('open'))
    );
  }

  // Thông tin sinh viên ở chân trang
  const footerStudent = $('#footerStudent');
  if (footerStudent) {
    footerStudent.textContent = `${DATA.meta.studentName} · ${DATA.meta.studentId}`;
  }

  // 1. Lịch sử Nhật Bản
  const statsEl = $('#historyStats');
  if (statsEl) {
    statsEl.innerHTML = DATA.history.stats
      .map((s) => `<div class="stat-card"><div class="stat-value">${esc(s.value)}</div><div class="stat-label">${esc(s.label)}</div></div>`)
      .join('');
  }
  const erasEl = $('#historyEras');
  if (erasEl) {
    erasEl.innerHTML = DATA.history.eras
      .map((e) => `<article class="era-card"><span class="era-period">${esc(e.period)}</span><h3>${esc(e.name)}</h3><p>${esc(e.summary)}</p></article>`)
      .join('');
  }

  // 2. 4 Điểm đến & 5 Món ăn
  const destEl = $('#destGrid');
  if (destEl) {
    destEl.innerHTML = DATA.destinations
      .map(
        (d) => `
      <article class="dest-card">
        <div class="dest-img-wrap">
          <img src="${esc(d.image)}" alt="${esc(d.name)} tại ${esc(d.province)}" loading="lazy" />
          <span class="badge-overlay">${esc(d.badge)}</span>
        </div>
        <div class="dest-body">
          <div class="dest-meta">${esc(d.province)}</div>
          <h3>${esc(d.name)}</h3>
          <p>${esc(d.description)}</p>
          <div class="dest-best"><strong>Trải nghiệm nổi bật:</strong> ${esc(d.bestFor)}</div>
        </div>
      </article>`
      )
      .join('');
  }

  const dishesEl = $('#dishesGrid');
  if (dishesEl) {
    dishesEl.innerHTML = DATA.dishes
      .map(
        (f) => `
      <article class="dish-card">
        <img src="${esc(f.image)}" alt="${esc(f.name)}" loading="lazy" />
        <div class="dish-body">
          <span class="dish-origin">${esc(f.origin)}</span>
          <h4>${esc(f.name)}</h4>
          <p>${esc(f.description)}</p>
          <div class="dish-flavor">${esc(f.flavor)}</div>
        </div>
      </article>`
      )
      .join('');
  }

  // 3. Bộ sưu tập 12 tỉnh thành + Bộ lọc + Phóng to Lightbox
  let activeRegion = 'Tất cả';
  const galleryFilters = $('#galleryFilters');
  const galleryGrid = $('#galleryGrid');
  const lightbox = $('#lightboxModal');

  function renderGallery() {
    if (!galleryFilters || !galleryGrid) return;
    const regions = ['Tất cả', 'Miền Bắc', 'Miền Trung', 'Miền Tây', 'Miền Nam'];
    galleryFilters.innerHTML = regions
      .map((r) => {
        const count = r === 'Tất cả' ? DATA.provinces.length : DATA.provinces.filter((p) => p.region === r).length;
        return `<button type="button" class="filter-btn ${activeRegion === r ? 'active' : ''}" data-region="${r}">${r === 'Tất cả' ? 'Toàn Nhật Bản' : r} (${count})</button>`;
      })
      .join('');

    galleryFilters.querySelectorAll('button').forEach((btn) =>
      btn.addEventListener('click', () => {
        activeRegion = btn.dataset.region;
        renderGallery();
      })
    );

    const list = activeRegion === 'Tất cả' ? DATA.provinces : DATA.provinces.filter((p) => p.region === activeRegion);
    galleryGrid.innerHTML = list
      .map(
        (p, idx) => `
      <figure class="gallery-item" data-idx="${idx}" tabindex="0">
        <div class="gallery-thumb">
          <img src="${esc(p.image)}" alt="${esc(p.landmark)}, ${esc(p.province)}" loading="lazy" />
          <span class="region-chip">${esc(p.region)}</span>
        </div>
        <figcaption>
          <div class="gallery-province">${esc(p.province)}</div>
          <div class="gallery-landmark">${esc(p.landmark)}</div>
          <p class="gallery-cap">${esc(p.caption)}</p>
        </figcaption>
      </figure>`
      )
      .join('');

    galleryGrid.querySelectorAll('.gallery-item').forEach((card) => {
      const openItem = () => {
        const item = list[Number(card.dataset.idx)];
        if (!item || !lightbox) return;
        $('#lightboxImg').src = item.image;
        $('#lightboxImg').alt = `${item.landmark}, ${item.province}`;
        $('#lightboxMeta').textContent = `🌸 ${item.province} · ${item.region} Nhật Bản`;
        $('#lightboxTitle').textContent = item.landmark;
        $('#lightboxCap').textContent = item.caption;
        lightbox.classList.add('open');
      };
      card.addEventListener('click', openItem);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openItem();
        }
      });
    });
  }
  renderGallery();

  if (lightbox) {
    $('#lightboxClose')?.addEventListener('click', () => lightbox.classList.remove('open'));
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) lightbox.classList.remove('open');
    });
    document.addEventListener('click', (e) => {
      const el = e.target.closest('.js-zoom-sheet');
      if (!el) return;
      $('#lightboxImg').src = el.dataset.src;
      $('#lightboxImg').alt = el.dataset.title || '';
      $('#lightboxMeta').textContent = el.dataset.meta || '';
      $('#lightboxTitle').textContent = el.dataset.title || '';
      $('#lightboxCap').textContent = el.dataset.cap || '';
      lightbox.classList.add('open');
    });
  }

  // 4. Xuất Poster PNG (Bản đồ Quần đảo Nhật Bản sắc Hoa Anh Đào + Núi Phú Sĩ)
  const dlBtn = $('#downloadPosterBtn');
  if (dlBtn) {
    dlBtn.addEventListener('click', async () => {
      dlBtn.disabled = true;
      dlBtn.textContent = 'Đang xuất ảnh PNG…';
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 1600;
        canvas.height = 1000;
        const ctx = canvas.getContext('2d');

        const grad = ctx.createLinearGradient(0, 0, 740, 1000);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.58, '#fff2f7');
        grad.addColorStop(1, '#fce0ee');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 740, 1000);

        const img = new Image();
        await new Promise((res, rej) => {
          img.onload = res;
          img.onerror = rej;
          img.src = 'images/poster-fuji.jpg';
        });
        const rx = 740, rw = 860, rh = 1000;
        const sc = Math.max(rw / img.width, rh / img.height);
        const dw = img.width * sc, dh = img.height * sc;
        ctx.save();
        ctx.beginPath();
        ctx.rect(rx, 0, rw, rh);
        ctx.clip();
        ctx.drawImage(img, rx + (rw - dw) / 2, (rh - dh) / 2, dw, dh);
        const rg = ctx.createLinearGradient(rx, 0, rx, rh);
        rg.addColorStop(0, 'rgba(32,12,24,0.44)');
        rg.addColorStop(0.4, 'rgba(32,12,24,0.06)');
        rg.addColorStop(1, 'rgba(32,12,24,0.78)');
        ctx.fillStyle = rg;
        ctx.fillRect(rx, 0, rw, rh);
        ctx.restore();

        ctx.fillStyle = '#d6336c';
        ctx.fillRect(738, 0, 4, 1000);
        ctx.font = '700 20px sans-serif';
        ctx.fillText('POSTER DI SẢN VĂN HÓA NHẬT BẢN · 2026', 58, 82);
        ctx.fillStyle = '#2b1520';
        ctx.font = '700 72px Georgia, serif';
        ctx.fillText('NHẬT BẢN', 54, 166);
        ctx.fillStyle = '#d6336c';
        ctx.font = 'italic 600 28px Georgia, serif';
        ctx.fillText('Sắc Hồng Hoa Anh Đào & Di Sản Ngàn Năm', 58, 214);

        // Vẽ quần đảo Nhật Bản lên mảng trái
        ctx.save();
        ctx.translate(105, 255);
        ctx.scale(1.45, 1.45);
        ctx.fillStyle = '#d6336c';
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 2.6;
        // Hokkaido
        ctx.beginPath();
        ctx.moveTo(278, 30); ctx.lineTo(328, 52); ctx.lineTo(352, 84); ctx.lineTo(314, 114);
        ctx.lineTo(266, 118); ctx.lineTo(254, 90); ctx.lineTo(268, 62); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Honshu
        ctx.beginPath();
        ctx.moveTo(262, 132); ctx.lineTo(288, 142); ctx.lineTo(292, 206); ctx.lineTo(278, 264);
        ctx.lineTo(236, 302); ctx.lineTo(182, 320); ctx.lineTo(122, 332); ctx.lineTo(106, 312);
        ctx.lineTo(146, 286); ctx.lineTo(204, 268); ctx.lineTo(238, 230); ctx.lineTo(248, 176); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Shikoku & Kyushu
        ctx.beginPath();
        ctx.moveTo(142, 334); ctx.lineTo(186, 328); ctx.lineTo(182, 356); ctx.lineTo(138, 358); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(96, 340); ctx.lineTo(128, 344); ctx.lineTo(126, 394); ctx.lineTo(94, 404); ctx.lineTo(84, 372); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Điểm mốc
        const pts = [[294, 86, 'Hokkaido'], [268, 248, 'Tokyo'], [250, 268, 'Núi Phú Sĩ'], [192, 296, 'Kyoto']];
        pts.forEach(([x, y, lbl]) => {
          ctx.fillStyle = '#fde68a';
          ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#2b1520';
          ctx.font = '700 12px sans-serif';
          ctx.fillText(lbl, x + 9, y + 4);
        });
        ctx.restore();

        ctx.fillStyle = '#fbcfe8';
        ctx.font = '700 22px sans-serif';
        ctx.fillText('NÚI PHÚ SĨ · YAMANASHI', 800, 86);
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 44px Georgia, serif';
        ctx.fillText('Đỉnh Thiêng Xứ Sở Mặt Trời Mọc', 800, 872);

        const a = document.createElement('a');
        a.download = 'poster-nhat-ban-hoa-anh-dao.png';
        a.href = canvas.toDataURL('image/png');
        a.click();
      } finally {
        dlBtn.disabled = false;
        dlBtn.textContent = '⬇ Tải Poster (PNG)';
      }
    });
  }

  // 5. Phân cảnh Phim AI (Kling AI Cảnh 1-2 + AI 35mm Cảnh 3-4) + Đồng bộ nhạc Koto/Taiko
  const chapters = [
    { time: 0, label: '0:00 · Sáng Tokyo Hoa Anh Đào', desc: 'Buổi sáng nắng vàng ở Tokyo — các bạn học sinh đi bộ trò chuyện vui vẻ dưới hàng hoa anh đào nở rộ.' },
    { time: 6.6, label: '0:07 · Chợ Đêm Matsuri', desc: 'Chợ đêm lễ hội Matsuri nhộn nhịp người bán nướng takoyaki, xiên than hồng và dòng người mặc yukata dạo phố.' },
    { time: 13.1, label: '0:13 · Kimono & Kẹo Táo Đỏ', desc: 'Đôi bạn trẻ diện kimono rực rỡ cười rạng ngời, cùng nâng kẹo táo đỏ óng ánh (Ringo Ame) lên thưởng thức.' },
    { time: 18.6, label: '0:19 · Đêm Pháo Hoa Hanabi', desc: 'Đám đông mặc kimono ven sông hò reo ngắm những chùm pháo hoa Hanabi bừng sáng bầu trời đêm Nhật Bản.' },
  ];
  const vid = $('#japanVideo');
  const vidAudio = $('#japanVideoAudio');
  const chWrap = $('#videoChapters');
  const chDesc = $('#videoChapterDesc');
  let activeCh = 0;

  if (vid && vidAudio) {
    vid.addEventListener('play', () => {
      vidAudio.currentTime = vid.currentTime;
      vidAudio.muted = vid.muted;
      vidAudio.volume = vid.volume;
      vidAudio.play().catch(() => {});
    });
    vid.addEventListener('pause', () => vidAudio.pause());
    vid.addEventListener('ended', () => { vidAudio.pause(); vidAudio.currentTime = 0; });
    vid.addEventListener('seeked', () => { vidAudio.currentTime = vid.currentTime; });
    vid.addEventListener('volumechange', () => { vidAudio.muted = vid.muted; vidAudio.volume = vid.volume; });
  }

  function renderChapters() {
    if (!chWrap) return;
    chWrap.innerHTML = chapters
      .map((c, i) => `<button type="button" class="filter-btn ${i === activeCh ? 'active' : ''}" data-i="${i}" style="font-size:0.82rem;padding:7px 14px">${esc(c.label)}</button>`)
      .join('');
    chWrap.querySelectorAll('button').forEach((b) =>
      b.addEventListener('click', () => {
        activeCh = Number(b.dataset.i);
        if (vid) {
          const targetTime = chapters[activeCh].time;
          const seekAndPlay = () => {
            vid.currentTime = targetTime;
            if (vidAudio) vidAudio.currentTime = targetTime;
            vid.play().catch(() => {});
          };
          if (vid.readyState >= 1) {
            seekAndPlay();
          } else {
            vid.addEventListener('loadedmetadata', seekAndPlay, { once: true });
            vid.load();
          }
        }
        if (chDesc) chDesc.textContent = chapters[activeCh].desc;
        renderChapters();
      })
    );
  }
  renderChapters();
  if (vid) {
    vid.addEventListener('timeupdate', () => {
      const t = vid.currentTime;
      const idx = t < 6.5 ? 0 : t < 13.0 ? 1 : t < 18.5 ? 2 : 3;
      if (idx !== activeCh) {
        activeCh = idx;
        if (chDesc) chDesc.textContent = chapters[activeCh].desc;
        renderChapters();
      }
    });
  }

  // 6. Điểm cao nhất của 2 trò chơi (localStorage)
  const samuraiBest = $('#samuraiBestBadge');
  if (samuraiBest) {
    const best = Number(localStorage.getItem('jp_samurai_highscore') || 0);
    samuraiBest.textContent = best > 0 ? `🏆 Kỷ Lục: ${best} điểm` : '🏆 Sẵn Sàng Đấu Boss Vô Tận';
  }
  const battleBestBox = $('#battleBestBox');
  if (battleBestBox) {
    const scores = JSON.parse(localStorage.getItem('jp_battle_scores') || '[]');
    if (scores.length) {
      battleBestBox.innerHTML =
        `<strong style="color:#9d174d;display:block;margin-bottom:4px">🏆 Bảng Vàng Đấu Trường</strong>` +
        scores.slice(0, 3).map((s, i) => `<div>#${i + 1} <strong>${esc(s.name)}</strong> — ${s.score} điểm (${esc(s.rank)})</div>`).join('');
    } else {
      battleBestBox.textContent = '🏆 Chưa có kỷ lục nào — hãy là Học Giả Tướng Quân đầu tiên!';
    }
  }

  // 7. Cẩm nang du lịch
  const visitGrid = $('#visitGrid');
  if (visitGrid) {
    visitGrid.innerHTML = DATA.transport
      .map(
        (t) => `
      <article class="visit-card ${t.featured ? 'featured' : ''}">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
          <span style="font-size:1.55rem">${t.icon}</span>
          <span style="font-size:0.74rem;font-weight:700;padding:4px 10px;border-radius:999px;background:${t.featured ? '#fce7f3' : '#fff5f9'};color:${t.featured ? '#9d174d' : '#6b4c5b'}">${esc(t.tag)}</span>
        </div>
        <h3 style="font-family:var(--font-serif);font-size:1.28rem;margin:0 0 10px">${esc(t.title)}</h3>
        <p style="margin:0 0 14px;font-size:0.93rem;color:#6b4c5b">${esc(t.summary)}</p>
        <div style="font-size:0.83rem;padding-top:12px;border-top:1px dashed var(--border)"><strong style="color:#d6336c">Mẹo Hay:</strong> ${esc(t.tip)}</div>
      </article>`
      )
      .join('');
  }
  const seasonGrid = $('#seasonGrid');
  if (seasonGrid) {
    seasonGrid.innerHTML = DATA.seasons
      .map(
        (s) => `
      <div class="season-card">
        <div style="font-size:0.78rem;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#fbcfe8;margin-bottom:6px">${esc(s.highlight)}</div>
        <h4 style="font-family:var(--font-serif);font-size:1.36rem;margin:0 0 10px">${esc(s.season)}</h4>
        <p style="margin:0;font-size:0.93rem;color:rgba(255,255,255,0.92)">${esc(s.details)}</p>
      </div>`
      )
      .join('');
  }

  // 8. Bản đồ lữ hành 3 miền tương tác + Lộ trình ảnh + Bình chọn
  let activeTour = 'central';
  const regionTabs = $('#regionTabs');
  const agencyDetail = $('#agencyDetail');
  const regionalRoadmapFigure = $('#regionalRoadmapFigure');

  function renderAgencyMap() {
    if (!regionTabs || !agencyDetail) return;
    const keys = ['north', 'central', 'west'];
    regionTabs.innerHTML = keys
      .map((k) => `<button type="button" class="filter-btn ${activeTour === k ? 'active' : ''}" data-k="${k}">${esc(DATA.agencyRegions[k].name)} (${esc(DATA.agencyRegions[k].days)})</button>`)
      .join('');
    regionTabs.querySelectorAll('button').forEach((b) =>
      b.addEventListener('click', () => {
        activeTour = b.dataset.k;
        renderAgencyMap();
      })
    );

    const colors = { north: ['#d6336c', '#f9a8d4'], central: ['#d6336c', '#f472b6'], west: ['#d6336c', '#fbcfe8'] };
    keys.forEach((k) => {
      const cap = k.charAt(0).toUpperCase() + k.slice(1);
      const p = $(`#path${cap}`);
      const l = $(`#lbl${cap}`);
      if (p) p.setAttribute('fill', activeTour === k ? colors[k][0] : colors[k][1]);
      if (l) l.setAttribute('fill', activeTour === k ? '#d6336c' : '#6b4c5b');
    });
    const ok = $('#pathOkinawa');
    if (ok) ok.setAttribute('fill', activeTour === 'west' ? '#d6336c' : '#fbcfe8');

    const r = DATA.agencyRegions[activeTour];
    agencyDetail.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;margin-bottom:12px">
        <span style="background:#fff0f7;color:#d6336c;font-weight:700;font-size:0.76rem;padding:5px 12px;border-radius:999px">${esc(r.badge)}</span>
        <span style="font-size:0.85rem;font-weight:700;color:#9d174d">Thời Lượng Đề Xuất: ${esc(r.days)}</span>
      </div>
      <h3 style="font-family:var(--font-serif);font-size:1.75rem;margin:0 0 6px">${esc(r.name)}</h3>
      <p style="margin:0 0 12px;color:#d6336c;font-weight:600;font-size:0.96rem">${esc(r.subtitle)}</p>
      <p style="margin:0 0 18px;color:#6b4c5b;font-size:0.94rem">${esc(r.pitch)}</p>
      <div style="background:#fff5f9;border:1px solid var(--border);border-radius:12px;padding:10px 14px;font-size:0.86rem;margin-bottom:18px">
        ✈️ <strong>Cửa Ngõ Hạ Cánh:</strong> ${esc(r.hub)}
      </div>
      <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:18px">
        ${r.stops
          .map(
            (st) => `
          <div style="border-left:3px solid #d6336c;background:#fffcfd;border-top:1px solid #f5dce8;border-right:1px solid #f5dce8;border-bottom:1px solid #f5dce8;border-radius:0 12px 12px 0;padding:12px 16px">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
              <span style="background:#d6336c;color:#fff;font-size:0.72rem;font-weight:700;padding:2px 9px;border-radius:999px">${esc(st.day)}</span>
              <strong>${esc(st.city)}</strong>
              <span style="font-size:0.8rem;color:#8c6377">· ${esc(st.province)}</span>
            </div>
            <p style="margin:0;font-size:0.88rem;color:#6b4c5b">${esc(st.highlights)}</p>
          </div>`
          )
          .join('')}
      </div>
      <div class="agency-two">
        <div style="background:#fff5f9;border:1px solid var(--border);border-radius:12px;padding:14px">
          <div style="font-size:0.8rem;font-weight:700;color:#d6336c;margin-bottom:6px">🚄 Mẹo Di Chuyển Lữ Hành</div>
          <p style="margin:0;font-size:0.83rem;color:#6b4c5b">${esc(r.transit)}</p>
        </div>
        <div style="background:#fff5f9;border:1px solid var(--border);border-radius:12px;padding:14px">
          <div style="font-size:0.8rem;font-weight:700;color:#d6336c;margin-bottom:6px">🍜 Món Ngon Phải Thử</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px">
            ${r.dishes.map((d) => `<span style="font-size:0.76rem;font-weight:600;background:#fff;border:1px solid #f4cfe0;padding:3px 9px;border-radius:999px">${esc(d)}</span>`).join('')}
          </div>
        </div>
      </div>
    `;

    // Đồng bộ Lộ trình ảnh từng chặng bên dưới
    if (regionalRoadmapFigure) {
      regionalRoadmapFigure.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding:18px 24px;border-bottom:1px solid var(--border);background:#fff8fb">
          <div>
            <span style="font-size:0.74rem;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:#d6336c">${esc(r.badge)} · ${esc(r.days)}</span>
            <h3 style="font-family:var(--font-serif);font-size:1.38rem;margin:2px 0 0">${esc(r.name)} — Lộ Trình Ảnh Từng Chặng</h3>
          </div>
          <span style="font-size:0.8rem;color:#9d174d;font-weight:700">Chọn Miền Bắc / Trung / Tây ở trên để đổi lộ trình!</span>
        </div>
        <div class="roadmap-strip">
          ${r.stops
            .map(
              (st, idx) => `
            <div class="roadmap-stop-card js-zoom-sheet" style="cursor:zoom-in" data-src="${esc(st.image)}" data-meta="${esc(st.day)} · ${esc(st.province)}" data-title="${esc(st.city)}" data-cap="${esc(st.highlights)}">
              <span class="roadmap-step-num">${esc(st.day)}</span>
              <img src="${esc(st.image)}" alt="${esc(st.city)}" loading="lazy" />
              <div class="roadmap-stop-body">
                <div style="font-size:0.72rem;font-weight:700;color:#d6336c;text-transform:uppercase">Chặng ${idx + 1} · ${esc(st.province)}</div>
                <strong style="font-family:var(--font-serif);font-size:1.05rem;display:block;margin:2px 0 4px">${esc(st.city)}</strong>
                <p style="margin:0;font-size:0.8rem;color:#6b4c5b">${esc(st.highlights)}</p>
              </div>
            </div>`
            )
            .join('')}
        </div>
        <figcaption style="padding:14px 24px;font-size:0.88rem;color:#6b4c5b;border-top:1px solid var(--border)">
          <strong>Hành Trình Đề Xuất (${esc(r.days)}):</strong> ${esc(r.roadmapCaption)}
        </figcaption>
      `;
    }
  }
  $('#mapNorth')?.addEventListener('click', () => { activeTour = 'north'; renderAgencyMap(); });
  $('#mapCentral')?.addEventListener('click', () => { activeTour = 'central'; renderAgencyMap(); });
  $('#mapWest')?.addEventListener('click', () => { activeTour = 'west'; renderAgencyMap(); });
  renderAgencyMap();

  // Bình chọn vùng yêu thích (localStorage)
  const POLL_KEY = 'jp_region_poll_v1';
  const defaultPoll = { north: 39, central: 68, west: 54 };
  let pollData = JSON.parse(localStorage.getItem(POLL_KEY) || 'null') || { ...defaultPoll };
  let userVoted = localStorage.getItem('jp_region_voted') || '';

  function renderPoll() {
    const bars = $('#pollBars');
    const btns = $('#pollButtons');
    const totEl = $('#pollTotal');
    if (!bars || !btns) return;
    const total = pollData.north + pollData.central + pollData.west;
    if (totEl) totEl.textContent = `${total} lượt bình chọn`;

    const items = [
      ['north', 'Miền Bắc & Alps', 'Miền Bắc'],
      ['central', 'Miền Trung (Tokyo & Phú Sĩ)', 'Miền Trung'],
      ['west', 'Miền Tây & Nam (Kyoto – Okinawa)', 'Miền Tây'],
    ];
    bars.innerHTML = items
      .map(([id, name]) => {
        const pct = Math.round((pollData[id] / total) * 100);
        return `
          <div>
            <div style="display:flex;justify-content:space-between;font-size:0.82rem;margin-bottom:4px">
              <span style="font-weight:600">${name}</span>
              <span style="color:#6b4c5b">${pct}% (${pollData[id]})</span>
            </div>
            <div style="height:8px;background:#fce7f3;border-radius:999px;overflow:hidden">
              <div style="width:${pct}%;height:100%;background:${userVoted === id ? '#c98a4b' : '#d6336c'};transition:width 0.35s"></div>
            </div>
          </div>`;
      })
      .join('');

    btns.innerHTML = items
      .map(([id, , shortLbl]) => `<button type="button" class="btn btn-outline" data-v="${id}" ${userVoted ? 'disabled' : ''} style="flex:1;padding:7px 8px;font-size:0.78rem">${userVoted === id ? '✓ Đã chọn' : 'Chọn ' + shortLbl}</button>`)
      .join('');

    btns.querySelectorAll('button').forEach((b) =>
      b.addEventListener('click', () => {
        if (userVoted) return;
        const id = b.dataset.v;
        pollData[id] = (pollData[id] || 0) + 1;
        userVoted = id;
        localStorage.setItem(POLL_KEY, JSON.stringify(pollData));
        localStorage.setItem('jp_region_voted', id);
        renderPoll();
      })
    );
  }
  renderPoll();

  // 9. Sổ lưu niệm (localStorage)
  const GB_KEY = 'jp_guestbook_v2_vi';
  const seedGb = [
    { name: 'Minh Anh', country: 'TP. Hồ Chí Minh', region: 'Miền Trung (Tokyo & Phú Sĩ)', message: 'Mình vừa hạ Boss Đợt 10 (Quỷ Doremon!) trong Samurai Bảo Vệ Thành Cổ và mở trúng bí kíp Kiếm Thần Quyết cực đã!' },
    { name: 'Hoàng Nam', country: 'Hà Nội', region: 'Miền Tây & Miền Nam', message: 'Đi dạo dưới ngàn cổng Torii ở Kyoto buổi sáng và ăn bánh Takoyaki nóng hổi tại Osaka thật sự khó quên.' },
    { name: 'Thảo Vy', country: 'Đà Nẵng', region: 'Toàn Bộ Nhật Bản', message: 'Giao diện hoa anh đào hồng dịu mắt quá, đoạn phim AI học sinh Tokyo đi học dưới hoa rơi nhìn chân thật tuyệt vời!' },
  ];
  let gbEntries = JSON.parse(localStorage.getItem(GB_KEY) || 'null') || seedGb;

  function renderGuestbook() {
    const list = $('#guestbookList');
    if (!list) return;
    list.innerHTML = gbEntries
      .slice(0, 8)
      .map(
        (g) => `
      <article style="background:#fff;border:1px solid var(--border);border-left:4px solid #d6336c;border-radius:16px;padding:18px 20px;box-shadow:var(--shadow-sm)">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;margin-bottom:8px">
          <div><strong>${esc(g.name)}</strong> <span style="font-size:0.82rem;color:#8c6377">· 📍 ${esc(g.country)}</span></div>
          <span style="font-size:0.74rem;font-weight:700;background:#fff0f7;color:#d6336c;padding:3px 10px;border-radius:999px">${esc(g.region)}</span>
        </div>
        <p style="margin:0;font-size:0.92rem;color:#4a2b3a">“${esc(g.message)}”</p>
      </article>`
      )
      .join('');
  }
  renderGuestbook();

  $('#guestbookForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#gbName').value.trim();
    const country = $('#gbCountry').value.trim() || 'Việt Nam';
    const region = $('#gbRegion').value;
    const message = $('#gbMessage').value.trim();
    if (!name || message.length < 4) return;
    gbEntries.unshift({ name, country, region, message });
    localStorage.setItem(GB_KEY, JSON.stringify(gbEntries));
    $('#gbName').value = '';
    $('#gbCountry').value = '';
    $('#gbMessage').value = '';
    $('#gbStatus').textContent = 'Cảm ơn bạn! Lời lưu niệm đã được đăng lên trang.';
    renderGuestbook();
  });

  // 10. Trình chiếu 10 Slide Thuyết Trình (Tone Hoa Anh Đào)
  function renderSlideInner(slide) {
    if (slide.layout === 'cover') {
      return `
        <div style="background:linear-gradient(135deg,#831843 0%,#be185d 52%,#db2777 100%);color:#fff;border-radius:18px;padding:42px 38px;min-height:410px;display:flex;flex-direction:column;justify-content:space-between">
          <div>
            <span style="display:inline-block;background:rgba(255,255,255,0.16);border:1px solid rgba(251,207,232,0.55);color:#fce7f3;font-size:0.78rem;font-weight:700;padding:5px 14px;border-radius:999px;margin-bottom:18px">🌸 Đồ Án Web Văn Hóa, AI &amp; Lập Trình Game 2D</span>
            <h3 style="font-family:var(--font-serif);font-size:clamp(1.95rem,3.5vw,2.85rem);line-height:1.12;margin:0 0 12px">${esc(slide.title)}</h3>
            <p style="font-size:1.08rem;color:#fbcfe8;margin:0 0 22px;max-width:700px">${esc(slide.subtitle)}</p>
            <ul style="margin:0;padding-left:20px;display:flex;flex-direction:column;gap:8px;font-size:0.95rem;color:rgba(255,255,255,0.94)">
              ${slide.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}
            </ul>
          </div>
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-top:20px;border-top:1px solid rgba(255,255,255,0.22);margin-top:24px">
            <div style="display:flex;flex-wrap:wrap;gap:8px">
              ${slide.stack.map((c) => `<span style="background:#fff;color:#9d174d;font-size:0.78rem;font-weight:800;padding:4px 12px;border-radius:999px">${esc(c)}</span>`).join('')}
            </div>
            <span style="font-size:0.84rem;color:#fbcfe8">${esc(DATA.meta.studentName)} · ${esc(DATA.meta.studentId)}</span>
          </div>
        </div>`;
    }
    if (slide.layout === 'benchmark') {
      return `
        <p style="color:#6b4c5b;margin:0 0 20px">${esc(slide.lead)}</p>
        <div style="display:flex;flex-direction:column;gap:14px;margin-bottom:18px">
          ${slide.benchmarks
            .map(
              (b) => `
            <div style="background:#fff5f9;border:1px solid var(--border);border-radius:14px;padding:14px 18px">
              <div style="display:flex;justify-content:space-between;margin-bottom:8px;gap:10px">
                <strong>${esc(b.metric)}</strong>
                <span style="font-size:0.78rem;font-weight:800;color:#d6336c">Quy Trình Hợp Nhất: ${b.gemini}%</span>
              </div>
              <div style="display:grid;gap:6px">
                <div style="display:flex;align-items:center;gap:10px"><span style="width:120px;font-size:0.76rem;font-weight:700;color:#d6336c">AI Hợp Nhất</span><div style="flex:1;height:10px;background:#f8d9e7;border-radius:999px;overflow:hidden"><div style="width:${b.gemini}%;height:100%;background:linear-gradient(90deg,#d6336c,#f472b6,#e8a87c)"></div></div></div>
                <div style="display:flex;align-items:center;gap:10px"><span style="width:120px;font-size:0.74rem;color:#8c6377">Cách làm cũ A</span><div style="flex:1;height:7px;background:#ede4e8;border-radius:999px;overflow:hidden"><div style="width:${b.legacyA}%;height:100%;background:#b89ca9"></div></div></div>
                <div style="display:flex;align-items:center;gap:10px"><span style="width:120px;font-size:0.74rem;color:#8c6377">Cách làm cũ B</span><div style="flex:1;height:7px;background:#ede4e8;border-radius:999px;overflow:hidden"><div style="width:${b.legacyB}%;height:100%;background:#d6c3cc"></div></div></div>
              </div>
              <p style="margin:8px 0 0;font-size:0.8rem;color:#6b4c5b">${esc(b.note)}</p>
            </div>`
            )
            .join('')}
        </div>
        <div style="background:#fff0f7;border-left:4px solid #d6336c;border-radius:0 12px 12px 0;padding:12px 16px;font-size:0.88rem;font-weight:600;color:#831843">${esc(slide.callout)}</div>`;
    }
    if (slide.layout === 'matrix') {
      return `
        <p style="color:#6b4c5b;margin:0 0 18px">${esc(slide.lead)}</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px">
          ${slide.models
            .map(
              (m) => `
            <div style="background:#fff5f9;border:1.5px solid var(--border);border-top:4px solid ${m.color === 'gold' ? '#c98a4b' : m.color === 'dark' ? '#831843' : '#d6336c'};border-radius:16px;padding:18px">
              <div style="font-size:0.74rem;font-weight:700;text-transform:uppercase;color:#d6336c">${esc(m.role)}</div>
              <h4 style="font-family:var(--font-serif);font-size:1.2rem;margin:4px 0 10px">${esc(m.name)}</h4>
              <ul style="margin:0;padding-left:18px;font-size:0.86rem;color:#4a2b3a;display:flex;flex-direction:column;gap:6px">
                ${m.tasks.map((t) => `<li>${esc(t)}</li>`).join('')}
              </ul>
            </div>`
            )
            .join('')}
        </div>`;
    }
    if (slide.layout === 'prompt') {
      return `
        <p style="color:#6b4c5b;margin:0 0 18px">${esc(slide.lead)}</p>
        <div class="prompt-grid">
          <div style="background:#240d19;color:#fdf2f8;border-radius:16px;padding:20px">
            <div style="color:#fbcfe8;font-size:0.8rem;font-weight:700;margin-bottom:10px">▸ ${esc(slide.promptTitle)}</div>
            <pre style="margin:0;white-space:pre-wrap;font-family:ui-monospace,Consolas,monospace;font-size:0.82rem;line-height:1.58;color:#fce7f3">${esc(slide.promptText)}</pre>
          </div>
          <div style="background:#fff5f9;border:1px solid #f4c6db;border-radius:16px;padding:20px">
            <h4 style="font-family:var(--font-serif);font-size:1.15rem;margin:0 0 12px;color:#9d174d">${esc(slide.resultTitle)}</h4>
            <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:9px;font-size:0.88rem;color:#3d1f2d">
              ${slide.resultItems.map((it) => `<li>${esc(it)}</li>`).join('')}
            </ul>
          </div>
        </div>`;
    }
    if (slide.layout === 'comparison') {
      return `
        <p style="color:#6b4c5b;margin:0 0 18px">${esc(slide.lead)}</p>
        <div style="overflow-x:auto;border:1px solid var(--border);border-radius:16px">
          <table style="width:100%;border-collapse:collapse;font-size:0.9rem">
            <thead><tr style="background:#9d174d;color:#fff;text-align:left"><th style="padding:12px 16px">Hạng Mục</th><th style="padding:12px 16px">Cách Làm Thông Thường</th><th style="padding:12px 16px">Kiến Trúc Nhật Bản Hoa Anh Đào</th></tr></thead>
            <tbody>
              ${slide.rows.map((r, i) => `<tr style="background:${i % 2 ? '#fff5f9' : '#fff'};border-top:1px solid var(--border)"><td style="padding:12px 16px;font-weight:700">${esc(r.feature)}</td><td style="padding:12px 16px;color:#8c6377">${esc(r.oldWay)}</td><td style="padding:12px 16px;color:#9d174d;font-weight:600">${esc(r.newWay)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>`;
    }
    if (slide.layout === 'closing') {
      return `
        <div style="background:#fff5f9;border:1.5px solid var(--border);border-radius:18px;padding:28px">
          <p style="font-family:var(--font-serif);font-style:italic;color:#d6336c;font-size:1.14rem;margin:0 0 20px">${esc(slide.subtitle)}</p>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin-bottom:20px">
            ${slide.credits.map((c) => `<div style="background:#fff;border:1px solid var(--border);border-left:4px solid #d6336c;border-radius:0 12px 12px 0;padding:12px 14px"><div style="font-size:0.75rem;font-weight:700;color:#d6336c;text-transform:uppercase">${esc(c.label)}</div><div style="font-size:0.9rem;font-weight:600;margin-top:4px">${esc(c.value)}</div></div>`).join('')}
          </div>
          <div style="font-size:0.86rem;color:#6b4c5b">🖨️ ${esc(slide.ctaNote)}</div>
        </div>`;
    }
    return `
      <p style="color:#6b4c5b;margin:0 0 18px">${esc(slide.lead)}</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px">
        <div style="background:#fff5f9;border:1px solid var(--border);border-top:3px solid #d6336c;border-radius:16px;padding:20px">
          <h4 style="font-family:var(--font-serif);font-size:1.2rem;margin:0 0 12px;color:#9d174d">${esc(slide.leftTitle)}</h4>
          <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:8px;font-size:0.9rem">${slide.leftItems.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
        </div>
        <div style="background:#fffafc;border:1px solid #f4c6db;border-top:3px solid #c98a4b;border-radius:16px;padding:20px">
          <h4 style="font-family:var(--font-serif);font-size:1.2rem;margin:0 0 12px">${esc(slide.rightTitle)}</h4>
          <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:8px;font-size:0.9rem">${slide.rightItems.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
        </div>
      </div>`;
  }

  let slideIdx = 0;
  const deckStage = $('#deckStage');
  const printAll = $('#printDeckAll');

  function renderDeck() {
    if (!deckStage) return;
    const total = DATA.slides.length;
    const slide = DATA.slides[slideIdx];
    deckStage.innerHTML = `
      <div class="deck-header">
        <span style="font-size:0.8rem;font-weight:800;color:#d6336c;letter-spacing:0.08em;text-transform:uppercase">${esc(slide.tag)}</span>
        <span style="font-size:0.84rem;font-weight:700;color:#6b4c5b">Trang ${slideIdx + 1} / ${total}</span>
      </div>
      ${slide.layout !== 'cover' ? `<h3 style="font-family:var(--font-serif);font-size:clamp(1.5rem,2.5vw,2.02rem);margin:0 0 14px">${esc(slide.title)}</h3>` : ''}
      ${renderSlideInner(slide)}
      <div class="deck-controls">
        <button type="button" class="btn btn-outline" id="slidePrev" ${slideIdx === 0 ? 'disabled' : ''} style="padding:9px 18px">← Trang Trước</button>
        <div class="deck-dots">
          ${DATA.slides.map((s, i) => `<button type="button" class="deck-dot ${i === slideIdx ? 'active' : ''}" data-s="${i}" aria-label="Trang ${i + 1}"></button>`).join('')}
        </div>
        <button type="button" class="btn btn-primary" id="slideNext" ${slideIdx === total - 1 ? 'disabled' : ''} style="padding:9px 18px">Trang Sau →</button>
      </div>`;

    $('#slidePrev')?.addEventListener('click', () => { if (slideIdx > 0) { slideIdx--; renderDeck(); } });
    $('#slideNext')?.addEventListener('click', () => { if (slideIdx < total - 1) { slideIdx++; renderDeck(); } });
    deckStage.querySelectorAll('.deck-dot').forEach((d) =>
      d.addEventListener('click', () => { slideIdx = Number(d.dataset.s); renderDeck(); })
    );
  }
  renderDeck();

  if (printAll) {
    printAll.innerHTML = DATA.slides
      .map(
        (s, i) => `
      <div class="print-slide">
        <div style="display:flex;justify-content:space-between;margin-bottom:10px;font-size:0.8rem;font-weight:700;color:#d6336c">
          <span>${esc(s.tag)}</span><span>Trang ${i + 1} / ${DATA.slides.length}</span>
        </div>
        ${s.layout !== 'cover' ? `<h3 style="font-family:var(--font-serif);font-size:1.7rem;margin:0 0 12px">${esc(s.title)}</h3>` : ''}
        ${renderSlideInner(s)}
      </div>`
      )
      .join('');
  }

  $('#exportPdfBtn')?.addEventListener('click', () => window.print());

  window.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
    if (e.key === 'ArrowRight' && slideIdx < DATA.slides.length - 1) { slideIdx++; renderDeck(); }
    if (e.key === 'ArrowLeft' && slideIdx > 0) { slideIdx--; renderDeck(); }
  });
})();
