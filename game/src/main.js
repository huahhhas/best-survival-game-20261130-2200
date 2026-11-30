// Emberfall Vale — the game loop: start, pause, death, restart, and the
// wiring between input, systems and drawing. One clear job: run the game.
import { CONFIG } from './config.js';
import { createWorld, nearestFire, regrowBushes } from './world.js';
import { createPlayer, movePlayer, gatherNearest, eatBerry, tickNeeds, playerIsAlive } from './player.js';
import { createCreatures, tickCreatures, attackWithAxe } from './creatures.js';
import { createClock, tickClock, isNight, phaseName, weatherName } from './daynight.js';
import { craftCampfire, craftShelter, craftTorch } from './crafting.js';
import { createInput } from './input.js';
import { drawWorld } from './render.js';
import { updateHud, showMessage, showOverlay, hideOverlay } from './hud.js';
import { createSound } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const sound = createSound();

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

function resizeCanvas() {
  // Screenshot runs use a fixed 1280x800 frame; live play fills the window.
  if (shotName) {
    canvas.width = 1280;
    canvas.height = 800;
    canvas.style.width = '1280px';
    canvas.style.height = '800px';
    return;
  }
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const state = {
  world: createWorld(20261130),
  player: createPlayer(1300, 900),
  creatures: createCreatures(20261130),
  clock: createClock(),
  started: false,
  paused: false,
  over: false,
  survivedSeconds: 0,
  camera: { x: 0, y: 0 },
  time: 0,
};

let shotCaption = null;
if (shotName) {
  shotCaption = applyShot(state, shotName);
  state.started = true;
  // Snap the camera onto the player at once: a screenshot run only
  // renders a handful of frames, so the usual smooth follow never lands.
  state.camera.x = Math.max(-80, Math.min(CONFIG.worldWidth - canvas.width + 80, state.player.x - canvas.width / 2));
  state.camera.y = Math.max(-80, Math.min(CONFIG.worldHeight - canvas.height + 80, state.player.y - canvas.height / 2));
}

const input = createInput(canvas, {
  onKey(code) {
    if (code === 'KeyP') {
      state.paused = !state.paused;
      showMessage(state.paused ? 'Paused — press P to carry on.' : '');
    }
    if (!state.started || state.over) return;
    if (code === 'KeyE') {
      if (gatherNearest(state.player, state.world, showMessage)) sound.chop();
    }
    if (code === 'Digit1') {
      if (eatBerry(state.player, showMessage)) sound.eat();
    }
    if (code === 'Digit2') {
      if (craftCampfire(state.player, state.world, showMessage)) sound.craft();
    }
    if (code === 'Digit3') {
      if (craftShelter(state.player, state.world, showMessage)) sound.craft();
    }
    if (code === 'Digit4') {
      if (craftTorch(state.player, state.world, showMessage)) sound.craft();
    }
    if (code === 'KeyR' && state.over) restartGame();
  },
  onClick(x, y) {
    if (!state.started || state.over || state.paused) return;
    const worldX = x + state.camera.x;
    const worldY = y + state.camera.y;
    const nearestWolf = state.creatures.wolves.find(
      (wolf) => Math.hypot(wolf.x - worldX, wolf.y - worldY) < 120,
    );
    if (nearestWolf) {
      if (attackWithAxe(state.player, state.creatures, showMessage)) sound.hurt();
    } else {
      if (gatherNearest(state.player, state.world, showMessage)) sound.chop();
    }
  },
});

function restartGame() {
  state.world = createWorld(20261130 + state.clock.day);
  state.player = createPlayer(1300, 900);
  state.creatures = createCreatures(20261130 + state.clock.day);
  state.clock = createClock();
  state.over = false;
  state.survivedSeconds = 0;
  hideOverlay();
  showMessage('A new dawn in the vale. Gather, build, survive.');
}

function showStartScreen() {
  showOverlay(`
    <div class="card">
      <h1>EMBERFALL VALE</h1>
      <p>You wake at the edge of a pine vale with an axe, an empty pack and a
      cold wind at your back. Gather wood, stone and sunberries. Build a
      campfire before dark — the grey wolves hunt at night, and the cold
      bites harder than they do.</p>
      <p><b>WASD</b> walk · <b>E / click</b> gather &amp; chop · <b>1</b> eat ·
      <b>2</b> campfire · <b>3</b> shelter · <b>4</b> torch</p>
      <p>Survive as many days as you can. How long can you last?</p>
      <button id="startButton">Enter the vale</button>
    </div>`);
  const button = document.getElementById('startButton');
  if (button) {
    button.addEventListener('click', () => {
      state.started = true;
      hideOverlay();
      showMessage('Gather wood and stone before nightfall!');
    });
  }
}

function showGameOver() {
  const days = state.clock.day;
  const minutes = Math.floor(state.survivedSeconds / 60);
  showOverlay(`
    <div class="card">
      <h1>THE VALE CLAIMS YOU</h1>
      <p>You survived <b>${days} day${days === 1 ? '' : 's'}</b> and ${minutes} minutes,
      gathered <b>${state.player.gathered}</b> things, built <b>${state.player.built}</b> structures
      and drove off <b>${state.player.kills}</b> beasts.</p>
      <p>The embers fade. The vale waits for the next wanderer.</p>
      <button id="againButton">Try again (R)</button>
    </div>`);
  const button = document.getElementById('againButton');
  if (button) button.addEventListener('click', restartGame);
}

function updateCamera() {
  const targetX = state.player.x - canvas.width / 2;
  const targetY = state.player.y - canvas.height / 2;
  state.camera.x += (targetX - state.camera.x) * 0.12;
  state.camera.y += (targetY - state.camera.y) * 0.12;
  state.camera.x = Math.max(-80, Math.min(CONFIG.worldWidth - canvas.width + 80, state.camera.x));
  state.camera.y = Math.max(-80, Math.min(CONFIG.worldHeight - canvas.height + 80, state.camera.y));
}

function tick(dt) {
  state.time += dt;
  if (!state.started || state.paused || state.over) return;
  state.survivedSeconds += dt;
  tickClock(state.clock, dt);
  movePlayer(state.player, input, dt);
  const nearFire = nearestFire(state.world, state.player.x, state.player.y) !== null;
  const inShelter = state.world.shelters.some(
    (shelter) => Math.hypot(shelter.x - state.player.x, shelter.y - state.player.y) < 90,
  );
  tickNeeds(state.player, isNight(state.clock), nearFire, inShelter, dt);
  tickCreatures(state.creatures, state.player, isNight(state.clock), dt, showMessage);
  regrowBushes(state.world, dt);
  for (const fire of state.world.fires) {
    fire.fuel = Math.max(0, fire.fuel - dt * (state.clock.rain > 0 ? 2.2 : 0.7));
  }
  if (!playerIsAlive(state.player)) {
    state.over = true;
    showGameOver();
  }
  updateCamera();
}

function frame(timestamp) {
  const dt = Math.min(0.05, (timestamp - (frame.last || timestamp)) / 1000);
  frame.last = timestamp;
  tick(dt);
  drawWorld(ctx, state, state.camera, state.time);
  updateHud(
    state.player,
    state.clock,
    phaseName(state.clock),
    weatherName(state.clock),
    Math.floor(state.survivedSeconds / 60),
  );
  if (shotCaption) {
    showMessage(shotCaption);
    shotCaption = null;
  }
  const status = document.getElementById('status');
  if (status) {
    status.textContent = `Day ${state.clock.day}, ${phaseName(state.clock)}. Health ${Math.ceil(state.player.health)}, hunger ${Math.ceil(state.player.hunger)}, warmth ${Math.ceil(state.player.warmth)}.`;
  }
  requestAnimationFrame(frame);
}

if (!state.started) showStartScreen();
requestAnimationFrame(frame);
