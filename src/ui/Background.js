import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';

export function drawBackground(scene) {
  const g = scene.add.graphics();
  const W = GAME_WIDTH;
  const H = GAME_HEIGHT;

  // === GRADIENT SKY (deep indigo to dark teal) ===
  const bands = 24;
  for (let i = 0; i < bands; i++) {
    const t = i / bands;
    const r = Math.floor(12 + t * 8);
    const gr = Math.floor(18 + t * 22);
    const b = Math.floor(42 + t * 20);
    const color = (r << 16) | (gr << 8) | b;
    g.fillStyle(color, 1);
    g.fillRect(0, (i / bands) * H, W, H / bands + 1);
  }

  // === STARS / DISTANT PARTICLES ===
  const starSeed = 42;
  for (let i = 0; i < 60; i++) {
    const sx = seededRandom(i * 3 + starSeed) * W;
    const sy = seededRandom(i * 7 + starSeed) * H * 0.6;
    const sr = 0.4 + seededRandom(i * 11 + starSeed) * 1.2;
    const alpha = 0.15 + seededRandom(i * 13 + starSeed) * 0.3;
    g.fillStyle(0xaaccff, alpha);
    g.fillCircle(sx, sy, sr);
  }

  // === GEOMETRIC BORDER PATTERN (top and bottom) ===
  drawGeometricBorder(g, 0, 0, W, true);
  drawGeometricBorder(g, 0, H - 3, W, false);

  // === CITY SILHOUETTE (futuristic Arabian skyline) ===
  drawSkyline(g, W, H);

  // === GROUND PLANE (desert with grid) ===
  drawGroundPlane(g, W, H);

  // === ATMOSPHERIC GLOW (large soft circles) ===
  // Main warm glow (center-left, like a distant sun/moon)
  g.fillStyle(0xd4a843, 0.04);
  g.fillCircle(W * 0.3, H * 0.35, 180);
  g.fillStyle(0xd4a843, 0.03);
  g.fillCircle(W * 0.3, H * 0.35, 280);

  // Cool accent glow (right side)
  g.fillStyle(0x00d4ff, 0.025);
  g.fillCircle(W * 0.8, H * 0.25, 150);

  // === ORNATE CORNER FRAMES ===
  drawCornerFrame(g, 2, 2, 1, 1);
  drawCornerFrame(g, W - 2, 2, -1, 1);
  drawCornerFrame(g, 2, H - 2, 1, -1);
  drawCornerFrame(g, W - 2, H - 2, -1, -1);

  // === SIDE DECORATIVE LINES ===
  g.lineStyle(1, 0xd4a843, 0.06);
  g.lineBetween(3, 60, 3, H - 60);
  g.lineBetween(W - 3, 60, W - 3, H - 60);

  // Dotted accent along sides
  g.fillStyle(0xd4a843, 0.08);
  for (let y = 80; y < H - 80; y += 20) {
    g.fillCircle(3, y, 1);
    g.fillCircle(W - 3, y, 1);
  }

  return g;
}

function drawGeometricBorder(g, x, y, width, isTop) {
  // Repeating Islamic-style geometric band
  g.fillStyle(0xd4a843, 0.08);
  g.fillRect(x, y, width, 3);

  const segW = 40;
  const count = Math.ceil(width / segW);

  for (let i = 0; i < count; i++) {
    const sx = x + i * segW;
    const cy = isTop ? y + 1.5 : y + 1.5;

    // Diamond motif
    g.fillStyle(0xd4a843, 0.12);
    const pts = [
      { x: sx + segW / 2, y: cy - 2 },
      { x: sx + segW / 2 + 4, y: cy },
      { x: sx + segW / 2, y: cy + 2 },
      { x: sx + segW / 2 - 4, y: cy },
    ];
    g.fillPoints(pts, true);
  }
}

function drawSkyline(g, W, H) {
  const baseY = H * 0.52;

  // Distant layer (faint, far buildings)
  g.fillStyle(0x0a1428, 0.5);
  const farBuildings = [
    [40, 50], [90, 35], [130, 60], [200, 40], [260, 55],
    [340, 45], [400, 65], [470, 38], [530, 50], [600, 42],
    [680, 58], [740, 35], [800, 48], [870, 55], [940, 40],
    [1010, 62], [1070, 45], [1130, 52], [1190, 38], [1240, 50],
  ];
  for (const [bx, bh] of farBuildings) {
    g.fillRect(bx, baseY - bh, 18, bh);
  }

  // Mid layer with domes and minarets
  g.fillStyle(0x0d1a30, 0.6);

  // Domes (Arabian)
  const domes = [
    { x: 180, y: baseY - 55, r: 22 },
    { x: 520, y: baseY - 50, r: 18 },
    { x: 850, y: baseY - 60, r: 25 },
    { x: 1100, y: baseY - 45, r: 16 },
  ];
  for (const d of domes) {
    // Dome building base
    g.fillRect(d.x - d.r, d.y, d.r * 2, baseY - d.y);
    // Dome arc
    g.fillCircle(d.x, d.y, d.r);
    // Spire
    g.fillTriangle(d.x - 2, d.y - d.r, d.x + 2, d.y - d.r, d.x, d.y - d.r - 10);
  }

  // Minarets (tall thin towers)
  const minarets = [
    { x: 120, h: 80 }, { x: 380, h: 70 }, { x: 650, h: 85 },
    { x: 960, h: 75 }, { x: 1200, h: 65 },
  ];
  g.fillStyle(0x0d1a30, 0.5);
  for (const m of minarets) {
    g.fillRect(m.x - 3, baseY - m.h, 6, m.h);
    // Minaret top (small dome)
    g.fillCircle(m.x, baseY - m.h, 5);
    // Antenna/spire
    g.lineStyle(1, 0xd4a843, 0.15);
    g.lineBetween(m.x, baseY - m.h - 5, m.x, baseY - m.h - 12);
    g.fillStyle(0xd4a843, 0.2);
    g.fillCircle(m.x, baseY - m.h - 12, 1.5);
    g.fillStyle(0x0d1a30, 0.5);
  }

  // Window lights on buildings (scattered glowing dots)
  const windowSeed = 77;
  for (let i = 0; i < 40; i++) {
    const wx = seededRandom(i * 5 + windowSeed) * W;
    const wy = baseY - seededRandom(i * 9 + windowSeed) * 60 - 5;
    const wAlpha = 0.1 + seededRandom(i * 3 + windowSeed) * 0.2;
    const isWarm = seededRandom(i * 17 + windowSeed) > 0.5;
    g.fillStyle(isWarm ? 0xd4a843 : 0x00d4ff, wAlpha);
    g.fillRect(wx, wy, 2, 2);
  }
}

function drawGroundPlane(g, W, H) {
  const groundY = H * 0.52;

  // Ground gradient (dark desert)
  for (let i = 0; i < 8; i++) {
    const t = i / 8;
    const alpha = 0.15 - t * 0.1;
    g.fillStyle(0x1a1208, alpha);
    g.fillRect(0, groundY + i * ((H - groundY) / 8), W, (H - groundY) / 8 + 1);
  }

  // Perspective grid lines (vanishing point at center)
  const vpX = W / 2, vpY = groundY;

  // Horizontal lines (getting further apart toward bottom)
  g.lineStyle(1, 0xd4a843, 0.04);
  for (let i = 1; i <= 6; i++) {
    const y = groundY + i * i * 4;
    if (y < H) {
      g.lineBetween(0, y, W, y);
    }
  }

  // Radial lines from vanishing point
  g.lineStyle(1, 0xd4a843, 0.03);
  for (let i = -8; i <= 8; i++) {
    const endX = vpX + i * 120;
    g.lineBetween(vpX, vpY, endX, H);
  }
}

function drawCornerFrame(g, x, y, dirX, dirY) {
  const len = 35;
  const innerLen = 25;

  // Outer bracket
  g.lineStyle(1, 0xd4a843, 0.15);
  g.lineBetween(x, y, x + len * dirX, y);
  g.lineBetween(x, y, x, y + len * dirY);

  // Inner bracket
  g.lineStyle(1, 0xd4a843, 0.1);
  g.lineBetween(x + 4 * dirX, y + 4 * dirY, x + innerLen * dirX, y + 4 * dirY);
  g.lineBetween(x + 4 * dirX, y + 4 * dirY, x + 4 * dirX, y + innerLen * dirY);

  // Corner dot
  g.fillStyle(0xd4a843, 0.2);
  g.fillCircle(x + 6 * dirX, y + 6 * dirY, 1.5);
}

// Deterministic random for consistent star/window placement
function seededRandom(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}
