export function createPlayer(spawn) {
  return {
    x: spawn.x,
    y: spawn.y,
    width: 36,
    height: 36,
    vx: 0,
    vy: 0,
    speed: 4.5,
    jumpForce: -11.5,
    gravity: 0.55,
    facing: 1,
    onGround: false,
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
}

export function updatePlayer(player, moveX, room) {
  player.vx = moveX * player.speed;
  if (moveX !== 0) player.facing = moveX > 0 ? 1 : -1;

  player.vy += player.gravity;
  player.x += player.vx;
  player.y += player.vy;

  const floorY = room.y + room.height;
  if (player.y + player.height >= floorY) {
    player.y = floorY - player.height;
    player.vy = 0;
    player.onGround = true;
  } else {
    player.onGround = false;
  }

  if (player.y < room.y) { player.y = room.y; player.vy = 0; }
  if (player.x < room.x) player.x = room.x;
  if (player.x + player.width > room.x + room.width) player.x = room.x + room.width - player.width;

  if (player.attackTimer > 0) {
    player.attackTimer--;
    if (player.attackTimer <= 0) player.isAttacking = false;
  }
  if (player.attackCooldown > 0) player.attackCooldown--;
}