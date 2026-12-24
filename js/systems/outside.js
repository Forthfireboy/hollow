// Bên ngoài: đường sỏi dài, nhà hoang thời trung cổ, đêm trăng có tuyết
import { drawSnow } from './snow.js';

export const PATH = 7040;                 // ~10 lần bề ngang ngôi nhà
const WORLD = PATH + 320;                 // chừa chỗ cho mặt ngoài ngôi nhà
export const OUTSIDE_ROOM = { x: 0, y: 38, width: PATH, height: 356 };
export const cameraX = (player, w = 800) => Math.max(0, Math.min(WORLD - w, player.x - w / 2));

const noise = (n) => Math.abs(Math.sin(n * 127.1) * 43758.5) % 1;

function box(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function poly(ctx, color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.fill();
}

function beam(ctx, x1, y1, x2, y2, width = 6, color = '#3b2a1c') {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function stones(ctx, x, y, w, h) {
  box(ctx, '#3b3f49', x, y, w, h);
  for (let row = 0; row * 12 < h; row++) {
    for (let cx = x + (row % 2) * 10; cx < x + w - 6; cx += 21) {
      box(ctx, noise(cx + row) > 0.5 ? '#50545f' : '#474b55', cx, y + row * 12 + 1, Math.min(18, x + w - cx), Math.min(10, h - row * 12 - 1));
    }
  }
}

function roof(ctx, x, y, w, height, color = '#2b211b') {
  poly(ctx, color, [[x - 14, y], [x + w / 2, y - height], [x + w + 14, y]]);
  beam(ctx, x - 14, y, x + w / 2, y - height, 7, '#cfd9ea'); // tuyết trên mái
  beam(ctx, x + w / 2, y - height, x + w + 14, y, 7, '#cfd9ea');
}

function darkWindow(ctx, x, y) {
  box(ctx, '#0b0f18', x, y, 26, 30);
  beam(ctx, x - 3, y + 8, x + 29, y + 20, 5, '#4a3826');
}

// 4 kiểu nhà hoang, cùng vật liệu đá và gỗ
const RUINS = [
  (c, x, f) => { // nhà mái chóp
    stones(c, x, f - 60, 150, 60);
    box(c, '#4a3826', x, f - 120, 150, 60);
    for (let i = 0; i <= 150; i += 50) beam(c, x + i, f - 120, x + i, f - 60);
    roof(c, x, f - 120, 150, 70);
    darkWindow(c, x + 20, f - 106);
    box(c, '#0b0f18', x + 96, f - 50, 30, 50);
  },
  (c, x, f) => { // nhà khung gỗ cao
    stones(c, x, f - 50, 110, 50);
    box(c, '#5a5348', x - 8, f - 190, 126, 140);
    for (const y of [190, 120, 52]) beam(c, x - 8, f - y, x + 118, f - y);
    beam(c, x - 6, f - 188, x + 52, f - 122);
    beam(c, x + 116, f - 188, x + 58, f - 122);
    beam(c, x - 6, f - 54, x + 52, f - 118);
    roof(c, x - 8, f - 190, 126, 60);
    darkWindow(c, x + 70, f - 100);
  },
  (c, x, f) => { // tháp đá đổ đỉnh
    stones(c, x, f - 170, 90, 170);
    poly(c, '#111a2e', [[x, f - 171], [x + 30, f - 140], [x + 48, f - 162], [x + 90, f - 125], [x + 90, f - 171]]);
    darkWindow(c, x + 32, f - 100);
    beam(c, x - 10, f, x + 40, f - 70, 8);
  },
  (c, x, f) => { // nhà sập mái
    stones(c, x, f - 46, 170, 46);
    box(c, '#4a3826', x + 4, f - 110, 70, 64);
    roof(c, x + 4, f - 110, 70, 44);
    beam(c, x + 70, f - 108, x + 164, f - 40, 9);
    beam(c, x + 96, f - 92, x + 96, f - 46);
    beam(c, x + 132, f - 70, x + 120, f - 46);
  }
];

export function drawOutside(ctx, camX, w, h) {
  const floor = OUTSIDE_ROOM.y + OUTSIDE_ROOM.height;
  box(ctx, '#111a2e', -20, -20, w + 40, h + 40);
  ctx.fillStyle = 'rgba(232,236,245,0.12)';
  ctx.beginPath();
  ctx.arc(180, 90, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8ecf5';
  ctx.beginPath();
  ctx.arc(180, 90, 34, 0, Math.PI * 2);
  ctx.fill();
  // Rừng xa trôi chậm
  for (let i = 0; i < 40; i++) {
    const x = i * 74 - camX * 0.25;
    if (x < -50 || x > w + 50) continue;
    poly(ctx, '#0a101c', [[x - 40, floor], [x, floor - 110 - ((i * 37) % 90)], [x + 40, floor]]);
  }

  ctx.save();
  ctx.translate(-camX, 0);
  for (let i = 0; i * 620 < PATH - 500; i++) {
    const x = 120 + i * 620 + noise(i) * 180;
    if (x > camX - 220 && x < camX + w + 40) RUINS[i % RUINS.length](ctx, x, floor);
  }

  // Đất phủ tuyết và đường sỏi cũ
  box(ctx, '#1b2030', camX - 20, floor, w + 40, h - floor + 20);
  box(ctx, '#cfd9ea', camX - 20, floor, w + 40, 4);
  for (let i = Math.floor(camX / 16) - 1; i * 16 < Math.min(PATH, camX + w + 16); i++) {
    for (let row = 0; row < 3; row++) {
      ctx.fillStyle = noise(i * 3 + row) > 0.5 ? '#6b707d' : '#565b68';
      ctx.beginPath();
      ctx.ellipse(i * 16 + row * 6, floor + 12 + row * 13 + noise(i + row) * 4, 5 + noise(i - row) * 3, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Mặt ngoài ngôi nhà: tường đá, gỗ, mái phủ tuyết, ống khói, lối vào
  stones(ctx, PATH, floor - 80, 290, 80);
  box(ctx, '#4a3826', PATH, 180, 290, floor - 260);
  for (let x = 0; x <= 290; x += 72) beam(ctx, PATH + x, 180, PATH + x, floor - 80);
  beam(ctx, PATH, 180, PATH + 290, floor - 80);
  stones(ctx, PATH + 210, 70, 32, 80);
  box(ctx, '#cfd9ea', PATH + 206, 66, 40, 7);
  roof(ctx, PATH, 180, 290, 100);
  darkWindow(ctx, PATH + 100, 205);
  darkWindow(ctx, PATH + 190, 205);
  box(ctx, '#05060a', PATH, floor - 96, 40, 96);
  beam(ctx, PATH - 6, floor - 100, PATH + 46, floor - 100, 9);
  ctx.restore();

  drawSnow(ctx, 0, 0, w, floor, 70);
}
