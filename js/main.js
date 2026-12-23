import { createIntruder, applyIntruderKnockback, pauseIntruderAfterHit, updateIntruder } from './entities/intruder.js';
import { LOGICAL_WIDTH, LOGICAL_HEIGHT, setupDisplay } from './core/display.js';
import { createInput } from './core/input.js';
import { ROOMS } from './data/rooms.js';
import { spawnSoulOrbs, updateSoulOrbs } from './entities/soul.js';
import { createPlayer, jumpPlayer, attackPlayer, damagePlayer, updatePlayer } from './entities/player.js';
import { createNoteUI } from './systems/noteUI.js';
import { createStoryIntro } from './systems/storyIntro.js';
import { createLevelCutscene } from './systems/levelCutscene.js';
import { renderScene } from './systems/render.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const room = ROOMS.room_01;

let player = createPlayer(room.spawn);
let intruder = createIntruder(room);
let paused = false;
let orbs = [];
const cutscene = createLevelCutscene();

const display = setupDisplay(
  canvas,
  ctx,
  document.getElementById('game-container'),
  document.getElementById('stage-frame')
);

const story = createStoryIntro(canvas, LOGICAL_WIDTH, LOGICAL_HEIGHT);

const pauseModal = document.getElementById('pause-modal');
const btnPause = document.getElementById('btn-pause');
const btnResume = document.getElementById('btn-resume');
const btnReset = document.getElementById('btn-reset');

let input = null;

function setPaused(next) {
  paused = next;
  if (pauseModal) {
    pauseModal.classList.toggle('show', paused);
    pauseModal.style.display = paused ? 'flex' : 'none';
  }
  if (paused && input) input.clear();
}

function resetTest() {
  player = createPlayer(room.spawn);
  intruder = createIntruder(room);
  orbs = [];
  cutscene.reset();
  story.reset(room);
  noteUI.close();
  setPaused(false);
}

btnPause?.addEventListener('click', () => setPaused(!paused));
btnResume?.addEventListener('click', () => setPaused(false));
btnReset?.addEventListener('click', resetTest);

const interactBtn = document.getElementById('interact-btn');

function isNearDoor() {
  const d = room.leftDoor;
  return player.x - room.x < 50 && player.y + player.height > d.y;
}

function interactDoor() {
  if (paused || noteUI.isOpen || cutscene.playing || player.hp <= 0 || !isNearDoor()) return;
  // Đọc note xong thì cửa đã bung ra, nên cửa còn nguyên nghĩa là vẫn bị khóa
  story.showMessage(room.leftDoor.broken
    ? 'Cửa đã mở. (Khu vực tiếp theo chưa được xây dựng)'
    : 'The door is locked from outside');
}

interactBtn.addEventListener('click', () => { if (!noteUI.activeNote) interactDoor(); });

function performAttack() {
  if (paused || noteUI.isOpen || cutscene.playing || player.hp <= 0) return;
  const wasCd = player.attackCooldown;
  attackPlayer(player);
  if (wasCd > 0) return;

  // Chém trúng cửa: quay mặt sang trái và đứng sát cửa
  if (player.facing === -1 && isNearDoor()) story.hitDoor(room, intruder);

  if (intruder.active && intruder.hp > 0) {
    const hitX = player.x + player.width / 2 + player.facing * 44;
    const dist = Math.hypot(
      hitX - (intruder.x + intruder.width / 2),
      (player.y + player.height / 2) - (intruder.y + intruder.height / 2)
    );
    if (dist < 58 && intruder.hurtTimer <= 0) {
      intruder.hurtTimer = 1.0;
      intruder.hp = Math.max(0, intruder.hp - 20);
      applyIntruderKnockback(intruder, player.facing, 8.5, -4.0, 0.25);
      const hx = intruder.x + intruder.width / 2;
      const hy = intruder.y + intruder.height / 2;
      // Tia vàng nhỏ: mọi đòn trúng
      story.spawnParticles(hx, hy, '#ffd43b', 10, 2, 2);
      // Màu riêng theo loại địch (nếu có)
      if (intruder.hitColor) story.spawnParticles(hx, hy, intruder.hitColor, 10);
      // Quái chết thì rơi soul
      if (intruder.hp === 0) spawnSoulOrbs(orbs, hx, hy, intruder.soulValue);
    }
  }
}

const noteUI = createNoteUI(
  (opened) => { if (opened && input) input.clear(); },
  (closedNoteId) => { story.onNoteClosed(closedNoteId, room, intruder); }
);

input = createInput({
  onJump: () => { if (!paused && !noteUI.isOpen && !cutscene.playing && player.hp > 0) jumpPlayer(player); },
  onAttack: performAttack,
  onInteract: () => {
    if (paused || cutscene.playing) return;
    if (noteUI.activeNote) noteUI.openCurrent();
    else interactDoor();
  },
  onFullscreen: () => display.toggleFullscreen(),
  onEscape: () => {
    if (noteUI.isOpen) noteUI.close();
    else setPaused(!paused);
  }
});

// Click chuột trái trên PC để đánh (chỉ khi thao tác bằng chuột)
canvas.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  performAttack();
});

let lastTime = performance.now();

function gameLoop(now = performance.now()) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  try {
    if (!paused && cutscene.playing) {
      cutscene.update(dt); // game đứng yên trong lúc cutscene
    } else if (!paused && !noteUI.isOpen) {
      updatePlayer(player, input.getMoveX(), room, (lx, ly) => {
        story.spawnParticles(lx, ly, '#9aa5b4', 8);
      }, dt);
      noteUI.updateProximity(player, room.notes);
      // Nút tương tác dùng chung cho note và cửa
      interactBtn.textContent = noteUI.activeNote ? 'ĐỌC NOTE [E]' : 'MỞ CỬA [E]';
      if (!noteUI.activeNote && isNearDoor()) interactBtn.style.display = 'block';
      updateIntruder(intruder, player, room, dt);
      story.update(player, room);
      updateSoulOrbs(orbs, player, room);
      if (player.level >= 2 && !cutscene.done) {
        cutscene.start();
        document.getElementById('hover-hint')?.classList.remove('show');
        input.clear();
      }

      if (intruder.active && intruder.hp > 0 && player.hp > 0) {
        const px = player.x + player.width / 2;
        const ix = intruder.x + intruder.width / 2;
        const touch = Math.abs(px - ix) < 38 && Math.abs(player.y - intruder.y) < 36;
        if (touch) {
          const prevHp = player.hp;
          damagePlayer(player, 15, Math.sign(px - ix) || 1);
          if (player.hp < prevHp) {
            pauseIntruderAfterHit(intruder, 2.0);
          }
        }
      }
    }
    renderScene(ctx, room, player, noteUI.activeNote, intruder, story, orbs, cutscene);
  } catch (err) {
    console.error('GameLoop error:', err);
  }
  requestAnimationFrame(gameLoop);
}

gameLoop();
