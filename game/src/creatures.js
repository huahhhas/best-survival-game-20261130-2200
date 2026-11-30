// Emberfall Vale — the wild things: grey wolves that hunt at night and
// shy ember-deer that flee and can be hunted for hide.
// One clear job: creature spawning, movement and attacks.
import { CONFIG } from './config.js';
import { makeRng, rangeRandom } from './random.js';

export function createCreatures(seed) {
  return { rng: makeRng(seed + 77), wolves: [], deer: [], spawnTimer: 6 };
}

export function spawnWolf(creatures, world, player, atNight) {
  const angle = creatures.rng() * Math.PI * 2;
  const distance = rangeRandom(creatures.rng, 480, 620);
  const x = Math.max(40, Math.min(CONFIG.worldWidth - 40, player.x + Math.cos(angle) * distance));
  const y = Math.max(40, Math.min(CONFIG.worldHeight - 40, player.y + Math.sin(angle) * distance));
  creatures.wolves.push({
    x, y, health: 60, speed: atNight ? CONFIG.wolfNightSpeed : CONFIG.wolfSpeed,
    biteTimer: 0, growlTimer: rangeRandom(creatures.rng, 0, 2), state: 'hunt',
  });
}

export function spawnDeer(creatures, player) {
  const angle = creatures.rng() * Math.PI * 2;
  const distance = rangeRandom(creatures.rng, 350, 550);
  creatures.deer.push({
    x: Math.max(40, Math.min(CONFIG.worldWidth - 40, player.x + Math.cos(angle) * distance)),
    y: Math.max(40, Math.min(CONFIG.worldHeight - 40, player.y + Math.sin(angle) * distance)),
    grazeTimer: rangeRandom(creatures.rng, 1, 4),
    fleeX: 0, fleeY: 0,
  });
}

export function tickCreatures(creatures, player, isNight, dt, log) {
  creatures.spawnTimer -= dt;
  const targetWolves = isNight ? CONFIG.wolfSpawnNight : CONFIG.wolfSpawnDay;
  if (creatures.spawnTimer <= 0) {
    creatures.spawnTimer = 14;
    if (creatures.wolves.length < targetWolves) {
      spawnWolf(creatures, null, player, isNight);
      if (isNight) log('A howl rolls through the dark — wolves are near!');
    }
    if (creatures.deer.length < 3) spawnDeer(creatures, player);
  }
  for (const wolf of creatures.wolves) {
    const dx = player.x - wolf.x;
    const dy = player.y - wolf.y;
    const distance = Math.hypot(dx, dy) || 1;
    if (distance > 30) {
      wolf.x += (dx / distance) * wolf.speed * dt;
      wolf.y += (dy / distance) * wolf.speed * dt;
    }
    wolf.biteTimer -= dt;
    wolf.growlTimer -= dt;
    if (distance < 46 && wolf.biteTimer <= 0) {
      wolf.biteTimer = 1.1;
      player.health -= CONFIG.wolfBiteDamage;
      player.hurtTimer = 0.5;
      log(`A wolf bites you! (-${CONFIG.wolfBiteDamage} health)`);
    }
    if (wolf.growlTimer <= 0) wolf.growlTimer = 3 + creatures.rng() * 3;
  }
  for (const deer of creatures.deer) {
    const dx = deer.x - player.x;
    const dy = deer.y - player.y;
    const distance = Math.hypot(dx, dy) || 1;
    if (distance < 170) {
      deer.x += (dx / distance) * CONFIG.deerSpeed * dt;
      deer.y += (dy / distance) * CONFIG.deerSpeed * dt;
    } else {
      deer.grazeTimer -= dt;
      if (deer.grazeTimer <= 0) {
        deer.grazeTimer = rangeRandom(creatures.rng, 2, 5);
        deer.x += rangeRandom(creatures.rng, -40, 40);
        deer.y += rangeRandom(creatures.rng, -40, 40);
      }
    }
    deer.x = Math.max(30, Math.min(CONFIG.worldWidth - 30, deer.x));
    deer.y = Math.max(30, Math.min(CONFIG.worldHeight - 30, deer.y));
  }
}

export function attackWithAxe(player, creatures, log) {
  player.swingTimer = 0.35;
  let hitAnything = false;
  for (const wolf of creatures.wolves.slice()) {
    const distance = Math.hypot(wolf.x - player.x, wolf.y - player.y);
    if (distance < CONFIG.attackRange) {
      wolf.health -= CONFIG.axeDamage;
      hitAnything = true;
      log('Your axe catches the wolf!');
      if (wolf.health <= 0) {
        creatures.wolves.splice(creatures.wolves.indexOf(wolf), 1);
        player.inventory.hide += 1;
        player.kills += 1;
        log('The wolf falls. +1 wolf hide — warm stuff for the cold night.');
      }
    }
  }
  for (const deer of creatures.deer.slice()) {
    const distance = Math.hypot(deer.x - player.x, deer.y - player.y);
    if (distance < CONFIG.attackRange) {
      creatures.deer.splice(creatures.deer.indexOf(deer), 1);
      player.inventory.hide += 1;
      player.kills += 1;
      hitAnything = true;
      log('You take the ember-deer. +1 hide.');
    }
  }
  if (!hitAnything) log('You swing your axe at empty air.');
  return hitAnything;
}

export function nearestThreat(creatures, player) {
  let best = null;
  let bestDistance = Infinity;
  for (const wolf of creatures.wolves) {
    const distance = Math.hypot(wolf.x - player.x, wolf.y - player.y);
    if (distance < bestDistance) {
      best = wolf;
      bestDistance = distance;
    }
  }
  return best;
}
