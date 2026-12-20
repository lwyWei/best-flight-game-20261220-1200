// Keyboard and mouse flight controls.
export function makeInput(canvas, onAction) {
  const input = { pitchUp:false,pitchDown:false,rollLeft:false,rollRight:false,yawLeft:false,yawRight:false,
    throttleUp:false,throttleDown:false,mouseActive:false,mouseX:0.5,mouseY:0.5 };
  const keys = {
    ArrowUp:'pitchUp', KeyW:'pitchUp', ArrowDown:'pitchDown', KeyS:'pitchDown',
    ArrowLeft:'rollLeft', ArrowRight:'rollRight', KeyA:'yawLeft', KeyD:'yawRight',
    ShiftLeft:'throttleUp', ShiftRight:'throttleUp', ControlLeft:'throttleDown', ControlRight:'throttleDown',
  };
  addEventListener('keydown', (e) => {
    if (keys[e.code]) { input[keys[e.code]] = true; e.preventDefault(); }
    if (e.code === 'Space' || e.code === 'Enter') onAction('start');
    if (e.code === 'KeyC') onAction('view');
    if (e.code === 'KeyP') onAction('pause');
    if (e.code === 'KeyM') onAction('mute');
    if (e.code === 'KeyR') onAction('restart');
    if (e.code === 'Digit1') onAction('route:valley');
    if (e.code === 'Digit2') onAction('route:coastal');
    if (e.code === 'Digit3') onAction('route:gusty');
  });
  addEventListener('keyup', (e) => { if (keys[e.code]) input[keys[e.code]] = false; });
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouseX = (e.clientX - r.left) / r.width;
    input.mouseY = (e.clientY - r.top) / r.height;
  });
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    onAction('click', (e.clientX - r.left) / r.width * 1280, (e.clientY - r.top) / r.height * 720);
    input.mouseActive = true;
  });
  addEventListener('pointerup', () => { input.mouseActive = false; });
  return input;
}
