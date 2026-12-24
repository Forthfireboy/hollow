// Vết chém hình lưỡi liềm, quét theo thời gian của đòn đánh (10 frame)
export function drawSlash(ctx, player) {
  if (!player.isAttacking) return;
  const p = Math.min(1, (10 - player.attackTimer) / 9);
  const half = Math.PI / 2;                                    // quét đúng 180 độ
  const head = -half + Math.PI * (1 - Math.pow(1 - p, 3));      // đầu lưỡi: nhanh rồi chậm dần
  const tail = -half + Math.PI * Math.pow(p, 1.8);              // đuôi đuổi theo
  const span = Math.max(0.25, head - tail);
  const fade = p < 0.7 ? 1 : 1 - (p - 0.7) / 0.4;

  ctx.save();
  ctx.translate(player.x + player.width / 2, player.y + player.height / 2);
  const angle = player.attackAngle ?? 0;
  ctx.rotate(angle);
  if (Math.cos(angle) < -0.01) ctx.scale(1, -1); // bên trái vẫn quét từ trên xuống
  ctx.scale(1.25, 1.25);

  const crescent = (radius, thickness, color, blur) => {
    const n = 24;
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = head - span + (span * i) / n;
      ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
    }
    for (let i = n; i >= 0; i--) {
      const a = head - span + (span * i) / n;
      const r = radius - thickness * Math.sin((Math.PI * i) / n) * (0.35 + 0.65 * i / n);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.fillStyle = color;
    ctx.shadowColor = '#bfe4ff';
    ctx.shadowBlur = blur;
    ctx.fill();
  };

  crescent(54, 24, `rgba(140, 200, 255, ${0.4 * fade})`, 16);
  crescent(52, 15, `rgba(225, 242, 255, ${0.85 * fade})`, 8);
  crescent(50, 6, `rgba(255, 255, 255, ${fade})`, 4);

  // Tia gió mảnh
  ctx.strokeStyle = `rgba(210, 235, 255, ${0.6 * fade})`;
  ctx.lineWidth = 1.5;
  for (const [r, cut] of [[60, 0.55], [35, 0.35]]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, head - span * cut, head);
    ctx.stroke();
  }
  ctx.restore();
}
