// scenes.js — part-based scene definitions. Each scene is a named list of
// parts (id, kind, x, y, size, color, flip...) in a 640x440 panel space, plus
// a list of differences. A difference is an edit applied to the RIGHT panel:
//   color  -> part.color = to        move -> part.dx/dy offset
//   bigger -> part.scale = to        flip -> part.flip = true
//   remove -> part omitted on right  add  -> extra part only on right
// The engine renders the same part list twice (left plain, right edited), so
// the answer key can never drift: a difference is found by its part id.

export const PANEL_W = 640;
export const PANEL_H = 440;

// Three shared helpers used by every scene drawer (in render.js via ctx user).
// Parts are plain data; renderers switch on part.kind.

function commonParts() {
  return [
    // sky props
    { id: 'moon', kind: 'moon', x: 560, y: 52, s: 26 },
    { id: 'star1', kind: 'star', x: 90, y: 40, s: 8 },
    { id: 'star2', kind: 'star', x: 210, y: 70, s: 6 },
    { id: 'star3', kind: 'star', x: 380, y: 34, s: 7 },
    { id: 'star4', kind: 'star', x: 480, y: 84, s: 5 },
    // banner string across the top
    { id: 'banner-a', kind: 'flag', x: 60, y: 58, s: 18, color: '#e74c3c' },
    { id: 'banner-b', kind: 'flag', x: 110, y: 66, s: 18, color: '#f39c12' },
    { id: 'banner-c', kind: 'flag', x: 160, y: 72, s: 18, color: '#2ecc71' },
    { id: 'banner-d', kind: 'flag', x: 210, y: 76, s: 18, color: '#3498db' },
    { id: 'banner-e', kind: 'flag', x: 260, y: 78, s: 18, color: '#9b59b6' },
    { id: 'banner-f', kind: 'flag', x: 310, y: 76, s: 18, color: '#e67e22' },
    { id: 'banner-g', kind: 'flag', x: 360, y: 72, s: 18, color: '#1abc9c' },
    { id: 'banner-h', kind: 'flag', x: 410, y: 66, s: 18, color: '#e84393' },
    // lanterns (glow orbs on strings)
    { id: 'lamp1', kind: 'lantern', x: 80, y: 130, s: 16, color: '#ffb142' },
    { id: 'lamp2', kind: 'lantern', x: 200, y: 118, s: 16, color: '#ff6b81' },
    { id: 'lamp3', kind: 'lantern', x: 320, y: 132, s: 16, color: '#7bed9f' },
    { id: 'lamp4', kind: 'lantern', x: 440, y: 120, s: 16, color: '#70a1ff' },
    { id: 'lamp5', kind: 'lantern', x: 555, y: 138, s: 16, color: '#ffa502' },
    // string lights dots
    { id: 'dot1', kind: 'dot', x: 140, y: 104, s: 4, color: '#ffeaa7' },
    { id: 'dot2', kind: 'dot', x: 260, y: 96, s: 4, color: '#ffeaa7' },
    { id: 'dot3', kind: 'dot', x: 380, y: 100, s: 4, color: '#ffeaa7' },
    { id: 'dot4', kind: 'dot', x: 500, y: 106, s: 4, color: '#ffeaa7' },
  ];
}

function groundThings() {
  return [
    { id: 'grass1', kind: 'tuft', x: 40, y: 420, s: 14 },
    { id: 'grass2', kind: 'tuft', x: 150, y: 428, s: 12 },
    { id: 'grass3', kind: 'tuft', x: 300, y: 424, s: 14 },
    { id: 'grass4', kind: 'tuft', x: 470, y: 428, s: 12 },
    { id: 'grass5', kind: 'tuft', x: 600, y: 420, s: 14 },
    { id: 'pebble1', kind: 'pebble', x: 100, y: 432, s: 8 },
    { id: 'pebble2', kind: 'pebble', x: 250, y: 436, s: 7 },
    { id: 'pebble3', kind: 'pebble', x: 410, y: 430, s: 8 },
    { id: 'pebble4', kind: 'pebble', x: 540, y: 436, s: 7 },
  ];
}

// ---- Scene 1: Lantern Market (stalls, crates, fruit) ---------------------
function lanternMarket() {
  const parts = [
    ...commonParts(),
    // left stall: awning + counter + fruit
    { id: 'stall1-post-l', kind: 'post', x: 52, y: 260, s: 10 },
    { id: 'stall1-post-r', kind: 'post', x: 212, y: 260, s: 10 },
    { id: 'stall1-awning', kind: 'awning', x: 132, y: 196, s: 92, color: '#c0392b', color2: '#ecf0f1' },
    { id: 'stall1-counter', kind: 'counter', x: 132, y: 318, s: 88 },
    { id: 'stall1-fruit-a', kind: 'fruit', x: 92, y: 300, s: 13, color: '#e74c3c' },
    { id: 'stall1-fruit-b', kind: 'fruit', x: 118, y: 304, s: 13, color: '#f39c12' },
    { id: 'stall1-fruit-c', kind: 'fruit', x: 144, y: 300, s: 13, color: '#2ecc71' },
    { id: 'stall1-fruit-d', kind: 'fruit', x: 170, y: 304, s: 13, color: '#9b59b6' },
    { id: 'stall1-basket', kind: 'basket', x: 196, y: 306, s: 15 },
    { id: 'stall1-sign', kind: 'sign', x: 132, y: 236, s: 20, text: 'FRUIT' },
    // right stall: lanterns for sale
    { id: 'stall2-post-l', kind: 'post', x: 352, y: 260, s: 10 },
    { id: 'stall2-post-r', kind: 'post', x: 512, y: 260, s: 10 },
    { id: 'stall2-awning', kind: 'awning', x: 432, y: 196, s: 92, color: '#2471a3', color2: '#d6eaf8' },
    { id: 'stall2-counter', kind: 'counter', x: 432, y: 318, s: 88 },
    { id: 'stall2-lamp-a', kind: 'lantern', x: 392, y: 288, s: 15, color: '#ff6b81' },
    { id: 'stall2-lamp-b', kind: 'lantern', x: 420, y: 294, s: 15, color: '#ffa502' },
    { id: 'stall2-lamp-c', kind: 'lantern', x: 448, y: 288, s: 15, color: '#7bed9f' },
    { id: 'stall2-lamp-d', kind: 'lantern', x: 476, y: 294, s: 15, color: '#70a1ff' },
    { id: 'stall2-sign', kind: 'sign', x: 432, y: 236, s: 20, text: 'LAMPS' },
    // middle: cat, crates, barrel
    { id: 'cat-1', kind: 'cat', x: 282, y: 392, s: 22 },
    { id: 'crate1', kind: 'crate', x: 268, y: 340, s: 18 },
    { id: 'crate2', kind: 'crate', x: 306, y: 352, s: 18 },
    { id: 'barrel1', kind: 'barrel', x: 252, y: 386, s: 18 },
    { id: 'barrel2', kind: 'barrel', x: 332, y: 392, s: 18 },
    { id: 'sack1', kind: 'sack', x: 222, y: 398, s: 16 },
    { id: 'wheel1', kind: 'wheel', x: 560, y: 372, s: 24 },
    { id: 'bucket1', kind: 'bucket', x: 64, y: 396, s: 16 },
    ...groundThings(),
  ];
  const diffs = [
    { id: 'moon', type: 'color', to: '#f5d76e', label: 'the moon turned pale gold' },
    { id: 'banner-e', type: 'remove', label: 'a purple flag is missing' },
    { id: 'lamp3', type: 'color', to: '#ff4757', label: 'a lantern changed colour' },
    { id: 'stall1-fruit-c', type: 'color', to: '#e74c3c', label: 'a green fruit turned red' },
    { id: 'stall1-basket', type: 'remove', label: 'the basket is gone' },
    { id: 'stall2-lamp-b', type: 'bigger', to: 1.45, label: 'a lantern grew bigger' },
    { id: 'cat-1', type: 'flip', label: 'the cat faces the other way' },
    { id: 'crate1', type: 'move', dx: 26, dy: -10, label: 'a crate shifted' },
    { id: 'wheel1', type: 'remove', label: 'the spare wheel vanished' },
    { id: 'grass3', type: 'color', to: '#d35400', label: 'a tuft of grass turned rusty' },
    { id: '__add_plant', type: 'add', kind: 'potted', x: 606, y: 396, s: 17, color: '#8e44ad', label: 'a potted plant appeared' },
    { id: 'stall1-awning', type: 'color', to: '#8e44ad', label: 'the fruit awning changed colour' },
  ];
  return { id: 'market', name: 'Lantern Market', sky: ['#1b2a4a', '#2c4a7c'], ground: '#22331f', parts, diffs };
}

// ---- Scene 2: Harbor Pier (boats, gulls, nets, buoys) ----------------------
function harborPier() {
  const parts = [
    ...commonParts(),
    // waterline posts + pier planks
    { id: 'pier-post1', kind: 'post', x: 60, y: 350, s: 10 },
    { id: 'pier-post2', kind: 'post', x: 200, y: 358, s: 10 },
    { id: 'pier-post3', kind: 'post', x: 440, y: 358, s: 10 },
    { id: 'pier-post4', kind: 'post', x: 580, y: 350, s: 10 },
    { id: 'plank1', kind: 'plank', x: 320, y: 372, s: 200 },
    // boat A (left)
    { id: 'boatA-hull', kind: 'hull', x: 150, y: 330, s: 62, color: '#c0392b' },
    { id: 'boatA-mast', kind: 'mast', x: 150, y: 270, s: 34 },
    { id: 'boatA-sail', kind: 'sail', x: 168, y: 262, s: 30, color: '#f5f5f0' },
    { id: 'boatA-flag', kind: 'flag', x: 150, y: 232, s: 14, color: '#f39c12' },
    { id: 'boatA-buoy', kind: 'buoy', x: 108, y: 318, s: 12, color: '#e74c3c' },
    // boat B (right, flipped hull)
    { id: 'boatB-hull', kind: 'hull', x: 486, y: 330, s: 62, color: '#2471a3', flip: true },
    { id: 'boatB-mast', kind: 'mast', x: 486, y: 270, s: 34 },
    { id: 'boatB-sail', kind: 'sail', x: 468, y: 262, s: 30, color: '#fdebd0' },
    { id: 'boatB-flag', kind: 'flag', x: 486, y: 232, s: 14, color: '#2ecc71' },
    // gulls, net, crates on pier
    { id: 'gull1', kind: 'gull', x: 300, y: 150, s: 16 },
    { id: 'gull2', kind: 'gull', x: 352, y: 176, s: 13 },
    { id: 'gull3', kind: 'gull', x: 250, y: 186, s: 12 },
    { id: 'net1', kind: 'net', x: 320, y: 300, s: 30 },
    { id: 'crateA', kind: 'crate', x: 292, y: 350, s: 17 },
    { id: 'crateB', kind: 'crate', x: 330, y: 360, s: 17 },
    { id: 'buoyA', kind: 'buoy', x: 60, y: 400, s: 13, color: '#2980b9' },
    { id: 'buoyB', kind: 'buoy', x: 585, y: 404, s: 13, color: '#27ae60' },
    { id: 'barrelA', kind: 'barrel', x: 252, y: 372, s: 17 },
    { id: 'bucketA', kind: 'bucket', x: 388, y: 366, s: 15 },
    { id: 'crab1', kind: 'crab', x: 180, y: 414, s: 15 },
    ...groundThings(),
  ];
  const diffs = [
    { id: 'star2', type: 'remove', label: 'a star disappeared' },
    { id: 'boatA-flag', type: 'color', to: '#e74c3c', label: 'the left boat flag changed' },
    { id: 'boatA-sail', type: 'bigger', to: 1.4, label: 'a sail grew larger' },
    { id: 'boatB-sail', type: 'remove', label: 'the right sail is missing' },
    { id: 'gull2', type: 'color', to: '#f39c12', label: 'a gull changed colour' },
    { id: 'net1', type: 'move', dx: -24, dy: 12, label: 'the fishing net shifted' },
    { id: 'crateB', type: 'flip', label: 'a crate flipped over' },
    { id: 'buoyB', type: 'color', to: '#e74c3c', label: 'a buoy turned red' },
    { id: 'crab1', type: 'remove', label: 'the crab scuttled away' },
    { id: 'lamp5', type: 'bigger', to: 1.5, label: 'a lantern grew bigger' },
    { id: '__add_fish', type: 'add', kind: 'fish', x: 320, y: 408, s: 16, color: '#f39c12', label: 'a fish appeared on the pier' },
    { id: 'banner-h', type: 'color', to: '#2980b9', label: 'a pink flag turned blue' },
    { id: 'boatB-hull', type: 'color', to: '#27ae60', label: 'the right hull changed colour' },
  ];
  return { id: 'harbor', name: 'Harbor Pier', sky: ['#16283f', '#2e5a87'], ground: '#3a2f22', parts, diffs };
}

// ---- Scene 3: Apothecary Lane (shelves, potions, window, owl) -------------
function apothecaryLane() {
  const parts = [
    ...commonParts(),
    // shop front: window + door + sign
    { id: 'win1-frame', kind: 'window', x: 150, y: 272, s: 56 },
    { id: 'win1-pane-a', kind: 'pane', x: 132, y: 256, s: 20, color: '#f9e79f' },
    { id: 'win1-pane-b', kind: 'pane', x: 168, y: 256, s: 20, color: '#f9e79f' },
    { id: 'win1-pane-c', kind: 'pane', x: 132, y: 288, s: 20, color: '#f5b041' },
    { id: 'win1-pane-d', kind: 'pane', x: 168, y: 288, s: 20, color: '#f9e79f' },
    { id: 'door1', kind: 'door', x: 300, y: 300, s: 44 },
    { id: 'door-knob', kind: 'dot', x: 282, y: 306, s: 5, color: '#f7dc6f' },
    { id: 'shop-sign', kind: 'sign', x: 300, y: 218, s: 24, text: 'POTIONS' },
    // shelves with bottles (right side)
    { id: 'shelf1', kind: 'shelf', x: 490, y: 276, s: 96 },
    { id: 'shelf2', kind: 'shelf', x: 490, y: 336, s: 96 },
    { id: 'bot1', kind: 'bottle', x: 442, y: 256, s: 13, color: '#2ecc71' },
    { id: 'bot2', kind: 'bottle', x: 472, y: 252, s: 15, color: '#e74c3c' },
    { id: 'bot3', kind: 'bottle', x: 502, y: 256, s: 13, color: '#3498db' },
    { id: 'bot4', kind: 'bottle', x: 532, y: 252, s: 15, color: '#f39c12' },
    { id: 'bot5', kind: 'bottle', x: 562, y: 256, s: 13, color: '#9b59b6' },
    { id: 'bot6', kind: 'bottle', x: 442, y: 316, s: 13, color: '#1abc9c' },
    { id: 'bot7', kind: 'bottle', x: 472, y: 320, s: 12, color: '#e67e22' },
    { id: 'bot8', kind: 'bottle', x: 540, y: 316, s: 13, color: '#e84393' },
    { id: 'bot9', kind: 'bottle', x: 574, y: 320, s: 12, color: '#f1c40f' },
    // owl on a perch, cat on step, broom, cauldron
    { id: 'owl-1', kind: 'owl', x: 84, y: 340, s: 24 },
    { id: 'perch1', kind: 'post', x: 84, y: 388, s: 9 },
    { id: 'cat-2', kind: 'cat', x: 368, y: 400, s: 20 },
    { id: 'broom1', kind: 'broom', x: 398, y: 336, s: 20 },
    { id: 'cauldron1', kind: 'cauldron', x: 170, y: 392, s: 24 },
    { id: 'steam1', kind: 'steam', x: 170, y: 356, s: 12 },
    { id: 'mush1', kind: 'mushroom', x: 556, y: 408, s: 14, color: '#e74c3c' },
    { id: 'mush2', kind: 'mushroom', x: 588, y: 414, s: 11, color: '#8e44ad' },
    { id: 'herb1', kind: 'herbbundle', x: 228, y: 244, s: 14 },
    { id: 'lantern-shop', kind: 'lantern', x: 368, y: 250, s: 15, color: '#ffa502' },
    ...groundThings(),
  ];
  const diffs = [
    { id: 'win1-pane-c', type: 'color', to: '#aed6f1', label: 'a window pane changed colour' },
    { id: 'bot2', type: 'bigger', to: 1.5, label: 'a red potion grew bigger' },
    { id: 'bot7', type: 'remove', label: 'an orange bottle is missing' },
    { id: 'door-knob', type: 'remove', label: 'the door knob vanished' },
    { id: 'shop-sign', type: 'color', to: '#7d3c98', label: 'the shop sign changed colour' },
    { id: 'owl-1', type: 'flip', label: 'the owl turned around' },
    { id: 'cauldron1', type: 'move', dx: 30, dy: 0, label: 'the cauldron shifted' },
    { id: 'steam1', type: 'remove', label: 'the steam puff is gone' },
    { id: 'mush2', type: 'color', to: '#f39c12', label: 'a mushroom changed colour' },
    { id: 'cat-2', type: 'remove', label: 'the cat slipped away' },
    { id: '__add_key', type: 'add', kind: 'key', x: 228, y: 404, s: 15, color: '#f7dc6f', label: 'a brass key appeared' },
    { id: 'banner-b', type: 'color', to: '#8e44ad', label: 'a flag changed colour' },
    { id: 'herb1', type: 'bigger', to: 1.4, label: 'the herb bundle grew' },
    { id: 'lamp2', type: 'remove', label: 'a lantern went dark' },
  ];
  return { id: 'apothecary', name: 'Apothecary Lane', sky: ['#241a3d', '#3d2c5e'], ground: '#2c2417', parts, diffs };
}

export const SCENES = [lanternMarket(), harborPier(), apothecaryLane()];

/** Apply every difference to a copy of the part list (the right panel). */
export function buildRightPanel(scene) {
  const byId = new Map(scene.parts.map((p) => [p.id, { ...p }]));
  const added = [];
  for (const d of scene.diffs) {
    if (d.type === 'add') {
      added.push({ id: d.id, kind: d.kind, x: d.x, y: d.y, s: d.s, color: d.color });
      continue;
    }
    const p = byId.get(d.id);
    if (!p) continue;
    if (d.type === 'remove') byId.delete(d.id);
    else if (d.type === 'color') p.color = d.to;
    else if (d.type === 'bigger') p.scale = d.to;
    else if (d.type === 'move') { p.x += d.dx; p.y += d.dy; }
    else if (d.type === 'flip') p.flip = !p.flip;
  }
  return [...byId.values(), ...added];
}

/** Hit centre + radius for a difference id (from the LEFT panel part, or the added part). */
export function diffHit(scene, diff) {
  if (diff.type === 'add') return { x: diff.x, y: diff.y, r: Math.max(26, diff.s * 1.9) };
  const p = scene.parts.find((pp) => pp.id === diff.id);
  if (!p) return { x: 0, y: 0, r: 20 };
  const r = Math.max(24, p.s * (p.kind === 'awning' ? 0.62 : p.kind === 'flag' ? 1.5 : 1.7));
  return { x: p.x, y: p.y, r };
}
