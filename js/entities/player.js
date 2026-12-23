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
    speed: 4.5,
    jumpForce: -11.5,
    gravity: 0.55,
    facing: 1,
    hp: 100,
    maxHp: 100,
    invulnTimer: 0,
    slashIframeTimer: 0,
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

export function attackPlayer(player) {
  if (player.attackCooldown > 0) return;
  player.isAttacking = true;
  player.attackTimer = 10;
  player.attackCooldown = 18;
  // I-frame 0.2 giây khi chém
  player.slashIframeTimer = Math.max(player.slashIframeTimer, 0.2);
  player.invulnTimer = Math.max(player.invulnTimer, 24);
}

export function applyPlayerKnockback(player, dir, forceX = 7.5, forceY = -4.2) {
  player.knockVx = dir * forceX;
  player.knockVy = forceY;
}

export function damagePlayer(player, amount, knockDir = 0) {
  if (player.slashIframeTimer > 0 || player.invulnTimer > 0 || player.hp <= 0) return;
  player.hp = Math.max(0, player.hp - amount);
  player.invulnTimer = 40;
  applyPlayerKnockback(player, knockDir || -player.facing, 7.5, -4.2);
}

export function updatePlayer(player, moveX, room, onLand, dt = 1 / 60) {
  player.vx = moveX * player.speed + player.knockVx;
  player.knockVx *= Math.pow(0.82, dt * 60);
  if (Math.abs(player.knockVx) < 0.08) player.knockVx = 0;

  if (moveX !== 0) player.facing = moveX > 0 ? 1 : -1;

  player.vy += player.gravity;
  if (player.knockVy !== 0) {
    player.vy = Math.min(player.vy, player.knockVy);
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
    if (player.x < room.x) player.x = room.x;
    if (player.x + player.width > room.x + room.width) {
      player.x = room.x + room.width - player.width;
    }
  }

  if (player.slashIframeTimer > 0) {
    player.slashIframeTimer = Math.max(0, player.slashIframeTimer - dt);
  }
  if (player.invulnTimer > 0) player.invulnTimer--;
  if (player.attackTimer > 0) {
    player.attackTimer--;
    if (player.attackTimer <= 0) player.isAttacking = false;
  }
  if (player.attackCooldown > 0) player.attackCooldown--;
}
