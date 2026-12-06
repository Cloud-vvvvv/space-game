// Screenshot staging for the dossier: fixed, reproducible moments of
// the game, rendered by the game's own code — never edited or composited.
//   ?shot=start  the title screen
//   ?shot=play   mid-expedition: scanning Theros, log full, cargo filling
//   ?shot=end    the expedition summary after charting Haven

import { drawTitle, drawEnd, render } from './render.js';
import { logEntry, discoveryText } from './scan.js';
import { CHART_TARGET } from './config.js';

function stagePlay(state) {
  state.mode = 'playing';
  const theros = state.world.planets.find((p) => p.id === 'theros');
  const veyla = state.world.planets.find((p) => p.id === 'veyla');
  // A real mid-game moment: Veyla charted, Theros half-scanned, ship
  // holding station inside Theros' amber ring.
  veyla.scanned = true;
  veyla.scanProgress = 1;
  theros.scanProgress = 0.62;
  state.resources = { he3: 0, crystal: 0, data: 28, credits: 25 };
  state.discoveries = 1;
  state.timeLeft = 121;
  state.ship.x = theros.x + 118;
  state.ship.y = theros.y + 60;
  state.ship.vx = -18;
  state.ship.vy = 8;
  state.ship.angle = Math.PI;
  state.ship.fuel = 71;
  state.ship.hull = 100;
  state.ship.thrusting = true;
  state.ship.trail = Array.from({ length: 20 }, (_, i) => ({
    x: state.ship.x + 20 + i * 9,
    y: state.ship.y - i * 2.5,
    a: 0.5,
  }));
  state.scanTarget = theros;
  // A fresh +400 pop over the ship shows the score feedback.
  state.pops = [
    { text: '+400 DISCOVERED', x: state.ship.x, y: state.ship.y - 48, life: 1.2, ttl: 1.4, color: '#3fd2c0', big: true },
    { text: '+28 DATA', x: state.ship.x, y: state.ship.y - 22, life: 1.2, ttl: 1.4, color: '#f5b942', big: false },
  ];
  logEntry(state.log, discoveryText({ name: 'VEYLA', kind: 'Ocean world', resource: 'data', amount: 28 }), 'discovery');
  logEntry(state.log, 'Docked — refuel + repair at Anchorage', 'info');
  logEntry(state.log, 'Expedition launched — chart the sector.', 'info');
  state.toast = { text: 'Scanning THEROS… hold E to complete the survey', life: 1, ttl: 3 };
}

function stageEnd(state) {
  state.mode = 'end';
  state.won = true;
  state.endReason = 'HAVEN charted — the sector is mapped, pilot.';
  for (const p of state.world.planets) {
    if (p.id !== 'haven' && p.id !== 'durn') {
      p.scanned = true;
      p.scanProgress = 1;
    }
  }
  const haven = state.world.planets.find((p) => p.id === 'haven');
  haven.scanned = true;
  haven.scanProgress = 1;
  state.world.anomalies[0].scanned = true;
  state.resources = { he3: 82, crystal: 30, data: 92, credits: 175 };
  state.discoveries = 7;
  state.timeLeft = 43;
  state.ship.x = haven.x + 150;
  state.ship.y = haven.y - 40;
  state.ship.angle = Math.PI * 0.85;
  state.ship.fuel = 58;
  state.ship.hull = 88;
  state.score = 7 * 400 + (82 * 2 + 30 * 3 + 92 * 5) + (88 * 2 + 58) + 43 * 5;
  state.rank = 'LEGENDARY CARTOGRAPHER';
  logEntry(state.log, discoveryText({ name: 'HAVEN', kind: 'Garden world', resource: 'data', amount: 40 }), 'discovery');
  logEntry(state.log, discoveryText({ name: 'SOLENNE', kind: 'Gas giant', resource: 'he3', amount: 48 }), 'discovery');
  logEntry(state.log, discoveryText({ name: 'SIGNAL A', kind: 'Stray signal', resource: 'data', amount: 18 }), 'discovery');
}

export function stageShot(ctx, state, shot) {
  const t = 12.5;
  if (shot === 'start') {
    drawTitle(ctx, state, t);
  } else if (shot === 'play') {
    stagePlay(state);
    render(ctx, state, t);
  } else if (shot === 'end') {
    stageEnd(state);
    render(ctx, state, t);
    drawEnd(ctx, state, t);
  }
}
