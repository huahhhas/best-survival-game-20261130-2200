// Emberfall Vale — the day and night cycle, weather and the clock.
// One clear job: time of day, darkness, rain, and what the sky is doing.
import { CONFIG } from './config.js';
import { makeRng } from './random.js';

export function createClock() {
  return {
    time: 0.25 * CONFIG.dayLengthSeconds,
    day: 1,
    rain: 0,
    rainTimer: 30,
    rng: makeRng(4242),
  };
}

// Fraction of the day that has passed, 0 = dawn, 0.5 = dusk, 1 = next dawn.
export function dayFraction(clock) {
  return (clock.time % CONFIG.dayLengthSeconds) / CONFIG.dayLengthSeconds;
}

export function isNight(clock) {
  const fraction = dayFraction(clock);
  return fraction > 0.55 || fraction < 0.08;
}

export function isDusk(clock) {
  const fraction = dayFraction(clock);
  return fraction > 0.45 && fraction <= 0.55;
}

export function phaseName(clock) {
  const fraction = dayFraction(clock);
  if (fraction < 0.08) return '🌅 Dawn';
  if (fraction < 0.30) return '☀️ Morning';
  if (fraction < 0.45) return '🌤️ Afternoon';
  if (fraction < 0.55) return '🌇 Dusk';
  if (fraction < 0.80) return '🌙 Night';
  return '🌌 Deep night';
}

export function darknessLevel(clock) {
  const fraction = dayFraction(clock);
  if (fraction < 0.45) return 0;
  if (fraction < 0.55) return (fraction - 0.45) / 0.10 * 0.55;
  if (fraction < 0.80) return 0.55 + (fraction - 0.55) / 0.25 * 0.25;
  if (fraction < 0.92) return 0.8;
  return 0.8 - (fraction - 0.92) / 0.08 * 0.8;
}

export function tickClock(clock, dt) {
  clock.time += dt;
  if (clock.time >= CONFIG.dayLengthSeconds) {
    clock.time -= CONFIG.dayLengthSeconds;
    clock.day += 1;
  }
  clock.rainTimer -= dt;
  if (clock.rainTimer <= 0) {
    clock.rainTimer = 25 + clock.rng() * 40;
    clock.rain = clock.rng() < 0.35 ? 1 : 0;
  }
}

export function weatherName(clock) {
  if (clock.rain > 0) return '🌧️ Rain — fires burn low, warmth drains faster';
  if (isNight(clock)) return 'Clear, cold stars — wolves are out';
  return 'Clear skies';
}
