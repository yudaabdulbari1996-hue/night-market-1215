// Pointer + keyboard input mapping canvas clicks to scene coordinates.

export function canvasPoint(canvas, ev) {
  const rect = canvas.getBoundingClientRect();
  const sx = canvas.width / rect.width;
  const sy = canvas.height / rect.height;
  return { x: (ev.clientX - rect.left) * sx, y: (ev.clientY - rect.top) * sy };
}

export function bindInput({ canvases, onGuess, onHintKey, lens }) {
  const disposers = [];
  canvases.forEach((canvas) => {
    const move = (ev) => { const p = canvasPoint(canvas, ev); lens.move(p.x, p.y); };
    const leave = () => lens.hide();
    const down = (ev) => {
      ev.preventDefault();
      const p = canvasPoint(canvas, ev);
      onGuess(p.x, p.y);
    };
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointerdown", down);
    disposers.push(() => {
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointerdown", down);
    });
  });
  const key = (ev) => {
    if (ev.key === "h" || ev.key === "H") onHintKey();
    if (ev.key.startsWith("Arrow")) {
      ev.preventDefault();
      const step = ev.shiftKey ? 40 : 12;
      if (ev.key === "ArrowLeft") lens.nudge(-step, 0);
      if (ev.key === "ArrowRight") lens.nudge(step, 0);
      if (ev.key === "ArrowUp") lens.nudge(0, -step);
      if (ev.key === "ArrowDown") lens.nudge(0, step);
    }
    if (ev.key === "Enter" || ev.key === " ") lens.confirm();
  };
  window.addEventListener("keydown", key);
  disposers.push(() => window.removeEventListener("keydown", key));
  return () => disposers.forEach((d) => d());
}
