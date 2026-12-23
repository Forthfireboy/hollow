import { setupDisplay } from './core/display.js';
import { createInput } from './core/input.js';
import { ROOMS } from './data/rooms.js';
import { createPlayer, jumpPlayer, attackPlayer, updatePlayer } from './entities/player.js';
import { createNoteUI } from './systems/noteUI.js';
import { renderScene } from './systems/render.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const room = ROOMS.room_01;
const player = createPlayer(room.spawn);

const display = setupDisplay(
  canvas,
  ctx,
  document.getElementById('game-container'),
  document.getElementById('stage-frame')
);

let input = null;
const noteUI = createNoteUI((opened) => {
  if (opened && input) input.clear();
});

input = createInput({
  onJump: () => { if (!noteUI.isOpen) jumpPlayer(player); },
  onAttack: () => { if (!noteUI.isOpen) attackPlayer(player); },
  onInteract: () => { if (noteUI.activeNote) noteUI.openCurrent(); },
  onFullscreen: () => display.toggleFullscreen(),
  onEscape: () => { if (noteUI.isOpen) noteUI.close(); }
});

function gameLoop() {
  try {
    if (!noteUI.isOpen) {
      updatePlayer(player, input.getMoveX(), room);
      noteUI.updateProximity(player, room.notes);
    }
    renderScene(ctx, room, player, noteUI.activeNote);
  } catch (err) {
    console.error('GameLoop error:', err);
  }
  requestAnimationFrame(gameLoop);
}

gameLoop();
