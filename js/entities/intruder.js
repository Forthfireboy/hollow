export function createIntruder(room) {
  return {
    active: false,
    entering: false,
    x: room.x - 45,
    y: room.y + room.height - 40,
    width: 38,
    height: 40,
    speed: 2.35,
    aggroRange: 330,
    hp: 60,
    maxHp: 60,
    state: 'IDLE'
  };
}

export function breachIntruder(intruder, room) {
  intruder.active = true;
  intruder.entering = true;
  intruder.x = room.x - 45;
  intruder.y = room.y + room.height - intruder.height;
}

export function updateIntruder(intruder, player, room) {
  if (!intruder.active || intruder.hp <= 0) return;

  if (intruder.entering) {
    intruder.x += 4.2;
    if (intruder.x >= room.x + 12) intruder.entering = false;
    intruder.state = 'BREACH';
    return;
  }

  const dx = (player.x + player.width / 2) - (intruder.x + intruder.width / 2);
  const dist = Math.abs(dx);
  if (dist <= intruder.aggroRange && dist > 38) {
    intruder.x += Math.sign(dx) * intruder.speed;
    intruder.state = 'CHASE';
  } else {
    intruder.state = dist > intruder.aggroRange ? 'OUT_RANGE' : 'CLOSE';
  }
}
