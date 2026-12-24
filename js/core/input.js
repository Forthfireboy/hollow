export function createInput(callbacks) {
  const keys = { left: false, right: false, up: false, down: false };
  let joyX = 0;
  let joyY = 0;
  let joyPointerId = null;

  const joyZone = document.getElementById('joystick-zone');
  const joyKnob = document.getElementById('joystick-knob');
  const maxJoyDist = 35;

  function updateJoystick(clientX, clientY) {
    const rect = joyZone.getBoundingClientRect();
    let dx = clientX - (rect.left + rect.width / 2);
    let dy = clientY - (rect.top + rect.height / 2);
    const dist = Math.hypot(dx, dy);
    if (dist > maxJoyDist) {
      dx = (dx / dist) * maxJoyDist;
      dy = (dy / dist) * maxJoyDist;
    }
    joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    joyX = Math.abs(dx) > 6 ? dx / maxJoyDist : 0;
    joyY = Math.abs(dy) > 6 ? dy / maxJoyDist : 0;
  }

  function resetJoystick() {
    joyPointerId = null;
    joyX = 0;
    joyY = 0;
    joyKnob.style.transform = 'translate(0px, 0px)';
  }

  joyZone.addEventListener('pointerdown', (e) => {
    if (joyPointerId !== null) return;
    joyPointerId = e.pointerId;
    joyZone.setPointerCapture(e.pointerId);
    updateJoystick(e.clientX, e.clientY);
  });
  joyZone.addEventListener('pointermove', (e) => {
    if (e.pointerId !== joyPointerId) return;
    updateJoystick(e.clientX, e.clientY);
  });
  joyZone.addEventListener('pointerup', (e) => { if (e.pointerId === joyPointerId) resetJoystick(); });
  joyZone.addEventListener('pointercancel', (e) => { if (e.pointerId === joyPointerId) resetJoystick(); });

  document.getElementById('btn-jump').addEventListener('pointerdown', (e) => { e.preventDefault(); callbacks.onJump(); });
  document.getElementById('btn-atk').addEventListener('pointerdown', (e) => { e.preventDefault(); callbacks.onAttack(); });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyA' || e.code === 'ArrowLeft') keys.left = true;
    if (e.code === 'KeyD' || e.code === 'ArrowRight') keys.right = true;
    if (e.code === 'KeyW' || e.code === 'ArrowUp') keys.up = true;
    if (e.code === 'KeyS' || e.code === 'ArrowDown') keys.down = true;
    if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') callbacks.onJump();
    if (e.code === 'KeyJ' || e.code === 'Enter') callbacks.onAttack();
    if (e.code === 'KeyE') callbacks.onInteract();
    if (e.code === 'KeyF') callbacks.onFullscreen();
    if (e.code === 'Escape') callbacks.onEscape();
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'KeyA' || e.code === 'ArrowLeft') keys.left = false;
    if (e.code === 'KeyD' || e.code === 'ArrowRight') keys.right = false;
    if (e.code === 'KeyW' || e.code === 'ArrowUp') keys.up = false;
    if (e.code === 'KeyS' || e.code === 'ArrowDown') keys.down = false;
  });

  return {
    getMoveX() {
      if (keys.left) return -1;
      if (keys.right) return 1;
      return joyX;
    },
    // Góc chém theo phím đang giữ (hoặc joystick); null = theo hướng mặt
    getAimAngle() {
      let x = keys.right - keys.left;
      let y = keys.down - keys.up;
      if (!x && !y) { x = joyX; y = joyY; }
      return x || y ? Math.atan2(y, x) : null;
    },
    clear() {
      keys.up = false;
      keys.down = false;
      keys.left = false;
      keys.right = false;
      resetJoystick();
    }
  };
}