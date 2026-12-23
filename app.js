(function () {
  const DATA = window.JAPAN_DATA;
  if (!DATA) return;

  const $ = (sel) => document.querySelector(sel);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  // Mobile menu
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

  // Footer student meta
  const footerStudent = $('#footerStudent');
  if (footerStudent) {
    footerStudent.textContent = `${DATA.meta.studentName} · ${DATA.meta.studentId}`;
  }

  // 1. Render History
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

  // 2. Render 4 Destinations & 5 Dishes
  const destEl = $('#destGrid');
  if (destEl) {
    destEl.innerHTML = DATA.destinations
      .map(
        (d) => `
      <article class="dest-card">
        <div class="dest-img-wrap">
          <img src="${esc(d.image)}" alt="${esc(d.name)} in ${esc(d.province)}" loading="lazy" />
          <span class="badge-overlay">${esc(d.badge)}</span>
        </div>
        <div class="dest-body">
          <div class="dest-meta">${esc(d.province)}</div>
          <h3>${esc(d.name)}</h3>
          <p>${esc(d.description)}</p>
          <div class="dest-best"><strong>Best for:</strong> ${esc(d.bestFor)}</div>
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

  // 3. Render 12-Prefecture Art Gallery + Filter + Lightbox
  let activeRegion = 'All';
  const galleryFilters = $('#galleryFilters');
  const galleryGrid = $('#galleryGrid');
  const lightbox = $('#lightboxModal');

  function renderGallery() {
    if (!galleryFilters || !galleryGrid) return;
    const regions = ['All', 'North', 'Central', 'West', 'South'];
    galleryFilters.innerHTML = regions
      .map((r) => {
        const count = r === 'All' ? DATA.provinces.length : DATA.provinces.filter((p) => p.region === r).length;
        return `<button type="button" class="filter-btn ${activeRegion === r ? 'active' : ''}" data-region="${r}">${r === 'All' ? 'All Japan' : r + ' Japan'} (${count})</button>`;
      })
      .join('');

    galleryFilters.querySelectorAll('button').forEach((btn) =>
      btn.addEventListener('click', () => {
        activeRegion = btn.dataset.region;
        renderGallery();
      })
    );

    const list = activeRegion === 'All' ? DATA.provinces : DATA.provinces.filter((p) => p.region === activeRegion);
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
        $('#lightboxMeta').textContent = `📍 ${item.province} · ${item.region} Japan`;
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

  // 4. Poster PNG Export (Japan Archipelago + Mount Fuji Diptych)
  const dlBtn = $('#downloadPosterBtn');
  if (dlBtn) {
    dlBtn.addEventListener('click', async () => {
      dlBtn.disabled = true;
      dlBtn.textContent = 'Exporting PNG…';
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 1600;
        canvas.height = 1000;
        const ctx = canvas.getContext('2d');

        const grad = ctx.createLinearGradient(0, 0, 740, 1000);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.6, '#fff5f4');
        grad.addColorStop(1, '#fce6e6');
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
        rg.addColorStop(0, 'rgba(12,14,20,0.46)');
        rg.addColorStop(0.4, 'rgba(12,14,20,0.05)');
        rg.addColorStop(1, 'rgba(12,14,20,0.78)');
        ctx.fillStyle = rg;
        ctx.fillRect(rx, 0, rw, rh);
        ctx.restore();

        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(738, 0, 4, 1000);
        ctx.font = '700 20px sans-serif';
        ctx.fillText('OFFICIAL CULTURAL HERITAGE POSTER', 60, 82);
        ctx.fillStyle = '#18181b';
        ctx.font = '700 76px Georgia, serif';
        ctx.fillText('JAPAN', 56, 166);
        ctx.fillStyle = '#b91c1c';
        ctx.font = 'italic 600 30px Georgia, serif';
        ctx.fillText('Where Sakura Meets Eternal Heritage', 60, 214);

        // Draw stylized Japan islands onto left panel
        ctx.save();
        ctx.translate(105, 255);
        ctx.scale(1.45, 1.45);
        ctx.fillStyle = '#b91c1c';
        ctx.strokeStyle = '#c6972c';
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
        // Markers
        const pts = [[294, 86, 'Hokkaido'], [268, 248, 'Tokyo'], [250, 268, 'Mt. Fuji'], [192, 296, 'Kyoto']];
        pts.forEach(([x, y, lbl]) => {
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#18181b';
          ctx.font = '700 12px sans-serif';
          ctx.fillText(lbl, x + 9, y + 4);
        });
        ctx.restore();

        ctx.fillStyle = '#fbbf24';
        ctx.font = '700 22px sans-serif';
        ctx.fillText('MOUNT FUJI · YAMANASHI', 800, 86);
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 44px Georgia, serif';
        ctx.fillText('Sacred Peak of the Rising Sun', 800, 872);

        const a = document.createElement('a');
        a.download = 'japan-mt-fuji-poster.png';
        a.href = canvas.toDataURL('image/png');
        a.click();
      } finally {
        dlBtn.disabled = false;
        dlBtn.textContent = '⬇ Download Poster (PNG)';
      }
    });
  }

  // 5. 100% AI Photorealistic Video Chapters + Synchronized Koto/Taiko Audio!
  const chapters = [
    { time: 0, label: '0:00 · Tokyo School Morning', desc: 'Golden morning in Tokyo — high school students walk happily to class beneath drifting sakura petals.' },
    { time: 6.2, label: '0:06 · Matsuri Night Market', desc: 'Smiling Matsuri night-market vendors serve steaming takoyaki under glowing red and white lanterns.' },
    { time: 12.2, label: '0:12 · Kimono & Candied Apples', desc: 'Friends in floral yukata & kimono lift glossy crimson candied apples (ringo ame) and laugh warmly.' },
    { time: 18.2, label: '0:18 · Hanabi Fireworks Night', desc: 'Cheering riverside crowds in kimono raise their arms as grand Hanabi fireworks explode across the sky.' },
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
      const idx = t < 6 ? 0 : t < 12 ? 1 : t < 18 ? 2 : 3;
      if (idx !== activeCh) {
        activeCh = idx;
        if (chDesc) chDesc.textContent = chapters[activeCh].desc;
        renderChapters();
      }
    });
  }

  // 6. Game Best Scores Preview (localStorage)
  const samuraiBest = $('#samuraiBestBadge');
  if (samuraiBest) {
    const best = Number(localStorage.getItem('jp_samurai_highscore') || 0);
    samuraiBest.textContent = best > 0 ? `🏆 Best Score: ${best}` : '🏆 Endless Boss-Rush Ready';
  }
  const battleBestBox = $('#battleBestBox');
  if (battleBestBox) {
    const scores = JSON.parse(localStorage.getItem('jp_battle_scores') || '[]');
    if (scores.length) {
      battleBestBox.innerHTML =
        `<strong style="color:#8b1218;display:block;margin-bottom:4px">🏆 Local Arena Champions</strong>` +
        scores.slice(0, 3).map((s, i) => `<div>#${i + 1} <strong>${esc(s.name)}</strong> — ${s.score} pts (${esc(s.rank)})</div>`).join('');
    } else {
      battleBestBox.textContent = '🏆 No matches recorded yet — be the first Shogun Scholar!';
    }
  }

  // 7. How to Visit
  const visitGrid = $('#visitGrid');
  if (visitGrid) {
    visitGrid.innerHTML = DATA.transport
      .map(
        (t) => `
      <article class="visit-card ${t.featured ? 'featured' : ''}">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
          <span style="font-size:1.55rem">${t.icon}</span>
          <span style="font-size:0.74rem;font-weight:700;padding:4px 10px;border-radius:999px;background:${t.featured ? '#fef3c7' : '#f4f4f5'};color:${t.featured ? '#92400e' : '#52525b'}">${esc(t.tag)}</span>
        </div>
        <h3 style="font-family:var(--font-serif);font-size:1.28rem;margin:0 0 10px">${esc(t.title)}</h3>
        <p style="margin:0 0 14px;font-size:0.93rem;color:#52525b">${esc(t.summary)}</p>
        <div style="font-size:0.83rem;padding-top:12px;border-top:1px dashed var(--border)"><strong style="color:#b91c1c">Pro Tip:</strong> ${esc(t.tip)}</div>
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
        <div style="font-size:0.78rem;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#fde68a;margin-bottom:6px">${esc(s.highlight)}</div>
        <h4 style="font-family:var(--font-serif);font-size:1.38rem;margin:0 0 10px">${esc(s.season)}</h4>
        <p style="margin:0;font-size:0.93rem;color:rgba(255,255,255,0.88)">${esc(s.details)}</p>
      </div>`
      )
      .join('');
  }

  // 8. Interactive Travel Agency Map + Dynamic Photo Roadmap + Poll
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

    const colors = { north: ['#b91c1c', '#fca5a5'], central: ['#b91c1c', '#f87171'], west: ['#b91c1c', '#fecaca'] };
    keys.forEach((k) => {
      const cap = k.charAt(0).toUpperCase() + k.slice(1);
      const p = $(`#path${cap}`);
      const l = $(`#lbl${cap}`);
      if (p) p.setAttribute('fill', activeTour === k ? colors[k][0] : colors[k][1]);
      if (l) l.setAttribute('fill', activeTour === k ? '#b91c1c' : '#52525b');
    });
    const ok = $('#pathOkinawa');
    if (ok) ok.setAttribute('fill', activeTour === 'west' ? '#b91c1c' : '#fecaca');

    const r = DATA.agencyRegions[activeTour];
    agencyDetail.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;margin-bottom:12px">
        <span style="background:#fff1f2;color:#b91c1c;font-weight:700;font-size:0.76rem;padding:5px 12px;border-radius:999px">${esc(r.badge)}</span>
        <span style="font-size:0.85rem;font-weight:700;color:#8b1218">Recommended Stay: ${esc(r.days)}</span>
      </div>
      <h3 style="font-family:var(--font-serif);font-size:1.8rem;margin:0 0 6px">${esc(r.name)}</h3>
      <p style="margin:0 0 12px;color:#b91c1c;font-weight:600;font-size:0.96rem">${esc(r.subtitle)}</p>
      <p style="margin:0 0 18px;color:#52525b;font-size:0.94rem">${esc(r.pitch)}</p>
      <div style="background:#fcf9f6;border:1px solid var(--border);border-radius:12px;padding:10px 14px;font-size:0.86rem;margin-bottom:18px">
        ✈️ <strong>Arrival Gateway:</strong> ${esc(r.hub)}
      </div>
      <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:18px">
        ${r.stops
          .map(
            (st) => `
          <div style="border-left:3px solid #b91c1c;background:#fffdfd;border-top:1px solid #f2e8e6;border-right:1px solid #f2e8e6;border-bottom:1px solid #f2e8e6;border-radius:0 12px 12px 0;padding:12px 16px">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
              <span style="background:#b91c1c;color:#fff;font-size:0.72rem;font-weight:700;padding:2px 9px;border-radius:999px">${esc(st.day)}</span>
              <strong>${esc(st.city)}</strong>
              <span style="font-size:0.8rem;color:#71717a">· ${esc(st.province)}</span>
            </div>
            <p style="margin:0;font-size:0.88rem;color:#52525b">${esc(st.highlights)}</p>
          </div>`
          )
          .join('')}
      </div>
      <div class="agency-two">
        <div style="background:#fcf9f6;border:1px solid var(--border);border-radius:12px;padding:14px">
          <div style="font-size:0.8rem;font-weight:700;color:#b91c1c;margin-bottom:6px">🚄 Agency Transit Tip</div>
          <p style="margin:0;font-size:0.83rem;color:#52525b">${esc(r.transit)}</p>
        </div>
        <div style="background:#fcf9f6;border:1px solid var(--border);border-radius:12px;padding:14px">
          <div style="font-size:0.8rem;font-weight:700;color:#b91c1c;margin-bottom:6px">🍜 Must-Try Dishes</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px">
            ${r.dishes.map((d) => `<span style="font-size:0.76rem;font-weight:600;background:#fff;border:1px solid #ecd9d4;padding:3px 9px;border-radius:999px">${esc(d)}</span>`).join('')}
          </div>
        </div>
      </div>
    `;

    // Sync Visual Photo Itinerary Roadmap below!
    if (regionalRoadmapFigure) {
      regionalRoadmapFigure.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding:18px 24px;border-bottom:1px solid var(--border);background:#fffafa">
          <div>
            <span style="font-size:0.74rem;font-weight:700;text-transform:uppercase;letter-spacing:0.12em;color:#b91c1c">${esc(r.badge)} · ${esc(r.days)}</span>
            <h3 style="font-family:var(--font-serif);font-size:1.4rem;margin:2px 0 0">${esc(r.name)} — Visual Day-by-Day Roadmap</h3>
          </div>
          <span style="font-size:0.8rem;color:#8b1218;font-weight:700">Click North / Central / West tabs above to switch!</span>
        </div>
        <div class="roadmap-strip">
          ${r.stops
            .map(
              (st, idx) => `
            <div class="roadmap-stop-card js-zoom-sheet" style="cursor:zoom-in" data-src="${esc(st.image)}" data-meta="${esc(st.day)} · ${esc(st.province)}" data-title="${esc(st.city)}" data-cap="${esc(st.highlights)}">
              <span class="roadmap-step-num">${esc(st.day)}</span>
              <img src="${esc(st.image)}" alt="${esc(st.city)}" loading="lazy" />
              <div class="roadmap-stop-body">
                <div style="font-size:0.72rem;font-weight:700;color:#b91c1c;text-transform:uppercase">Stop ${idx + 1} · ${esc(st.province)}</div>
                <strong style="font-family:var(--font-serif);font-size:1.05rem;display:block;margin:2px 0 4px">${esc(st.city)}</strong>
                <p style="margin:0;font-size:0.8rem;color:#52525b">${esc(st.highlights)}</p>
              </div>
            </div>`
            )
            .join('')}
        </div>
        <figcaption style="padding:14px 24px;font-size:0.88rem;color:#52525b;border-top:1px solid var(--border)">
          <strong>Curated ${esc(r.days)} Flow:</strong> ${esc(r.roadmapCaption)}
        </figcaption>
      `;
    }
  }
  $('#mapNorth')?.addEventListener('click', () => { activeTour = 'north'; renderAgencyMap(); });
  $('#mapCentral')?.addEventListener('click', () => { activeTour = 'central'; renderAgencyMap(); });
  $('#mapWest')?.addEventListener('click', () => { activeTour = 'west'; renderAgencyMap(); });
  renderAgencyMap();

  // Traveler Poll (localStorage)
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
    if (totEl) totEl.textContent = `${total} votes`;

    const items = [
      ['north', 'North & Alpine Japan'],
      ['central', 'Central (Tokyo & Fuji)'],
      ['west', 'West & South (Kyoto–Okinawa)'],
    ];
    bars.innerHTML = items
      .map(([id, name]) => {
        const pct = Math.round((pollData[id] / total) * 100);
        return `
          <div>
            <div style="display:flex;justify-content:space-between;font-size:0.82rem;margin-bottom:4px">
              <span style="font-weight:600">${name}</span>
              <span style="color:#52525b">${pct}% (${pollData[id]})</span>
            </div>
            <div style="height:8px;background:#f4e8e8;border-radius:999px;overflow:hidden">
              <div style="width:${pct}%;height:100%;background:${userVoted === id ? '#c6972c' : '#b91c1c'};transition:width 0.35s"></div>
            </div>
          </div>`;
      })
      .join('');

    btns.innerHTML = items
      .map(([id]) => `<button type="button" class="btn btn-outline" data-v="${id}" ${userVoted ? 'disabled' : ''} style="flex:1;padding:7px 10px;font-size:0.78rem">${userVoted === id ? '✓ Voted' : 'Vote ' + id[0].toUpperCase() + id.slice(1)}</button>`)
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

  // 9. Guestbook (localStorage)
  const GB_KEY = 'jp_guestbook_v1';
  const seedGb = [
    { name: 'Minh Anh', country: 'Vietnam', region: 'Central Japan (Tokyo & Fuji)', message: 'Beat Wave 10 Boss (Quỷ Doremon!) in Samurai Defender and rolled Kiếm Thần Quyết from the Bí Kíp scroll!' },
    { name: 'Emma Carter', country: 'Canada', region: 'Western & Southern Japan', message: 'Walking through Fushimi Inari at sunrise and eating sizzling Osaka takoyaki was pure magic.' },
    { name: 'Riku Watanabe', country: 'Japan', region: 'All of Japan', message: 'The Tokyo sakura morning to Hanabi fireworks AI film really captures summer Matsuri nostalgia!' },
  ];
  let gbEntries = JSON.parse(localStorage.getItem(GB_KEY) || 'null') || seedGb;

  function renderGuestbook() {
    const list = $('#guestbookList');
    if (!list) return;
    list.innerHTML = gbEntries
      .slice(0, 8)
      .map(
        (g) => `
      <article style="background:#fff;border:1px solid var(--border);border-left:4px solid #b91c1c;border-radius:16px;padding:18px 20px;box-shadow:var(--shadow-sm)">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;margin-bottom:8px">
          <div><strong>${esc(g.name)}</strong> <span style="font-size:0.82rem;color:#71717a">· 🌍 ${esc(g.country)}</span></div>
          <span style="font-size:0.74rem;font-weight:700;background:#fff1f2;color:#b91c1c;padding:3px 10px;border-radius:999px">${esc(g.region)}</span>
        </div>
        <p style="margin:0;font-size:0.92rem;color:#3f3f46">“${esc(g.message)}”</p>
      </article>`
      )
      .join('');
  }
  renderGuestbook();

  $('#guestbookForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#gbName').value.trim();
    const country = $('#gbCountry').value.trim() || 'Global Traveler';
    const region = $('#gbRegion').value;
    const message = $('#gbMessage').value.trim();
    if (!name || message.length < 4) return;
    gbEntries.unshift({ name, country, region, message });
    localStorage.setItem(GB_KEY, JSON.stringify(gbEntries));
    $('#gbName').value = '';
    $('#gbCountry').value = '';
    $('#gbMessage').value = '';
    $('#gbStatus').textContent = 'Thank you! Your reflection has been posted.';
    renderGuestbook();
  });

  // 10. Presentation Deck Engine
  function renderSlideInner(slide) {
    if (slide.layout === 'cover') {
      return `
        <div style="background:linear-gradient(135deg,#8b1218 0%,#b91c1c 56%,#450a0a 100%);color:#fff;border-radius:18px;padding:42px 38px;min-height:410px;display:flex;flex-direction:column;justify-content:space-between">
          <div>
            <span style="display:inline-block;background:rgba(255,255,255,0.14);border:1px solid rgba(253,230,138,0.45);color:#fde68a;font-size:0.78rem;font-weight:700;padding:5px 14px;border-radius:999px;margin-bottom:18px">✦ Academic AI &amp; Game Engineering Showcase</span>
            <h3 style="font-family:var(--font-serif);font-size:clamp(2rem,3.6vw,2.9rem);line-height:1.1;margin:0 0 12px">${esc(slide.title)}</h3>
            <p style="font-size:1.1rem;color:#fde68a;margin:0 0 22px;max-width:680px">${esc(slide.subtitle)}</p>
            <ul style="margin:0;padding-left:20px;display:flex;flex-direction:column;gap:8px;font-size:0.95rem;color:rgba(255,255,255,0.92)">
              ${slide.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}
            </ul>
          </div>
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-top:20px;border-top:1px solid rgba(255,255,255,0.2);margin-top:24px">
            <div style="display:flex;flex-wrap:wrap;gap:8px">
              ${slide.stack.map((c) => `<span style="background:#fff;color:#8b1218;font-size:0.78rem;font-weight:800;padding:4px 12px;border-radius:999px">${esc(c)}</span>`).join('')}
            </div>
            <span style="font-size:0.84rem;color:#fde68a">${esc(DATA.meta.studentName)} · ${esc(DATA.meta.studentId)}</span>
          </div>
        </div>`;
    }
    if (slide.layout === 'benchmark') {
      return `
        <p style="color:#52525b;margin:0 0 20px">${esc(slide.lead)}</p>
        <div style="display:flex;flex-direction:column;gap:14px;margin-bottom:18px">
          ${slide.benchmarks
            .map(
              (b) => `
            <div style="background:#fcf9f6;border:1px solid var(--border);border-radius:14px;padding:14px 18px">
              <div style="display:flex;justify-content:space-between;margin-bottom:8px">
                <strong>${esc(b.metric)}</strong>
                <span style="font-size:0.78rem;font-weight:800;color:#b91c1c">Unified Pipeline: ${b.gemini}%</span>
              </div>
              <div style="display:grid;gap:6px">
                <div style="display:flex;align-items:center;gap:10px"><span style="width:110px;font-size:0.76rem;font-weight:700;color:#b91c1c">Unified AI</span><div style="flex:1;height:10px;background:#f1e4e4;border-radius:999px;overflow:hidden"><div style="width:${b.gemini}%;height:100%;background:linear-gradient(90deg,#b91c1c,#ef4444,#f59e0b)"></div></div></div>
                <div style="display:flex;align-items:center;gap:10px"><span style="width:110px;font-size:0.74rem;color:#71717a">Legacy Split A</span><div style="flex:1;height:7px;background:#e4e4e7;border-radius:999px;overflow:hidden"><div style="width:${b.legacyA}%;height:100%;background:#a1a1aa"></div></div></div>
                <div style="display:flex;align-items:center;gap:10px"><span style="width:110px;font-size:0.74rem;color:#71717a">Legacy Split B</span><div style="flex:1;height:7px;background:#e4e4e7;border-radius:999px;overflow:hidden"><div style="width:${b.legacyB}%;height:100%;background:#d4d4d8"></div></div></div>
              </div>
              <p style="margin:8px 0 0;font-size:0.8rem;color:#52525b">${esc(b.note)}</p>
            </div>`
            )
            .join('')}
        </div>
        <div style="background:#fff1f2;border-left:4px solid #b91c1c;border-radius:0 12px 12px 0;padding:12px 16px;font-size:0.88rem;font-weight:600;color:#881337">${esc(slide.callout)}</div>`;
    }
    if (slide.layout === 'matrix') {
      return `
        <p style="color:#52525b;margin:0 0 18px">${esc(slide.lead)}</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px">
          ${slide.models
            .map(
              (m) => `
            <div style="background:#fcf9f6;border:1.5px solid var(--border);border-top:4px solid ${m.color === 'gold' ? '#c6972c' : m.color === 'dark' ? '#18181b' : '#b91c1c'};border-radius:16px;padding:18px">
              <div style="font-size:0.74rem;font-weight:700;text-transform:uppercase;color:#b91c1c">${esc(m.role)}</div>
              <h4 style="font-family:var(--font-serif);font-size:1.22rem;margin:4px 0 10px">${esc(m.name)}</h4>
              <ul style="margin:0;padding-left:18px;font-size:0.86rem;color:#3f3f46;display:flex;flex-direction:column;gap:6px">
                ${m.tasks.map((t) => `<li>${esc(t)}</li>`).join('')}
              </ul>
            </div>`
            )
            .join('')}
        </div>`;
    }
    if (slide.layout === 'prompt') {
      return `
        <p style="color:#52525b;margin:0 0 18px">${esc(slide.lead)}</p>
        <div class="prompt-grid">
          <div style="background:#18181b;color:#f4f4f5;border-radius:16px;padding:20px">
            <div style="color:#fde68a;font-size:0.8rem;font-weight:700;margin-bottom:10px">▸ ${esc(slide.promptTitle)}</div>
            <pre style="margin:0;white-space:pre-wrap;font-family:ui-monospace,Consolas,monospace;font-size:0.82rem;line-height:1.58;color:#e4e4e7">${esc(slide.promptText)}</pre>
          </div>
          <div style="background:#fff8f8;border:1px solid #f2dada;border-radius:16px;padding:20px">
            <h4 style="font-family:var(--font-serif);font-size:1.15rem;margin:0 0 12px;color:#8b1218">${esc(slide.resultTitle)}</h4>
            <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:9px;font-size:0.88rem;color:#27272a">
              ${slide.resultItems.map((it) => `<li>${esc(it)}</li>`).join('')}
            </ul>
          </div>
        </div>`;
    }
    if (slide.layout === 'comparison') {
      return `
        <p style="color:#52525b;margin:0 0 18px">${esc(slide.lead)}</p>
        <div style="overflow-x:auto;border:1px solid var(--border);border-radius:16px">
          <table style="width:100%;border-collapse:collapse;font-size:0.9rem">
            <thead><tr style="background:#8b1218;color:#fff;text-align:left"><th style="padding:12px 16px">Dimension</th><th style="padding:12px 16px">Basic Reference</th><th style="padding:12px 16px">Japan Heritage Architecture</th></tr></thead>
            <tbody>
              ${slide.rows.map((r, i) => `<tr style="background:${i % 2 ? '#fcf9f6' : '#fff'};border-top:1px solid var(--border)"><td style="padding:12px 16px;font-weight:700">${esc(r.feature)}</td><td style="padding:12px 16px;color:#71717a">${esc(r.oldWay)}</td><td style="padding:12px 16px;color:#8b1218;font-weight:600">${esc(r.newWay)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>`;
    }
    if (slide.layout === 'closing') {
      return `
        <div style="background:#fcf9f6;border:1.5px solid var(--border);border-radius:18px;padding:28px">
          <p style="font-family:var(--font-serif);font-style:italic;color:#b91c1c;font-size:1.14rem;margin:0 0 20px">${esc(slide.subtitle)}</p>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin-bottom:20px">
            ${slide.credits.map((c) => `<div style="background:#fff;border:1px solid var(--border);border-left:4px solid #b91c1c;border-radius:0 12px 12px 0;padding:12px 14px"><div style="font-size:0.75rem;font-weight:700;color:#b91c1c;text-transform:uppercase">${esc(c.label)}</div><div style="font-size:0.9rem;font-weight:600;margin-top:4px">${esc(c.value)}</div></div>`).join('')}
          </div>
          <div style="font-size:0.86rem;color:#52525b">🖨️ ${esc(slide.ctaNote)}</div>
        </div>`;
    }
    return `
      <p style="color:#52525b;margin:0 0 18px">${esc(slide.lead)}</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px">
        <div style="background:#fcf9f6;border:1px solid var(--border);border-top:3px solid #b91c1c;border-radius:16px;padding:20px">
          <h4 style="font-family:var(--font-serif);font-size:1.22rem;margin:0 0 12px;color:#8b1218">${esc(slide.leftTitle)}</h4>
          <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:8px;font-size:0.9rem">${slide.leftItems.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
        </div>
        <div style="background:#fff8f8;border:1px solid #f0d4d4;border-top:3px solid #c6972c;border-radius:16px;padding:20px">
          <h4 style="font-family:var(--font-serif);font-size:1.22rem;margin:0 0 12px">${esc(slide.rightTitle)}</h4>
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
        <span style="font-size:0.8rem;font-weight:800;color:#b91c1c;letter-spacing:0.08em;text-transform:uppercase">${esc(slide.tag)}</span>
        <span style="font-size:0.84rem;font-weight:700;color:#52525b">Slide ${slideIdx + 1} / ${total}</span>
      </div>
      ${slide.layout !== 'cover' ? `<h3 style="font-family:var(--font-serif);font-size:clamp(1.5rem,2.5vw,2.05rem);margin:0 0 14px">${esc(slide.title)}</h3>` : ''}
      ${renderSlideInner(slide)}
      <div class="deck-controls">
        <button type="button" class="btn btn-outline" id="slidePrev" ${slideIdx === 0 ? 'disabled' : ''} style="padding:9px 18px">← Previous</button>
        <div class="deck-dots">
          ${DATA.slides.map((s, i) => `<button type="button" class="deck-dot ${i === slideIdx ? 'active' : ''}" data-s="${i}" aria-label="Slide ${i + 1}"></button>`).join('')}
        </div>
        <button type="button" class="btn btn-primary" id="slideNext" ${slideIdx === total - 1 ? 'disabled' : ''} style="padding:9px 18px">Next →</button>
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
        <div style="display:flex;justify-content:space-between;margin-bottom:10px;font-size:0.8rem;font-weight:700;color:#b91c1c">
          <span>${esc(s.tag)}</span><span>Slide ${i + 1} / ${DATA.slides.length}</span>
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
