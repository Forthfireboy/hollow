import { LOGICAL_WIDTH, LOGICAL_HEIGHT } from '../core/display.js';

export function renderScene(ctx, room, player, activeNote) {
  ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  ctx.fillStyle = '#2d3340';
  ctx.fillRect(
    room.x - room.wallThickness,
    room.y - room.wallThickness,
    room.width + room.wallThickness * 2,
    room.height + room.wallThickness * 2
  );

  ctx.fillStyle = '#181b22';
  ctx.fillRect(room.x, room.y, room.width, room.height);

  for (const n of room.notes) {
    ctx.fillStyle = '#f2c94c';
    ctx.fillRect(n.x, n.y, n.width, n.height);
    ctx.fillStyle = '#8c6d1f';
    ctx.fillRect(n.x + 4, n.y + 6, 16, 2);
    ctx.fillRect(n.x + 4, n.y + 12, 12, 2);
    ctx.fillRect(n.x + 4, n.y + 18, 14, 2);

    if (activeNote && activeNote.id === n.id) {
      ctx.strokeStyle = 'rgba(242, 201, 76, 0.8)';
      ctx.lineWidth = 2;
      ctx.strokeRect(n.x - 4, n.y - 4, n.width + 8, n.height + 8);
    }
  }

  ctx.fillStyle = '#e0e6ed';
  ctx.fillRect(player.x, player.y, player.width, player.height);
  ctx.fillStyle = '#181b22';
  const eyeX = player.facing === 1 ? player.x + 22 : player.x + 6;
  ctx.fillRect(eyeX, player.y + 10, 8, 8);

  if (player.isAttacking) {
    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const cx = player.x + player.width / 2 + player.facing * 26;
    const cy = player.y + player.height / 2;
    if (player.facing === 1) ctx.arc(cx - 10, cy, 32, -Math.PI * 0.45, Math.PI * 0.45);
    else ctx.arc(cx + 10, cy, 32, Math.PI * 0.55, Math.PI * 1.45);
    ctx.stroke();
    ctx.restore();
  }
}