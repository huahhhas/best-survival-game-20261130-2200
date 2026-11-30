// Emberfall Vale — deterministic screenshot setups.
// One clear job: given ?shot=<name>, arrange a real game state that
// shows a different face of the survival loop, so the maker can capture
// honest renders of the game running in a browser.
import { CONFIG } from './config.js';
import { addCampfire, addShelter, addTorch, nearestOf } from './world.js';
import { spawnWolf, spawnDeer } from './creatures.js';

function placePlayerNear(state, thing) {
  state.player.x = thing.x + 90;
  state.player.y = thing.y + 70;
}

function stockPack(state, wood, stone, berry, hide) {
  state.player.inventory.wood = wood;
  state.player.inventory.stone = stone;
  state.player.inventory.berry = berry;
  state.player.inventory.hide = hide;
}

export function applyShot(state, shotName) {
  const { world, player, creatures, clock } = state;
  if (shotName === 'day') {
    clock.time = 0.20 * CONFIG.dayLengthSeconds;
    clock.rain = 0;
    const fire = addCampfire(world, player.x + 120, player.y + 40);
    addShelter(world, player.x + 210, player.y + 90);
    addTorch(world, player.x + 40, player.y + 110);
    stockPack(state, 12, 7, 5, 2);
    player.health = 92;
    player.hunger = 74;
    player.warmth = 96;
    player.built = 3;
    player.gathered = 9;
    spawnDeer(creatures, player);
    creatures.deer[0].x = player.x + 260;
    creatures.deer[0].y = player.y - 60;
    return 'Day 1 — camp built, fire lit, a deer grazing nearby.';
  }
  if (shotName === 'night') {
    clock.time = 0.72 * CONFIG.dayLengthSeconds;
    clock.rain = 0;
    addCampfire(world, player.x + 110, player.y + 30);
    addTorch(world, player.x + 30, player.y + 100);
    stockPack(state, 6, 4, 3, 1);
    player.health = 68;
    player.hunger = 51;
    player.warmth = 63;
    player.built = 2;
    player.gathered = 6;
    spawnWolf(creatures, world, player, true);
    spawnWolf(creatures, world, player, true);
    creatures.wolves[0].x = player.x + 300;
    creatures.wolves[0].y = player.y - 90;
    creatures.wolves[1].x = player.x - 260;
    creatures.wolves[1].y = player.y + 140;
    return 'Night — wolves close in on the firelight.';
  }
  if (shotName === 'gather') {
    clock.time = 0.38 * CONFIG.dayLengthSeconds;
    clock.rain = 0;
    const tree = nearestOf(world.trees, player.x, player.y, 900);
    if (tree) placePlayerNear(state, tree);
    const bush = nearestOf(world.bushes, player.x, player.y, 500);
    if (bush) {
      bush.x = player.x + 130;
      bush.y = player.y - 80;
    }
    stockPack(state, 4, 2, 1, 0);
    player.health = 100;
    player.hunger = 66;
    player.warmth = 90;
    player.swingTimer = 0.3;
    spawnDeer(creatures, player);
    return 'Afternoon — chopping pine and picking sunberries.';
  }
  if (shotName === 'dawn') {
    clock.time = 0.06 * CONFIG.dayLengthSeconds;
    clock.rain = 1;
    addCampfire(world, player.x + 100, player.y + 20);
    addShelter(world, player.x + 190, player.y + 80);
    stockPack(state, 9, 5, 4, 3);
    player.health = 85;
    player.hunger = 58;
    player.warmth = 71;
    player.kills = 2;
    player.built = 2;
    spawnWolf(creatures, world, player, false);
    creatures.wolves[0].x = player.x + 340;
    creatures.wolves[0].y = player.y + 120;
    return 'Rainy dawn — you survived the first night.';
  }
  return null;
}
