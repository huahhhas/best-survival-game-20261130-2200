// Emberfall Vale — drawing: the vale, its pines and river, the wanderer,
// wolves and deer, fires and shelters, and the night itself.
// One clear job: turn game state into a picture on the canvas.
import { CONFIG } from './config.js';
import { darknessLevel } from './daynight.js';

function groundColor(fraction) {
  if (fraction < 0.45) return '#5d7d3c';
  if (fraction < 0.55) return '#4a6335';
  return '#2c3d2a';
}

export function drawWorld(ctx, state, camera, time) {
  const { world, player, creatures, clock } = state;
  const fraction = (clock.time % CONFIG.dayLengthSeconds) / CONFIG.dayLengthSeconds;
  const dark = darknessLevel(clock);
  ctx.fillStyle = groundColor(fraction);
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  drawGroundTexture(ctx, camera, time);
  drawRiver(ctx, world, camera);
  for (const flower of world.flowers) drawFlower(ctx, flower, camera);
  for (const bush of world.bushes) drawBush(ctx, bush, camera);
  for (const rock of world.rocks) drawRock(ctx, rock, camera);
  for (const shelter of world.shelters) drawShelter(ctx, shelter, camera);
  for (const fire of world.fires) drawCampfire(ctx, fire, camera, time);
  for (const torch of world.torches) drawTorch(ctx, torch, camera, time);
  for (const tree of world.trees) drawPine(ctx, tree, camera, time);
  for (const deer of creatures.deer) drawDeer(ctx, deer, camera, time);
  for (const wolf of creatures.wolves) drawWolf(ctx, wolf, camera, time);
  drawPlayer(ctx, player, camera, time);
  drawRain(ctx, clock, time);
  if (dark > 0) drawNight(ctx, state, camera, dark);
  drawDangerArrow(ctx, state, camera);
}

function toScreen(camera, x, y) {
  return { x: x - camera.x, y: y - camera.y };
}

function drawGroundTexture(ctx, camera, time) {
  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = '#3d5a28';
  for (let i = 0; i < 40; i++) {
    const gx = ((i * 173) % CONFIG.worldWidth) - camera.x;
    const gy = ((i * 271) % CONFIG.worldHeight) - camera.y;
    ctx.beginPath();
    ctx.ellipse(gx, gy, 60, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawRiver(ctx, world, camera) {
  ctx.save();
  ctx.strokeStyle = '#3f7fa8';
  ctx.lineWidth = 74;
  ctx.lineCap = 'round';
  ctx.beginPath();
  world.riverBends.forEach((bend, i) => {
    const p = toScreen(camera, bend.x, bend.y);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();
  ctx.strokeStyle = '#6fb3d8';
  ctx.lineWidth = 58;
  ctx.stroke();
  ctx.restore();
}

function drawFlower(ctx, flower, camera) {
  const p = toScreen(camera, flower.x, flower.y);
  if (p.x < -20 || p.y < -20 || p.x > ctx.canvas.width + 20 || p.y > ctx.canvas.height + 20) return;
  ctx.fillStyle = flower.color;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2f4d22';
  ctx.fillRect(p.x - 1, p.y + 3, 2, 6);
}

function drawBush(ctx, bush, camera) {
  const p = toScreen(camera, bush.x, bush.y);
  ctx.fillStyle = '#2e5d2a';
  ctx.beginPath();
  ctx.arc(p.x - 12, p.y, 16, 0, Math.PI * 2);
  ctx.arc(p.x + 12, p.y, 16, 0, Math.PI * 2);
  ctx.arc(p.x, p.y - 10, 17, 0, Math.PI * 2);
  ctx.fill();
  if (bush.berries > 0) {
    ctx.fillStyle = '#e86a8a';
    for (let i = 0; i < bush.berries; i++) {
      ctx.beginPath();
      ctx.arc(p.x - 12 + i * 12, p.y - 6 + (i % 2) * 8, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawRock(ctx, rock, camera) {
  const p = toScreen(camera, rock.x, rock.y);
  ctx.fillStyle = '#8a8d90';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, 22 * rock.size, 15 * rock.size, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b9bcbe';
  ctx.beginPath();
  ctx.ellipse(p.x - 5, p.y - 4, 10 * rock.size, 6 * rock.size, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawPine(ctx, tree, camera, time) {
  const p = toScreen(camera, tree.x, tree.y);
  if (p.x < -80 || p.y < -120 || p.x > ctx.canvas.width + 80 || p.y > ctx.canvas.height + 80) return;
  const sway = Math.sin(time * 0.8 + tree.sway) * 2;
  const s = tree.size;
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(p.x - 4 * s + sway, p.y - 6, 8 * s, 22);
  ctx.fillStyle = '#2c5a2e';
  for (let tier = 0; tier < 3; tier++) {
    const width = (52 - tier * 13) * s;
    const top = p.y - 14 - tier * 26 * s;
    ctx.beginPath();
    ctx.moveTo(p.x + sway - width / 2, top + 30 * s);
    ctx.lineTo(p.x + sway, top);
    ctx.lineTo(p.x + sway + width / 2, top + 30 * s);
    ctx.closePath();
    ctx.fill();
  }
}

function drawCampfire(ctx, fire, camera, time) {
  const p = toScreen(camera, fire.x, fire.y);
  const flicker = Math.sin(time * 9 + fire.x) * 3 + Math.sin(time * 17) * 2;
  ctx.fillStyle = '#6b6f73';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 8, 26, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(p.x - 18, p.y + 8); ctx.lineTo(p.x + 18, p.y - 2);
  ctx.moveTo(p.x + 18, p.y + 8); ctx.lineTo(p.x - 18, p.y - 2);
  ctx.stroke();
  ctx.fillStyle = '#ff9d2e';
  ctx.beginPath();
  ctx.moveTo(p.x, p.y - 30 + flicker);
  ctx.quadraticCurveTo(p.x + 13, p.y - 8, p.x, p.y + 4);
  ctx.quadraticCurveTo(p.x - 13, p.y - 8, p.x, p.y - 30 + flicker);
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.moveTo(p.x, p.y - 18 + flicker);
  ctx.quadraticCurveTo(p.x + 7, p.y - 4, p.x, p.y + 4);
  ctx.quadraticCurveTo(p.x - 7, p.y - 4, p.x, p.y - 18 + flicker);
  ctx.fill();
  ctx.save();
  ctx.globalAlpha = 0.20 + Math.sin(time * 6) * 0.05;
  const glow = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, 150);
  glow.addColorStop(0, '#ffb347');
  glow.addColorStop(1, 'rgba(255,179,71,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTorch(ctx, torch, camera, time) {
  const p = toScreen(camera, torch.x, torch.y);
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y + 12); ctx.lineTo(p.x, p.y - 10);
  ctx.stroke();
  ctx.fillStyle = '#ff9d2e';
  ctx.beginPath();
  ctx.arc(p.x, p.y - 14 + Math.sin(time * 11) * 1.5, 7, 0, Math.PI * 2);
  ctx.fill();
}

function drawShelter(ctx, shelter, camera) {
  const p = toScreen(camera, shelter.x, shelter.y);
  ctx.fillStyle = '#7a5a34';
  ctx.beginPath();
  ctx.moveTo(p.x - 46, p.y + 20);
  ctx.lineTo(p.x + 46, p.y + 20);
  ctx.lineTo(p.x + 34, p.y - 34);
  ctx.lineTo(p.x - 34, p.y - 34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4a3319';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(p.x + i * 16, p.y + 20);
    ctx.lineTo(p.x + i * 12, p.y - 34);
    ctx.stroke();
  }
  ctx.fillStyle = '#3a2a14';
  ctx.fillRect(p.x - 26, p.y + 2, 52, 18);
}

function drawDeer(ctx, deer, camera, time) {
  const p = toScreen(camera, deer.x, deer.y);
  const bob = Math.sin(time * 4 + deer.x) * 2;
  ctx.fillStyle = '#b07a45';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + bob, 22, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(p.x - 16, p.y + 6 + bob, 5, 14);
  ctx.fillRect(p.x + 11, p.y + 6 + bob, 5, 14);
  ctx.beginPath();
  ctx.arc(p.x + 20, p.y - 12 + bob, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6b4a22';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(p.x + 18, p.y - 20 + bob); ctx.lineTo(p.x + 12, p.y - 32 + bob);
  ctx.moveTo(p.x + 22, p.y - 20 + bob); ctx.lineTo(p.x + 28, p.y - 32 + bob);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(p.x + 24, p.y - 14 + bob, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawWolf(ctx, wolf, camera, time) {
  const p = toScreen(camera, wolf.x, wolf.y);
  const bob = Math.sin(time * 10 + wolf.x) * 2;
  ctx.fillStyle = '#5a5f66';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + bob, 26, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(p.x - 24, p.y - 4 + bob); ctx.lineTo(p.x - 18, p.y - 18 + bob); ctx.lineTo(p.x - 12, p.y - 4 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(p.x + 24, p.y - 8 + bob, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(p.x + 18, p.y - 16 + bob); ctx.lineTo(p.x + 20, p.y - 26 + bob); ctx.lineTo(p.x + 26, p.y - 16 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ff3b30';
  ctx.beginPath();
  ctx.arc(p.x + 27, p.y - 10 + bob, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5a5f66';
  ctx.lineWidth = 4;
  for (const leg of [-16, -6, 6, 16]) {
    ctx.beginPath();
    ctx.moveTo(p.x + leg, p.y + 8 + bob);
    ctx.lineTo(p.x + leg, p.y + 20);
    ctx.stroke();
  }
}

export function drawPlayer(ctx, player, camera, time) {
  const p = toScreen(camera, player.x, player.y);
  const step = player.moving ? Math.sin(player.walkCycle) * 4 : 0;
  const flash = player.hurtTimer > 0 && Math.floor(time * 12) % 2 === 0;
  ctx.save();
  if (flash) ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(p.x - 9 + step, p.y + 12, 7, 14);
  ctx.fillRect(p.x + 2 - step, p.y + 12, 7, 14);
  ctx.fillStyle = '#c98a2e';
  ctx.beginPath();
  ctx.roundRect(p.x - 15, p.y - 12, 30, 26, 7);
  ctx.fill();
  ctx.fillStyle = '#8a5a1e';
  ctx.fillRect(p.x - 15, p.y + 8, 30, 5);
  ctx.fillStyle = '#f2c98a';
  ctx.beginPath();
  ctx.arc(p.x, p.y - 22, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath();
  ctx.arc(p.x, p.y - 26, 11, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c1c0e';
  ctx.beginPath();
  ctx.arc(p.x - 4, p.y - 22, 1.8, 0, Math.PI * 2);
  ctx.arc(p.x + 4, p.y - 22, 1.8, 0, Math.PI * 2);
  ctx.fill();
  if (player.swingTimer > 0) {
    const angle = -0.9 + (0.35 - player.swingTimer) * 4;
    ctx.save();
    ctx.translate(p.x + player.facing * 14, p.y);
    ctx.rotate(angle * player.facing);
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(player.facing * 26, -6);
    ctx.stroke();
    ctx.fillStyle = '#c9ccd2';
    ctx.beginPath();
    ctx.moveTo(player.facing * 26, -6);
    ctx.lineTo(player.facing * 38, -14);
    ctx.lineTo(player.facing * 38, 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('▼ YOU', p.x, p.y - 44);
}

function drawRain(ctx, clock, time) {
  if (clock.rain <= 0) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(180, 210, 235, 0.5)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 90; i++) {
    const x = ((i * 137 + time * 300) % (ctx.canvas.width + 40)) - 20;
    const y = ((i * 89 + time * 520) % (ctx.canvas.height + 40)) - 20;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 16);
    ctx.stroke();
  }
  ctx.restore();
}

let nightLayer = null;

function drawNight(ctx, state, camera, dark) {
  const { player, world } = state;
  if (!nightLayer) nightLayer = document.createElement('canvas');
  nightLayer.width = ctx.canvas.width;
  nightLayer.height = ctx.canvas.height;
  const layer = nightLayer.getContext('2d');
  layer.clearRect(0, 0, nightLayer.width, nightLayer.height);
  layer.fillStyle = `rgba(6, 10, 30, ${dark * 0.82})`;
  layer.fillRect(0, 0, nightLayer.width, nightLayer.height);
  layer.globalCompositeOperation = 'destination-out';
  const lights = [];
  const playerScreen = toScreen(camera, player.x, player.y);
  lights.push({ x: playerScreen.x, y: playerScreen.y, r: 130 });
  for (const fire of world.fires) {
    const p = toScreen(camera, fire.x, fire.y);
    lights.push({ x: p.x, y: p.y, r: CONFIG.fireLightRadius });
  }
  for (const torch of world.torches) {
    const p = toScreen(camera, torch.x, torch.y);
    lights.push({ x: p.x, y: p.y, r: CONFIG.torchLightRadius });
  }
  for (const light of lights) {
    const glow = layer.createRadialGradient(light.x, light.y, 10, light.x, light.y, light.r);
    glow.addColorStop(0, 'rgba(0,0,0,1)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    layer.fillStyle = glow;
    layer.beginPath();
    layer.arc(light.x, light.y, light.r, 0, Math.PI * 2);
    layer.fill();
  }
  layer.globalCompositeOperation = 'source-over';
  ctx.drawImage(nightLayer, 0, 0);
  ctx.save();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌙 Night falls — wolves hunt. Stay near your fire.', 16, ctx.canvas.height - 58);
  ctx.restore();
}

function drawDangerArrow(ctx, state, camera) {
  const { creatures, player } = state;
  let nearest = null;
  let nearestDistance = Infinity;
  for (const wolf of creatures.wolves) {
    const distance = Math.hypot(wolf.x - player.x, wolf.y - player.y);
    if (distance < nearestDistance) {
      nearest = wolf;
      nearestDistance = distance;
    }
  }
  if (!nearest || nearestDistance < 420) return;
  const angle = Math.atan2(nearest.y - player.y, nearest.x - player.x);
  const cx = ctx.canvas.width / 2 + Math.cos(angle) * 260;
  const cy = ctx.canvas.height / 2 + Math.sin(angle) * 190;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = '#ff3b30';
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(-10, -11);
  ctx.lineTo(-10, 11);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ff6b60';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('⚠ WOLF', cx, cy - 20);
}
