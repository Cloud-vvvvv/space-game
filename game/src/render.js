// Every pixel of Starlight Survey: the sector, the ship, the HUD,
// the discovery log, the minimap, and the title / pause / end screens.

import { VIEW, WORLD, PALETTE, STATION, STAR, FUEL_MAX, HULL_MAX, SCAN_RADIUS, CHART_TARGET, FLARE_RADIUS } from './config.js';
import { scannedCount, totalScannables } from './world.js';

const FONT = "'Trebuchet MS', 'Segoe UI', Verdana, sans-serif";

function panel(ctx, x, y, w, h, r = 10) {
  ctx.save();
  ctx.shadowColor = 'rgba(63, 120, 210, 0.35)';
  ctx.shadowBlur = 14;
  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function bar(ctx, x, y, w, h, frac, color, label, value) {
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 5);
  ctx.fill();
  ctx.fillStyle = frac < 0.25 ? PALETTE.danger : color;
  ctx.beginPath();
  ctx.roundRect(x, y, Math.max(4, w * Math.max(0, Math.min(1, frac))), h, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 12px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 8, y + h / 2 + 0.5);
  ctx.textAlign = 'right';
  ctx.fillText(value, x + w - 8, y + h / 2 + 0.5);
  ctx.textAlign = 'left';
}

function drawBackground(ctx, cam, world, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, '#050914');
  grad.addColorStop(0.55, '#0a1230');
  grad.addColorStop(1, '#0d0a24');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  for (const n of world.nebulae) {
    const sx = n.x - cam.x;
    const sy = n.y - cam.y;
    if (sx < -n.r || sx > VIEW.width + n.r || sy < -n.r || sy > VIEW.height + n.r) continue;
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, n.r);
    g.addColorStop(0, n.color + Math.round(n.alpha * 255).toString(16).padStart(2, '0'));
    g.addColorStop(1, n.color + '00');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, sy, n.r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const s of world.stars) {
    const depth = [0.25, 0.5, 0.85][s.layer];
    const sx = s.x * depth - cam.x * depth;
    const sy = s.y * depth - cam.y * depth;
    const wx = ((sx % VIEW.width) + VIEW.width) % VIEW.width;
    const wy = ((sy % VIEW.height) + VIEW.height) % VIEW.height;
    const tw = 0.55 + 0.45 * Math.sin(t * 1.4 + s.twinkle);
    ctx.globalAlpha = tw * (0.5 + s.layer * 0.22);
    ctx.fillStyle = s.layer === 2 ? '#cfe4ff' : '#ffffff';
    ctx.fillRect(wx, wy, s.size, s.size);
  }
  ctx.globalAlpha = 1;
}

function drawStar(ctx, cam, world, t) {
  const sx = world.star.x - cam.x;
  const sy = world.star.y - cam.y;
  const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, 260);
  glow.addColorStop(0, 'rgba(255, 214, 140, 0.55)');
  glow.addColorStop(0.4, 'rgba(255, 160, 60, 0.18)');
  glow.addColorStop(1, 'rgba(255, 160, 60, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sx, sy, 260, 0, Math.PI * 2);
  ctx.fill();
  const body = ctx.createRadialGradient(sx - 24, sy - 24, 8, sx, sy, world.star.radius);
  body.addColorStop(0, '#fff3c4');
  body.addColorStop(0.55, '#ffb347');
  body.addColorStop(1, '#e06a1e');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(sx, sy, world.star.radius, 0, Math.PI * 2);
  ctx.fill();
  // Flare ring — drawn exactly where the hull-burning zone actually ends.
  const flarePulse = 0.35 + 0.2 * Math.sin(t * 2.4);
  ctx.strokeStyle = `rgba(255, 93, 93, ${flarePulse})`;
  ctx.setLineDash([6, 10]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(sx, sy, world.star.radius + FLARE_RADIUS, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ffb347';
  ctx.font = `bold 12px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('KESTREL PRIME — flare zone', sx, sy + world.star.radius + FLARE_RADIUS + 22);
  ctx.textAlign = 'left';
}

function drawPlanet(ctx, cam, p, t, isTarget) {
  const sx = p.x - cam.x;
  const sy = p.y - cam.y;
  if (sx < -160 || sx > VIEW.width + 160 || sy < -160 || sy > VIEW.height + 160) return;

  if (isTarget) {
    ctx.strokeStyle = p.scanned ? 'rgba(63,210,192,0.25)' : `rgba(245,185,66,${0.55 + 0.35 * Math.sin(t * 4)})`;
    ctx.setLineDash([8, 8]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, sy, p.radius + SCAN_RADIUS, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // Tick marks around the scan ring, so the ring reads as a gauge.
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const r0 = p.radius + SCAN_RADIUS - 4;
      const r1 = p.radius + SCAN_RADIUS + 4;
      ctx.strokeStyle = 'rgba(245,185,66,0.55)';
      ctx.lineWidth = i % 6 === 0 ? 2.5 : 1;
      ctx.beginPath();
      ctx.moveTo(sx + Math.cos(a) * r0, sy + Math.sin(a) * r0);
      ctx.lineTo(sx + Math.cos(a) * r1, sy + Math.sin(a) * r1);
      ctx.stroke();
    }
    if (!p.scanned && p.scanProgress > 0) {
      ctx.strokeStyle = PALETTE.amber;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(sx, sy, p.radius + SCAN_RADIUS - 12, -Math.PI / 2, -Math.PI / 2 + p.scanProgress * Math.PI * 2);
      ctx.stroke();
      // Scan percentage — above the ring, or below it when the HUD is in the way.
      const pctY = sy - p.radius - SCAN_RADIUS - 12;
      const pctText = `${Math.floor(p.scanProgress * 100)}% — HOLD E`;
      ctx.fillStyle = PALETTE.amber;
      ctx.font = `bold 15px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(pctText, sx, pctY < 104 ? sy + p.radius + SCAN_RADIUS + 30 : pctY);
      ctx.textAlign = 'left';
    }
  }

  // Soft halo so each world reads at a glance, even at thumbnail size.
  const halo = ctx.createRadialGradient(sx, sy, p.radius * 0.8, sx, sy, p.radius * 1.7);
  halo.addColorStop(0, p.atmo + '33');
  halo.addColorStop(1, p.atmo + '00');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(sx, sy, p.radius * 1.7, 0, Math.PI * 2);
  ctx.fill();

  if (p.id === 'durn') {
    ctx.strokeStyle = 'rgba(205,184,255,0.55)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(sx, sy, p.radius + 26, (p.radius + 26) * 0.28, -0.35, 0, Math.PI * 2);
    ctx.stroke();
  }

  const g = ctx.createRadialGradient(sx - p.radius * 0.35, sy - p.radius * 0.4, p.radius * 0.1, sx, sy, p.radius);
  g.addColorStop(0, p.color);
  g.addColorStop(1, p.dark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(sx, sy, p.radius, 0, Math.PI * 2);
  ctx.fill();
  // Gas-giant cloud bands, clipped to the disc.
  if (p.id === 'solenne') {
    ctx.save();
    ctx.beginPath();
    ctx.arc(sx, sy, p.radius, 0, Math.PI * 2);
    ctx.clip();
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,233,176,0.28)' : 'rgba(122,90,38,0.30)';
      ctx.fillRect(sx - p.radius, sy - p.radius + i * (p.radius * 0.42), p.radius * 2, p.radius * 0.22);
    }
    ctx.restore();
  }
  // Crescent highlight — top-left light, so the disc is never flat.
  ctx.save();
  ctx.beginPath();
  ctx.arc(sx, sy, p.radius, 0, Math.PI * 2);
  ctx.clip();
  const sheen = ctx.createLinearGradient(sx - p.radius, sy - p.radius, sx + p.radius, sy + p.radius);
  sheen.addColorStop(0, 'rgba(255,255,255,0.22)');
  sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = sheen;
  ctx.fillRect(sx - p.radius, sy - p.radius, p.radius * 2, p.radius * 2);
  ctx.restore();
  // Surface spots.
  for (const s of p.spots) {
    const ox = Math.cos(s.a) * p.radius * s.d;
    const oy = Math.sin(s.a) * p.radius * s.d;
    ctx.fillStyle = s.light ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.arc(sx + ox, sy + oy, p.radius * s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Atmosphere rim.
  ctx.strokeStyle = p.atmo;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(sx, sy, p.radius + 1.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Label — skipped where the HUD or the log panel would cut it in half.
  const labelY = sy + p.radius + 20;
  const underHud = labelY < 100;
  const underLog = sx > 940 && labelY < 420;
  if (!underHud && !underLog) {
    ctx.fillStyle = p.scanned ? PALETTE.teal : PALETTE.cream;
    ctx.font = `bold 13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(`${p.scanned ? '✓ ' : ''}${p.name}`, sx, labelY);
    ctx.fillStyle = PALETTE.dim;
    ctx.font = `11px ${FONT}`;
    ctx.fillText(p.kind, sx, labelY + 16);
    ctx.textAlign = 'left';
  }
}

function drawAnomaly(ctx, cam, a, t, isTarget) {
  const sx = a.x - cam.x;
  const sy = a.y - cam.y;
  if (sx < -120 || sx > VIEW.width + 120 || sy < -120 || sy > VIEW.height + 120) return;
  const pulse = 1 + 0.18 * Math.sin(t * 3 + a.pulse);
  ctx.strokeStyle = a.scanned ? 'rgba(63,210,192,0.4)' : `rgba(255,120,200,${0.6 + 0.3 * Math.sin(t * 3)})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(sx, sy, 26 * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(sx, sy, 10 * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = a.scanned ? PALETTE.teal : '#ff78c8';
  ctx.font = `bold 11px ${FONT}`;
  ctx.textAlign = 'center';
  if (!(sy + 44 < 100) && !(sx > 940 && sy + 44 < 420)) {
    ctx.fillText(a.scanned ? '✓ LOGGED' : a.name, sx, sy + 44);
  }
  if (isTarget && !a.scanned && a.scanProgress > 0) {
    ctx.strokeStyle = PALETTE.amber;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(sx, sy, 40, -Math.PI / 2, -Math.PI / 2 + a.scanProgress * Math.PI * 2);
    ctx.stroke();
  }
  ctx.textAlign = 'left';
}

function drawStation(ctx, cam, world, t) {
  const s = world.station;
  const sx = s.x - cam.x;
  const sy = s.y - cam.y;
  ctx.strokeStyle = 'rgba(143,163,200,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(sx, sy, s.radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#c8d6f2';
  ctx.beginPath();
  ctx.arc(sx, sy, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c8d6f2';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const a = t * 0.4 + (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.moveTo(sx + Math.cos(a) * 12, sy + Math.sin(a) * 12);
    ctx.lineTo(sx + Math.cos(a) * s.radius, sy + Math.sin(a) * s.radius);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 12px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('RELAY ANCHORAGE', sx, sy + s.radius + 20);
  ctx.fillStyle = PALETTE.dim;
  ctx.font = `11px ${FONT}`;
  ctx.fillText('dock to refuel + repair', sx, sy + s.radius + 36);
  ctx.textAlign = 'left';
}

function drawAsteroids(ctx, cam, world, t) {
  ctx.fillStyle = '#8d97ad';
  for (const r of world.asteroids) {
    const sx = r.x - cam.x;
    const sy = r.y - cam.y;
    if (sx < -40 || sx > VIEW.width + 40 || sy < -40 || sy > VIEW.height + 40) continue;
    ctx.globalAlpha = r.shade + 0.25;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(r.angle + t * r.spin * 0.2);
    ctx.beginPath();
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const rr = r.r * (0.75 + ((i * 37) % 10) / 28);
      if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function drawShip(ctx, cam, ship, t) {
  const sx = ship.x - cam.x;
  const sy = ship.y - cam.y;
  // Thrust particles — hot sparks that drift back and fade.
  for (const pt of ship.particles ?? []) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.ttl);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x - cam.x, pt.y - cam.y, pt.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Trail.
  for (let i = 0; i < ship.trail.length; i++) {
    const p = ship.trail[i];
    const a = (i / ship.trail.length) * 0.28;
    ctx.fillStyle = `rgba(63,210,192,${a})`;
    ctx.beginPath();
    ctx.arc(p.x - cam.x, p.y - cam.y, 2 + (i / ship.trail.length) * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(ship.angle);
  if (ship.invulnerable > 0 && Math.floor(t * 12) % 2 === 0) ctx.globalAlpha = 0.35;
  // Engine flame.
  if (ship.thrusting) {
    const flame = 16 + Math.sin(t * 30) * 6;
    const g = ctx.createLinearGradient(-14, 0, -14 - flame, 0);
    g.addColorStop(0, 'rgba(255,200,90,0.95)');
    g.addColorStop(1, 'rgba(255,90,40,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-12, -6);
    ctx.lineTo(-14 - flame, 0);
    ctx.lineTo(-12, 6);
    ctx.closePath();
    ctx.fill();
  }
  // Hull: a sleek survey dart.
  ctx.fillStyle = '#e8eef7';
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.lineTo(-12, -11);
  ctx.lineTo(-7, -4);
  ctx.lineTo(-7, 4);
  ctx.lineTo(-12, 11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.teal;
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(2, -5);
  ctx.lineTo(2, 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#22304a';
  ctx.beginPath();
  ctx.arc(8, 0, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;
  // The name tag is skipped near the top, where the HUD would cut it in half.
  if (sy > 100) {
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `bold 11px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('SS WAYFINDER', sx, sy + 34);
    ctx.textAlign = 'left';
  }
}

function drawWaypoint(ctx, cam, ship, target) {
  if (!target) return;
  const dx = target.x - ship.x;
  const dy = target.y - ship.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 320) return;
  const angle = Math.atan2(dy, dx);
  const cx = VIEW.width / 2 + Math.cos(angle) * 150;
  const cy = VIEW.height / 2 + Math.sin(angle) * 110;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = PALETTE.amber;
  ctx.beginPath();
  ctx.moveTo(14, 0);
  ctx.lineTo(-8, -9);
  ctx.lineTo(-4, 0);
  ctx.lineTo(-8, 9);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 12px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`${target.name}  ${Math.round(dist)}u`, cx, cy + 30);
  ctx.textAlign = 'left';
}

function drawPops(ctx, state) {
  for (const pop of state.pops ?? []) {
    const a = Math.max(0, Math.min(1, pop.life));
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = pop.color;
    ctx.font = `bold ${pop.big ? 22 : 15}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(pop.text, pop.x, pop.y);
    ctx.restore();
  }
  ctx.textAlign = 'left';
}

function drawHud(ctx, state, t) {
  const { ship, resources } = state;
  panel(ctx, 12, 10, 300, 78);
  bar(ctx, 24, 22, 276, 20, ship.fuel / FUEL_MAX, PALETTE.amber, 'FUEL', `${Math.ceil(ship.fuel)}`);
  bar(ctx, 24, 52, 276, 20, ship.hull / HULL_MAX, PALETTE.teal, 'HULL', `${Math.ceil(ship.hull)}`);
  // Low-fuel warning, flashing so it cannot be missed.
  if (ship.fuel < 25 && Math.floor(t * 3) % 2 === 0) {
    ctx.fillStyle = PALETTE.danger;
    ctx.font = `bold 12px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText('LOW FUEL — DOCK!', 300, 96);
    ctx.textAlign = 'left';
  }

  // Resources.
  panel(ctx, 324, 10, 380, 78);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillText('CARGO', 338, 30);
  const items = [
    ['HE-3', resources.he3, '#f5b942'],
    ['CRYSTAL', resources.crystal, '#cdb8ff'],
    ['DATA', resources.data, '#3fd2c0'],
    ['CREDITS', resources.credits, '#f2ead8'],
  ];
  items.forEach(([label, value, color], i) => {
    const x = 338 + (i % 2) * 185;
    const y = 46 + Math.floor(i / 2) * 22;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x + 5, y - 4, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `bold 14px ${FONT}`;
    ctx.fillText(`${label}  ${value}`, x + 15, y);
  });

  // Timer + discoveries — the clock pulses red under 30 seconds.
  panel(ctx, 716, 10, 180, 78);
  const mins = Math.floor(state.timeLeft / 60);
  const secs = Math.floor(state.timeLeft % 60);
  const lowTime = state.timeLeft < 30;
  const pulse = lowTime ? 1 + 0.06 * Math.sin(t * 6) : 1;
  ctx.save();
  ctx.translate(806, 40);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = lowTime ? PALETTE.danger : PALETTE.cream;
  ctx.font = `bold 26px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`${mins}:${String(secs).padStart(2, '0')}`, 0, 0);
  ctx.restore();
  ctx.fillStyle = PALETTE.dim;
  ctx.font = `12px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`DISCOVERIES ${state.discoveries}/${totalScannables(state.world)}`, 806, 66);
  ctx.textAlign = 'left';

  // Objective line.
  const haven = state.world.planets.find((p) => p.id === 'haven');
  const need = Math.max(0, CHART_TARGET - scannedCount(state.world));
  panel(ctx, 908, 10, 360, 78);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillText('OBJECTIVE', 922, 30);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `13px ${FONT}`;
  const objective = haven.scanned
    ? 'HAVEN charted — expedition complete!'
    : need > 0
      ? `Chart ${need} more world${need === 1 ? '' : 's'}, then reach HAVEN`
      : 'HAVEN is ready — fly in and scan it!';
  ctx.fillText(objective, 922, 52);
  ctx.fillStyle = PALETTE.dim;
  ctx.font = `11px ${FONT}`;
  ctx.fillText('WASD thrust · E scan · Shift brake · P pause · M mute', 922, 70);
}

function drawLog(ctx, state) {
  const x = 948;
  const y = 100;
  const w = 320;
  const h = 300;
  panel(ctx, x, y, w, h);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillText('DISCOVERY LOG', x + 14, y + 24);
  ctx.fillStyle = PALETTE.dim;
  ctx.font = `11px ${FONT}`;
  ctx.fillText('what the survey found', x + 14, y + 42);
  ctx.strokeStyle = 'rgba(120,180,255,0.25)';
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 52);
  ctx.lineTo(x + w - 14, y + 52);
  ctx.stroke();

  if (state.log.length === 0) {
    ctx.fillStyle = PALETTE.dim;
    ctx.font = `12px ${FONT}`;
    ctx.fillText('No discoveries yet.', x + 14, y + 76);
    ctx.fillText('Fly into a planet’s amber', x + 14, y + 94);
    ctx.fillText('ring and hold E to scan.', x + 14, y + 112);
  }
  state.log.slice(0, 7).forEach((entry, i) => {
    const ly = y + 74 + i * 30;
    ctx.fillStyle = entry.kind === 'discovery' ? PALETTE.teal : entry.kind === 'danger' ? PALETTE.danger : PALETTE.dim;
    ctx.beginPath();
    ctx.arc(x + 19, ly - 4, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `13px ${FONT}`;
    const text = entry.text.length > 48 ? entry.text.slice(0, 47) + '…' : entry.text;
    ctx.fillText(text, x + 30, ly);
  });

  // Scan progress readout.
  if (state.scanTarget && !state.scanTarget.scanned) {
    const t = state.scanTarget;
    panel(ctx, x, y + h + 12, w, 64);
    ctx.fillStyle = PALETTE.amber;
    ctx.font = `bold 13px ${FONT}`;
    ctx.fillText(`SCANNING ${t.name}…`, x + 14, y + h + 36);
    bar(ctx, x + 14, y + h + 44, w - 28, 8, t.scanProgress, PALETTE.amber, '', '');
  }
}

function drawMinimap(ctx, state) {
  const x = 12;
  const y = 556;
  const w = 200;
  const h = 152;
  panel(ctx, x, y, w, h);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 11px ${FONT}`;
  ctx.fillText('KESTREL SECTOR', x + 10, y + 18);
  const sx = (wx) => x + 10 + (wx / WORLD.width) * (w - 20);
  const sy = (wy) => y + 26 + (wy / WORLD.height) * (h - 38);
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath();
  ctx.arc(sx(STAR.x), sy(STAR.y), 5, 0, Math.PI * 2);
  ctx.fill();
  for (const p of state.world.planets) {
    ctx.fillStyle = p.scanned ? PALETTE.teal : p.color;
    ctx.beginPath();
    ctx.arc(sx(p.x), sy(p.y), p.id === 'haven' ? 6 : 4, 0, Math.PI * 2);
    ctx.fill();
    if (p.id === 'haven' && !p.scanned) {
      ctx.strokeStyle = PALETTE.amber;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(sx(p.x), sy(p.y), 9, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#c8d6f2';
  ctx.fillRect(sx(STATION.x) - 3, sy(STATION.y) - 3, 6, 6);
  // Ship.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(sx(state.ship.x), sy(state.ship.y), 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.beginPath();
  ctx.arc(sx(state.ship.x), sy(state.ship.y), 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.dim;
  ctx.font = `10px ${FONT}`;
  ctx.fillText('● ship   ◆ station   ★ Haven', x + 10, y + h - 12);
}

function drawToast(ctx, state) {
  if (!state.toast) return;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, state.toast.life));
  panel(ctx, 340, 640, 600, 44);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 15px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(state.toast.text, 640, 668);
  ctx.textAlign = 'left';
  ctx.restore();
}

export function drawTitle(ctx, state, t) {
  drawBackground(ctx, { x: 0, y: 0 }, state.world, t);
  // Decorative worlds framing the title.
  const deco = [
    { x: 1120, y: 120, r: 74, c1: '#58b368', c2: '#1f5c2e', atmo: '#b8ffcf' },
    { x: 128, y: 600, r: 52, c1: '#d98a4a', c2: '#8a4f22', atmo: '#ffcf8a' },
  ];
  for (const d of deco) {
    const g = ctx.createRadialGradient(d.x - d.r * 0.35, d.y - d.r * 0.4, d.r * 0.1, d.x, d.y, d.r);
    g.addColorStop(0, d.c1);
    g.addColorStop(1, d.c2);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = d.atmo;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r + 1.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = 'rgba(4, 8, 20, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // A little survey ship on an orbit ring — the game in one picture.
  ctx.save();
  ctx.strokeStyle = 'rgba(63,210,192,0.5)';
  ctx.setLineDash([4, 8]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(640, 640, 420, 44, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  const shipX = 640 + Math.cos(t * 0.5) * 420;
  const shipY = 640 + Math.sin(t * 0.5) * 44;
  ctx.translate(shipX, shipY);
  ctx.rotate(Math.atan2(Math.cos(t * 0.5) * 44, -Math.sin(t * 0.5) * 420));
  ctx.fillStyle = '#ffcf5e';
  ctx.beginPath();
  ctx.moveTo(-14, -4);
  ctx.lineTo(-24 - 6 * Math.sin(t * 30), 0);
  ctx.lineTo(-14, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8eef7';
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(-10, -9);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-10, 9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.teal;
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(2, -4);
  ctx.lineTo(2, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.save();
  ctx.shadowColor = 'rgba(245,185,66,0.55)';
  ctx.shadowBlur = 26;
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillText('M A K E . F U N   ·   S P A C E   E X P L O R A T I O N', 640, 96);
  ctx.restore();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 64px ${FONT}`;
  ctx.fillText('STARLIGHT SURVEY', 640, 168);
  ctx.fillStyle = PALETTE.teal;
  ctx.font = `22px ${FONT}`;
  ctx.fillText('Chart the Kestrel Sector — find Haven before the clock runs out', 640, 208);

  panel(ctx, 340, 250, 600, 250);
  const steps = [
    ['1', 'FLY', 'WASD / arrows thrust · Shift brakes · drift is real'],
    ['2', 'SCAN', 'Enter a planet’s amber ring, hold E — the ring fills'],
    ['3', 'SURVIVE', 'Mind fuel, asteroids and Kestrel Prime’s flare zone'],
    ['4', 'CHART', `Scan ${CHART_TARGET} worlds, then scan HAVEN to finish`],
  ];
  steps.forEach(([n, head, body], i) => {
    const y = 284 + i * 52;
    ctx.fillStyle = PALETTE.amber;
    ctx.beginPath();
    ctx.arc(372, y - 4, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0a1230';
    ctx.font = `bold 15px ${FONT}`;
    ctx.fillText(n, 372, y);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `bold 16px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(head, 398, y);
    ctx.fillStyle = PALETTE.dim;
    ctx.font = `14px ${FONT}`;
    ctx.fillText(body, 496, y);
    ctx.textAlign = 'center';
  });

  // Pulsing start prompt.
  const pulse = 0.65 + 0.35 * Math.sin(t * 3);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillText('PRESS SPACE OR CLICK TO LAUNCH', 640, 548);
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.dim;
  ctx.font = `13px ${FONT}`;
  ctx.fillText('180 seconds · 7 worlds · 3 stray signals · 1 garden world worth reaching', 640, 580);
  ctx.textAlign = 'left';
}

export function drawEnd(ctx, state, t) {
  ctx.fillStyle = 'rgba(5, 9, 20, 0.97)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 290, 110, 700, 500);
  ctx.textAlign = 'center';
  ctx.fillStyle = state.won ? PALETTE.teal : PALETTE.amber;
  ctx.font = `bold 44px ${FONT}`;
  ctx.fillText(state.won ? 'SECTOR CHARTED!' : 'EXPEDITION OVER', 640, 180);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `20px ${FONT}`;
  ctx.fillText(state.endReason, 640, 216);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillText(`RANK: ${state.rank}`, 640, 268);

  const rows = [
    ['Discoveries', `${state.discoveries} × 400`, state.discoveries * 400],
    ['Resources gathered', `${state.resources.he3 + state.resources.crystal + state.resources.data} units`, (state.resources.he3 * 2) + (state.resources.crystal * 3) + (state.resources.data * 5)],
    ['Hull + fuel left', `${Math.ceil(state.ship.hull)} + ${Math.ceil(state.ship.fuel)}`, Math.ceil(state.ship.hull) * 2 + Math.ceil(state.ship.fuel)],
    ['Time bonus', state.won ? `${Math.ceil(state.timeLeft)}s left` : '—', state.won ? Math.ceil(state.timeLeft) * 5 : 0],
  ];
  let y = 310;
  ctx.textAlign = 'left';
  for (const [label, detail, value] of rows) {
    ctx.fillStyle = PALETTE.dim;
    ctx.font = `15px ${FONT}`;
    ctx.fillText(label, 350, y);
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText(detail, 620, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.amber;
    ctx.font = `bold 16px ${FONT}`;
    ctx.fillText(`+${value}`, 930, y);
    ctx.textAlign = 'left';
    y += 34;
  }
  ctx.strokeStyle = 'rgba(120,180,255,0.35)';
  ctx.beginPath();
  ctx.moveTo(350, y + 2);
  ctx.lineTo(930, y + 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillText('FINAL SCORE', 350, y + 36);
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillText(`${state.score}`, 930, y + 38);
  ctx.textAlign = 'center';
  const pulse = 0.65 + 0.35 * Math.sin(t * 3);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 18px ${FONT}`;
  ctx.fillText('PRESS R TO FLY AGAIN', 640, 560);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

export function render(ctx, state, t) {
  const ship = state.ship;
  const cam = {
    x: Math.max(0, Math.min(WORLD.width - VIEW.width, ship.x - VIEW.width / 2)),
    y: Math.max(0, Math.min(WORLD.height - VIEW.height, ship.y - VIEW.height / 2)),
  };
  drawBackground(ctx, cam, state.world, t);
  drawStar(ctx, cam, state.world, t);
  drawAsteroids(ctx, cam, state.world, t);
  drawStation(ctx, cam, state.world, t);
  const target = state.scanTarget;
  for (const p of state.world.planets) drawPlanet(ctx, cam, p, t, target === p);
  for (const a of state.world.anomalies) drawAnomaly(ctx, cam, a, t, target === a);
  drawShip(ctx, cam, ship, t);
  drawPops(ctx, { pops: state.pops.map((p) => ({ ...p, x: p.x - cam.x, y: p.y - cam.y })) });
  // Waypoint to the next unscanned world.
  const haven = state.world.planets.find((p) => p.id === 'haven');
  const next = scannedCount(state.world) >= CHART_TARGET ? haven : (state.world.planets.find((p) => !p.scanned) ?? haven);
  drawWaypoint(ctx, cam, ship, next);
  drawHud(ctx, state, t);
  drawLog(ctx, state);
  drawMinimap(ctx, state);
  drawToast(ctx, state);
  if (state.paused) {
    ctx.fillStyle = 'rgba(4, 8, 20, 0.6)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `bold 40px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', 640, 350);
    ctx.font = `16px ${FONT}`;
    ctx.fillText('Press P to resume', 640, 386);
    ctx.textAlign = 'left';
  }
}
