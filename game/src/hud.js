// Emberfall Vale — the HUD: health, hunger and warmth bars, the clock,
// the inventory strip and the message line. One clear job: show the
// survival state on screen in the same wood-and-ember art as the world.
import { CONFIG } from './config.js';

const INVENTORY_SLOTS = [
  { key: 'wood', icon: '🪵', label: 'Wood' },
  { key: 'stone', icon: '🪨', label: 'Stone' },
  { key: 'berry', icon: '🫐', label: 'Berry' },
  { key: 'hide', icon: '🦌', label: 'Hide' },
];

let messageTimer = null;

export function showMessage(text) {
  const element = document.getElementById('message');
  if (!element) return;
  element.textContent = text;
  if (messageTimer) clearTimeout(messageTimer);
  messageTimer = setTimeout(() => { element.textContent = ''; }, 4200);
}

export function updateHud(player, clock, phase, weather, survivedMinutes) {
  const setBar = (id, value, max) => {
    const fill = document.getElementById(id);
    if (fill) fill.style.width = `${Math.max(0, Math.min(100, (value / max) * 100))}%`;
  };
  setBar('healthFill', player.health, CONFIG.maxHealth);
  setBar('hungerFill', player.hunger, CONFIG.maxHunger);
  setBar('warmthFill', player.warmth, CONFIG.maxWarmth);
  const setText = (id, text) => {
    const element = document.getElementById(id);
    if (element) element.textContent = text;
  };
  setText('healthNum', `${Math.ceil(player.health)}`);
  setText('hungerNum', `${Math.ceil(player.hunger)}`);
  setText('warmthNum', `${Math.ceil(player.warmth)}`);
  setText('dayLabel', `Day ${clock.day}`);
  setText('timeLabel', phase);
  setText('weatherLabel', weather);
  setText('scoreLabel', `Survived ${survivedMinutes} min · ${player.kills} beasts · ${player.built} built`);
  const strip = document.getElementById('inventory');
  if (strip) {
    strip.innerHTML = INVENTORY_SLOTS.map((slot) => {
      const amount = player.inventory[slot.key] || 0;
      const keyHint = slot.key === 'berry' ? ' [1 = eat]' : '';
      return `<div class="slot"><b>${slot.icon}</b>${slot.label}<br>${amount}${keyHint}</div>`;
    }).join('');
  }
}

export function showOverlay(html) {
  const overlay = document.getElementById('overlay');
  if (overlay) overlay.innerHTML = html;
}

export function hideOverlay() {
  const overlay = document.getElementById('overlay');
  if (overlay) overlay.innerHTML = '';
}
