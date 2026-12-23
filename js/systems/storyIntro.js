export function createStoryIntro(canvas, logicalW, logicalH) {
  const hoverHintEl = document.getElementById('hover-hint');
  const state = {
    shakeTimer: 0,
    bannerTimer: 0,
    bannerText: '',
    doorBroken: false,
    particles: []
  };

  function spawnParticles(x, y, color, count = 14, baseSize = 4, sizeRange = 5) {
    for (let i = 0; i < count; i++) {
      state.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 7,
        vy: -Math.random() * 6 - 1,
        size: baseSize + Math.random() * sizeRange,
        life: 26 + Math.random() * 16,
        color
      });
    }
  }

  return {
    state,
    spawnParticles,
    onNoteClosed(noteId, room, intruder) {
      if (noteId === 'death_note') this.breakDoor(room, intruder);
    },
    showMessage(text) {
      state.bannerText = text;
      state.bannerTimer = 150;
    },
    // Cửa bị phá (do đọc note hoặc chém đủ 4 lần) và kẻ lạ xông vào
    breakDoor(room, intruder) {
      if (state.doorBroken) return;
      state.doorBroken = true;
      room.leftDoor.broken = true;
      state.shakeTimer = 18;
      this.showMessage('Cửa trái bị phá! Có thứ gì đó đang xông vào...');
      spawnParticles(room.x, room.leftDoor.y + room.leftDoor.height / 2, '#9e6b43', 22);
      intruder.active = true;
      intruder.entering = true;
      intruder.x = room.x - 45;
    },
    // Một nhát chém trúng cửa
    hitDoor(room, intruder) {
      const d = room.leftDoor;
      if (d.broken) return;
      d.hits = (d.hits || 0) + 1;
      state.shakeTimer = 6;
      spawnParticles(room.x, d.y + d.height / 2, '#ffd43b', 8, 2, 2);
      spawnParticles(room.x, d.y + d.height / 2, '#9e6b43', 6);
      if (d.hits >= 4) this.breakDoor(room, intruder);
    },
    update(player, room) {
      const onZone = player.x + player.width > room.hintZone.x &&
        player.x < room.hintZone.x + room.hintZone.width &&
        player.onGround;
      if (hoverHintEl) {
        hoverHintEl.classList.toggle('show', onZone);
      }

      for (let i = state.particles.length - 1; i >= 0; i--) {
        const pt = state.particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vy += 0.28;
        pt.life--;
        if (pt.life <= 0) state.particles.splice(i, 1);
      }
      if (state.shakeTimer > 0) state.shakeTimer--;
      if (state.bannerTimer > 0) state.bannerTimer--;
    },
    reset(room) {
      state.shakeTimer = 0;
      state.bannerTimer = 0;
      state.bannerText = '';
      state.doorBroken = false;
      state.particles = [];
      room.leftDoor.broken = false;
      room.leftDoor.hits = 0;
      if (hoverHintEl) hoverHintEl.classList.remove('show');
    }
  };
}
