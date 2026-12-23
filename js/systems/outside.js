// Khu vực bên ngoài ngôi nhà (tạm thời): đêm trăng, cửa về ở bên phải
export function drawOutside(ctx, room, w, h) {
  const floor = room.y + room.height;
  ctx.fillStyle = '#111a2e';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#e8ecf5';
  ctx.beginPath();
  ctx.arc(180, 90, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0a101c';
  for (let x = 40; x < 640; x += 74) {
    const top = floor - 110 - ((x * 37) % 90);
    ctx.beginPath();
    ctx.moveTo(x - 40, floor);
    ctx.lineTo(x, top);
    ctx.lineTo(x + 40, floor);
    ctx.fill();
  }
  ctx.fillStyle = '#1b2118';
  ctx.fillRect(0, floor, w, h - floor);
  // Mặt ngoài ngôi nhà và lối vào
  ctx.fillStyle = '#2a221e';
  ctx.fillRect(room.x + room.width, 150, w - room.x - room.width, floor - 150);
  ctx.fillStyle = '#05060a';
  ctx.fillRect(room.x + room.width, floor - 96, 24, 96);
}
