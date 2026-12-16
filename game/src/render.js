// Canvas rendering of named parts. Variants are computed from the same
// part list, so markers, hints and scoring always agree.

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

function drawPart(ctx, p, t) {
  const { x, y } = p;
  const s = p.s || p.r || 20;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = p.color; ctx.strokeStyle = p.color;
  switch (p.kind) {
    case "moon": circle(ctx, 0, 0, p.r, p.color); break;
    case "star": {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rr = i % 2 ? p.r * 0.45 : p.r;
        ctx[i ? "lineTo" : "moveTo"](Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath(); ctx.fill(); break;
    }
    case "stall": {
      ctx.fillRect(-p.w / 2, -p.h / 2 + 40, p.w, p.h - 40);
      ctx.fillStyle = p.roof;
      ctx.beginPath();
      ctx.moveTo(-p.w / 2 - 14, -p.h / 2 + 44); ctx.lineTo(0, -p.h / 2 - 6);
      ctx.lineTo(p.w / 2 + 14, -p.h / 2 + 44); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,.25)";
      ctx.fillRect(-p.w / 2 + 16, -p.h / 2 + 70, p.w - 32, 46);
      break;
    }
    case "lantern": {
      ctx.strokeStyle = "#222"; ctx.beginPath(); ctx.moveTo(0, -p.r - 16); ctx.lineTo(0, -p.r - 2); ctx.stroke();
      circle(ctx, 0, 0, p.r, p.color);
      ctx.fillStyle = "rgba(255,255,255,.35)"; circle(ctx, -p.r * .3, -p.r * .3, p.r * .32, "rgba(255,255,255,.35)");
      break;
    }
    case "cat": case "dog": case "camel": case "person": case "bird": case "fish": {
      ctx.fillRect(-s, -s * .4, s * 2, s * .8);
      ctx.beginPath(); ctx.arc(s * .8, -s * .5, s * .55, 0, Math.PI * 2); ctx.fill();
      if (p.kind === "cat") { ctx.beginPath(); ctx.moveTo(s * .4, -s * .9); ctx.lineTo(s * .8, -s * 1.2); ctx.lineTo(s * 1.05, -s * .8); ctx.fill(); }
      if (p.kind === "fish") { ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(-s * 1.5, -s * .5); ctx.lineTo(-s * 1.5, s * .5); ctx.closePath(); ctx.fill(); }
      break;
    }
    case "sign": case "banner": {
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.fillStyle = "rgba(0,0,0,.3)";
      for (let i = -2; i <= 2; i++) ctx.fillRect(i * p.w / 6 - 6, -p.h / 4, 12, p.h / 2);
      break;
    }
    case "crates": {
      for (let i = 0; i < 3; i++) ctx.fillRect(-s + (i % 2) * s * 1.05, -s + Math.floor(i / 2) * s * 1.05, s * .95, s * .95);
      break;
    }
    case "kettle": circle(ctx, 0, 0, s * .8, p.color); ctx.fillRect(-s * .3, -s * 1.3, s * .6, s * .5); break;
    case "pots": circle(ctx, -s, 0, s * .7, p.color); circle(ctx, s, 0, s * .6, p.color); break;
    case "vases": circle(ctx, -s, 0, s * .8, p.color); circle(ctx, s * .8, -s * .4, s * .6, p.color); break;
    case "flag": ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 1.4, -s * .5); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill(); ctx.fillRect(-2, -s, 4, s * 1.6); break;
    case "balloon": circle(ctx, 0, 0, p.r, p.color); ctx.beginPath(); ctx.moveTo(0, p.r); ctx.quadraticCurveTo(8, p.r + 22, 0, p.r + 38); ctx.stroke(); break;
    case "arch": ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fillRect(-p.w / 4, -p.h / 2 + 70, p.w / 2, p.h - 70); break;
    case "rug": ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.strokeStyle = "#f4ead2"; ctx.strokeRect(-p.w / 2 + 10, -p.h / 2 + 8, p.w - 20, p.h - 16); break;
    case "spice": circle(ctx, 0, 0, p.r, p.color); ctx.fillStyle = "rgba(255,255,255,.4)"; ctx.beginPath(); ctx.arc(-p.r * .3, -p.r * .3, p.r * .25, 0, Math.PI * 2); ctx.fill(); break;
    case "drum": ctx.fillRect(-s, -s * .7, s * 2, s * 1.4); break;
    case "plant": circle(ctx, 0, -s * .4, s * .9, p.color); ctx.fillRect(-s * .5, s * .4, s, s * .8); break;
    case "lighthouse": {
      ctx.fillRect(-p.w / 2, -p.h / 2 + 40, p.w, p.h - 40);
      ctx.fillStyle = "#c94f38"; ctx.fillRect(-p.w / 2, -p.h / 2 + 90, p.w, 34); ctx.fillRect(-p.w / 2, -p.h / 2 + 150, p.w, 34);
      ctx.fillStyle = "#f4d35e"; ctx.fillRect(-p.w / 3, -p.h / 2, p.w * .66, 44);
      break;
    }
    case "beam": ctx.globalAlpha = .22; ctx.beginPath(); ctx.moveTo(-p.w / 2, 0); ctx.lineTo(p.w / 2, -p.h / 2); ctx.lineTo(p.w / 2, p.h / 2); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; break;
    case "boat": {
      ctx.beginPath(); ctx.moveTo(-p.w / 2, 0); ctx.lineTo(p.w / 2, 0); ctx.lineTo(p.w / 2 - 24, p.h); ctx.lineTo(-p.w / 2 + 24, p.h); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#e8dcc0"; ctx.beginPath(); ctx.moveTo(0, -p.h * 1.8); ctx.lineTo(0, 0); ctx.lineTo(p.w * .32, 0); ctx.closePath(); ctx.fill();
      break;
    }
    case "net": ctx.strokeRect(-s * 1.4, -s * .8, s * 2.8, s * 1.6); break;
    case "buoy": circle(ctx, 0, 0, p.r, p.color); break;
    case "barrel": ctx.fillRect(-s, -s * 1.2, s * 2, s * 2.4); break;
    case "coil": ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, p.r * .55, 0, Math.PI * 2); ctx.stroke(); break;
    case "anchor": ctx.fillRect(-3, -s, 6, s * 2); ctx.fillRect(-s * .8, -s * .4, s * 1.6, 6); break;
    case "waves": ctx.globalAlpha = .7; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.globalAlpha = 1; break;
    default: circle(ctx, 0, 0, s, p.color);
  }
  ctx.restore();
}

export function applyDifference(parts, diff) {
  return parts.map((p) => {
    if (p.id !== diff.part) return p;
    const next = { ...p };
    if (diff.type === "missing") return null;
    if (diff.type === "color") next.color = diff.value;
    if (diff.type === "resize") { next.x = p.x; }
    if (diff.type === "moved") { next.x = p.x + diff.dx; next.y = p.y + diff.dy; }
    return next;
  }).filter(Boolean).concat(
    diffsAdded(parts)
      .filter((a) => a.id === diff.part && diff.type === "added")
      .map((a) => ({ ...a.part }))
  );
}

let addedPool = [];
export function setAddedPool(list) { addedPool = list; }
function diffsAdded() { return addedPool; }

export function resizedPart(part, scale) {
  const n = { ...part };
  if (n.r) n.r *= scale;
  if (n.s) n.s *= scale;
  if (n.w) { n.w *= scale; }
  if (n.h) { n.h *= scale; }
  return n;
}

export function buildVariant(scene, diffs) {
  let parts = scene.parts.slice();
  for (const d of diffs) {
    if (d.type === "added") { parts = parts.concat([{ ...d.part }]); continue; }
    parts = parts.map((p) => {
      if (p.id !== d.part) return p;
      if (d.type === "missing") return null;
      const n = { ...p };
      if (d.type === "color") n.color = d.value;
      if (d.type === "moved") { n.x += d.dx; n.y += d.dy; }
      if (d.type === "resize") return resizedPart(n, d.scale);
      return n;
    }).filter(Boolean);
  }
  return parts;
}

export function renderScene(ctx, scene, parts, t) {
  ctx.fillStyle = scene.sky; ctx.fillRect(0, 0, scene.width, scene.height);
  ctx.fillStyle = scene.ground; ctx.fillRect(0, scene.height * .72, scene.width, scene.height * .28);
  for (const p of parts) drawPart(ctx, p, t);
}

export function zoneOf(part) {
  const r = Math.max(part.r || 0, part.s || 0, (part.w || 0) / 2, (part.h || 0) / 2, 26);
  return { x: part.x, y: part.y, r };
}
