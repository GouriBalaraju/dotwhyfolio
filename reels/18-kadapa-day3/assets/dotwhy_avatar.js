// Reusable Stylized @dotwhyfolio Guide Avatar (Canvas 2D, audio-reactive, zero external assets)
window.DotWhyAvatar = (function () {
  function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /**
   * Draw the @dotwhyfolio Guide Avatar badge at (cx, cy) with radius R.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} cx
   * @param {number} cy
   * @param {number} r
   * @param {number} t - current time in seconds
   * @param {number} amp - speech amplitude 0..1 (simulates clean mouth & halo pulse)
   * @param {object} opts - { label?: string, accent?: string }
   */
  function draw(ctx, cx, cy, r, t, amp = 0, opts = {}) {
    const accent = opts.accent || '#EA580C';
    const label = opts.label || 'GUIDE';
    const speaking = amp > 0.12;

    ctx.save();

    // 1. Subtle outer audio-reactive halo ring
    if (speaking) {
      const pulseR = r + 7 + amp * 10;
      ctx.beginPath();
      ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
      ctx.strokeStyle = accent;
      ctx.globalAlpha = 0.25 + amp * 0.35;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Drop shadow
    ctx.save();
    ctx.shadowColor = 'rgba(24, 26, 31, 0.22)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#FAF7F0';
    ctx.fill();
    ctx.restore();

    // 2. Clip inside circular studio portrait backdrop
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    // Warm studio gradient background
    const bg = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.3, r * 0.1, cx, cy, r);
    bg.addColorStop(0, '#FFFDF9');
    bg.addColorStop(1, '#EFE5D3');
    ctx.fillStyle = bg;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // Subtle speaking equalizer arc inside lower backdrop
    const breathY = Math.sin(t * 2.1) * (r * 0.018);
    const speakNod = speaking ? Math.sin(t * 11.5) * amp * (r * 0.028) : 0;
    const headRot = speaking ? Math.sin(t * 4.5) * 0.045 * amp : Math.sin(t * 1.4) * 0.015;

    ctx.translate(cx, cy + breathY + r * 0.08);

    // 3. Shoulders & Charcoal Explorer Jacket
    ctx.beginPath();
    ctx.ellipse(0, r * 0.86, r * 0.88, r * 0.56, 0, Math.PI, Math.PI * 2);
    ctx.lineTo(r * 0.88, r * 1.15);
    ctx.lineTo(-r * 0.88, r * 1.15);
    ctx.closePath();
    const jacketGrad = ctx.createLinearGradient(0, r * 0.3, 0, r);
    jacketGrad.addColorStop(0, '#272A32');
    jacketGrad.addColorStop(1, '#14161B');
    ctx.fillStyle = jacketGrad;
    ctx.fill();

    // Burnt-orange crew collar / inner tee
    ctx.beginPath();
    ctx.moveTo(-r * 0.28, r * 0.36);
    ctx.quadraticCurveTo(0, r * 0.68, r * 0.28, r * 0.36);
    ctx.lineTo(r * 0.22, r * 0.92);
    ctx.lineTo(-r * 0.22, r * 0.92);
    ctx.closePath();
    ctx.fillStyle = accent;
    ctx.fill();

    // Jacket lapel lines
    ctx.strokeStyle = '#3B3F4A';
    ctx.lineWidth = r * 0.032;
    ctx.beginPath();
    ctx.moveTo(-r * 0.29, r * 0.36);
    ctx.lineTo(-r * 0.14, r * 0.78);
    ctx.moveTo(r * 0.29, r * 0.36);
    ctx.lineTo(r * 0.14, r * 0.78);
    ctx.stroke();

    // Silver clip-on lapel mic
    ctx.fillStyle = '#111317';
    ctx.beginPath();
    ctx.roundRect(-r * 0.25, r * 0.53, r * 0.09, r * 0.14, r * 0.03);
    ctx.fill();
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(-r * 0.205, r * 0.57, r * 0.022, 0, Math.PI * 2);
    ctx.fill();

    // 4. Neck
    ctx.fillStyle = '#B8764F';
    ctx.beginPath();
    ctx.roundRect(-r * 0.16, r * 0.12, r * 0.32, r * 0.34, r * 0.12);
    ctx.fill();
    // Neck shadow
    ctx.fillStyle = 'rgba(92, 46, 24, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.25, r * 0.16, r * 0.10, 0, 0, Math.PI * 2);
    ctx.fill();

    // 5. Animated Head Group
    ctx.save();
    ctx.translate(0, -r * 0.16 + speakNod);
    ctx.rotate(headRot);

    // Ears
    ctx.fillStyle = '#C9855B';
    ctx.beginPath();
    ctx.ellipse(-r * 0.35, r * 0.03, r * 0.075, r * 0.115, -0.1, 0, Math.PI * 2);
    ctx.ellipse(r * 0.35, r * 0.03, r * 0.075, r * 0.115, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Head silhouette
    const skinGrad = ctx.createRadialGradient(-r * 0.08, -r * 0.1, r * 0.05, 0, 0, r * 0.45);
    skinGrad.addColorStop(0, '#DF9D74');
    skinGrad.addColorStop(0.75, '#CA845A');
    skinGrad.addColorStop(1, '#B36F48');
    ctx.fillStyle = skinGrad;
    ctx.beginPath();
    ctx.moveTo(-r * 0.33, -r * 0.16);
    ctx.bezierCurveTo(-r * 0.35, r * 0.22, -r * 0.16, r * 0.36, 0, r * 0.36);
    ctx.bezierCurveTo(r * 0.16, r * 0.36, r * 0.35, r * 0.22, r * 0.33, -r * 0.16);
    ctx.bezierCurveTo(r * 0.32, -r * 0.44, -r * 0.32, -r * 0.44, -r * 0.33, -r * 0.16);
    ctx.closePath();
    ctx.fill();

    // Soft warm cheek blush
    ctx.fillStyle = 'rgba(234, 88, 12, 0.12)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.18, r * 0.08, r * 0.08, r * 0.045, 0, 0, Math.PI * 2);
    ctx.ellipse(r * 0.18, r * 0.08, r * 0.08, r * 0.045, 0, 0, Math.PI * 2);
    ctx.fill();

    // Styled Hair (modern layered swoop)
    ctx.fillStyle = '#191B20';
    ctx.beginPath();
    ctx.moveTo(-r * 0.35, -r * 0.06);
    ctx.bezierCurveTo(-r * 0.39, -r * 0.44, -r * 0.15, -r * 0.56, 0.04 * r, -r * 0.53);
    ctx.bezierCurveTo(r * 0.26, -r * 0.50, r * 0.39, -r * 0.36, r * 0.35, -r * 0.06);
    ctx.quadraticCurveTo(r * 0.28, -r * 0.24, r * 0.16, -r * 0.27);
    ctx.quadraticCurveTo(-r * 0.04, -r * 0.30, -r * 0.22, -r * 0.20);
    ctx.quadraticCurveTo(-r * 0.31, -r * 0.18, -r * 0.35, -r * 0.06);
    ctx.closePath();
    ctx.fill();

    // Hair highlight shine
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = r * 0.025;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-r * 0.03, -r * 0.32, r * 0.22, Math.PI * 1.15, Math.PI * 1.65);
    ctx.stroke();

    // Eyebrows (expressive lift when speaking)
    const browLift = speaking ? -amp * r * 0.028 : 0;
    ctx.strokeStyle = '#181A1F';
    ctx.lineWidth = r * 0.035;
    ctx.beginPath();
    ctx.moveTo(-r * 0.21, -r * 0.12 + browLift);
    ctx.quadraticCurveTo(-r * 0.13, -r * 0.155 + browLift, -r * 0.06, -r * 0.12 + browLift);
    ctx.moveTo(r * 0.06, -r * 0.12 + browLift);
    ctx.quadraticCurveTo(r * 0.13, -r * 0.155 + browLift, r * 0.21, -r * 0.12 + browLift);
    ctx.stroke();

    // Eyes with natural blink every ~3.4s
    const blinkCycle = t % 3.4;
    const isBlink = blinkCycle > 3.22 && blinkCycle < 3.36;
    const eyeY = -r * 0.02;
    for (const side of [-1, 1]) {
      const ex = side * r * 0.135;
      if (isBlink) {
        ctx.strokeStyle = '#1A1C22';
        ctx.lineWidth = r * 0.026;
        ctx.beginPath();
        ctx.moveTo(ex - r * 0.055, eyeY);
        ctx.quadraticCurveTo(ex, eyeY + r * 0.025, ex + r * 0.055, eyeY);
        ctx.stroke();
      } else {
        // Sclera
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(ex, eyeY, r * 0.058, r * 0.044, 0, 0, Math.PI * 2);
        ctx.fill();
        // Iris & pupil
        ctx.fillStyle = '#1D1A18';
        ctx.beginPath();
        ctx.arc(ex + r * 0.006, eyeY, r * 0.032, 0, Math.PI * 2);
        ctx.fill();
        // Specular catchlight
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(ex - r * 0.008, eyeY - r * 0.012, r * 0.012, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Modern Charcoal Glasses Frames
    ctx.strokeStyle = '#20232A';
    ctx.lineWidth = r * 0.024;
    drawRoundRect(ctx, -r * 0.23, -r * 0.09, r * 0.19, r * 0.14, r * 0.045);
    ctx.stroke();
    drawRoundRect(ctx, r * 0.04, -r * 0.09, r * 0.19, r * 0.14, r * 0.045);
    ctx.stroke();
    // Bridge
    ctx.beginPath();
    ctx.moveTo(-r * 0.04, -r * 0.025);
    ctx.quadraticCurveTo(0, -r * 0.045, r * 0.04, -r * 0.025);
    ctx.stroke();

    // Nose
    ctx.strokeStyle = '#A4623D';
    ctx.lineWidth = r * 0.022;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.01);
    ctx.quadraticCurveTo(r * 0.035, r * 0.075, -r * 0.01, r * 0.095);
    ctx.stroke();

    // Audio-reactive Mouth
    const mouthY = r * 0.195;
    if (amp < 0.14) {
      // Confident friendly smile
      ctx.strokeStyle = '#6B2D1F';
      ctx.lineWidth = r * 0.026;
      ctx.beginPath();
      ctx.moveTo(-r * 0.095, mouthY - r * 0.01);
      ctx.quadraticCurveTo(0, mouthY + r * 0.055, r * 0.095, mouthY - r * 0.01);
      ctx.stroke();
    } else {
      const openH = r * (0.025 + amp * 0.075);
      const openW = r * (0.085 + amp * 0.035);
      ctx.fillStyle = '#5B1F19';
      ctx.beginPath();
      ctx.ellipse(0, mouthY + openH * 0.25, openW, openH, 0, 0, Math.PI * 2);
      ctx.fill();
      // Upper teeth highlight
      ctx.fillStyle = '#FFF9F2';
      ctx.beginPath();
      ctx.ellipse(0, mouthY + openH * 0.25 - openH * 0.55, openW * 0.68, openH * 0.26, 0, 0, Math.PI);
      ctx.fill();
    }

    ctx.restore(); // end head group

    // Small pointing gesture hand silhouette rising at lower-right when speaking
    if (speaking) {
      const handBounce = Math.sin(t * 7.2) * r * 0.035;
      ctx.save();
      ctx.translate(r * 0.52, r * 0.58 + handBounce);
      ctx.rotate(-0.25);
      ctx.fillStyle = '#CA845A';
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.11, r * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
      // Pointing index finger
      ctx.beginPath();
      ctx.roundRect(-r * 0.035, -r * 0.26, r * 0.07, r * 0.20, r * 0.035);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore(); // end circle clip

    // 6. Crisp Circular Rim + Mini Live Pill
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = speaking ? accent : '#FFFFFF';
    ctx.lineWidth = 5;
    ctx.stroke();

    // Small tag pill at bottom of circle
    const pw = r * 1.25, ph = 28;
    ctx.fillStyle = '#181A1F';
    drawRoundRect(ctx, cx - pw / 2, cy + r - 14, pw, ph, 14);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 13px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, cy + r);

    ctx.restore();
  }

  /**
   * Draw a circular photo/video PiP avatar badge at (cx, cy) with radius r.
   * Used for real-photo preview and bottom-right HeyGen/Hedra compositor alignment.
   */
  function drawPhotoPip(ctx, media, cx, cy, r, t, amp = 0, opts = {}) {
    const accent = opts.accent || '#EA580C';
    const label = opts.label || '@DOTWHYFOLIO';
    const speaking = amp > 0.12;

    ctx.save();
    if (speaking) {
      const pulseR = r + 7 + amp * 9;
      ctx.beginPath();
      ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
      ctx.strokeStyle = accent;
      ctx.globalAlpha = 0.25 + amp * 0.35;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    ctx.save();
    ctx.shadowColor = 'rgba(24, 26, 31, 0.26)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#181A1F';
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    if (media && (media.complete || media.videoWidth)) {
      const zoom = 1.02 + Math.sin(t * 1.8) * 0.015;
      const sz = r * 2 * zoom;
      ctx.drawImage(media, cx - sz / 2, cy - sz / 2, sz, sz);
    }
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = speaking ? accent : '#FFFFFF';
    ctx.lineWidth = 5;
    ctx.stroke();

    const pw = r * 1.32, ph = 28;
    ctx.fillStyle = '#181A1F';
    drawRoundRect(ctx, cx - pw / 2, cy + r - 14, pw, ph, 14);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 13px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, cy + r);
    ctx.restore();
  }

  return { draw, drawPhotoPip };
})();
