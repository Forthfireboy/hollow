// Trang trí nhà hoang + ánh sáng bóng đèn (chỉ để nhìn, không va chạm)
import { drawSnow } from './snow.js';

function box(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function line(ctx, color, width, points) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
}

// Mạng nhện ở góc: sx, sy = hướng toả ra
function web(ctx, x, y, r, sx, sy) {
  const angles = [0, 0.3, 0.65, 1.0, 1.3, Math.PI / 2];
  const at = (a, d) => [x + Math.cos(a) * d * sx, y + Math.sin(a) * d * sy];
  for (const a of angles) line(ctx, 'rgba(220,225,230,0.35)', 1, [[x, y], at(a, r)]);
  for (const k of [0.3, 0.52, 0.75, 0.95]) {
    ctx.beginPath();
    ctx.moveTo(...at(0, r * k));
    for (let i = 1; i < angles.length; i++) {
      ctx.quadraticCurveTo(...at((angles[i - 1] + angles[i]) / 2, r * k * 0.86), ...at(angles[i], r * k));
    }
    ctx.stroke();
  }
}

export function drawRoomDecor(ctx, room) {
  const floor = room.y + room.height;
  ctx.save();

  // Giấy dán tường sọc bạc màu + ốp gỗ chân tường
  box(ctx, '#3a342f', room.x, room.y, room.width, room.height);
  for (let x = room.x + 18; x < room.x + room.width - 12; x += 44) box(ctx, '#332e2a', x, room.y, 14, room.height);
  box(ctx, '#2e231c', room.x, floor - 70, room.width, 70);
  for (let x = room.x; x < room.x + room.width; x += 32) box(ctx, '#1d1612', x, floor - 70, 2, 70);
  box(ctx, '#4a382a', room.x, floor - 74, room.width, 5);

  // Cửa sổ bị đóng ván
  box(ctx, '#4a382a', 286, 112, 108, 96);
  box(ctx, '#2a4068', 293, 119, 94, 82);
  ctx.save();
  ctx.beginPath();
  ctx.rect(293, 119, 94, 82);
  ctx.clip();
  drawSnow(ctx, 293, 119, 94, 82, 28);
  box(ctx, '#cfd9ea', 293, 195, 94, 6);
  ctx.restore();
  line(ctx, '#4a382a', 5, [[340, 119], [340, 201]]);
  line(ctx, '#6b5039', 13, [[278, 138], [402, 160]]);
  line(ctx, '#5f4633', 13, [[280, 188], [400, 168]]);

  // Khung tranh treo lệch
  ctx.save();
  ctx.translate(560, 140);
  ctx.rotate(0.18);
  box(ctx, '#5c452f', -32, -40, 64, 80);
  box(ctx, '#27241f', -25, -33, 50, 66);
  box(ctx, '#4b453c', -9, -16, 18, 20);
  box(ctx, '#4b453c', -16, 6, 32, 27);
  ctx.restore();

  // Kệ sách nghiêng ngả
  box(ctx, '#3f2d20', 434, floor - 160, 96, 160);
  for (let i = 0; i < 3; i++) box(ctx, '#1b130e', 441, floor - 152 + i * 50, 82, 40);
  [[446, 0, 9, 30], [457, 0, 7, 36], [466, 0, 10, 27], [502, 0, 8, 33], [448, 1, 8, 34],
   [488, 1, 10, 29], [500, 1, 7, 37], [470, 2, 26, 9], [474, 2, 20, 17]].forEach(([x, row, w, h], i) => {
    box(ctx, ['#6e3b35', '#48584a', '#7a6842'][i % 3], x, floor - 112 + row * 50 - h, w, h);
  });

  // Bàn gỗ cũ + chai
  box(ctx, '#5b412d', 566, floor - 52, 96, 9);
  box(ctx, '#47321f', 573, floor - 43, 7, 43);
  box(ctx, '#47321f', 648, floor - 43, 7, 43);
  box(ctx, '#3d5a4a', 592, floor - 72, 10, 20);
  box(ctx, '#3d5a4a', 595, floor - 80, 4, 8);

  // Ghế đổ
  line(ctx, '#543b28', 7, [[246, floor - 4], [292, floor - 22], [306, floor - 2]]);
  line(ctx, '#543b28', 7, [[292, floor - 22], [280, floor - 58]]);
  line(ctx, '#543b28', 5, [[267, floor - 49], [293, floor - 59]]);

  // Vết nứt
  const crack = 'rgba(8,6,5,0.75)';
  line(ctx, crack, 2, [[236, 38], [246, 66], [238, 84], [256, 112], [252, 134]]);
  line(ctx, crack, 1, [[246, 66], [266, 78], [272, 96]]);
  line(ctx, crack, 2, [[752, 176], [724, 188], [716, 210], [690, 218], [684, 240]]);
  line(ctx, crack, 1, [[716, 210], [722, 232]]);
  line(ctx, crack, 2, [[48, 150], [76, 164], [84, 190], [106, 198]]);
  line(ctx, crack, 1, [[398, 394], [390, 372], [404, 356], [396, 340]]);

  // Mạng nhện
  web(ctx, room.x, room.y, 92, 1, 1);
  web(ctx, room.x + room.width, room.y, 110, -1, 1);
  web(ctx, 434, floor - 160, 34, -1, 1);
  web(ctx, 566, floor - 43, 26, 1, 1);
  ctx.restore();
}

// Bóng đèn đung đưa phía trên tờ note
function bulbPosition(note) {
  const pivot = { x: note.x + note.width / 2, y: 38 };
  const length = note.y - pivot.y - 62;
  const angle = Math.sin(performance.now() / 700) * 0.17;
  return { pivot, x: pivot.x + Math.sin(angle) * length, y: pivot.y + Math.cos(angle) * length };
}

let shade = null;

// Phủ bóng tối lên phòng, khoét sáng quanh bóng đèn và nhân vật
export function drawLighting(ctx, room, player, w, h) {
  const bulb = bulbPosition(room.notes[0]);
  const pad = 30;
  if (!shade) {
    shade = document.createElement('canvas');
    shade.width = w + pad * 2;
    shade.height = h + pad * 2;
  }
  const s = shade.getContext('2d');
  s.globalCompositeOperation = 'source-over';
  s.clearRect(0, 0, shade.width, shade.height);
  s.fillStyle = 'rgba(3, 4, 9, 0.68)';
  s.fillRect(0, 0, shade.width, shade.height);
  s.globalCompositeOperation = 'destination-out';

  const hole = (x, y, r, strength) => {
    const g = s.createRadialGradient(x + pad, y + pad, 0, x + pad, y + pad, r);
    g.addColorStop(0, `rgba(0,0,0,${strength})`);
    g.addColorStop(0.45, `rgba(0,0,0,${strength * 0.7})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    s.fillStyle = g;
    s.fillRect(x + pad - r, y + pad - r, r * 2, r * 2);
  };
  hole(bulb.x, bulb.y, 210, 1);
  hole(player.x + player.width / 2, player.y + player.height / 2, 110, 0.6);
  ctx.drawImage(shade, -pad, -pad);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const glow = ctx.createRadialGradient(bulb.x, bulb.y, 0, bulb.x, bulb.y, 120);
  glow.addColorStop(0, 'rgba(255, 200, 110, 0.38)');
  glow.addColorStop(1, 'rgba(255, 170, 70, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(bulb.x - 120, bulb.y - 120, 240, 240);
  ctx.restore();

  line(ctx, '#15110e', 2, [[bulb.pivot.x, bulb.pivot.y], [bulb.x, bulb.y - 8]]);
  box(ctx, '#6f6a5f', bulb.x - 4, bulb.y - 11, 8, 7);
  ctx.fillStyle = '#ffefb8';
  ctx.beginPath();
  ctx.arc(bulb.x, bulb.y + 2, 7, 0, Math.PI * 2);
  ctx.fill();
}
