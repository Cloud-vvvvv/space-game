// Starlight Survey — the loop: title, flying, paused, expedition end.
// One state object holds everything the renderer needs.

import { VIEW, EXPEDITION_SECONDS, SHIP_START, CHART_TARGET, RANKS } from './config.js';
import { buildSector, scannedCount } from './world.js';
import { createInput, ACTION_START, ACTION_PAUSE, ACTION_MUTE, ACTION_RESTART } from './input.js';
import { createShip, updateShip } from './ship.js';
import { createLog, logEntry, scanTarget, updateScan, discoveryText } from './scan.js';
import { createSound } from './sound.js';
import { render, drawTitle, drawEnd } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');

const input = createInput(canvas);
const sound = createSound();

function freshState(seed) {
  const world = buildSector(seed);
  return {
    mode: 'title',
    world,
    ship: createShip(SHIP_START),
    resources: { he3: 0, crystal: 0, data: 0, credits: 0 },
    discoveries: 0,
    timeLeft: EXPEDITION_SECONDS,
    log: createLog(),
    scanTarget: null,
    toast: null,
    pops: [],
    paused: false,
    won: false,
    endReason: '',
    score: 0,
    rank: '',
    muted: false,
  };
}

let state = freshState(7);
let last = performance.now();

function computeScore(s) {
  const res = s.resources.he3 * 2 + s.resources.crystal * 3 + s.resources.data * 5;
  const hullFuel = Math.ceil(s.ship.hull) * 2 + Math.ceil(s.ship.fuel);
  const timeBonus = s.won ? Math.ceil(s.timeLeft) * 5 : 0;
  return s.discoveries * 400 + res + hullFuel + timeBonus;
}

function rankFor(score) {
  for (const r of RANKS) if (score >= r.min) return r.title;
  return RANKS[RANKS.length - 1].title;
}

function endExpedition(won, reason) {
  state.mode = 'end';
  state.won = won;
  state.endReason = reason;
  state.score = computeScore(state);
  state.rank = rankFor(state.score);
  sound.setThrust(false);
  if (won) sound.fanfare();
}

function showToast(text, seconds = 2.6) {
  state.toast = { text, life: 1, ttl: seconds };
}

function update(dt) {
  const actions = input.takeActions();
  const click = input.takeClick();

  if (actions & ACTION_MUTE) {
    state.muted = sound.toggleMute();
    showToast(state.muted ? 'Sound muted (M)' : 'Sound on (M)', 1.2);
  }

  if (state.mode === 'title') {
    if (actions & ACTION_START || click) {
      state.mode = 'playing';
      sound.unlock();
      sound.ping();
      logEntry(state.log, 'Expedition launched — chart the Kestrel Sector.', 'info');
      showToast('Survey the sector — scan worlds, then reach HAVEN');
    }
    return;
  }

  if (state.mode === 'end') {
    if (actions & ACTION_RESTART || click) {
      state = freshState(7);
    }
    return;
  }
  if (actions & ACTION_PAUSE) {
    state.paused = !state.paused;
    sound.setThrust(false);
  }
  if (state.paused) return;

  state.timeLeft -= dt;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    endExpedition(false, 'The clock ran out — the survey window closed.');
    return;
  }

  const events = [];
  updateShip(state.ship, input, state.world, dt, events);
  sound.setThrust(state.ship.thrusting && state.mode === 'playing');

  for (const e of events) {
    if (e.type === 'hit') {
      sound.hit();
      logEntry(state.log, e.text, 'danger');
      showToast(e.text, 1.6);
    } else if (e.type === 'dock') {
      sound.dock();
      logEntry(state.log, e.text, 'info');
    } else if (e.type === 'flare') {
      logEntry(state.log, e.text, 'danger');
    }
  }

  if (state.ship.hull <= 0) {
    endExpedition(false, 'Hull breached — the Wayfinder is adrift.');
    return;
  }

  state.scanTarget = scanTarget(state.world, state.ship);
  const holding = input.scanning();
  // Scan tick: a soft metronome while the ring is filling.
  if (state.scanTarget && !state.scanTarget.scanned && holding) {
    state.scanTick = (state.scanTick ?? 0) + dt;
    if (state.scanTick > 0.45) {
      state.scanTick = 0;
      sound.tick();
    }
  } else {
    state.scanTick = 0;
  }
  const found = updateScan(state.scanTarget, holding, dt, state);
  if (found) {
    sound.discovery();
    logEntry(state.log, discoveryText(found), 'discovery');
    showToast(`${discoveryText(found)} — ${found.blurb}`, 3);
    // Floating score pops over the ship: the discovery and its payout.
    const label = { he3: 'HE-3', crystal: 'CRYSTAL', data: 'DATA' }[found.resource] ?? found.resource;
    state.pops.push(
      { text: '+400 DISCOVERED', x: state.ship.x, y: state.ship.y - 48, life: 1.4, ttl: 1.4, color: '#3fd2c0', big: true },
      { text: `+${found.amount} ${label}`, x: state.ship.x, y: state.ship.y - 22, life: 1.4, ttl: 1.4, color: '#f5b942', big: false },
    );
    const haven = state.world.planets.find((p) => p.id === 'haven');
    if (found.name === 'HAVEN' && scannedCount(state.world) >= CHART_TARGET) {
      endExpedition(true, 'HAVEN charted — the sector is mapped, pilot.');
      return;
    }
    if (state.scanTarget && state.scanTarget.scanProgress > 0 && Math.random() < dt * 0.5) sound.ping();
  }

  if (state.toast) {
    state.toast.life -= dt / state.toast.ttl;
    if (state.toast.life <= 0) state.toast = null;
  }

  // Score pops rise and fade.
  for (const pop of state.pops) {
    pop.y -= 26 * dt;
    pop.life -= dt / pop.ttl;
  }
  state.pops = state.pops.filter((pop) => pop.life > 0);
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  update(dt);
  if (state.mode === 'title') drawTitle(ctx, state, t);
  else if (state.mode === 'end') {
    render(ctx, state, t);
    drawEnd(ctx, state, t);
  } else {
    render(ctx, state, t);
  }
  requestAnimationFrame(frame);
}

// Screenshot staging: ?shot=start|play|end&seed=N renders a fixed moment
// without playing, so the dossier's screenshots are real renders of this code.
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  const seed = Number(params.get('seed') ?? 7);
  stageShot(ctx, freshState(seed), shot);
} else {
  requestAnimationFrame(frame);
}
