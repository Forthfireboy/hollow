// Bên ngoài: đường sỏi dài, nhà hoang thời trung cổ, đêm trăng có tuyết
import { drawSnow } from './snow.js';

export const PATH = 7040;                 // ~10 lần bề ngang ngôi nhà
const HOUSE_WIDTH = 704;                  // bằng bề ngang bên trong
const WORLD = PATH + HOUSE_WIDTH / 2;     // chỉ lộ nửa ngôi nhà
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
  poly(ctx, color, [[x - 24, y], [x + w / 2, y - height], [x + w + 24, y]]);
  beam(ctx, x - 24, y, x + w / 2, y - height, 10, '#cfd9ea'); // tuyết trên mái
  beam(ctx, x + w / 2, y - height, x + w + 24, y, 10, '#cfd9ea');
}

function darkWindow(ctx, x, y) {
  box(ctx, '#3b2a1c', x - 5, y - 5, 54, 66);
  box(ctx, '#0b0f18', x, y, 44, 56);
  beam(ctx, x + 22, y, x + 22, y + 56, 4);
  beam(ctx, x - 6, y + 16, x + 50, y + 38, 8, '#4a3826');
}

// Các nhà hoang chung một khung (rộng, đá chân tường, tường gỗ, mái tuyết), khác chi tiết
const RUIN_WIDTH = 300;
function ruin(ctx, x, floor, style) {
  const top = floor - 210;
  stones(ctx, x, floor - 80, RUIN_WIDTH, 80);
  box(ctx, '#4a3826', x, top, RUIN_WIDTH, 130);
  for (let i = 0; i <= RUIN_WIDTH; i += 75) beam(ctx, x + i, top, x + i, floor - 80);
  beam(ctx, x, floor - 80, x + RUIN_WIDTH, floor - 80, 8);
  roof(ctx, x, top, RUIN_WIDTH, 100);
  box(ctx, '#05060a', x + 130, floor - 96, 44, 96);
  darkWindow(ctx, x + 40, top + 40);
  darkWindow(ctx, x + 216, top + 40);
  if (style === 1) { // thanh chống chéo
    beam(ctx, x, top, x + 75, floor - 80);
    beam(ctx, x + 300, top, x + 225, floor - 80);
  } else if (style === 2) { // thủng mái
    poly(ctx, '#05060a', [[x + 70, top - 14], [x + 96, top - 50], [x + 118, top - 30], [x + 128, top - 12]]);
    beam(ctx, x + 66, top - 40, x + 132, top - 8, 7);
  } else if (style === 3) { // cửa đóng ván
    beam(ctx, x + 124, floor - 76, x + 182, floor - 50, 11, '#5f4633');
    beam(ctx, x + 124, floor - 30, x + 182, floor - 48, 11, '#5f4633');
  }
}

// Cột đèn đường đã tắt; cột thứ 3 và 8 mất chụp đèn
function streetLight(ctx, x, floor, broken) {
  const top = floor - (broken ? 128 : 150);
  box(ctx, '#1f2430', x - 8, floor - 10, 16, 10);
  beam(ctx, x, floor, x, top, 6, '#566078');
  if (broken) {
    poly(ctx, '#566078', [[x - 3, top], [x - 1, top - 9], [x + 1, top - 3], [x + 3, top - 12], [x + 3, top]]);
    return;
  }
  beam(ctx, x, top, x + 26, top, 5, '#566078');
  beam(ctx, x + 26, top, x + 26, top + 8, 2, '#566078');
  poly(ctx, '#566078', [[x + 14, top + 14], [x + 26, top + 5], [x + 38, top + 14]]);
  box(ctx, '#2a3350', x + 18, top + 14, 16, 20); // kính tối, không sáng
  box(ctx, '#566078', x + 16, top + 34, 20, 4);
  box(ctx, '#cfd9ea', x + 17, top + 9, 18, 3);   // tuyết đọng
}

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
  for (let i = 0; 120 + i * 1100 + RUIN_WIDTH < PATH - 200; i++) {
    const x = 120 + i * 1100;
    if (x > camX - RUIN_WIDTH - 40 && x < camX + w + 40) ruin(ctx, x, floor, i % 4);
  }

  // Hai cột đèn trong mỗi khoảng trống giữa các nhà
  for (let i = 0; i < 12; i++) {
    const x = 640 + Math.floor(i / 2) * 1100 + (i % 2) * 360;
    if (x < PATH - 200 && x > camX - 60 && x < camX + w + 20) streetLight(ctx, x, floor, i === 2 || i === 7);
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

  // Ngôi nhà đúng tỉ lệ bên trong (rộng 704), chỉ lộ nửa bên trái
  const H = HOUSE_WIDTH;
  const top = 130;
  stones(ctx, PATH, floor - 120, H, 120);
  box(ctx, '#4a3826', PATH, top, H, floor - 120 - top);
  for (let x = 0; x <= H; x += 88) beam(ctx, PATH + x, top, PATH + x, floor - 120, 9);
  beam(ctx, PATH, floor - 120, PATH + H, floor - 120, 10);
  beam(ctx, PATH, top, PATH + 176, floor - 120, 8);
  stones(ctx, PATH + 150, 30, 44, 80);
  box(ctx, '#cfd9ea', PATH + 144, 24, 56, 9);
  roof(ctx, PATH, top, H, 118);
  darkWindow(ctx, PATH + 110, 170);
  darkWindow(ctx, PATH + 240, 170);
  // Lối vào cao bằng cửa bên trong
  box(ctx, '#05060a', PATH, floor - 96, 40, 96);
  beam(ctx, PATH - 6, floor - 100, PATH + 46, floor - 100, 9);
  ctx.restore();

  drawSnow(ctx, 0, 0, w, floor, 70);
}
