// Shared DotWhyFolio 16:9 (1920x1080) YouTube visual kit extending window.CurioUI
window.YtUI = (() => {
  const UI = window.CurioUI;
  const { PAL, FONT_TE, FONT_LAT, clamp, mercY, seg, ss, drawRoundRect } = UI;
  const W = 1920, H = 1080;

  function makeWideProjector(cam, xRatio = 0.67, yRatio = 0.49) {
    const pxPerDeg = 1280 / cam.spanLon;
    const cyMerc = mercY(cam.lat);
    return (lon, lat) => [
      W * xRatio + (lon - cam.lon) * pxPerDeg,
      H * yRatio - (mercY(lat) - cyMerc) * pxPerDeg
    ];
  }

  function drawCardShadow(ctx, x, y, w, h, r, bg = PAL.cardBg, alpha = 1) {
    if (alpha <= 0.01) return;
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

  function drawWideMap(ctx, proj, opts = {}) {
    const {
      highlightIds = ['IND'],
      showStates = true,
      highlightState = null,
      stateColors = null,
      focusStates = null,
      darkWash = 0,
    } = opts;
    const hiSet = new Set(highlightIds);
    ctx.fillStyle = PAL.ocean;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.strokeStyle = 'rgba(28, 27, 25, 0.07)';
    ctx.lineWidth = 1.2;
    for (let lo = -160; lo <= 160; lo += 10) {
      const [px] = proj(lo, 20);
      if (px >= -10 && px <= W + 10) { ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, H); ctx.stroke(); }
    }
    for (let la = -60; la <= 75; la += 10) {
      const [, py] = proj(80, la);
      if (py >= -10 && py <= H + 10) { ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(W, py); ctx.stroke(); }
    }
    ctx.restore();

    for (const c of (window.WORLD_MAP || [])) {
      const hi = hiSet.has(c.id);
      ctx.save();
      ctx.beginPath();
      for (const ring of c.polys) {
        for (let i = 0; i < ring.length; i++) {
          const [px, py] = proj(ring[i][0], ring[i][1]);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
      }
      ctx.fillStyle = hi ? PAL.landIndia : PAL.landOther;
      ctx.fill();
      ctx.strokeStyle = (hi || c.id === 'IND') ? '#7B7364' : PAL.coast;
      ctx.lineWidth = (hi || c.id === 'IND') ? 2.6 : 1.3;
      ctx.stroke();
      ctx.restore();
    }

    if (showStates && window.INDIA_STATES) {
      for (const st of window.INDIA_STATES) {
        const customCol = stateColors ? stateColors(st.name) : null;
        const isFocus = (highlightState && st.name === highlightState) || (focusStates && focusStates(st.name));
        ctx.save();
        ctx.beginPath();
        for (const ring of st.polys) {
          for (let i = 0; i < ring.length; i++) {
            const [px, py] = proj(ring[i][0], ring[i][1]);
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.closePath();
        }
        if (customCol) {
          ctx.fillStyle = customCol;
          ctx.globalAlpha = isFocus ? 0.56 : 0.30;
          ctx.fill();
        } else if (isFocus) {
          ctx.fillStyle = '#DFD7BF';
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.strokeStyle = isFocus ? '#88131A' : 'rgba(130, 122, 106, 0.45)';
        ctx.lineWidth = isFocus ? 2.4 : 1.1;
        ctx.setLineDash([8, 6]);
        ctx.stroke();
        ctx.restore();
      }
    }

    if (darkWash > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(18, 28, 42, ${darkWash})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  function drawWideBrandAndHUD(ctx, chLabel, labelTe, labelEn, chars, suffix, subStrip, alpha = 1) {
    drawCardShadow(ctx, 56, 40, 420, 44, 22, PAL.navy, 0.96);
    ctx.save();
    ctx.fillStyle = PAL.crimson;
    ctx.beginPath(); ctx.arc(80, 62, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(80, 62, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#F8FAFC'; ctx.font = `800 18px ${FONT_LAT}`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(`${UI.BRAND.short} · ${chLabel}`, 102, 63);
    ctx.restore();

    if (alpha <= 0.01) return;
    const x = 56, y = 102, w = 660, h = subStrip ? 168 : 118;
    drawCardShadow(ctx, x, y, w, h, 16, PAL.navy, alpha);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#F8FAFC'; ctx.font = `700 24px ${FONT_TE}`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(labelTe, x + 26, y + 22);
    ctx.fillStyle = '#9FB0C7'; ctx.font = `600 17px ${FONT_LAT}`;
    ctx.fillText(labelEn, x + 26, y + 58);

    const tileW = chars.length > 6 ? 24 : 38;
    const tileGap = chars.length > 6 ? 27 : 44;
    let tx = x + w - 20 - (chars.length * tileGap) - (suffix ? 56 : 8);
    const ty = y + 28;
    for (const ch of chars) {
      ctx.fillStyle = '#F6F3EC';
      drawRoundRect(ctx, tx, ty, tileW, 54, 5); ctx.fill();
      ctx.fillStyle = 'rgba(20, 30, 45, 0.14)';
      ctx.fillRect(tx, ty + 26, tileW, 2);
      ctx.fillStyle = PAL.ink; ctx.font = `800 ${chars.length > 6 ? 19 : 30}px ${FONT_LAT}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(ch, tx + tileW / 2, ty + 28);
      tx += tileGap;
    }
    if (suffix) {
      ctx.fillStyle = '#E2E8F0'; ctx.font = `800 19px ${FONT_LAT}`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(suffix, tx + 6, ty + 27);
    }
    if (subStrip) {
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(x + 24, y + 108, w - 48, 1.5);
      ctx.fillStyle = '#FBBF24'; ctx.font = `600 21px ${FONT_TE}`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(subStrip, x + 26, y + 138);
    }
    ctx.restore();
  }

  function drawLeftInfoCard(ctx, y, title, subTe, subEn, accent = PAL.crimson, alpha = 1) {
    if (alpha <= 0.01) return;
    const x = 56, w = 660, h = subEn ? 172 : 140;
    drawCardShadow(ctx, x, y, w, h, 16, PAL.cardBg, alpha);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = accent;
    drawRoundRect(ctx, x, y, 11, h, [16, 0, 0, 16]); ctx.fill();
    ctx.fillStyle = PAL.ink; ctx.font = `800 44px ${FONT_TE}`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(title, x + 28, y + 20);
    ctx.fillStyle = PAL.ink; ctx.font = `600 26px ${FONT_TE}`;
    ctx.fillText(subTe, x + 28, y + 84);
    if (subEn) {
      ctx.fillStyle = PAL.muted; ctx.font = `600 19px ${FONT_LAT}`;
      ctx.fillText(subEn, x + 28, y + 124);
    }
    ctx.restore();
  }

  function drawMapPin(ctx, proj, lonlat, titleTe, subEn, color, alpha, pulseT = 0, placeBelow = false) {
    if (alpha <= 0.01) return;
    const [px, py] = proj(lonlat[0], lonlat[1]);
    ctx.save();
    ctx.globalAlpha = alpha;
    if (pulseT > 0) {
      const r = 14 + 32 * ((pulseT * 1.1) % 1);
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha * (1 - ((pulseT * 1.1) % 1)) * 0.65;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = alpha;
    }
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(px, py, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PAL.white; ctx.lineWidth = 3; ctx.stroke();

    ctx.font = `700 22px ${FONT_TE}`;
    const w1 = ctx.measureText(titleTe).width;
    ctx.font = `600 17px ${FONT_LAT}`;
    const w2 = subEn ? ctx.measureText(subEn).width : 0;
    const bw = Math.max(w1, w2) + 34, bh = subEn ? 62 : 38;
    const bx = clamp(px - bw / 2, 740, W - bw - 40);
    const by = placeBelow ? (py + 16) : (py - bh - 16);
    drawCardShadow(ctx, bx, by, bw, bh, 12, PAL.cardBg, alpha);
    ctx.fillStyle = color;
    drawRoundRect(ctx, bx, by, 7, bh, [12, 0, 0, 12]); ctx.fill();
    ctx.fillStyle = PAL.ink; ctx.font = `700 21px ${FONT_TE}`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(titleTe, bx + 16, by + 9);
    if (subEn) {
      ctx.fillStyle = color; ctx.font = `700 17px ${FONT_LAT}`;
      ctx.fillText(subEn, bx + 16, by + 35);
    }
    ctx.restore();
  }

  function drawWideSubtitle(ctx, t, cues = window.CUES || []) {
    const active = cues.find(q => t >= q.t0 && t <= q.t1);
    if (!active) return;
    const fade = Math.min(ss(seg(t, active.t0, active.t0 + 0.14)), 1 - ss(seg(t, active.t1 - 0.14, active.t1)));
    if (fade <= 0.02) return;

    ctx.save();
    ctx.font = `700 32px ${FONT_TE}`;
    const maxW = 1320;
    const words = active.text.split(' ');
    const lines = [];
    let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW - 80 && line) { lines.push(line); line = w; }
      else line = test;
    }
    if (line) lines.push(line);

    const lineH = 44;
    const boxH = lines.length * lineH + 30;
    const boxW = Math.min(maxW, Math.max(...lines.map(l => ctx.measureText(l).width)) + 90);
    const bx = (W - boxW) / 2, by = 1020 - boxH;
    drawCardShadow(ctx, bx, by, boxW, boxH, 20, PAL.pillBg, fade * 0.96);
    ctx.globalAlpha = fade;
    ctx.fillStyle = PAL.ink;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], W / 2, by + 15 + (i + 0.5) * lineH);
    }
    ctx.restore();
  }

  return {
    W, H, makeWideProjector, drawCardShadow, drawWideMap,
    drawWideBrandAndHUD, drawLeftInfoCard, drawMapPin, drawWideSubtitle
  };
})();
