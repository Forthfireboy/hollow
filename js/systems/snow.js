// Tuyết rơi nhẹ trong một vùng chữ nhật
export function drawSnow(ctx, x, y, w, h, count, size = 2) {
  const t = performance.now() / 1000;
  ctx.fillStyle = 'rgba(235,242,255,0.8)';
  for (let i = 0; i < count; i++) {
    const sx = (i * 97.3 + Math.sin(t + i) * 12 + t * 8 + w * 10) % w;
    const sy = (i * 53.7 + t * (18 + (i % 5) * 7)) % h;
    const s = size * (0.6 + (i % 3) * 0.3);
    ctx.fillRect(x + sx, y + sy, s, s);
  }
}
