// HD Cel-Shaded 60fps Articulated Anime Boss Renderer for Samurai Defender
// Draws all 6 Bosses at crisp native Canvas resolution with smooth skeletal motion,
// layered anime shading, dynamic capes/hair/weapons, and additive aura VFX (zero blur!).
window.BOSS_RENDERER = (function () {
  const INK = '#120810';

  function drawBlade(ctx, len, w, bladeCol1, bladeCol2, glowCol, hiltCol) {
    ctx.save();
    // Glowing energy edge
    if (glowCol) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.shadowColor = glowCol;
      ctx.shadowBlur = 14;
      ctx.strokeStyle = glowCol;
      ctx.lineWidth = w * 1.15;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.quadraticCurveTo(len * 0.55, -w * 0.65, len, -w * 0.25);
      ctx.stroke();
      ctx.restore();
    }
    // Curved metallic katana blade
    const g = ctx.createLinearGradient(0, -w, len, w);
    g.addColorStop(0, bladeCol1);
    g.addColorStop(0.55, '#ffffff');
    g.addColorStop(1, bladeCol2);
    ctx.fillStyle = g;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(8, -w * 0.45);
    ctx.quadraticCurveTo(len * 0.58, -w * 0.95, len, -w * 0.3);
    ctx.lineTo(len - 7, w * 0.35);
    ctx.quadraticCurveTo(len * 0.55, w * 0.12, 8, w * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tsuba (golden guard)
    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(4, -w * 1.15, 6, w * 2.3, 2);
    ctx.fill();
    ctx.stroke();

    // Wrapped hilt (Tsuka)
    ctx.fillStyle = hiltCol || '#991b1b';
    ctx.beginPath();
    ctx.roundRect(-20, -w * 0.45, 24, w * 0.9, 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawAnimeEye(ctx, x, y, rx, ry, irisTop, irisBot, angryDir) {
    ctx.save();
    ctx.fillStyle = '#fff8f8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const ig = ctx.createLinearGradient(x, y - ry, x, y + ry);
    ig.addColorStop(0, irisTop);
    ig.addColorStop(1, irisBot);
    ctx.fillStyle = ig;
    ctx.beginPath();
    ctx.ellipse(x + 1, y + 0.5, rx * 0.68, ry * 0.78, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#140812';
    ctx.beginPath();
    ctx.ellipse(x + 1.4, y + 0.8, rx * 0.34, ry * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();

    // Specular anime shine dots
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x - rx * 0.22, y - ry * 0.28, rx * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + rx * 0.25, y + ry * 0.22, rx * 0.13, 0, Math.PI * 2);
    ctx.fill();

    // Bold angled anime lash/brow
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - rx - 2, y - ry - (angryDir > 0 ? 2 : -3));
    ctx.lineTo(x + rx + 2, y - ry + (angryDir > 0 ? 4 : -2));
    ctx.stroke();
    ctx.restore();
  }

  function drawAuraFlames(ctx, t, col1, col2, radius) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const a = t * 2.4 + (i * Math.PI * 2) / 6;
      const fx = Math.cos(a) * radius * 0.45;
      const fy = -radius * 0.7 + Math.sin(a * 1.4) * radius * 0.28;
      const r = radius * (0.28 + 0.08 * Math.sin(t * 7 + i));
      const g = ctx.createRadialGradient(fx, fy, 2, fx, fy, r);
      g.addColorStop(0, col1);
      g.addColorStop(1, col2);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(fx, fy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // =========================================================================
  // 1. ONI ĐẠI VƯƠNG — Colossal Armored Crimson Oni King with Spiked Kanabo
  // =========================================================================
  function drawOniKing(ctx, e, t, st, atkProg) {
    const stride = st === 'run' ? Math.sin(t * 11) : 0;
    const bob = st === 'run' ? Math.abs(stride) * 7 : Math.sin(t * 4.5) * 3;
    const clubAngle = st === 'atk'
      ? (-1.65 + Math.sin(atkProg * Math.PI) * 2.55)
      : (-0.55 + Math.sin(t * 4.2) * 0.14);

    drawAuraFlames(ctx, t, 'rgba(239,68,68,0.34)', 'rgba(239,68,68,0)', 88);

    ctx.save();
    ctx.translate(0, -bob);

    // Billowing torn crimson war-cape
    const capeWave = Math.sin(t * 6.5) * 10;
    ctx.fillStyle = '#7f1d1d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-26, -108);
    ctx.quadraticCurveTo(-72, -88 + capeWave, -86, -24 + capeWave * 1.3);
    ctx.lineTo(-42, -16 + capeWave * 0.6);
    ctx.lineTo(-10, -34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Articulated Heavy Armored Legs
    [-1, 1].forEach((side) => {
      const ang = stride * side * 0.42;
      ctx.save();
      ctx.translate(side * 22, -40);
      ctx.rotate(ang);
      const lg = ctx.createLinearGradient(-15, 0, 15, 38);
      lg.addColorStop(0, '#45121a');
      lg.addColorStop(1, '#1e0a0e');
      ctx.fillStyle = lg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-15, -4, 30, 42, 10);
      ctx.fill();
      ctx.stroke();
      // Gold shin plate
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      ctx.roundRect(-13, 14, 26, 22, 6);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-10, 19); ctx.lineTo(10, 19); ctx.stroke();
      ctx.restore();
    });

    // Massive Muscular Crimson Torso + Samurai Cuirass
    const tg = ctx.createLinearGradient(-44, -118, 44, -36);
    tg.addColorStop(0, '#dc2626');
    tg.addColorStop(0.55, '#991b1b');
    tg.addColorStop(1, '#450a0a');
    ctx.fillStyle = tg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-42, -112);
    ctx.quadraticCurveTo(0, -124, 42, -112);
    ctx.lineTo(36, -42);
    ctx.quadraticCurveTo(0, -30, -36, -42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted armor belt & gold buckle
    ctx.fillStyle = '#271016';
    ctx.beginPath(); ctx.roundRect(-39, -62, 78, 22, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.roundRect(-12, -59, 24, 16, 4); ctx.fill(); ctx.stroke();

    // Heavy Juzu Crimson Prayer Bead Necklace (swings smoothly!)
    for (let k = 0; k < 7; k++) {
      const a = 0.25 + (k / 6) * 2.64;
      const bx = Math.cos(a) * 32 + Math.sin(t * 5) * 2;
      const by = -102 + Math.sin(a) * 19;
      const bg = ctx.createRadialGradient(bx - 2, by - 2, 1, bx, by, 8);
      bg.addColorStop(0, '#fca5a5');
      bg.addColorStop(0.45, '#dc2626');
      bg.addColorStop(1, '#450a0a');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(bx, by, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Layered Spiked Samurai Shoulder Pauldrons
    [-1, 1].forEach((s) => {
      ctx.save();
      ctx.translate(s * 44, -98);
      ctx.rotate(s * 0.22);
      ctx.fillStyle = '#3b1018';
      ctx.beginPath(); ctx.roundRect(-18, -14, 36, 30, 10); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.stroke();
      // Gold spike
      ctx.fillStyle = '#fde68a'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(s * 8, -12); ctx.lineTo(s * 22, -26); ctx.lineTo(s * 16, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    });

    // Wild Flowing White Anime Oni Mane (behind head)
    const hairW = Math.sin(t * 7) * 5;
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-48, -112);
    ctx.quadraticCurveTo(-64, -142 + hairW, -38, -162);
    ctx.lineTo(-18, -154);
    ctx.quadraticCurveTo(0, -178 + hairW * 0.6, 20, -154);
    ctx.lineTo(42, -162);
    ctx.quadraticCurveTo(62, -138 - hairW, 46, -110);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fierce Crimson Oni Head
    const fg = ctx.createLinearGradient(0, -160, 0, -104);
    fg.addColorStop(0, '#ef4444');
    fg.addColorStop(1, '#991b1b');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(-32, -142);
    ctx.quadraticCurveTo(0, -164, 32, -142);
    ctx.quadraticCurveTo(36, -112, 0, -102);
    ctx.quadraticCurveTo(-36, -112, -32, -142);
    ctx.fill();
    ctx.stroke();

    // Curved Ivory-Gold Horns
    [-1, 1].forEach((s) => {
      const hg = ctx.createLinearGradient(s * 16, -146, s * 36, -184);
      hg.addColorStop(0, '#f59e0b');
      hg.addColorStop(1, '#fef9c3');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.moveTo(s * 14, -148);
      ctx.quadraticCurveTo(s * 34, -164, s * 38, -186);
      ctx.quadraticCurveTo(s * 24, -172, s * 28, -144);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Glowing Fierce Yellow Eyes & Roaring Fanged Jaw
    drawAnimeEye(ctx, -11, -134, 8, 7.5, '#fef08a', '#f59e0b', 1);
    drawAnimeEye(ctx, 16, -134, 8, 7.5, '#fef08a', '#f59e0b', -1);
    ctx.fillStyle = '#24070d';
    ctx.beginPath(); ctx.roundRect(-14, -120, 32, 13, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(-10, -108); ctx.lineTo(-5, -119); ctx.lineTo(0, -108); ctx.fill();
    ctx.beginPath(); ctx.moveTo(4, -108); ctx.lineTo(9, -119); ctx.lineTo(14, -108); ctx.fill();

    // Articulated Weapon Arm + Giant Spiked Iron Kanabo Club!
    ctx.save();
    ctx.translate(34, -84);
    ctx.rotate(clubAngle);
    // Crimson arm
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.roundRect(-10, -10, 34, 20, 8); ctx.fill(); ctx.stroke();
    // Iron Kanabo war club
    const cg = ctx.createLinearGradient(16, -16, 108, 16);
    cg.addColorStop(0, '#52525b');
    cg.addColorStop(0.5, '#27272a');
    cg.addColorStop(1, '#18181b');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(14, -7);
    ctx.lineTo(106, -18);
    ctx.quadraticCurveTo(116, 0, 106, 18);
    ctx.lineTo(14, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Steel spikes along club
    ctx.fillStyle = '#e4e4e7';
    for (let sp = 0; sp < 4; sp++) {
      const sx = 42 + sp * 18;
      ctx.beginPath(); ctx.arc(sx, -13 - sp * 1.1, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(sx, 13 + sp * 1.1, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    // Red fiery impact arc during attack
    if (st === 'atk') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(239,68,68,0.85)';
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(0, 0, 106, -0.7, 0.55); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    ctx.restore();
  }

  // =========================================================================
  // 2. NINJA HẮC ÁM — Agile Hooded Shadow Assassin with Violet Phantom Katana
  // =========================================================================
  function drawDarkNinja(ctx, e, t, st, atkProg) {
    const stride = st === 'run' ? Math.sin(t * 14) : 0;
    const bob = st === 'run' ? Math.abs(stride) * 8 : Math.sin(t * 5.5) * 3;
    const lean = st === 'run' ? 0.22 : st === 'atk' ? 0.34 : 0.06;

    drawAuraFlames(ctx, t, 'rgba(168,85,247,0.38)', 'rgba(168,85,247,0)', 80);

    ctx.save();
    ctx.translate(0, -bob);
    ctx.rotate(lean);

    // Multi-layered Flowing Violet Shadow Scarf & Cloak Tails
    const sw = Math.sin(t * 11) * 14;
    const sw2 = Math.cos(t * 9) * 11;
    ctx.fillStyle = '#581c87';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-14, -98);
    ctx.bezierCurveTo(-68, -108 + sw, -96, -78 + sw2, -118, -56 + sw);
    ctx.lineTo(-92, -42 + sw2);
    ctx.quadraticCurveTo(-56, -66 + sw * 0.5, -10, -78);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Second bright neon-purple ribbon tail
    ctx.fillStyle = '#9333ea';
    ctx.beginPath();
    ctx.moveTo(-12, -92);
    ctx.bezierCurveTo(-58, -82 - sw2, -88, -52 + sw, -104, -30 - sw2);
    ctx.lineTo(-82, -24 + sw * 0.4);
    ctx.quadraticCurveTo(-48, -52, -10, -76);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Articulated Shinobi Legs (crouched fast stride)
    [-1, 1].forEach((s) => {
      ctx.save();
      ctx.translate(s * 14, -40);
      ctx.rotate(stride * s * 0.65);
      ctx.fillStyle = '#27143a';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.roundRect(-10, -2, 20, 42, 8); ctx.fill(); ctx.stroke();
      // Violet shin wraps
      ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-8, 16); ctx.lineTo(8, 22); ctx.moveTo(-8, 26); ctx.lineTo(8, 32); ctx.stroke();
      ctx.restore();
    });

    // Sleek Armored Shinobi Torso
    const tg = ctx.createLinearGradient(-26, -100, 26, -36);
    tg.addColorStop(0, '#3b1d5e');
    tg.addColorStop(1, '#1a0c2e');
    ctx.fillStyle = tg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-26, -98);
    ctx.lineTo(26, -98);
    ctx.lineTo(22, -38);
    ctx.lineTo(-22, -38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crossed violet armor straps + glowing orb buckle
    ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(-20, -94); ctx.lineTo(18, -48); ctx.moveTo(20, -94); ctx.lineTo(-18, -48); ctx.stroke();
    ctx.fillStyle = '#e879f9'; ctx.beginPath(); ctx.arc(0, -71, 6, 0, Math.PI * 2); ctx.fill();

    // Angular Hooded Assassin Head
    const hg = ctx.createLinearGradient(-28, -158, 28, -96);
    hg.addColorStop(0, '#4c1d95');
    hg.addColorStop(1, '#1e0b36');
    ctx.fillStyle = hg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-32, -104);
    ctx.quadraticCurveTo(-38, -148, -4, -162);
    ctx.quadraticCurveTo(36, -152, 34, -104);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Deep dark shadow inside hood + blazing neon-violet eyes!
    ctx.fillStyle = '#0d0518';
    ctx.beginPath(); ctx.ellipse(4, -126, 22, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.shadowColor = '#e879f9'; ctx.shadowBlur = 12;
    ctx.fillStyle = '#f0abfc';
    ctx.beginPath(); ctx.moveTo(-12, -130); ctx.lineTo(2, -125); ctx.lineTo(-6, -121); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(22, -130); ctx.lineTo(8, -125); ctx.lineTo(16, -121); ctx.closePath(); ctx.fill();
    ctx.restore();

    // Purple Shinobi Face Mask Collar
    ctx.fillStyle = '#7e22ce';
    ctx.beginPath(); ctx.roundRect(-26, -112, 54, 17, 8); ctx.fill(); ctx.stroke();

    // Glowing Violet Shadow Katana (Swings fast on attack/dash!)
    const bladeAng = st === 'atk'
      ? (-1.45 + Math.sin(atkProg * Math.PI) * 2.4)
      : (0.28 + Math.sin(t * 7) * 0.12);
    ctx.save();
    ctx.translate(18, -76);
    ctx.rotate(bladeAng);
    drawBlade(ctx, 98, 9, '#f3e8ff', '#a855f7', '#d946ef', '#4c1d95');
    if (st === 'atk' || e.dashTimer > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(217,70,239,0.9)';
      ctx.lineWidth = 9;
      ctx.beginPath(); ctx.arc(0, 0, 96, -0.8, 0.7); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    ctx.restore();
  }

  // =========================================================================
  // 3. ZORO — Emerald Three-Sword Style (Santoryu) Master with Tornado Spin!
  // =========================================================================
  function drawZoro(ctx, e, t, st, atkProg) {
    const stride = st === 'run' ? Math.sin(t * 12) : 0;
    const bob = st === 'run' ? Math.abs(stride) * 7 : Math.sin(t * 4.8) * 3;

    drawAuraFlames(ctx, t, 'rgba(34,197,94,0.36)', 'rgba(34,197,94,0)', 84);

    // Emerald Whirlwind Vortex around Zoro during Attack / Skill!
    if (st === 'atk' || e.skillAnim > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let r = 0; r < 3; r++) {
        ctx.strokeStyle = r % 2 === 0 ? 'rgba(74,222,128,0.75)' : 'rgba(220,252,231,0.75)';
        ctx.lineWidth = 6 - r;
        const rot = t * 14 + r * 2.1;
        ctx.beginPath();
        ctx.ellipse(0, -68 + r * 14, 72 - r * 10, 22, 0, rot, rot + Math.PI * 1.45);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.save();
    ctx.translate(0, -bob);

    // Flowing dark-green Samurai Coat hem
    const cw = Math.sin(t * 8) * 9;
    ctx.fillStyle = '#14532d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-24, -70);
    ctx.lineTo(-50 + cw, -14);
    ctx.lineTo(44 + cw * 0.4, -14);
    ctx.lineTo(24, -70);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Articulated Legs
    [-1, 1].forEach((s) => {
      ctx.save();
      ctx.translate(s * 14, -40);
      ctx.rotate(stride * s * 0.55);
      ctx.fillStyle = '#1f2937';
      ctx.beginPath(); ctx.roundRect(-10, -2, 20, 42, 7); ctx.fill(); ctx.stroke();
      ctx.restore();
    });

    // Green Haori Jacket + Crimson Haramaki Belly Band
    const jg = ctx.createLinearGradient(-28, -104, 28, -42);
    jg.addColorStop(0, '#166534');
    jg.addColorStop(1, '#052e16');
    ctx.fillStyle = jg;
    ctx.beginPath(); ctx.roundRect(-28, -104, 56, 62, 12); ctx.fill(); ctx.stroke();
    // Red sash
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath(); ctx.roundRect(-29, -66, 58, 18, 4); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-26, -57); ctx.lineTo(26, -57); ctx.stroke();

    // Back Arm Sword (Sword #1)
    ctx.save();
    ctx.translate(-22, -82);
    ctx.rotate(st === 'atk' ? (2.6 - Math.sin(atkProg * Math.PI) * 2.4) : (2.75 + Math.sin(t * 5) * 0.14));
    drawBlade(ctx, 84, 7.5, '#dcfce7', '#22c55e', '#4ade80', '#1e1b4b');
    ctx.restore();

    // Anime Head with Sharp Jaw & Scar
    const sk = ctx.createLinearGradient(0, -158, 0, -102);
    sk.addColorStop(0, '#ffe4cc');
    sk.addColorStop(1, '#f3bfa0');
    ctx.fillStyle = sk;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-27, -142);
    ctx.quadraticCurveTo(0, -162, 27, -142);
    ctx.quadraticCurveTo(28, -112, 2, -102);
    ctx.quadraticCurveTo(-28, -112, -27, -142);
    ctx.fill();
    ctx.stroke();

    // Iconic Spiky Emerald-Green Hair!
    const hg = ctx.createLinearGradient(0, -176, 0, -130);
    hg.addColorStop(0, '#4ade80');
    hg.addColorStop(0.6, '#16a34a');
    hg.addColorStop(1, '#14532d');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.moveTo(-31, -132);
    ctx.lineTo(-34, -152); ctx.lineTo(-20, -166); ctx.lineTo(-14, -156);
    ctx.lineTo(-2, -174); ctx.lineTo(9, -158); ctx.lineTo(22, -168);
    ctx.lineTo(34, -150); ctx.lineTo(30, -130);
    ctx.lineTo(18, -142); ctx.lineTo(6, -136); ctx.lineTo(-8, -144); ctx.lineTo(-20, -136);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Scarred Closed Left Eye + Fierce Right Anime Eye
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-17, -129); ctx.lineTo(-4, -126); ctx.stroke();
    ctx.strokeStyle = '#b91c1c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-11, -138); ctx.lineTo(-9, -117); ctx.stroke();
    drawAnimeEye(ctx, 13, -127, 7, 7.5, '#22c55e', '#14532d', -1);

    // THIRD KATANA IN MOUTH (Wado Ichimonji!)
    ctx.save();
    ctx.translate(4, -113);
    ctx.rotate(st === 'atk' ? (-0.25 + Math.sin(atkProg * Math.PI) * 0.65) : (0.08 + Math.sin(t * 5) * 0.04));
    drawBlade(ctx, 82, 7, '#f8fafc', '#86efac', '#4ade80', '#f8fafc');
    ctx.restore();

    // Front Arm Sword (Sword #2)
    ctx.save();
    ctx.translate(24, -80);
    ctx.rotate(st === 'atk' ? (-1.3 + Math.sin(atkProg * Math.PI) * 2.5) : (0.22 - Math.sin(t * 5) * 0.14));
    drawBlade(ctx, 88, 8, '#ecfdf5', '#22c55e', '#4ade80', '#7f1d1d');
    ctx.restore();

    ctx.restore();
  }

  // =========================================================================
  // 4. RỒNG HẮC ÁM — Articulated 14-Segment Living Abyssal Thunder Dragon!
  // =========================================================================
  function drawDarkDragon(ctx, e, t, st, atkProg) {
    drawAuraFlames(ctx, t, 'rgba(147,51,234,0.42)', 'rgba(147,51,234,0)', 95);

    const lungeX = st === 'atk' ? Math.sin(atkProg * Math.PI) * 28 : 0;
    const jawOpen = (st === 'atk' || e.skillAnim > 0) ? (0.35 + 0.25 * Math.sin(t * 18)) : (0.14 + 0.08 * Math.sin(t * 5));

    // Build 14 smoothly undulating sinuous dragon spine nodes (Eastern Ryu coil!)
    const segs = [];
    for (let i = 0; i < 14; i++) {
      const u = i / 13; // 0 = neck/head, 1 = tail tip
      const angle = u * Math.PI * 1.95 - 0.55 + Math.sin(t * 3.8 - u * 4.2) * 0.22;
      const rad = 58 - u * 16 + Math.sin(t * 4.5 - u * 5) * 6;
      const sx = -8 + Math.cos(angle) * rad * 1.08 + lungeX * (1 - u * 0.7);
      const sy = -76 + Math.sin(angle) * rad * 0.92 + Math.cos(t * 4.2 - u * 4.5) * 8;
      const r = 21 * (1 - u * 0.62);
      segs.push({ x: sx, y: sy, r });
    }

    // Glowing dorsal lightning spines behind segments
    for (let i = segs.length - 1; i >= 1; i--) {
      const s = segs[i];
      const prev = segs[i - 1];
      const ang = Math.atan2(prev.y - s.y, prev.x - s.x);
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(ang);
      ctx.fillStyle = i % 2 === 0 ? '#c084fc' : '#f0abfc';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, -s.r * 0.7);
      ctx.lineTo(0, -s.r - 14);
      ctx.lineTo(7, -s.r * 0.65);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Draw scaled articulated dragon body from tail to neck
    for (let i = segs.length - 1; i >= 0; i--) {
      const s = segs[i];
      const g = ctx.createRadialGradient(s.x - s.r * 0.3, s.y - s.r * 0.3, 2, s.x, s.y, s.r);
      g.addColorStop(0, '#7e22ce');
      g.addColorStop(0.55, '#3b0764');
      g.addColorStop(1, '#12061c');
      ctx.fillStyle = g;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Violet armored underbelly scale ridge
      ctx.fillStyle = '#a855f7';
      ctx.beginPath(); ctx.ellipse(s.x, s.y + s.r * 0.35, s.r * 0.56, s.r * 0.28, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Fierce Animated Dragon Head at segs[0]!
    const head = segs[0];
    ctx.save();
    ctx.translate(head.x + 8, head.y - 4);
    ctx.rotate(Math.sin(t * 4) * 0.12 + (st === 'atk' ? 0.14 : 0));

    // Twin Sweeping Dragon Antler Horns
    ctx.fillStyle = '#e9d5ff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-12, -16); ctx.quadraticCurveTo(-36, -42, -52, -38); ctx.quadraticCurveTo(-28, -24, -4, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2, -18); ctx.quadraticCurveTo(-18, -48, -32, -46); ctx.quadraticCurveTo(-12, -30, 8, -12); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Roaring Glowing Plasma Mouth Interior + Animated Lower Jaw
    ctx.save();
    ctx.rotate(jawOpen);
    ctx.fillStyle = '#2e1065';
    ctx.beginPath(); ctx.moveTo(-14, 4); ctx.lineTo(36, 12); ctx.lineTo(24, 24); ctx.lineTo(-16, 18); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Fangs
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(12, 8); ctx.lineTo(17, 1); ctx.lineTo(22, 10); ctx.fill();
    ctx.restore();

    // Glowing plasma orb inside open throat!
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#f0abfc';
    ctx.shadowColor = '#c084fc'; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(14, 6, 7 + jawOpen * 8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Upper Snout & Armored Skull
    const hg = ctx.createLinearGradient(-24, -22, 42, 12);
    hg.addColorStop(0, '#6b21a8');
    hg.addColorStop(1, '#1e0836');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.moveTo(-24, -14);
    ctx.quadraticCurveTo(6, -28, 44, -6);
    ctx.lineTo(36, 10);
    ctx.lineTo(-20, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Blazing Golden-Magenta Dragon Eye
    ctx.save();
    ctx.shadowColor = '#fef08a'; ctx.shadowBlur = 10;
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.moveTo(-2, -10); ctx.lineTo(14, -5); ctx.lineTo(4, 0); ctx.closePath(); ctx.fill();
    ctx.restore();

    // Flowing Dragon Whiskers (waving fluidly!)
    ctx.strokeStyle = '#e879f9'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(28, 2);
    ctx.bezierCurveTo(44, -8 + Math.sin(t * 9) * 10, 56, 12 + Math.cos(t * 8) * 12, 68, 4 + Math.sin(t * 10) * 10);
    ctx.stroke();
    ctx.restore();

    // Animated Crackling Dark-Dragon Lightning Bolts!
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#f5d0fe'; ctx.lineWidth = 2.5;
    ctx.shadowColor = '#a855f7'; ctx.shadowBlur = 12;
    for (let k = 0; k < 2; k++) {
      const s = segs[(Math.floor(t * 10) + k * 5) % segs.length];
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x + Math.sin(t * 25 + k) * 24, s.y - 18);
      ctx.lineTo(s.x + Math.cos(t * 21 + k) * 32, s.y - 36);
      ctx.stroke();
    }
    ctx.restore();
  }

  // =========================================================================
  // 5. PHÂN THÂN HẮC ÁM — Dark Mirror Dual-Katana Samurai + Orbiting Phantoms
  // =========================================================================
  function drawDarkShadowClone(ctx, e, t, st, atkProg) {
    const stride = st === 'run' ? Math.sin(t * 13) : 0;
    const bob = st === 'run' ? Math.abs(stride) * 7 : Math.sin(t * 5) * 3;

    drawAuraFlames(ctx, t, 'rgba(225,29,72,0.40)', 'rgba(225,29,72,0)', 84);

    // 2 Orbiting Crimson-Black Mirror Phantoms flanking behind shoulders!
    [-1, 1].forEach((side, idx) => {
      const ox = side * (46 + Math.sin(t * 4.5 + idx) * 6);
      const oy = -104 + Math.cos(t * 5 + idx * 2) * 8;
      ctx.save();
      ctx.globalAlpha = 0.68;
      ctx.translate(ox, oy);
      ctx.fillStyle = '#2d0a1e';
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, -18, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(-14, -2, 28, 34, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.arc(-5, -18, 3, 0, Math.PI * 2); ctx.arc(6, -18, 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    ctx.save();
    ctx.translate(0, -bob);

    // Flowing Crimson-Black Scarf
    const sw = Math.sin(t * 10) * 12;
    ctx.fillStyle = '#be123c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-16, -96);
    ctx.bezierCurveTo(-64, -96 + sw, -88, -62 - sw * 0.6, -104, -44 + sw);
    ctx.lineTo(-82, -32 + sw * 0.5);
    ctx.quadraticCurveTo(-48, -60, -12, -78);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Articulated Legs
    [-1, 1].forEach((s) => {
      ctx.save();
      ctx.translate(s * 14, -38);
      ctx.rotate(stride * s * 0.58);
      ctx.fillStyle = '#230b1a';
      ctx.beginPath(); ctx.roundRect(-10, -2, 20, 40, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#9f1239';
      ctx.beginPath(); ctx.roundRect(-9, 16, 18, 18, 5); ctx.fill(); ctx.stroke();
      ctx.restore();
    });

    // Dark-Lacquered Samurai Armor with Glowing Crimson Core Cracks
    const tg = ctx.createLinearGradient(-28, -102, 28, -36);
    tg.addColorStop(0, '#3b0e24');
    tg.addColorStop(1, '#140610');
    ctx.fillStyle = tg;
    ctx.beginPath(); ctx.roundRect(-28, -102, 56, 64, 12); ctx.fill(); ctx.stroke();
    // Glowing scarlet armor core
    ctx.fillStyle = '#e11d48';
    ctx.beginPath(); ctx.roundRect(-22, -88, 44, 24, 6); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#fda4af'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-16, -76); ctx.lineTo(16, -76); ctx.stroke();

    // Anime Dark-Samurai Head
    ctx.fillStyle = '#f5d0d0';
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, -130, 26, 25, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Jagged Dark-Crimson Anime Hair + High Ponytail
    ctx.fillStyle = '#1f0916';
    ctx.beginPath();
    ctx.moveTo(-30, -126);
    ctx.lineTo(-34, -148); ctx.lineTo(-16, -166); ctx.lineTo(4, -168);
    ctx.lineTo(26, -158); ctx.lineTo(34, -136); ctx.lineTo(28, -120);
    ctx.lineTo(16, -138); ctx.lineTo(2, -124); ctx.lineTo(-14, -138); ctx.lineTo(-24, -122);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Blazing Crimson Mirror Eyes
    drawAnimeEye(ctx, -10, -128, 7.5, 8.5, '#fb7185', '#be123c', 1);
    drawAnimeEye(ctx, 12, -128, 7.5, 8.5, '#fb7185', '#be123c', -1);

    // DUAL BLOODY KATANAS (X-Cross Slash Animation!)
    ctx.save();
    ctx.translate(-22, -78);
    ctx.rotate(st === 'atk' ? (2.5 - Math.sin(atkProg * Math.PI) * 2.4) : (2.75 + Math.sin(t * 6) * 0.14));
    drawBlade(ctx, 88, 8, '#ffe4e6', '#e11d48', '#f43f5e', '#4c0519');
    ctx.restore();

    ctx.save();
    ctx.translate(24, -78);
    ctx.rotate(st === 'atk' ? (-1.45 + Math.sin(atkProg * Math.PI) * 2.55) : (0.28 - Math.sin(t * 6) * 0.14));
    drawBlade(ctx, 92, 8.5, '#ffe4e6', '#e11d48', '#f43f5e', '#4c0519');
    ctx.restore();

    ctx.restore();
  }

  // =========================================================================
  // 6. QUỶ DOREMON — Crisp Cel-Shaded Demon Robot Cat + Cursed Gadgets!
  // =========================================================================
  function drawDemonDoremon(ctx, e, t, st, atkProg) {
    const stride = st === 'run' ? Math.sin(t * 11) : 0;
    const bob = st === 'run' ? Math.abs(stride) * 7 : Math.sin(t * 4.5) * 4;

    drawAuraFlames(ctx, t, 'rgba(129,140,248,0.40)', 'rgba(129,140,248,0)', 86);

    // Floating Cursed Pink Anywhere Door Portal on Right!
    const doorY = -92 + Math.sin(t * 4.2) * 9;
    ctx.save();
    ctx.translate(58, doorY);
    ctx.rotate(0.12 + Math.sin(t * 3.5) * 0.08);
    ctx.shadowColor = '#ec4899'; ctx.shadowBlur = 12;
    ctx.fillStyle = '#db2777'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.roundRect(-15, -24, 30, 48, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#a855f7';
    ctx.beginPath(); ctx.roundRect(-10, -18, 20, 36, 3); ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(7, 2, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Floating Spinning Cursed Time-Clock on Left!
    const clkY = -84 + Math.cos(t * 4.5) * 9;
    ctx.save();
    ctx.translate(-58, clkY);
    ctx.shadowColor = '#a855f7'; ctx.shadowBlur = 14;
    ctx.fillStyle = '#312e81'; ctx.strokeStyle = '#c4b5fd'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(t * 5) * 11, Math.sin(t * 5) * 11); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-t * 2) * 8, Math.sin(-t * 2) * 8); ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(0, -bob);

    // Flowing Dramatic Crimson Demon Lord Cape!
    const cw = Math.sin(t * 8) * 11;
    const cg = ctx.createLinearGradient(0, -96, 0, -6);
    cg.addColorStop(0, '#991b1b');
    cg.addColorStop(1, '#450a0a');
    ctx.fillStyle = cg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-28, -94);
    ctx.quadraticCurveTo(-68, -56 + cw, -58, -10 + cw * 0.5);
    ctx.quadraticCurveTo(0, -2, 58, -10 - cw * 0.5);
    ctx.quadraticCurveTo(68, -56 - cw, 28, -94);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Articulated Stubby White Feet (stepping!)
    [-1, 1].forEach((s) => {
      ctx.save();
      ctx.translate(s * 18, -14 + stride * s * 6);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, 17, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    });

    // Cel-Shaded Round Blue Body + White Belly + 4D Pocket
    const bg = ctx.createRadialGradient(-12, -68, 6, 0, -56, 46);
    bg.addColorStop(0, '#3b82f6');
    bg.addColorStop(0.7, '#1d4ed8');
    bg.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.ellipse(0, -56, 38, 40, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(0, -52, 28, 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // 4D Pocket
    ctx.fillStyle = '#eef2ff';
    ctx.beginPath(); ctx.arc(0, -50, 19, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Animated Waving Blue Arms + White Sphere Hands
    [-1, 1].forEach((s) => {
      const waveA = st === 'atk'
        ? (s * (-0.9 + Math.sin(atkProg * Math.PI) * 1.6))
        : (s * (0.35 + Math.sin(t * 7 + s) * 0.25));
      ctx.save();
      ctx.translate(s * 32, -74);
      ctx.rotate(waveA);
      ctx.fillStyle = '#2563eb';
      ctx.beginPath(); ctx.roundRect(s > 0 ? 0 : -24, -8, 24, 16, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(s * 24, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    });

    // Red Collar + Swinging Golden Bell
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.roundRect(-30, -96, 60, 11, 5); ctx.fill(); ctx.stroke();
    const bellX = Math.sin(t * 8) * 3;
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.arc(bellX, -86, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bellX - 7, -88); ctx.lineTo(bellX + 7, -88); ctx.stroke();

    // Big Crisp Cel-Shaded Blue Head + White Face Mask
    const hbg = ctx.createRadialGradient(-16, -148, 8, 0, -134, 52);
    hbg.addColorStop(0, '#60a5fa');
    hbg.addColorStop(0.55, '#2563eb');
    hbg.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = hbg;
    ctx.beginPath(); ctx.ellipse(0, -134, 46, 42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(0, -126, 38, 33, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Glowing Purple Demon Horns!
    [-1, 1].forEach((s) => {
      const dh = ctx.createLinearGradient(s * 20, -162, s * 36, -188);
      dh.addColorStop(0, '#7e22ce'); dh.addColorStop(1, '#e879f9');
      ctx.fillStyle = dh;
      ctx.beginPath();
      ctx.moveTo(s * 18, -164); ctx.lineTo(s * 36, -188); ctx.lineTo(s * 32, -156);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    });

    // Iconic Tall White Eyes with Mischievous Blazing Red Pupils!
    [-1, 1].forEach((s) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(s * 10, -148, 10, 12.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.arc(s * 7, -147, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(s * 6, -149, 1.8, 0, Math.PI * 2); ctx.fill();
      // Evil slanted eyebrows
      ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(s * 2, -154); ctx.lineTo(s * 19, -162); ctx.stroke();
    });

    // Red Nose + Whiskers + Wide Laughing Demon Mouth!
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.arc(0, -136, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-2, -138, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, -129); ctx.lineTo(0, -118); ctx.stroke();

    // Laughing Mouth (opens wider during attack!)
    const mouthOpen = 1 + (st === 'atk' ? 0.35 : 0.1 * Math.sin(t * 7));
    ctx.fillStyle = '#9f1239';
    ctx.beginPath(); ctx.ellipse(0, -118, 24, 15 * mouthOpen, 0, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath(); ctx.ellipse(0, -108, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
    // Whiskers
    [-1, 1].forEach((s) => {
      ctx.beginPath();
      ctx.moveTo(s * 16, -134); ctx.lineTo(s * 36, -138);
      ctx.moveTo(s * 16, -128); ctx.lineTo(s * 38, -128);
      ctx.moveTo(s * 16, -122); ctx.lineTo(s * 36, -118);
      ctx.stroke();
    });

    ctx.restore();
  }

  // Master Dispatcher: draws the selected Boss with full 60fps articulation!
  function drawBoss(ctx, e, faceRight) {
    const t = e.animTime || 0;
    const st = e.hurtAnim > 0
      ? 'hurt'
      : (e.atkAnim > 0 || e.skillAnim > 0 || e.dashTimer > 0)
        ? 'atk'
        : e.moving
          ? 'run'
          : 'idle';
    const atkProg = e.atkAnim > 0 ? Math.max(0, Math.min(1, 1 - e.atkAnim / 0.45)) : (Math.sin(t * 8) * 0.5 + 0.5);
    const dir = faceRight ? 1 : -1;
    const lunge = st === 'atk' ? dir * Math.sin(atkProg * Math.PI) * 18 : 0;
    const hurtShake = e.hurtAnim > 0 ? Math.sin(t * 60) * 5 : 0;
    const scale = (e.h || 156) / 160;

    ctx.save();
    ctx.translate(e.x + lunge + hurtShake, e.y + 6);
    ctx.scale(dir * scale, scale);
    if (e.hitFlash > 0) ctx.filter = 'brightness(2.0) saturate(0.5)';

    if (e.id === 'oni') drawOniKing(ctx, e, t, st, atkProg);
    else if (e.id === 'ninja') drawDarkNinja(ctx, e, t, st, atkProg);
    else if (e.id === 'zoro') drawZoro(ctx, e, t, st, atkProg);
    else if (e.id === 'dragon') drawDarkDragon(ctx, e, t, st, atkProg);
    else if (e.id === 'shadow') drawDarkShadowClone(ctx, e, t, st, atkProg);
    else if (e.id === 'doremon') drawDemonDoremon(ctx, e, t, st, atkProg);

    ctx.restore();
  }

  function drawDyingBoss(ctx, db) {
    const p = Math.min(1, db.timer / db.dur);
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - p);
    ctx.translate(db.x, db.y + 6 + p * 18);
    ctx.rotate((db.faceRight ? -1 : 1) * p * 0.65);
    const fake = { id: db.id, x: 0, y: 0, h: db.h * (1 - p * 0.15), animTime: db.timer * 4, hurtAnim: 1, atkAnim: 0, skillAnim: 0, dashTimer: 0, moving: false, hitFlash: p < 0.25 ? 1 : 0 };
    drawBoss(ctx, fake, db.faceRight);
    ctx.restore();
  }

  return { drawBoss, drawDyingBoss };
})();
