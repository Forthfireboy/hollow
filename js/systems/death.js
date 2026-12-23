// Màn hình chết: tối đi, vỡ thành soul, con số lăn thêm 1, nút "continue?"
const MAX = 108379264;

export function createDeathScreen(onContinue) {
  let t = -1; // -1 = còn sống
  let value = 0;
  let souls = [];
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = 'continue?';
  btn.style.cssText = 'position:absolute;left:50%;top:66%;transform:translateX(-50%);display:none;z-index:6;background:none;border:none;color:#fff;font:bold 22px monospace;cursor:pointer;pointer-events:auto;';
  document.getElementById('stage-frame').appendChild(btn);

  const api = {
    get active() { return t >= 0; },
    start(x, y) {
      t = 0;
      value = 1 + Math.floor(Math.random() * MAX);
      souls = Array.from({ length: 6 }, () => ({ x, y, vx: (Math.random() - 0.5) * 7, vy: -2 - Math.random() * 5 }));
    },
    reset() { t = -1; btn.style.display = 'none'; },
    update(dt, floorY) {
      t += dt;
      for (const s of souls) {
        s.vy += 0.3;
        s.x += s.vx;
        s.y += s.vy;
        if (s.y > floorY - 5) { s.y = floorY - 5; s.vy *= -0.5; s.vx *= 0.85; }
      }
      if (t > 2.8) btn.style.display = 'block';
    },
    draw(ctx, w, h) {
      if (t < 0) return;
      ctx.fillStyle = `rgba(0,0,0,${Math.min(0.85, t)})`;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#fff';
      for (const s of souls) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      if (t < 0.9) return;

      // Chỉ những chữ số thay đổi mới lăn lên
      const next = String(value + 1);
      const prev = String(value).padStart(next.length, ' ');
      const k = Math.max(0, Math.min(1, (t - 1.9) / 0.6));
      const roll = k * k * (3 - 2 * k);
      const cw = 40, lh = 76, y = h / 2 - 20;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, y - lh / 2, w, lh);
      ctx.clip();
      ctx.font = 'bold 64px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      [...next].forEach((digit, i) => {
        const x = w / 2 + (i - (next.length - 1) / 2) * cw;
        if (prev[i] === digit) { ctx.fillText(digit, x, y); return; }
        ctx.fillText(prev[i], x, y - roll * lh);
        ctx.fillText(digit, x, y + (1 - roll) * lh);
      });
      ctx.restore();
    }
  };

  btn.addEventListener('click', () => { api.reset(); onContinue(); });
  return api;
}
