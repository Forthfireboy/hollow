export function createPlayer(spawn) {
  return {
    x: spawn.x,
    y: spawn.y,
    width: 36,
    height: 36,
    vx: 0,
    vy: 0,
    knockVx: 0,
    knockVy: 0,
    knockTimer: 0,
    speed: 4.5,
    jumpForce: -11.5,
    gravity: 0.55,
    facing: 1,
    hp: 100,
    maxHp: 100,
    invulnTimer: 0,
    iframeDelay: 0,
    hurtTimer: 0,
    level: 1,
    soul: 0,
    soulToNext: 40,
    condensed: 0, // linh hồn cô đặc
    onGround: false,
    wasAirborne: true,
    isAttacking: false,
    attackTimer: 0,
    attackCooldown: 0
  };
}

export function jumpPlayer(player) {
  if (player.onGround) {
    player.vy = player.jumpForce;
    player.onGround = false;
  }
}

export function attackPlayer(player, angle = null) {
  if (player.attackCooldown > 0) return;
  player.attackAngle = angle ?? (player.facing === 1 ? 0 : Math.PI);
  player.isAttacking = true;
  player.attackTimer = 10;
  player.attackCooldown = 18;
  // I-frame ở 10 frame cuối của đòn đánh (frame 9–18)
  player.iframeDelay = 9;
}

export function applyPlayerKnockback(player, dir, forceX = 7.5, forceY = -4.2, duration = 0.25) {
  const d = dir || -player.facing || 1;
  player.knockVx = d * forceX * 2;
  player.knockVy = forceY * 2;
  player.knockTimer = duration * 3;
  player.onGround = false;
  player.wasAirborne = true;
}

export function damagePlayer(player, amount, knockDir = 0) {
  if (player.invulnTimer > 0 || player.hp <= 0) return;
  player.hp = Math.max(0, player.hp - amount);
  player.invulnTimer = 60; // 1 giây (60 frame)
  player.hurtTimer = 60; // nhấp nháy
  applyPlayerKnockback(player, knockDir, 7.5, -4.2, 0.25);
}

export function updatePlayer(player, moveX, room, onLand, dt = 1 / 60) {
  if (player.knockTimer > 0) {
    player.knockTimer = Math.max(0, player.knockTimer - dt);
  }

  const moveComponent = player.knockTimer > 0 ? moveX * player.speed * 0.25 : moveX * player.speed;
  player.vx = moveComponent + player.knockVx;

  // Giảm tốc chậm hơn (3x thời gian bay) để cảm giác bay đi rõ rệt
  const decay = player.knockTimer > 0 ? Math.pow(0.94, dt * 60) : Math.pow(0.82, dt * 60);
  player.knockVx *= decay;
  if (Math.abs(player.knockVx) < 0.08 && player.knockTimer === 0) player.knockVx = 0;

  if (moveX !== 0 && player.knockTimer === 0) player.facing = moveX > 0 ? 1 : -1;

  player.vy += player.gravity;
  if (player.knockVy !== 0) {
    player.vy = player.knockVy;
    player.knockVy = 0;
  }

  player.x += player.vx;
  player.y += player.vy;

  const floorY = room.y + room.height;
  if (player.y + player.height >= floorY) {
    player.y = floorY - player.height;
    player.vy = 0;
    if (player.wasAirborne) onLand?.(player.x + player.width / 2, floorY);
    player.onGround = true;
    player.wasAirborne = false;
  } else {
    player.onGround = false;
    player.wasAirborne = true;
  }

  if (player.y > room.y - 10) {
    if (player.x < room.x) {
      player.x = room.x;
      if (player.knockVx < 0) player.knockVx = -player.knockVx * 0.4;
    }
    if (player.x + player.width > room.x + room.width) {
      player.x = room.x + room.width - player.width;
      if (player.knockVx > 0) player.knockVx = -player.knockVx * 0.4;
    }
  }

  if (player.invulnTimer > 0) player.invulnTimer--;
  if (player.hurtTimer > 0) player.hurtTimer--;
  if (player.iframeDelay > 0 && --player.iframeDelay === 0) {
    player.invulnTimer = Math.max(player.invulnTimer, 10);
  }
  if (player.attackTimer > 0) {
    player.attackTimer--;
    if (player.attackTimer <= 0) player.isAttacking = false;
  }
  if (player.attackCooldown > 0) player.attackCooldown--;
}
