// render.js — canvas drawing of every part kind, scene backgrounds, panel
// frames, found markers and hint pulses. Pure drawing: no game state here
// beyond what the engine hands in each frame.
import { PANEL_W, PANEL_H } from './scenes.js';

function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}
function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
}
function poly(ctx, pts, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.closePath(); ctx.fill();
}
function tri(ctx, x, y, w, h, fill) { poly(ctx, [x, y, x + w, y, x + w / 2, y + h], fill); }

export function drawBackdrop(ctx, scene, t) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, scene.sky[0]); g.addColorStop(1, scene.sky[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  // distant rooftops silhouette
  ctx.fillStyle = 'rgba(10,10,24,0.55)';
  ctx.fillRect(0, 330, PANEL_W, 30);
  ctx.beginPath();
  ctx.moveTo(0, 332); ctx.lineTo(70, 306); ctx.lineTo(140, 332);
  ctx.lineTo(230, 310); ctx.lineTo(320, 332);
  ctx.lineTo(420, 308); ctx.lineTo(510, 332);
  ctx.lineTo(640, 316); ctx.lineTo(640, 360); ctx.lineTo(0, 360);
  ctx.closePath(); ctx.fill();
  // ground
  ctx.fillStyle = scene.ground;
  ctx.fillRect(0, 358, PANEL_W, PANEL_H - 358);
  // bunting string (static sag curve, drawn under flags)
  ctx.strokeStyle = 'rgba(240,220,170,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(20, 44);
  ctx.quadraticCurveTo(320, 96, 620, 44);
  ctx.stroke();
  // gentle firefly drift (animated, same in both panels via t)
  ctx.fillStyle = 'rgba(255,240,150,0.85)';
  for (let i = 0; i < 7; i++) {
    const fx = 60 + ((i * 97 + t * 0.01 * (i % 3 + 1)) % 520);
    const fy = 200 + ((i * 53) % 140) + Math.sin(t / 900 + i) * 8;
    ctx.beginPath(); ctx.arc(fx, fy, 2.2, 0, 7); ctx.fill();
  }
  void t;
}

export function drawPart(ctx, p, t) {
  const s = p.s * (p.scale || 1);
  const flip = p.flip ? -1 : 1;
  ctx.save();
  ctx.translate(p.x, p.y);
  if (flip < 0) ctx.scale(-1, 1);
  switch (p.kind) {
    case 'moon': {
      circle(ctx, 0, 0, s, '#fdf3c7');
      circle(ctx, s * 0.35, -s * 0.1, s * 0.82, 'rgba(27,42,74,0.9)');
      break;
    }
    case 'star': {
      ctx.fillStyle = '#fff6c9';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4, r = i % 2 ? s * 0.45 : s;
        const px = Math.cos(a) * r, py = Math.sin(a) * r;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      break;
    }
    case 'flag': tri(ctx, -s * 0.7, 0, s * 1.4, s * 1.5, p.color); break;
    case 'lantern': {
      const glow = 0.55 + Math.sin(t / 700 + p.x) * 0.12;
      ctx.fillStyle = `rgba(255,190,80,${glow * 0.35})`;
      ctx.beginPath(); ctx.arc(0, s * 0.2, s * 1.5, 0, 7); ctx.fill();
      rect(ctx, -1.5, -s * 1.3, 3, s * 0.9, '#3a2c1c');
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.ellipse(0, s * 0.35, s * 0.72, s * 0.95, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(60,30,10,0.55)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, s * 0.35, s * 0.72, s * 0.95, 0, 0, 7); ctx.stroke();
      rect(ctx, -s * 0.3, -s * 0.75, s * 0.6, 4, '#5b3a1a');
      rect(ctx, -s * 0.3, s * 1.25, s * 0.6, 4, '#5b3a1a');
      rect(ctx, -2, s * 1.3, 4, s * 0.5, '#e74c3c');
      break;
    }
    case 'dot': circle(ctx, 0, 0, s, p.color); break;
    case 'post': rect(ctx, -s / 2, -s * 4, s, s * 8, '#6e4f2a'); break;
    case 'awning': {
      const w = s * 2;
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 ? p.color2 : p.color;
        ctx.fillRect(-w / 2 + (i * w) / 6, -s * 0.35, w / 6, s * 0.7);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(-w / 2, s * 0.28, w, 5);
      break;
    }
    case 'counter': {
      rect(ctx, -s, -8, s * 2, 14, '#8b5a2b');
      rect(ctx, -s, 6, s * 2, s * 1.5, '#6e4520');
      rect(ctx, -s, 6, 6, s * 1.5, '#54341a'); rect(ctx, s - 6, 6, 6, s * 1.5, '#54341a');
      break;
    }
    case 'fruit': {
      circle(ctx, 0, 0, s, p.color);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.arc(-s * 0.3, -s * 0.3, s * 0.3, 0, 7); ctx.fill();
      rect(ctx, -1, -s * 1.5, 2.5, s * 0.6, '#5b3a1a');
      break;
    }
    case 'basket': {
      poly(ctx, [-s, -s * 0.4, s, -s * 0.4, s * 0.7, s * 0.9, -s * 0.7, s * 0.9], '#b07d3c');
      ctx.strokeStyle = '#7a5220'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-s * 0.8, s * 0.1); ctx.lineTo(s * 0.8, s * 0.1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-s * 0.65, s * 0.55); ctx.lineTo(s * 0.65, s * 0.55); ctx.stroke();
      break;
    }
    case 'sign': {
      rect(ctx, -s * 1.7, -s * 0.8, s * 3.4, s * 1.6, p.color || '#7a4a21');
      ctx.strokeStyle = '#f7dc6f'; ctx.lineWidth = 2;
      ctx.strokeRect(-s * 1.7 + 3, -s * 0.8 + 3, s * 3.4 - 6, s * 1.6 - 6);
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.max(11, s * 0.75)}px Georgia, serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(p.text || '', 0, 2);
      break;
    }
    case 'cat': {
      ctx.fillStyle = '#2e2a33';
      ctx.beginPath(); ctx.ellipse(0, s * 0.3, s * 0.95, s * 0.62, 0, 0, 7); ctx.fill();
      circle(ctx, -s * 0.75, -s * 0.25, s * 0.5, '#2e2a33');
      tri(ctx, -s * 1.1, -s * 0.55, s * 0.4, s * 0.5, '#2e2a33');
      tri(ctx, -s * 0.55, -s * 0.62, s * 0.4, s * 0.5, '#2e2a33');
      ctx.fillStyle = '#f7dc6f';
      circle(ctx, -s * 0.9, -s * 0.28, s * 0.09, '#f7dc6f');
      circle(ctx, -s * 0.58, -s * 0.28, s * 0.09, '#f7dc6f');
      ctx.strokeStyle = '#2e2a33'; ctx.lineWidth = s * 0.22; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(s * 0.85, s * 0.5);
      ctx.quadraticCurveTo(s * 1.45, s * 0.2, s * 1.35, -s * 0.5); ctx.stroke();
      break;
    }
    case 'crate': {
      rect(ctx, -s, -s * 0.8, s * 2, s * 1.6, '#a9713a');
      ctx.strokeStyle = '#6e4520'; ctx.lineWidth = 2.5;
      ctx.strokeRect(-s, -s * 0.8, s * 2, s * 1.6);
      ctx.beginPath(); ctx.moveTo(-s, -s * 0.8); ctx.lineTo(s, s * 0.8);
      ctx.moveTo(s, -s * 0.8); ctx.lineTo(-s, s * 0.8); ctx.stroke();
      break;
    }
    case 'barrel': {
      ctx.fillStyle = '#8b5a2b';
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.8, s, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#4a2f14'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-s * 0.8, -s * 0.4); ctx.lineTo(s * 0.8, -s * 0.4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-s * 0.8, s * 0.4); ctx.lineTo(s * 0.8, s * 0.4); ctx.stroke();
      break;
    }
    case 'sack': {
      ctx.fillStyle = '#c9a86a';
      ctx.beginPath(); ctx.ellipse(0, s * 0.25, s * 0.85, s * 0.75, 0, 0, 7); ctx.fill();
      rect(ctx, -s * 0.3, -s * 0.75, s * 0.6, s * 0.4, '#a9834f');
      break;
    }
    case 'wheel': {
      ctx.strokeStyle = '#5b3a1a'; ctx.lineWidth = s * 0.25;
      ctx.beginPath(); ctx.arc(0, 0, s * 0.8, 0, 7); ctx.stroke();
      ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * s * 0.78, Math.sin(a) * s * 0.78); ctx.stroke();
      }
      circle(ctx, 0, 0, s * 0.22, '#3c2812');
      break;
    }
    case 'bucket': {
      poly(ctx, [-s * 0.8, -s * 0.6, s * 0.8, -s * 0.6, s * 0.55, s * 0.8, -s * 0.55, s * 0.8], '#7f8c8d');
      ctx.strokeStyle = '#555'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, -s * 0.55, s * 0.8, Math.PI, 0); ctx.stroke();
      break;
    }
    case 'potted': {
      poly(ctx, [-s * 0.7, -s * 0.2, s * 0.7, -s * 0.2, s * 0.5, s * 0.9, -s * 0.5, s * 0.9], '#b3542e');
      ctx.fillStyle = '#27ae60';
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.ellipse(i * s * 0.4, -s * 0.65, s * 0.32, s * 0.55, i * 0.4, 0, 7); ctx.fill();
      }
      circle(ctx, 0, -s * 0.95, s * 0.22, p.color);
      break;
    }
    case 'tuft': {
      ctx.strokeStyle = '#3f7d33'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.moveTo(i * 4, 0);
        ctx.quadraticCurveTo(i * 6, -s * 0.6, i * 9, -s); ctx.stroke();
      }
      break;
    }
    case 'pebble': circle(ctx, 0, 0, s, '#95a5a6'); break;
    case 'plank': rect(ctx, -s, -7, s * 2, 14, '#7a5636'); break;
    case 'hull': {
      poly(ctx, [-s, -s * 0.25, s, -s * 0.25, s * 0.62, s * 0.55, -s * 0.62, s * 0.55], p.color);
      rect(ctx, -s, -s * 0.42, s * 2, s * 0.18, '#e8dcc0');
      break;
    }
    case 'mast': rect(ctx, -2.5, -s * 1.7, 5, s * 3.4, '#5b3a1a'); break;
    case 'sail': {
      poly(ctx, [0, -s, 0, s * 0.9, s * 1.15, s * 0.9], p.color);
      ctx.strokeStyle = 'rgba(90,70,40,0.5)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(s * 0.38, -s * 0.4); ctx.lineTo(s * 0.38, s * 0.5); ctx.stroke();
      break;
    }
    case 'buoy': {
      circle(ctx, 0, 0, s * 0.8, p.color);
      ctx.fillStyle = '#fff';
      ctx.fillRect(-s * 0.8, -s * 0.18, s * 1.6, s * 0.36);
      break;
    }
    case 'gull': {
      ctx.strokeStyle = p.color || '#ecf0f1'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(-s * 0.5, 0, s * 0.55, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(s * 0.5, 0, s * 0.55, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      break;
    }
    case 'net': {
      ctx.strokeStyle = 'rgba(220,200,160,0.85)'; ctx.lineWidth = 1.6;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.moveTo(i * s * 0.4, -s * 0.7); ctx.lineTo(i * s * 0.4, s * 0.7); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-s * 0.85, i * s * 0.28); ctx.lineTo(s * 0.85, i * s * 0.28); ctx.stroke();
      }
      break;
    }
    case 'crab': {
      ctx.fillStyle = '#e17055';
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.75, s * 0.5, 0, 0, 7); ctx.fill();
      circle(ctx, -s * 0.95, -s * 0.3, s * 0.3, '#e17055');
      circle(ctx, s * 0.95, -s * 0.3, s * 0.3, '#e17055');
      ctx.strokeStyle = '#d63031'; ctx.lineWidth = 2.5;
      for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(sx * s * 0.6, s * 0.3);
        ctx.lineTo(sx * s * 1.1, s * (0.5 + i * 0.18)); ctx.stroke();
      }
      break;
    }
    case 'fish': {
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.9, s * 0.45, 0, 0, 7); ctx.fill();
      tri(ctx, s * 0.75, 0, -s * 0.55, s * 0.7, p.color);
      circle(ctx, -s * 0.45, -s * 0.08, s * 0.1, '#222');
      break;
    }
    case 'window': {
      rect(ctx, -s, -s * 0.85, s * 2, s * 1.7, '#4a3220');
      rect(ctx, -s * 0.82, -s * 0.67, s * 1.64, s * 1.34, '#f9e79f');
      break;
    }
    case 'pane': {
      rect(ctx, -s * 0.72, -s * 0.55, s * 1.44, s * 1.1, p.color);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      poly(ctx, [-s * 0.5, s * 0.4, -s * 0.1, -s * 0.4, s * 0.25, -s * 0.4, -s * 0.15, s * 0.4], 'rgba(255,255,255,0.3)');
      break;
    }
    case 'door': {
      rect(ctx, -s * 0.55, -s * 1.1, s * 1.1, s * 2.2, '#6e4520');
      ctx.strokeStyle = '#4a2f14'; ctx.lineWidth = 2.5;
      ctx.strokeRect(-s * 0.4, -s * 0.95, s * 0.8, s * 0.75);
      ctx.strokeRect(-s * 0.4, -s * 0.02, s * 0.8, s * 0.85);
      break;
    }
    case 'shelf': {
      rect(ctx, -s, -4, s * 2, 8, '#7a4a21');
      rect(ctx, -s, 4, 6, 18, '#5b3a1a'); rect(ctx, s - 6, 4, 6, 18, '#5b3a1a');
      break;
    }
    case 'bottle': {
      rect(ctx, -s * 0.22, -s * 1.15, s * 0.44, s * 0.4, '#dfe6e9');
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.ellipse(0, s * 0.25, s * 0.55, s * 0.75, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath(); ctx.ellipse(-s * 0.22, 0, s * 0.16, s * 0.4, 0.3, 0, 7); ctx.fill();
      break;
    }
    case 'owl': {
      ctx.fillStyle = '#8a6d4b';
      ctx.beginPath(); ctx.ellipse(0, s * 0.15, s * 0.65, s * 0.85, 0, 0, 7); ctx.fill();
      circle(ctx, 0, -s * 0.55, s * 0.5, '#a9834f');
      ctx.fillStyle = '#fdf3d8';
      circle(ctx, -s * 0.22, -s * 0.6, s * 0.2, '#fdf3d8');
      circle(ctx, s * 0.22, -s * 0.6, s * 0.2, '#fdf3d8');
      circle(ctx, -s * 0.22, -s * 0.6, s * 0.09, '#1a1a1a');
      circle(ctx, s * 0.22, -s * 0.6, s * 0.09, '#1a1a1a');
      tri(ctx, -s * 0.12, -s * 0.42, s * 0.24, s * 0.2, '#e67e22');
      tri(ctx, -s * 0.55, -s * 0.95, s * 0.25, s * 0.35, '#8a6d4b');
      tri(ctx, s * 0.32, -s * 0.95, s * 0.25, s * 0.35, '#8a6d4b');
      break;
    }
    case 'broom': {
      ctx.strokeStyle = '#8b5a2b'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-s * 0.5, -s); ctx.lineTo(s * 0.35, s * 0.55); ctx.stroke();
      poly(ctx, [s * 0.05, s * 0.35, s * 0.75, s * 0.95, s * 0.2, s * 1.25, -s * 0.25, s * 0.8], '#d9b45b');
      break;
    }
    case 'cauldron': {
      ctx.fillStyle = '#2b2b33';
      ctx.beginPath(); ctx.arc(0, 0, s * 0.75, 0, Math.PI, false); ctx.fill();
      rect(ctx, -s * 0.75, -s * 0.18, s * 1.5, s * 0.22, '#3d3d47');
      ctx.fillStyle = '#7bed9f';
      ctx.beginPath(); ctx.ellipse(0, -s * 0.12, s * 0.55, s * 0.12, 0, 0, 7); ctx.fill();
      for (const lx of [-0.45, 0.45]) {
        ctx.strokeStyle = '#2b2b33'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(lx * s, s * 0.55); ctx.lineTo(lx * s * 1.15, s * 0.95); ctx.stroke();
      }
      break;
    }
    case 'steam': {
      ctx.fillStyle = 'rgba(240,240,245,0.75)';
      const wob = Math.sin(t / 500 + p.x) * 3;
      ctx.beginPath(); ctx.ellipse(wob, -s * 0.3, s * 0.45, s * 0.6, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-wob, -s * 0.85, s * 0.32, s * 0.45, 0, 0, 7); ctx.fill();
      break;
    }
    case 'mushroom': {
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(0, 0, s * 0.85, Math.PI, 0); ctx.fill();
      circle(ctx, -s * 0.3, -s * 0.45, s * 0.14, '#fff');
      circle(ctx, s * 0.25, -s * 0.6, s * 0.12, '#fff');
      rect(ctx, -s * 0.18, 0, s * 0.36, s * 0.6, '#f5e7c8');
      break;
    }
    case 'herbbundle': {
      ctx.strokeStyle = '#5b3a1a'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(0, s * 0.9); ctx.lineTo(0, -s * 0.2); ctx.stroke();
      ctx.fillStyle = '#5da85f';
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i - 2) * 0.4;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * s * 0.5, -s * 0.2 + Math.sin(a) * s * 0.55, s * 0.18, s * 0.45, a + Math.PI / 2, 0, 7);
        ctx.fill();
      }
      break;
    }
    case 'key': {
      ctx.strokeStyle = p.color; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(-s * 0.35, 0, s * 0.42, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 0.95, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s * 0.7, 0); ctx.lineTo(s * 0.7, s * 0.42); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s * 0.95, 0); ctx.lineTo(s * 0.95, s * 0.55); ctx.stroke();
      break;
    }
    default: circle(ctx, 0, 0, s, '#f00');
  }
  ctx.restore();
}

/** Draw both panels (left = original parts, right = edited list) with frames. */
export function drawPanels(ctx, scene, leftParts, rightParts, t) {
  drawBackdrop(ctx, scene, t);
  for (const p of leftParts) drawPart(ctx, p, t);
  ctx.save();
  ctx.translate(PANEL_W + 12, 0);
  drawBackdrop(ctx, scene, t);
  for (const p of rightParts) drawPart(ctx, p, t);
  ctx.restore();
  // panel frames + labels
  ctx.strokeStyle = 'rgba(255,220,140,0.9)'; ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, PANEL_W - 3, PANEL_H - 3);
  ctx.strokeRect(PANEL_W + 13.5, 1.5, PANEL_W - 3, PANEL_H - 3);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(8, 8, 118, 26); ctx.fillRect(PANEL_W + 20, 8, 118, 26);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 16px Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('SCENE A', 18, 22);
  ctx.fillText('SCENE B', PANEL_W + 30, 22);
}

/** Golden ring(s) on found differences, in both panels. */
export function drawFoundMarkers(ctx, hits, foundSet, t, scene) {
  for (const [id, hit] of hits) {
    if (!foundSet.has(id)) continue;
    for (const ox of [0, PANEL_W + 12]) {
      const pulse = 1 + Math.sin(t / 300 + hit.x) * 0.05;
      ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(ox + hit.x, hit.y, hit.r * 0.72 * pulse, 0, 7); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,217,77,0.5)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(ox + hit.x, hit.y, hit.r * 0.95 * pulse, 0, 7); ctx.stroke();
      // little check
      ctx.strokeStyle = '#7bed9f'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      const cx = ox + hit.x + hit.r * 0.55, cy = hit.y - hit.r * 0.55;
      ctx.beginPath();
      ctx.moveTo(cx - 7, cy); ctx.lineTo(cx - 2, cy + 6); ctx.lineTo(cx + 9, cy - 7);
      ctx.stroke();
    }
  }
  void scene;
}

/** Hint pulse: expanding dashed ring. level 1 = wide zone, 2 = quadrant, 3 = tight ring. */
export function drawHintPulse(ctx, hit, level, t) {
  if (!hit) return;
  const phase = (t % 900) / 900;
  const baseR = level === 1 ? hit.r * 2.6 : level === 2 ? hit.r * 1.5 : hit.r * 0.85;
  for (const ox of [0, PANEL_W + 12]) {
    ctx.strokeStyle = level === 3 ? 'rgba(255,120,120,0.95)' : 'rgba(255,200,60,0.9)';
    ctx.lineWidth = level === 3 ? 4 : 3;
    ctx.setLineDash([10, 7]);
    ctx.beginPath(); ctx.arc(ox + hit.x, hit.y, baseR + phase * 10, 0, 7); ctx.stroke();
    ctx.setLineDash([]);
  }
}
