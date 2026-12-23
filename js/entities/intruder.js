export function createIntruder(room, options = {}) {
  const floorY = room.y + room.height;
  return {
    active: false,
    entering: false,
    x: room.x - 45,
    y: floorY - 40,
    width: 38,
    height: 40,
    speed: 2.35,
    vy: 0,
    gravity: 0.55,
    knockVx: 0,
    knockVy: 0,
    knockTimer: 0,
    pauseTimer: 0,
    detectRange: options.detectRange ?? 260,
    leashRange: options.leashRange ?? 430,
    instantDetect: options.instantDetect ?? true,
    detected: false,
    alertTimer: 0,
    hurtTimer: 0, // bất tử + nhấp nháy sau khi trúng đòn (giây)
    hp: 60,
    maxHp: 60,
    soulValue: 20, // soul mỗi viên, mỗi loại quái một giá trị
    hitColor: '#ff6b6b', // tia lửa riêng của loại địch này
    state: 'IDLE'
  };
}

export function applyIntruderKnockback(intruder, dir, forceX = 8.5, forceY = -4.0, duration = 0.25) {
  const d = dir || 1;
  intruder.knockVx = d * forceX * 2;
  intruder.knockVy = forceY * 2;
  intruder.knockTimer = duration * 3;
}

export function pauseIntruderAfterHit(intruder, duration = 2.0) {
  intruder.pauseTimer = Math.max(intruder.pauseTimer, duration);
  intruder.state = 'PAUSED';
}

export function updateIntruder(intruder, player, room, dt = 1 / 60) {
  if (!intruder.active || intruder.hp <= 0) return;

  if (intruder.alertTimer > 0) intruder.alertTimer = Math.max(0, intruder.alertTimer - dt);
  if (intruder.hurtTimer > 0) intruder.hurtTimer = Math.max(0, intruder.hurtTimer - dt);
  if (intruder.knockTimer > 0) intruder.knockTimer = Math.max(0, intruder.knockTimer - dt);
  if (intruder.pauseTimer > 0) intruder.pauseTimer = Math.max(0, intruder.pauseTimer - dt);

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
  if (intruder.pauseTimer > 0) {
    intruder.state = 'PAUSED';
  } else if (intruder.alertTimer > 0) {
    intruder.state = 'ALERT'; // đứng yên khi còn dấu chấm than
  } else if (intruder.knockTimer === 0 && intruder.detected && dist > 38) {
    move = Math.sign(dx) * intruder.speed;
    intruder.state = 'CHASE';
  } else {
    intruder.state = intruder.knockTimer > 0 ? 'KNOCKBACK' : (intruder.detected ? 'CLOSE' : 'IDLE');
  }

  intruder.x += move + intruder.knockVx;
  const decay = intruder.knockTimer > 0 ? Math.pow(0.94, dt * 60) : Math.pow(0.8, dt * 60);
  intruder.knockVx *= decay;
  if (Math.abs(intruder.knockVx) < 0.08 && intruder.knockTimer === 0) intruder.knockVx = 0;

  intruder.vy += intruder.gravity;
  if (intruder.knockVy !== 0) {
    intruder.vy = intruder.knockVy;
    intruder.knockVy = 0;
  }
  intruder.y += intruder.vy;

  const floorY = room.y + room.height;
  if (intruder.y + intruder.height >= floorY) {
    intruder.y = floorY - intruder.height;
    intruder.vy = 0;
  }

  if (intruder.x < room.x) {
    intruder.x = room.x;
    if (intruder.knockVx < 0) intruder.knockVx = -intruder.knockVx * 0.4;
  }
  if (intruder.x + intruder.width > room.x + room.width) {
    intruder.x = room.x + room.width - intruder.width;
    if (intruder.knockVx > 0) intruder.knockVx = -intruder.knockVx * 0.4;
  }
}
