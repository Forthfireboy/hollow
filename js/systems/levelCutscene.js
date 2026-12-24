// Cutscene lên level lần đầu: giới thiệu cây kỹ năng
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (k) => k * k * (3 - 2 * k);
const phase = (t, start, len) => ease(clamp((t - start) / len, 0, 1));

const ZOOM = 2;
const BIG = 240;                          // cạnh ô vuông lúc to
const ICON = { x: 254, y: 12, size: 32 }; // vị trí cạnh thanh HP
const END = 5.2;                          // tổng thời gian (giây)

export function createLevelCutscene() {
  let t = 0;
  let playing = false;
  let done = false;

  return {
    get playing() { return playing; },
    get done() { return done; },
    get time() { return t; },
    start() { if (!playing && !done) { playing = true; t = 0; } },
    update(dt) {
      if (!playing) return;
      t += dt;
      if (t >= END) { playing = false; done = true; }
    },
    reset() { t = 0; playing = false; done = false; },
    // 0 = bình thường, 1 = zoom + tối hoàn toàn
    focus() { return playing ? phase(t, 0, 0.8) * (1 - phase(t, 4.4, 0.8)) : 0; }
  };
}

export function applyCutsceneCamera(ctx, cutscene, player, w, h) {
  const k = cutscene.focus();
  if (k === 0) return;
  const s = lerp(1, ZOOM, k);
  const halfW = w / (2 * s);
  const halfH = h / (2 * s);
  const cx = clamp(lerp(w / 2, player.x + player.width / 2, k), halfW, w - halfW);
  const cy = clamp(lerp(h / 2, player.y + player.height / 2, k), halfH, h - halfH);
  ctx.translate(w / 2, h / 2);
  ctx.scale(s, s);
  ctx.translate(-cx, -cy);
}

// Màn tối + aura trắng ngắn, nhân vật được vẽ lại phía trên
export function drawCutsceneSpotlight(ctx, cutscene, player, w, h, drawPlayer) {
  const k = cutscene.focus();
  if (k === 0) return;
  ctx.fillStyle = `rgba(0, 0, 0, ${0.65 * k})`;
  ctx.fillRect(-20, -20, w + 40, h + 40);

  const px = player.x + player.width / 2;
  const py = player.y + player.height / 2;
  const r = 34 + Math.sin(cutscene.time * 8) * 3;
  const glow = ctx.createRadialGradient(px, py, 12, px, py, r);
  glow.addColorStop(0, `rgba(255, 255, 255, ${0.85 * k})`);
  glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(px - r, py - r, r * 2, r * 2);
  drawPlayer(ctx, player);
}

// Ô vuông: trồi lên từ dưới, đứng to, rồi thu nhỏ về cạnh thanh HP
export function drawSkillSquare(ctx, cutscene, w, h) {
  const t = cutscene.time;
  if (!cutscene.done && (!cutscene.playing || t < 0.8)) return;

  let size = BIG;
  let x = (w - BIG) / 2;
  let y = lerp(h + 10, (h - BIG) / 2, phase(t, 0.8, 0.6));
  const k = cutscene.done ? 1 : phase(t, 4.4, 0.8);
  size = lerp(size, ICON.size, k);
  x = lerp(x, ICON.x, k);
  y = lerp(y, ICON.y, k);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / BIG, size / BIG);
  // Khi thu nhỏ thì đổi dần sang kiểu nút của UI (bo góc, viền mờ)
  ctx.fillStyle = 'rgba(17, 19, 24, 0.85)';
  ctx.beginPath();
  ctx.roundRect(0, 0, BIG, BIG, 8 + k * 52);
  ctx.fill();
  ctx.strokeStyle = `rgba(255, 255, 255, ${lerp(1, 0.35, k)})`;
  ctx.lineWidth = lerp(6, BIG / ICON.size, k);
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;

  // Biểu tượng cây kỹ năng
  ctx.beginPath();
  for (const [nx, ny] of [[60, 80], [120, 60], [180, 80]]) {
    ctx.moveTo(120, 160);
    ctx.lineTo(nx, ny);
  }
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  for (const [nx, ny] of [[120, 160], [60, 80], [120, 60], [180, 80]]) {
    ctx.beginPath();
    ctx.arc(nx, ny, 18, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1 - k; // chữ mờ dần khi thu nhỏ
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CÂY KỸ NĂNG', BIG / 2, 212);
  ctx.restore();
}
