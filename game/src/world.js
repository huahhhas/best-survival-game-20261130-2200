// Emberfall Vale — the vale itself: terrain, trees, rocks, berry bushes,
// the river, and the structures the player builds on it.
// One clear job: own the world state and everything placed in it.
import { CONFIG } from './config.js';
import { makeRng, rangeRandom } from './random.js';

export function createWorld(seed) {
  const rng = makeRng(seed);
  const world = {
    seed,
    trees: [],
    rocks: [],
    bushes: [],
    flowers: [],
    fires: [],
    shelters: [],
    torches: [],
    riverBends: [],
  };
  // A winding river down the west side of the vale.
  let riverX = 300;
  for (let y = -50; y <= CONFIG.worldHeight + 50; y += 90) {
    riverX += rangeRandom(rng, -70, 70);
    riverX = Math.max(140, Math.min(520, riverX));
    world.riverBends.push({ x: riverX, y });
  }
  const farFromRiver = (x) => Math.abs(x - riverXAt(world, x, 0)) > 90;
  for (let i = 0; i < 150; i++) {
    const x = rangeRandom(rng, 60, CONFIG.worldWidth - 60);
    const y = rangeRandom(rng, 60, CONFIG.worldHeight - 60);
    if (!farFromRiver(x)) continue;
    world.trees.push({ x, y, size: rangeRandom(rng, 0.8, 1.35), hits: 3, sway: rng() * 6.28 });
  }
  for (let i = 0; i < 46; i++) {
    const x = rangeRandom(rng, 60, CONFIG.worldWidth - 60);
    const y = rangeRandom(rng, 60, CONFIG.worldHeight - 60);
    world.rocks.push({ x, y, size: rangeRandom(rng, 0.7, 1.3), hits: 2 });
  }
  for (let i = 0; i < 34; i++) {
    const x = rangeRandom(rng, 60, CONFIG.worldWidth - 60);
    const y = rangeRandom(rng, 60, CONFIG.worldHeight - 60);
    world.bushes.push({ x, y, berries: 3, regrow: 0 });
  }
  for (let i = 0; i < 90; i++) {
    world.flowers.push({
      x: rangeRandom(rng, 40, CONFIG.worldWidth - 40),
      y: rangeRandom(rng, 40, CONFIG.worldHeight - 40),
      color: ['#e86a8a', '#f2d06b', '#c9a7ff', '#ff8f5e'][Math.floor(rng() * 4)],
    });
  }
  return world;
}

function riverXAt(world, x, fallback) {
  let best = world.riverBends[0];
  for (const bend of world.riverBends) {
    if (Math.abs(bend.x - x) < Math.abs(best.x - x)) best = bend;
  }
  return best ? best.x : fallback;
}

export function nearestOf(list, x, y, maxDistance) {
  let best = null;
  let bestDistance = maxDistance;
  for (const item of list) {
    const distance = Math.hypot(item.x - x, item.y - y);
    if (distance < bestDistance) {
      best = item;
      bestDistance = distance;
    }
  }
  return best;
}

export function removeFrom(list, item) {
  const index = list.indexOf(item);
  if (index >= 0) list.splice(index, 1);
}

export function addCampfire(world, x, y) {
  const fire = { x, y, fuel: 100, flicker: 0 };
  world.fires.push(fire);
  return fire;
}

export function addShelter(world, x, y) {
  const shelter = { x, y, built: true };
  world.shelters.push(shelter);
  return shelter;
}

export function addTorch(world, x, y) {
  const torch = { x, y, fuel: 100 };
  world.torches.push(torch);
  return torch;
}

export function nearestFire(world, x, y) {
  const all = world.fires.concat(world.torches);
  return nearestOf(all, x, y, CONFIG.fireLightRadius);
}

export function regrowBushes(world, dt) {
  for (const bush of world.bushes) {
    if (bush.berries < 3) {
      bush.regrow += dt;
      if (bush.regrow > CONFIG.berryRegrowSeconds) {
        bush.berries += 1;
        bush.regrow = 0;
      }
    }
  }
}
