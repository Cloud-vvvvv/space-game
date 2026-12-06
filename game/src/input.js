// Keyboard and mouse input. One-shot presses are queued as bit flags and
// taken once by the loop, so a press between two frames is never lost and
// never counted twice. Pointer position is reported in canvas pixels.

export const ACTION_START = 1;
export const ACTION_SCAN = 2;
export const ACTION_PAUSE = 4;
export const ACTION_MUTE = 8;
export const ACTION_RESTART = 16;

export function createInput(canvas) {
  const keys = new Set();
  let actions = 0;
  let mouse = { x: 0, y: 0, down: false, clicked: false };
  let click = null;

  const codeToAction = (code) => {
    if (code === 'Space' || code === 'Enter') return ACTION_START;
    if (code === 'KeyE') return ACTION_SCAN;
    if (code === 'KeyP' || code === 'Escape') return ACTION_PAUSE;
    if (code === 'KeyM') return ACTION_MUTE;
    if (code === 'KeyR') return ACTION_RESTART;
    return 0;
  };

  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    keys.add(event.code);
    const action = codeToAction(event.code);
    if (action && !event.repeat) actions |= action;
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', () => {
    keys.clear();
    actions = 0;
    mouse.down = false;
  });

  const toCanvas = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  canvas.addEventListener('pointermove', (event) => {
    const p = toCanvas(event);
    mouse.x = p.x;
    mouse.y = p.y;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toCanvas(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.down = true;
    mouse.clicked = true;
    click = { x: p.x, y: p.y };
  });
  canvas.addEventListener('pointerup', () => {
    mouse.down = false;
  });

  return {
    thrustX() {
      let x = 0;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
      return x;
    },
    thrustY() {
      let y = 0;
      if (keys.has('KeyW') || keys.has('ArrowUp')) y -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) y += 1;
      return y;
    },
    braking() {
      return keys.has('ShiftLeft') || keys.has('ShiftRight');
    },
    scanning() {
      return keys.has('KeyE') || mouse.down;
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeClick() {
      const taken = click;
      click = null;
      mouse.clicked = false;
      return taken;
    },
    mouse() {
      return mouse;
    },
  };
}
