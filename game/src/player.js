// Emberfall Vale — the wanderer: movement, gathering, chopping, eating,
// warmth, hunger and health. One clear job: the player's body and pack.
import { CONFIG } from './config.js';
import { nearestOf, removeFrom } from './world.js';

export function createPlayer(x, y) {
  return {
    x, y,
    vx: 0, vy: 0,
    facing: 1,
    health: CONFIG.maxHealth,
    hunger: 82,
    warmth: 88,
    walkCycle: 0,
    moving: false,
    swingTimer: 0,
    hurtTimer: 0,
    inventory: { wood: 0, stone: 0, berry: 0, hide: 0 },
    kills: 0,
    gathered: 0,
    built: 0,
  };
}

export function movePlayer(player, input, dt) {
  let dx = 0;
  let dy = 0;
  if (input.left) dx -= 1;
  if (input.right) dx += 1;
  if (input.up) dy -= 1;
  if (input.down) dy += 1;
  const length = Math.hypot(dx, dy);
  player.moving = length > 0;
  if (length > 0) {
    dx /= length;
    dy /= length;
    player.x += dx * CONFIG.playerSpeed * dt;
    player.y += dy * CONFIG.playerSpeed * dt;
    player.facing = dx !== 0 ? Math.sign(dx) : player.facing;
    player.walkCycle += dt * 9;
  }
  player.x = Math.max(24, Math.min(CONFIG.worldWidth - 24, player.x));
  player.y = Math.max(24, Math.min(CONFIG.worldHeight - 24, player.y));
  if (player.swingTimer > 0) player.swingTimer -= dt;
  if (player.hurtTimer > 0) player.hurtTimer -= dt;
}

export function gatherNearest(player, world, log) {
  const tree = nearestOf(world.trees, player.x, player.y, CONFIG.chopRange);
  const rock = nearestOf(world.rocks, player.x, player.y, CONFIG.gatherRange);
  const bush = nearestOf(world.bushes, player.x, player.y, CONFIG.gatherRange);
  let best = null;
  let bestDistance = Infinity;
  let kind = '';
  for (const [item, k] of [[tree, 'tree'], [rock, 'rock'], [bush, 'bush']]) {
    if (!item) continue;
    const distance = Math.hypot(item.x - player.x, item.y - player.y);
    if (distance < bestDistance) {
      best = item;
      bestDistance = distance;
      kind = k;
    }
  }
  if (!best) {
    log('Nothing to gather here — walk to a pine, a rock or a berry bush.');
    return false;
  }
  player.swingTimer = 0.35;
  if (kind === 'tree') {
    best.hits -= 1;
    player.inventory.wood += 1;
    player.gathered += 1;
    log('Chopped pine wood. (+1 wood)');
    if (best.hits <= 0) {
      removeFrom(world.trees, best);
      player.inventory.wood += CONFIG.treeWoodYield - 1;
      log(`The pine falls! +${CONFIG.treeWoodYield} wood in all.`);
    }
  } else if (kind === 'rock') {
    best.hits -= 1;
    player.inventory.stone += 1;
    player.gathered += 1;
    log('Cracked off a stone. (+1 stone)');
    if (best.hits <= 0) {
      removeFrom(world.rocks, best);
      player.inventory.stone += CONFIG.rockStoneYield - 1;
      log(`The boulder breaks apart! +${CONFIG.rockStoneYield} stone in all.`);
    }
  } else {
    if (best.berries <= 0) {
      log('This bush is picked bare — its berries regrow with time.');
      return false;
    }
    best.berries -= 1;
    best.regrow = 0;
    player.inventory.berry += 1;
    player.gathered += 1;
    log('Picked a sunberry. (+1 berry)');
  }
  return true;
}

export function eatBerry(player, log) {
  if (player.inventory.berry <= 0) {
    log('No berries in your pack — pick some from a bush first.');
    return false;
  }
  player.inventory.berry -= 1;
  player.hunger = Math.min(CONFIG.maxHunger, player.hunger + CONFIG.berryFood);
  player.health = Math.min(CONFIG.maxHealth, player.health + 4);
  log('You eat a sunberry. Sweet, warm, filling. (+26 hunger)');
  return true;
}

export function hurtPlayer(player, damage) {
  player.health -= damage;
  player.hurtTimer = 0.5;
}

export function tickNeeds(player, isNight, nearFire, inShelter, dt) {
  player.hunger = Math.max(0, player.hunger - CONFIG.hungerDrainPerSecond * dt);
  const warmthDrain = isNight ? CONFIG.warmthDrainNight : CONFIG.warmthDrainPerSecond;
  if (nearFire) {
    player.warmth = Math.min(CONFIG.maxWarmth, player.warmth + 14 * dt);
    player.health = Math.min(CONFIG.maxHealth, player.health + CONFIG.healthRegenNearFire * dt);
  } else if (inShelter) {
    player.warmth = Math.min(CONFIG.maxWarmth, player.warmth + 5 * dt);
  } else {
    player.warmth = Math.max(0, player.warmth - warmthDrain * dt);
  }
  if (player.hunger <= 0) player.health -= CONFIG.healthDrainStarving * dt;
  if (player.warmth <= 0) player.health -= CONFIG.healthDrainFreezing * dt;
  if (player.hunger <= 0 && player.warmth <= 0) player.health -= dt; // both empty at once is the real killer
}

export function playerIsAlive(player) {
  return player.health > 0;
}
