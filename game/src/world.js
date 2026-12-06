// The Kestrel Sector: one star, seven worlds, three stray signals,
// a relay station, and an asteroid belt that punishes lazy routes.

import { PLANETS, ANOMALIES, STATION, STAR, WORLD } from './config.js';
import { mulberry32, range } from './random.js';

export function buildSector(seed) {
  const rng = mulberry32(seed);

  // Background stars in three parallax layers.
  const stars = [];
  for (let layer = 0; layer < 3; layer++) {
    const count = [260, 150, 70][layer];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: rng() * WORLD.width,
        y: rng() * WORLD.height,
        layer,
        size: range(rng, 0.6, 1.4 + layer * 0.7),
        twinkle: range(rng, 0, Math.PI * 2),
      });
    }
  }

  // Soft nebula clouds, placed away from the main route so the map stays readable.
  const nebulae = [];
  const nebulaColors = ['#3a2a6e', '#123f52', '#5e2a3a', '#1d3a2a'];
  for (let i = 0; i < 9; i++) {
    nebulae.push({
      x: rng() * WORLD.width,
      y: rng() * WORLD.height,
      r: range(rng, 260, 520),
      color: nebulaColors[i % nebulaColors.length],
      alpha: range(rng, 0.10, 0.18),
    });
  }

  // Planets carry their scan state.
  const planets = PLANETS.map((p) => ({
    ...p,
    scanned: false,
    scanProgress: 0,
    // Seeded surface detail: crater / band spots drawn on the disc.
    spots: Array.from({ length: 7 }, () => ({
      a: rng() * Math.PI * 2,
      d: rng() * 0.55,
      r: range(rng, 0.08, 0.22),
      light: rng() > 0.5,
    })),
  }));

  const anomalies = ANOMALIES.map((a) => ({
    ...a,
    scanned: false,
    scanProgress: 0,
    pulse: rng() * Math.PI * 2,
  }));

  // Asteroid belt: a loose band between Karg and Mirell.
  const asteroids = [];
  for (let i = 0; i < 46; i++) {
    const a = rng() * Math.PI * 2;
    const r = range(rng, 260, 560);
    asteroids.push({
      x: 1520 + Math.cos(a) * r,
      y: 1500 + Math.sin(a) * r * 0.55,
      r: range(rng, 7, 22),
      spin: range(rng, -0.6, 0.6),
      angle: rng() * Math.PI * 2,
      vx: range(rng, -6, 6),
      vy: range(rng, -6, 6),
      shade: range(rng, 0.35, 0.7),
    });
  }

  return {
    seed,
    stars,
    nebulae,
    planets,
    anomalies,
    asteroids,
    station: { ...STATION },
    star: { ...STAR },
  };
}

export function nearestUnscannedPlanet(world) {
  return world.planets.find((p) => !p.scanned) ?? null;
}

export function scannedCount(world) {
  return world.planets.filter((p) => p.scanned).length
    + world.anomalies.filter((a) => a.scanned).length;
}

export function totalScannables(world) {
  return world.planets.length + world.anomalies.length;
}
