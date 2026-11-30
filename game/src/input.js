// Emberfall Vale — keyboard and mouse input.
// One clear job: read keys and clicks and hand the game a clean state.
export function createInput(canvas, handlers) {
  const input = {
    up: false, down: false, left: false, right: false,
    mouseX: 0, mouseY: 0, mouseDown: false,
  };
  const keyMap = {
    KeyW: 'up', ArrowUp: 'up',
    KeyS: 'down', ArrowDown: 'down',
    KeyA: 'left', ArrowLeft: 'left',
    KeyD: 'right', ArrowRight: 'right',
  };
  window.addEventListener('keydown', (event) => {
    const direction = keyMap[event.code];
    if (direction) {
      input[direction] = true;
      event.preventDefault();
    }
    if (handlers.onKey) handlers.onKey(event.code, event);
  });
  window.addEventListener('keyup', (event) => {
    const direction = keyMap[event.code];
    if (direction) input[direction] = false;
  });
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = event.clientX - rect.left;
    input.mouseY = event.clientY - rect.top;
  });
  canvas.addEventListener('mousedown', (event) => {
    input.mouseDown = true;
    const rect = canvas.getBoundingClientRect();
    if (handlers.onClick) handlers.onClick(event.clientX - rect.left, event.clientY - rect.top);
  });
  window.addEventListener('mouseup', () => { input.mouseDown = false; });
  return input;
}
