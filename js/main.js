import { createIntruder, applyIntruderKnockback, pauseIntruderAfterHit, updateIntruder } from './entities/intruder.js';
import { LOGICAL_WIDTH, LOGICAL_HEIGHT, setupDisplay } from './core/display.js';
import { createInput } from './core/input.js';
import { ROOMS } from './data/rooms.js';
import { spawnSoulOrbs, updateSoulOrbs } from './entities/soul.js';
import { createPlayer, jumpPlayer, attackPlayer, damagePlayer, updatePlayer } from './entities/player.js';
import { createNoteUI } from './systems/noteUI.js';
import { createStoryIntro } from './systems/storyIntro.js';
import { createLevelCutscene } from './systems/levelCutscene.js';
import { createDeathScreen } from './systems/death.js';
import { createInventory } from './systems/inventory.js';
import { OUTSIDE_ROOM, PATH, cameraX } from './systems/outside.js';
import { createSkillTree } from './systems/skillTree.js';
import { renderScene } from './systems/render.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const room = ROOMS.room_01;

let player = createPlayer(room.spawn);
let intruder = createIntruder(room);
let paused = false;
let orbs = [];
const cutscene = createLevelCutscene();
let area = 'house';
let fade = null; // { t, to } chuyển cảnh mờ dần
let runFrame = 0;
const death = createDeathScreen(respawn);
const inventory = createInventory(() => input.clear());
const skillTree = createSkillTree(() => input.clear());
const menuOpen = () => inventory.isOpen || skillTree.isOpen;

// Hai quái ngoài đường ở 1/3 và 2/3 quãng đường tính từ nhà
function createWilds() {
  return [1, 2].map((n) => {
    const e = createIntruder(OUTSIDE_ROOM, 'wanderer');
    return Object.assign(e, { active: true, x: PATH - (PATH * n) / 3 });
  });
}
let wilds = createWilds();
let wildOrbs = [];
const curRoom = () => (area === 'house' ? room : OUTSIDE_ROOM);
const foes = () => (area === 'house' ? [intruder] : wilds);
const curOrbs = () => (area === 'house' ? orbs : wildOrbs);
const viewX = () => (area === 'house' ? 0 : cameraX(player));

function clearRun() {
  wilds = createWilds();
  wildOrbs = [];
  inventory.close();
  skillTree.close();
  area = 'house';
  fade = null;
  death.reset();
}

// Hồi sinh ở điểm rơi ban đầu, giữ level và soul
function respawn() {
  const { level, soul, soulToNext, condensed } = player;
  player = Object.assign(createPlayer(room.spawn), { level, soul, soulToNext, condensed });
  intruder = createIntruder(room);
  orbs = [];
  clearRun();
  story.reset(room);
  input.clear();
}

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
  clearRun();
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
  if (area === 'house' && !room.leftDoor.broken) story.showMessage('The door is locked from outside');
}

interactBtn.addEventListener('click', () => { if (!noteUI.activeNote) interactDoor(); });

function performAttack() {
  if (paused || noteUI.isOpen || menuOpen() || cutscene.playing || player.hp <= 0) return;
  const wasCd = player.attackCooldown;
  attackPlayer(player, input.getAimAngle());
  if (wasCd > 0 || fade) return;

  // Chém trúng cửa: quay mặt sang trái và đứng sát cửa
  if (area === 'house' && Math.cos(player.attackAngle) < -0.5 && isNearDoor()) story.hitDoor(room, intruder);

  for (const intruder of foes()) {
    if (!intruder.active || intruder.hp <= 0) continue;
    // Vùng chém: nửa vòng tròn 180 độ theo hướng chém
    const cx = player.x + player.width / 2;
    const cy = player.y + player.height / 2;
    const nx = Math.max(intruder.x, Math.min(cx, intruder.x + intruder.width)) - cx;
    const ny = Math.max(intruder.y, Math.min(cy, intruder.y + intruder.height)) - cy;
    const ahead = nx * Math.cos(player.attackAngle) + ny * Math.sin(player.attackAngle) >= -0.01;
    if (ahead && Math.hypot(nx, ny) <= 70 && intruder.hurtTimer <= 0) {
      intruder.hurtTimer = intruder.invulnTime;
      intruder.hp = Math.max(0, intruder.hp - 20);
      applyIntruderKnockback(intruder, Math.sign(intruder.x + intruder.width / 2 - cx) || player.facing, 8.5, -4.0, 0.25);
      const hx = intruder.x + intruder.width / 2;
      const hy = intruder.y + intruder.height / 2;
      // Tia vàng nhỏ: mọi đòn trúng
      story.spawnParticles(hx, hy, '#ffd43b', 10, 2, 2);
      // Màu riêng theo loại địch (nếu có)
      if (intruder.hitColor) story.spawnParticles(hx, hy, intruder.hitColor, 10);
      // Quái chết thì rơi soul
      if (intruder.hp === 0) spawnSoulOrbs(curOrbs(), hx, hy, intruder.soulValue);
    }
  }
}

const noteUI = createNoteUI(
  (opened) => { if (opened && input) input.clear(); },
  (closedNoteId) => { story.onNoteClosed(closedNoteId, room, intruder); }
);

input = createInput({
  onJump: () => { if (!paused && !noteUI.isOpen && !menuOpen() && !cutscene.playing && player.hp > 0) jumpPlayer(player); },
  onAttack: performAttack,
  onInteract: () => {
    if (paused || menuOpen() || cutscene.playing) return;
    if (noteUI.activeNote) noteUI.openCurrent();
    else interactDoor();
  },
  onFullscreen: () => display.toggleFullscreen(),
  onEscape: () => {
    if (menuOpen()) { inventory.close(); skillTree.close(); }
    else if (noteUI.isOpen) noteUI.close();
    else setPaused(!paused);
  }
});

// Click chuột trái trên PC để đánh (chỉ khi thao tác bằng chuột)
canvas.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  performAttack();
});

// Chỉ hiện chữ, đặt ngay trên vật thể (toạ độ theo % khung 800x450)
function placeInteractButton() {
  const note = area === 'house' ? noteUI.activeNote : null;
  const atDoor = area === 'house' && !note && !room.leftDoor.broken && isNearDoor();
  interactBtn.style.display = note || atDoor ? 'block' : 'none';
  if (!note && !atDoor) return;
  const x = note ? note.x + note.width / 2 : room.leftDoor.x + 56;
  const y = note ? note.y - 6 : room.leftDoor.y - 4;
  interactBtn.textContent = note ? 'ĐỌC NOTE [E]' : 'MỞ CỬA [E]';
  interactBtn.style.left = `${(x / LOGICAL_WIDTH) * 100}%`;
  interactBtn.style.top = `${(y / LOGICAL_HEIGHT) * 100}%`;
}

// Đi vào ô cửa trống để ra ngoài, đi vào cửa bên phải để quay lại
function checkDoorway() {
  const move = input.getMoveX();
  const out = area === 'house' && room.leftDoor.broken && move < 0 &&
    player.x <= room.x + 1 && player.y + player.height > room.leftDoor.y;
  const back = area === 'outside' && move > 0 && player.x + player.width >= PATH - 1;
  if (out || back) {
    fade = { t: 0, to: out ? 'outside' : 'house' };
    input.clear();
    interactBtn.style.display = 'none';
  }
}

function updateFade(dt) {
  fade.t += dt;
  if (fade.t >= 0.4 && area !== fade.to) {
    area = fade.to;
    player.x = area === 'outside' ? PATH - 80 : room.x + 24;
    player.facing = area === 'outside' ? -1 : 1;
    story.state.particles = [];
    story.state.bannerTimer = 0;
    // Quay vào nhà khi quái còn sống: nó đứng giữa phòng với đầy máu
    if (area === 'house' && intruder.active && intruder.hp > 0) {
      intruder = Object.assign(createIntruder(room), { active: true, entering: false });
      intruder.x = room.x + (room.width - intruder.width) / 2;
      intruder.y = room.y + room.height - intruder.height;
    }
    document.getElementById('hover-hint')?.classList.remove('show');
  }
  if (fade.t >= 0.8) fade = null;
}

let lastTime = performance.now();

function gameLoop(now = performance.now()) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  try {
    if (!paused && death.active) {
      death.update(dt, room.y + room.height);
    } else if (!paused && fade) {
      updateFade(dt);
    } else if (!paused && cutscene.playing) {
      cutscene.update(dt); // game đứng yên trong lúc cutscene
    } else if (!paused && !noteUI.isOpen && !menuOpen()) {
      updatePlayer(player, input.getMoveX(), curRoom(), (lx, ly) => {
        story.spawnParticles(lx, ly, '#9aa5b4', 8);
      }, dt);
      noteUI.updateProximity(player, room.notes);
      // Nút tương tác dùng chung cho note và cửa
      placeInteractButton();
      const inside = area === 'house';
      // Bụi khi chạy
      if (player.onGround && input.getMoveX() !== 0 && ++runFrame % 6 === 0) {
        story.spawnDust(player.x + player.width / 2, player.y + player.height, player.facing);
      }
      for (const foe of foes()) updateIntruder(foe, player, curRoom(), dt);
      updateSoulOrbs(curOrbs(), player, curRoom());
      story.update(player, room, intruder, inside);
      checkDoorway();
      if (player.level >= 2 && !cutscene.done) {
        cutscene.start();
        document.getElementById('hover-hint')?.classList.remove('show');
        input.clear();
      }

      for (const foe of foes()) {
        if (!foe.active || foe.hp <= 0 || player.hp <= 0) continue;
        const px = player.x + player.width / 2;
        const ix = foe.x + foe.width / 2;
        if (Math.abs(px - ix) < 38 && Math.abs(player.y - foe.y) < 36) {
          const prevHp = player.hp;
          damagePlayer(player, foe.damage, Math.sign(px - ix) || 1);
          if (player.hp < prevHp) pauseIntruderAfterHit(foe, foe.stunAfterHit);
        }
      }
      if (player.hp <= 0) {
        death.start(player.x - viewX() + player.width / 2, player.y + player.height / 2);
        input.clear();
        interactBtn.style.display = 'none';
        document.getElementById('hover-hint')?.classList.remove('show');
      }
    }
    inventory.setVisible(!death.active);
    skillTree.update(cutscene.done && !death.active, player.condensed);
    renderScene(ctx, room, player, noteUI.activeNote, intruder, story, curOrbs(), cutscene, area, wilds);
    if (fade) {
      ctx.fillStyle = `rgba(0,0,0,${1 - Math.abs(fade.t - 0.4) / 0.4})`;
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    }
    death.draw(ctx, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  } catch (err) {
    console.error('GameLoop error:', err);
  }
  requestAnimationFrame(gameLoop);
}

gameLoop();
