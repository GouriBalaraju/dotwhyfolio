// Shared DotWhyFolio visual kit for 1080x1920 code-rendered explainers
window.CurioUI = (() => {
  const BRAND = {
    name: 'DotWhyFolio',
    short: 'DOTWHYFOLIO',
    handle: '@dotwhyfolio',
  };
  const W = 1080, H = 1920;
  const PAL = {
    ocean: '#B5D1E8',
    coast: '#89B0D0',
    landOther: '#F2EEE5',
    landIndia: '#E6E0CE',
    landAccent: '#EFE5C8',
    border: '#999180',
    ink: '#1C1B19',
    muted: '#5A554C',
    navy: '#1E2B3E',
    crimson: '#D91E2A',
    crimsonSoft: 'rgba(217,30,42,0.22)',
    amber: '#D97706',
    teal: '#0F766E',
    green: '#16803C',
    cardBg: '#FAF8F4',
    pillBg: '#F3F0EA',
    white: '#FFFFFF',
  };

  const FONT_TE = '"Kohinoor Telugu", "Telugu Sangam MN", sans-serif';
  const FONT_LAT = '-apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';

  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (t, a, b) => clamp((t - a) / Math.max(1e-6, b - a), 0, 1);
  const ss = x => x * x * (3 - 2 * x);
  const eo = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  const eio = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

  function evalCam(keys, t) {
    if (t <= keys[0].t) return { ...keys[0] };
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i], b = keys[i + 1];
      if (t <= b.t) {
        const u = eio((t - a.t) / Math.max(1e-6, b.t - a.t));
        const span = Math.exp(lerp(Math.log(a.spanLon), Math.log(b.spanLon), u));
        return { lon: lerp(a.lon, b.lon, u), lat: lerp(a.lat, b.lat, u), spanLon: span };
      }
    }
    return { ...keys[keys.length - 1] };
  }

  function mercY(lat) {
    const rad = clamp(lat, -80, 80) * Math.PI / 180;
    return Math.log(Math.tan(Math.PI / 4 + rad / 2)) * 180 / Math.PI;
  }

  function makeProjector(cam, yRatio = 0.49) {
    const pxPerDeg = W / cam.spanLon;
    const cyMerc = mercY(cam.lat);
    return (lon, lat) => [
      W * 0.5 + (lon - cam.lon) * pxPerDeg,
      H * yRatio - (mercY(lat) - cyMerc) * pxPerDeg
    ];
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  function drawShadowCard(ctx, x, y, w, h, r, bg = PAL.cardBg, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.shadowColor = 'rgba(20, 22, 24, 0.16)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = bg;
    drawRoundRect(ctx, x, y, w, h, r);
    ctx.fill();
    ctx.restore();
  }

  function drawMap(ctx, proj, opts = {}) {
    const highlightIds = new Set(opts.highlightIds || ['IND']);
    ctx.fillStyle = PAL.ocean;
    ctx.fillRect(0, 0, W, H);

    for (const c of (window.WORLD_MAP || [])) {
      const hi = highlightIds.has(c.id);
      ctx.save();
      ctx.beginPath();
      for (const ring of c.polys) {
        for (let i = 0; i < ring.length; i++) {
          const [px, py] = proj(ring[i][0], ring[i][1]);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      }
      ctx.fillStyle = hi ? PAL.landIndia : PAL.landOther;
      ctx.fill();
      ctx.strokeStyle = (hi || c.id === 'IND') ? '#7B7364' : PAL.coast;
      ctx.lineWidth = (hi || c.id === 'IND') ? 2.5 : 1.4;
      ctx.stroke();
      ctx.restore();
    }

    if (opts.showStates && window.INDIA_STATES) {
      const hiState = opts.highlightState || null;
      for (const st of window.INDIA_STATES) {
        const isHi = hiState && st.name === hiState;
        ctx.save();
        ctx.beginPath();
        for (const ring of st.polys) {
          for (let i = 0; i < ring.length; i++) {
            const [px, py] = proj(ring[i][0], ring[i][1]);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
        }
        if (isHi) { ctx.fillStyle = '#DFD7BF'; ctx.fill(); }
        ctx.strokeStyle = isHi ? '#7B7364' : 'rgba(142, 134, 117, 0.38)';
        ctx.lineWidth = isHi ? 2.2 : 1.1;
        ctx.setLineDash([10, 7]);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function drawSplitFlapHUD(ctx, labelTe, labelEn, chars, suffix = 'UTC', accentSub = null, alpha = 1) {
    if (alpha <= 0.01) return;
    const x = 44, y = 148, w = 680, h = accentSub ? 176 : 122;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.shadowColor = 'rgba(15, 22, 34, 0.28)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = PAL.navy;
    drawRoundRect(ctx, x, y, w, h, 16);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#6D7E95';
    for (const [rx, ry] of [[x + 14, y + 14], [x + w - 14, y + 14], [x + 14, y + h - 14], [x + w - 14, y + h - 14]]) {
      ctx.beginPath(); ctx.arc(rx, ry, 3.5, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = '#F8FAFC'; ctx.font = `700 25px ${FONT_TE}`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(labelTe, x + 32, y + 26);
    ctx.fillStyle = '#9FB0C7'; ctx.font = `600 18px ${FONT_LAT}`;
    ctx.fillText(labelEn, x + 32, y + 64);

    let tx = x + 340;
    const ty = y + 32;
    for (const ch of chars) {
      if (ch === ':') {
        ctx.fillStyle = '#F8FAFC'; ctx.font = `700 38px ${FONT_LAT}`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(':', tx + 8, ty + 28); tx += 20; continue;
      }
      ctx.fillStyle = '#F6F3EC';
      drawRoundRect(ctx, tx, ty, 42, 58, 6); ctx.fill();
      ctx.fillStyle = 'rgba(20, 30, 45, 0.14)';
      ctx.fillRect(tx, ty + 28, 42, 2);
      ctx.fillStyle = PAL.ink; ctx.font = `800 36px ${FONT_LAT}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(ch, tx + 21, ty + 31);
      tx += 50;
    }
    ctx.fillStyle = '#E2E8F0'; ctx.font = `700 22px ${FONT_LAT}`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(suffix, tx + 6, ty + 29);

    if (accentSub) {
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(x + 28, y + 114, w - 56, 1.5);
      ctx.fillStyle = '#FBBF24'; ctx.font = `600 22px ${FONT_TE}`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(accentSub, x + 32, y + 144);
    }
    ctx.restore();
  }

  function drawInfoCard(ctx, x, y, w, title, subTe, subEn, accent = PAL.crimson, alpha = 1) {
    if (alpha <= 0.01) return;
    const h = subEn ? 174 : 142;
    ctx.save();
    ctx.globalAlpha = alpha;
    drawShadowCard(ctx, x, y, w, h, 14, PAL.cardBg, alpha);
    ctx.fillStyle = accent;
    drawRoundRect(ctx, x, y, 11, h, [14, 0, 0, 14]); ctx.fill();
    ctx.fillStyle = PAL.ink; ctx.font = `800 52px ${FONT_TE}`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(title, x + 32, y + 20);
    ctx.fillStyle = PAL.ink; ctx.font = `600 28px ${FONT_TE}`;
    ctx.fillText(subTe, x + 32, y + 88);
    if (subEn) {
      ctx.fillStyle = PAL.muted; ctx.font = `600 20px ${FONT_LAT}`;
      ctx.fillText(subEn, x + 32, y + 128);
    }
    ctx.restore();
  }

  function drawSubtitlePill(ctx, t, cues = window.CUES || []) {
    let active = null;
    for (const q of cues) { if (t >= q.t0 && t <= q.t1) { active = q; break; } }
    if (!active) return;
    const fade = Math.min(ss(seg(t, active.t0, active.t0 + 0.14)), 1 - ss(seg(t, active.t1 - 0.14, active.t1)));
    if (fade <= 0.02) return;

    const maxW = 860;
    ctx.save();
    ctx.font = `700 34px ${FONT_TE}`;
    const words = active.text.split(' ');
    const lines = [];
    let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW - 76 && line) { lines.push(line); line = w; }
      else { line = test; }
    }
    if (line) lines.push(line);

    const lineH = 48;
    const boxH = lines.length * lineH + 40;
    const boxW = Math.min(maxW, Math.max(...lines.map(l => ctx.measureText(l).width)) + 88);
    const bx = (W - boxW) / 2;
    const by = 1365 - boxH / 2;

    drawShadowCard(ctx, bx, by, boxW, boxH, 22, PAL.pillBg, fade);
    ctx.globalAlpha = fade;
    ctx.fillStyle = PAL.ink;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], W / 2, by + 20 + (i + 0.5) * lineH);
    }
    ctx.restore();
  }

  function drawBrandBadge(ctx, subtitle = 'NEW EPISODE') {
    const x = 44, y = 78, w = 360, h = 48;
    drawShadowCard(ctx, x, y, w, h, 24, PAL.navy, 0.96);
    ctx.save();
    ctx.fillStyle = PAL.crimson;
    ctx.beginPath(); ctx.arc(x + 26, y + 24, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x + 26, y + 24, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#F8FAFC';
    ctx.font = `800 19px ${FONT_LAT}`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(`${BRAND.short} · ${subtitle}`, x + 48, y + 25);
    ctx.restore();
  }

  return {
    BRAND, W, H, PAL, FONT_TE, FONT_LAT,
    clamp, lerp, seg, ss, eo, eio,
    evalCam, mercY, makeProjector,
    drawRoundRect, drawShadowCard, drawMap,
    drawSplitFlapHUD, drawInfoCard, drawSubtitlePill, drawBrandBadge
  };
})();
