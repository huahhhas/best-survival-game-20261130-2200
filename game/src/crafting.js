// Emberfall Vale — crafting: campfires, lean-to shelters and torches.
// One clear job: recipes, costs, and spending one resource to save another.
import { CONFIG } from './config.js';
import { addCampfire, addShelter, addTorch } from './world.js';

export const RECIPES = {
  campfire: { name: 'Campfire', cost: CONFIG.campfireCost, hint: '2 — campfire (5 wood + 3 stone)' },
  shelter: { name: 'Lean-to shelter', cost: CONFIG.shelterCost, hint: '3 — lean-to (8 wood)' },
  torch: { name: 'Torch', cost: CONFIG.torchCost, hint: '4 — torch (2 wood + 1 berry sap)' },
};

export function canAfford(player, recipe) {
  for (const [item, amount] of Object.entries(recipe.cost)) {
    if ((player.inventory[item] || 0) < amount) return false;
  }
  return true;
}

export function payCost(player, recipe) {
  for (const [item, amount] of Object.entries(recipe.cost)) {
    player.inventory[item] -= amount;
  }
}

export function craftCampfire(player, world, log) {
  if (!canAfford(player, RECIPES.campfire)) {
    log('A campfire needs 5 wood and 3 stone. Gather more first.');
    return false;
  }
  payCost(player, RECIPES.campfire);
  addCampfire(world, player.x + 56 * player.facing, player.y + 30);
  player.built += 1;
  log('You strike flint — a campfire crackles to life! Warmth and safety.');
  return true;
}

export function craftShelter(player, world, log) {
  if (!canAfford(player, RECIPES.shelter)) {
    log('A lean-to needs 8 wood. Chop a few more pines.');
    return false;
  }
  payCost(player, RECIPES.shelter);
  addShelter(world, player.x + 70 * player.facing, player.y + 44);
  player.built += 1;
  log('You lash pine boughs into a lean-to. Sleep here is warmer.');
  return true;
}

export function craftTorch(player, world, log) {
  if (!canAfford(player, RECIPES.torch)) {
    log('A torch needs 2 wood and 1 berry (for the sticky sap).');
    return false;
  }
  payCost(player, RECIPES.torch);
  addTorch(world, player.x, player.y + 26);
  player.built += 1;
  log('You light a torch. Its small circle of light pushes the dark back.');
  return true;
}
