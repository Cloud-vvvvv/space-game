// The survey ship SS Wayfinder: thrust, drift, fuel, hull, docking.
// Flying is Newtonian-lite — thrust adds velocity, drag bleeds it — so a
// route is a decision and a stop is a choice.

import {
  THRUST, DRAG, BRAKE, FUEL_BURN, FUEL_MAX, HULL_MAX,
  ASTEROID_HIT, FLARE_RADIUS, FLARE_DRAIN, DOCK_RADIUS,
  STATION, STAR, WORLD,
} from './config.js';

export function createShip(start) {
  return {
    x: start.x,
    y: start.y,
    vx: 0,
    vy: 0,
    angle: start.angle,
    fuel: FUEL_MAX,
    hull: HULL_MAX,
    thrusting: false,
    invulnerable: 0,
    docked: false,
    trail: [],
    particles: [],
  };
}

export function updateShip(ship, input, world, dt, events) {
  const tx = input.thrustX();
  const ty = input.thrustY();
  const wantThrust = (tx !== 0 || ty !== 0) && ship.fuel > 0;
  ship.thrusting = wantThrust;

  if (wantThrust) {
    const len = Math.hypot(tx, ty) || 1;
    ship.vx += (tx / len) * THRUST * dt;
    ship.vy += (ty / len) * THRUST * dt;
    ship.angle = Math.atan2(ty, tx);
    ship.fuel = Math.max(0, ship.fuel - FUEL_BURN * dt);
  }

  if (input.braking()) {
    const f = Math.pow(BRAKE, dt);
    ship.vx /= f;
    ship.vy /= f;
  }

  const drag = Math.pow(DRAG, dt);
  ship.vx *= drag;
  ship.vy *= drag;

  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;

  // World edge: soft bounce, never lost off the map.
  if (ship.x < 40) { ship.x = 40; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > WORLD.width - 40) { ship.x = WORLD.width - 40; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < 40) { ship.y = 40; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > WORLD.height - 40) { ship.y = WORLD.height - 40; ship.vy = -Math.abs(ship.vy) * 0.5; }

  if (ship.invulnerable > 0) ship.invulnerable -= dt;

  // Asteroid impacts.
  for (const rock of world.asteroids) {
    const dx = ship.x - rock.x;
    const dy = ship.y - rock.y;
    const d = Math.hypot(dx, dy);
    if (d < rock.r + 14 && ship.invulnerable <= 0) {
      ship.hull = Math.max(0, ship.hull - ASTEROID_HIT);
      ship.invulnerable = 1.2;
      const push = 160 / (d || 1);
      ship.vx += dx * push;
      ship.vy += dy * push;
      events.push({ type: 'hit', text: `Hull hit — asteroid impact, -${ASTEROID_HIT} hull` });
    }
  }

  // Solar flare zone around Kestrel Prime.
  const starD = Math.hypot(ship.x - STAR.x, ship.y - STAR.y);
  if (starD < STAR.radius + FLARE_RADIUS && ship.invulnerable <= 0) {
    ship.hull = Math.max(0, ship.hull - FLARE_DRAIN * dt);
    if (Math.random() < dt * 0.5) {
      events.push({ type: 'flare', text: 'Warning — solar flare, hull burning' });
    }
  }

  // Docking at Relay Anchorage: slow refuel and repair, at the cost of time.
  const stationD = Math.hypot(ship.x - STATION.x, ship.y - STATION.y);
  const speed = Math.hypot(ship.vx, ship.vy);
  const wasDocked = ship.docked;
  ship.docked = stationD < DOCK_RADIUS && speed < 60;
  if (ship.docked) {
    ship.fuel = Math.min(FUEL_MAX, ship.fuel + 22 * dt);
    ship.hull = Math.min(HULL_MAX, ship.hull + 6 * dt);
    if (!wasDocked) events.push({ type: 'dock', text: 'Docked at Relay Anchorage — refuelling, repairing' });
  }

  // Engine trail for the render step.
  ship.trail.push({ x: ship.x, y: ship.y, a: ship.thrusting ? 0.9 : 0.25 });
  if (ship.trail.length > 26) ship.trail.shift();

  // Thrust sparks: hot particles spat out behind the engine.
  if (wantThrust) {
    for (let i = 0; i < 2; i++) {
      const back = ship.angle + Math.PI + (Math.random() - 0.5) * 0.7;
      ship.particles.push({
        x: ship.x + Math.cos(back) * 16,
        y: ship.y + Math.sin(back) * 16,
        vx: Math.cos(back) * (60 + Math.random() * 90) + ship.vx * 0.3,
        vy: Math.sin(back) * (60 + Math.random() * 90) + ship.vy * 0.3,
        r: 1.5 + Math.random() * 2,
        life: 0.5,
        ttl: 0.5,
        color: Math.random() > 0.5 ? '#ffcf5e' : '#ff8a3c',
      });
    }
  }
  for (const pt of ship.particles) {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.life -= dt;
  }
  ship.particles = ship.particles.filter((pt) => pt.life > 0);
  return ship;
}

export function shipSpeed(ship) {
  return Math.hypot(ship.vx, ship.vy);
}
