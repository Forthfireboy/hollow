import { applyCutsceneCamera, drawCutsceneSpotlight, drawSkillSquare } from './levelCutscene.js';
import { drawOutside, cameraX } from './outside.js';
import { drawRoomDecor, drawLighting } from './roomDecor.js';
import { drawSlash } from './slash.js';
import { LOGICAL_WIDTH, LOGICAL_HEIGHT } from '../core/display.js';

// Thanh level màu trắng dưới thanh HP (không hiện số)
function drawSoulBar(ctx, player) {
  const x = 16;
  const y = 36;
  const w = 188;
  const h = 6;
  ctx.fillStyle = 'rgba(12, 14, 20, 0.85)';
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = '#2d3340';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x, y, w * (player.soul / player.soulToNext), h);
  ctx.save();
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.shadowColor = '#000';
  ctx.shadowBlur = 4;
  ctx.fillText(`LV ${player.level}`, x, y + h + 15);
  ctx.restore();
}

function drawPlayerHpBar(ctx, player) {
  const x = 16;
  const y = 14;
  const w = 188;
  const h = 16;
  const ratio = Math.max(0, Math.min(1, player.hp / player.maxHp));

  ctx.save();
  ctx.fillStyle = 'rgba(12, 14, 20, 0.85)';
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);

  ctx.fillStyle = '#2d3340';
  ctx.fillRect(x, y, w, h);

  ctx.fillStyle = ratio > 0.35 ? '#e05252' : '#ff8f3f';
  ctx.fillRect(x, y, w * ratio, h);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);

  ctx.fillStyle = '#f4f7fb';
  ctx.font = 'bold 11px sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(`HP ${Math.ceil(player.hp)} / ${player.maxHp}`, x + 8, y + h / 2 + 0.5);
  ctx.restore();
}

function drawPlayer(ctx, player) {
  if (player.hp <= 0) return;
  // Nhân vật (nhấp nháy khi vừa trúng đòn)
  ctx.save();
  if (Math.floor(player.hurtTimer / 6) % 2 === 1) ctx.globalAlpha = 0.25;
  ctx.fillStyle = '#e0e6ed';
  ctx.fillRect(player.x, player.y, player.width, player.height);
  ctx.fillStyle = '#181b22';
  const eyeX = player.facing === 1 ? player.x + 22 : player.x + 6;
  ctx.fillRect(eyeX, player.y + 10, 8, 8);
  ctx.restore();
}

function drawEnemy(ctx, e, player) {
  if (!e || !e.active || e.hp <= 0) return;
  ctx.save();
  if (Math.floor(e.hurtTimer * 10) % 2 === 1) ctx.globalAlpha = 0.25;
  ctx.fillStyle = e.color;
  ctx.fillRect(e.x, e.y, e.width, e.height);
  ctx.fillStyle = '#fff';
  ctx.fillRect(e.x + (e.x < player.x ? 24 : 6), e.y + 11, 7, 7);
  ctx.restore();
}

// Dấu chấm than khi phát hiện nhân vật
function drawAlert(ctx, e) {
  if (!e || !e.active || e.hp <= 0 || e.alertTimer <= 0) return;
  ctx.save();
  ctx.fillStyle = '#ffd43b';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', e.x + e.width / 2, e.y - 16);
  ctx.restore();
}

export function renderScene(ctx, room, player, activeNote, intruder, story, orbs = [], cutscene, area = 'house', wilds = []) {
  ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  ctx.save();
  if (story?.state.shakeTimer > 0) {
    ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
  }

  if (area === 'outside') {
    const camX = cameraX(player);
    const onScreen = { ...player, x: player.x - camX };
    if (cutscene) applyCutsceneCamera(ctx, cutscene, onScreen, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    drawOutside(ctx, camX, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    ctx.save();
    ctx.translate(-camX, 0);
    for (const e of wilds) drawEnemy(ctx, e, player);
    drawPlayer(ctx, player);
    ctx.restore();
    if (cutscene) drawCutsceneSpotlight(ctx, cutscene, onScreen, LOGICAL_WIDTH, LOGICAL_HEIGHT, drawPlayer);
    ctx.translate(-camX, 0);
    drawSlash(ctx, player);
    for (const e of wilds) drawAlert(ctx, e);
    ctx.fillStyle = '#ffffff';
    for (const o of orbs) {
      ctx.beginPath();
      ctx.arc(o.x, o.y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const p of story.state.particles) {
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.restore();
    drawPlayerHpBar(ctx, player);
    drawSoulBar(ctx, player);
    if (cutscene) drawSkillSquare(ctx, cutscene, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    return;
  }

  if (cutscene) applyCutsceneCamera(ctx, cutscene, player, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  // Tường & nền phòng
  ctx.fillStyle = '#2d3340';
  ctx.fillRect(
    room.x - room.wallThickness,
    room.y - room.wallThickness,
    room.width + room.wallThickness * 2,
    room.height + room.wallThickness * 2
  );
  drawRoomDecor(ctx, room);

  // Lỗ trên trần
  if (room.hole) {
    ctx.fillStyle = '#090b0f';
    ctx.fillRect(room.hole.x, room.y - room.wallThickness, room.hole.width, room.wallThickness + 4);
  }

  // Cửa trái
  if (room.leftDoor) {
    const d = room.leftDoor;
    if (!d.broken) {
      ctx.fillStyle = '#7a4e2d';
      ctx.save();
      ctx.translate(d.shake > 0 ? Math.sin(d.shake * 2.2) * 3 : 0, 0);
      ctx.fillRect(d.x, d.y, d.width, d.height);
      // Vết nứt tăng theo số lần bị chém
      ctx.strokeStyle = '#1b100a';
      ctx.lineWidth = 2;
      for (let i = 0; i < (d.hits || 0); i++) {
        const y = d.y + 14 + i * 26;
        ctx.beginPath();
        ctx.moveTo(d.x + d.width, y);
        ctx.lineTo(d.x + 9, y + 8);
        ctx.lineTo(d.x + 2, y + 3);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Tờ note
  for (const n of room.notes) {
    ctx.fillStyle = '#f2c94c';
    ctx.fillRect(n.x, n.y, n.width, n.height);
    ctx.fillStyle = '#8c6d1f';
    ctx.fillRect(n.x + 4, n.y + 6, 16, 2);
    ctx.fillRect(n.x + 4, n.y + 12, 12, 2);
    ctx.fillRect(n.x + 4, n.y + 18, 14, 2);

    if (activeNote && activeNote.id === n.id) {
      ctx.strokeStyle = 'rgba(242, 201, 76, 0.85)';
      ctx.lineWidth = 2;
      ctx.strokeRect(n.x - 4, n.y - 4, n.width + 8, n.height + 8);
    }
  }

  // Kẻ thù xông vào (đã ẩn thanh máu)
  drawEnemy(ctx, intruder, player);

  drawPlayer(ctx, player);
  drawLighting(ctx, room, player, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  // Cửa đã phá: khoảng trống nhìn ra ngoài trời
  if (room.leftDoor.broken) {
    const d = room.leftDoor;
    ctx.fillStyle = '#24365c';
    ctx.fillRect(d.x, d.y, d.width, d.height);
  }
  drawSlash(ctx, player);

  drawAlert(ctx, intruder);

  // Soul orbs
  ctx.fillStyle = '#ffffff';
  for (const o of orbs) {
    ctx.beginPath();
    ctx.arc(o.x, o.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Particles
  if (story) {
    for (const pt of story.state.particles) {
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    }

    if (story.state.bannerTimer > 0) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.fillRect(LOGICAL_WIDTH / 2 - 210, 54, 420, 30);
      ctx.fillStyle = '#ff8787';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(story.state.bannerText, LOGICAL_WIDTH / 2, 74);
      ctx.textAlign = 'left';
    }
  }

  if (cutscene) drawCutsceneSpotlight(ctx, cutscene, player, LOGICAL_WIDTH, LOGICAL_HEIGHT, drawPlayer);

  ctx.restore();

  // Thanh máu cố định góc trên trái (không bị rung theo camera)
  drawPlayerHpBar(ctx, player);
  drawSoulBar(ctx, player);
  if (cutscene) drawSkillSquare(ctx, cutscene, LOGICAL_WIDTH, LOGICAL_HEIGHT);
}
