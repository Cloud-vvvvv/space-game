// Scanning and the discovery log. A scan completes only while the ship
// holds station inside a world's scan ring, so every discovery is earned
// by flying there and staying there.

import { SCAN_RADIUS, SCAN_SECONDS } from './config.js';

export function createLog() {
  return [];
}

export function logEntry(log, text, kind = 'info') {
  log.unshift({ text, kind, at: performance.now() });
  if (log.length > 9) log.length = 9;
  return log;
}

// Returns the scannable body (planet or anomaly) the ship is in range of,
// or null. Planets take priority over anomalies.
export function scanTarget(world, ship) {
  for (const p of world.planets) {
    const d = Math.hypot(ship.x - p.x, ship.y - p.y);
    if (!p.scanned && d < p.radius + SCAN_RADIUS) return p;
  }
  for (const a of world.anomalies) {
    const d = Math.hypot(ship.x - a.x, ship.y - a.y);
    if (!a.scanned && d < 60 + SCAN_RADIUS) return a;
  }
  return null;
}

// Advance a scan while the player holds scan input inside the ring.
// Returns a discovery object when a scan completes, else null.
export function updateScan(target, holding, dt, state) {
  if (!target || !holding) {
    if (target) target.scanProgress = Math.max(0, target.scanProgress - dt * 0.4);
    return null;
  }
  target.scanProgress += dt / SCAN_SECONDS;
  if (target.scanProgress >= 1) {
    target.scanned = true;
    target.scanProgress = 1;
    const isPlanet = target.kind !== undefined;
    const res = target.resource ?? 'data';
    state.resources[res] = (state.resources[res] ?? 0) + target.yield;
    state.resources.credits += isPlanet ? 25 : 12;
    state.discoveries += 1;
    return {
      name: target.name,
      kind: isPlanet ? target.kind : 'Stray signal',
      resource: res,
      amount: target.yield,
      blurb: target.blurb ?? 'A faint transmission, logged and filed.',
    };
  }
  return null;
}

export function discoveryText(d) {
  const label = { he3: 'HE-3', crystal: 'CRYSTAL', data: 'DATA' }[d.resource] ?? d.resource;
  return `Discovered ${d.name} — ${d.kind} · +${d.amount} ${label}`;
}
