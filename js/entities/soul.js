// Soul orb: rơi theo trọng lực, sau đó bị hút về nhân vật
const SOUL_GROWTH = 1.2; // chỉnh để cân bằng

export function spawnSoulOrbs(orbs, x, y, value) {
  const count = 2 + Math.floor(Math.random() * 2); // 2-3 viên
  for (let i = 0; i < count; i++) {
    orbs.push({ x, y, vx: (Math.random() - 0.5) * 6, vy: -3 - Math.random() * 3, age: 0, value });
  }
}

export function updateSoulOrbs(orbs, player, room) {
  const floorY = room.y + room.height - 5;
  for (let i = orbs.length - 1; i >= 0; i--) {
    const o = orbs[i];
    o.age++;
    const dx = player.x + player.width / 2 - o.x;
    const dy = player.y + player.height / 2 - o.y;
    const dist = Math.hypot(dx, dy);
    const pulled = o.age > 40 && player.hp > 0;

    if (pulled) {
      if (dist < 20) {
        gainSoul(player, o.value);
        orbs.splice(i, 1);
        continue;
      }
      const speed = Math.min(12, 2 + (o.age - 40) * 0.25);
      o.vx += ((dx / dist) * speed - o.vx) * 0.2;
      o.vy += ((dy / dist) * speed - o.vy) * 0.2;
    } else {
      o.vy += 0.35;
    }

    o.x += o.vx;
    o.y += o.vy;
    if (o.y > floorY) {
      o.y = floorY;
      o.vy *= -0.45;
      o.vx *= 0.8;
    }
    o.x = Math.max(room.x + 5, Math.min(room.x + room.width - 5, o.x));
  }
}

function gainSoul(player, value) {
  player.soul += value;
  while (player.soul >= player.soulToNext) {
    player.soul -= player.soulToNext;
    player.level++;
    // Thưởng lên level: hồi đầy máu, 1 linh hồn cô đặc, thanh soul tăng 20%
    player.hp = player.maxHp;
    player.condensed++;
    player.soulToNext = Math.round(player.soulToNext * SOUL_GROWTH);
  }
}
