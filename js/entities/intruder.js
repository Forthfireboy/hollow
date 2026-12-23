export function createIntruder(room, options = {}) {
  return {
    active: false,
    entering: false,
    x: room.x - 45,
    y: room.y + room.height - 40,
    width: 38,
    height: 40,
    speed: 2.35,
    knockVx: 0,
    detectRange: options.detectRange ?? 260,
    leashRange: options.leashRange ?? 430,
    instantDetect: options.instantDetect ?? true,
    detected: false,
    alertTimer: 0,
    hp: 60,
    maxHp: 60,
    state: 'IDLE'
  };
}

export function applyIntruderKnockback(intruder, dir, forceX = 8.5) {
  intruder.knockVx = dir * forceX;
}

export function updateIntruder(intruder, player, room, dt = 1 / 60) {
  if (!intruder.active || intruder.hp <= 0) return;

  if (intruder.alertTimer > 0) {
    intruder.alertTimer = Math.max(0, intruder.alertTimer - dt);
  }

  if (intruder.entering) {
    intruder.x += 4.2;
    if (intruder.x >= room.x + 12) {
      intruder.entering = false;
      if (intruder.instantDetect && !intruder.detected) {
        intruder.detected = true;
        intruder.alertTimer = 1.0;
      }
    }
    intruder.state = 'BREACH';
    return;
  }

  const dx = (player.x + player.width / 2) - (intruder.x + intruder.width / 2);
  const dist = Math.abs(dx);

  if (!intruder.detected) {
    if (intruder.instantDetect || dist <= intruder.detectRange) {
      intruder.detected = true;
      intruder.alertTimer = 1.0;
    }
  } else if (dist > intruder.leashRange && !intruder.instantDetect) {
    intruder.detected = false;
    intruder.state = 'LEASHED';
  }

  let move = 0;
  if (intruder.detected && dist > 38) {
    move = Math.sign(dx) * intruder.speed;
    intruder.state = 'CHASE';
  } else {
    intruder.state = intruder.detected ? 'CLOSE' : 'IDLE';
  }

  intruder.x += move + intruder.knockVx;
  intruder.knockVx *= Math.pow(0.8, dt * 60);
  if (Math.abs(intruder.knockVx) < 0.08) intruder.knockVx = 0;

  if (intruder.x < room.x) intruder.x = room.x;
  if (intruder.x + intruder.width > room.x + room.width) {
    intruder.x = room.x + room.width - intruder.width;
  }
}
