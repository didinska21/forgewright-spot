// input.js — mouse and keyboard, one lens. Arrows/WASD move the brass
// crosshair, Enter marks a slip, and every button has a key.

export function attachInput(canvas, game) {
  const toView = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (1280 / r.width), y: (e.clientY - r.top) * (720 / r.height) };
  };
  canvas.addEventListener('pointermove', (e) => game.onMove(toView(e)));
  canvas.addEventListener('pointerdown', (e) => { game.onMove(toView(e)); game.onPress(toView(e)); });
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    game.onKey(k, e.repeat);
  });
  window.addEventListener('keyup', (e) => game.onKeyUp(e.key.toLowerCase()));
}
