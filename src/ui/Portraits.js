// Painterly character portraits using layered soft fills

// Helper: draw a soft blob (multiple overlapping ellipses for organic feel)
function softBlob(g, cx, cy, w, h, color, alpha, jitter = 3) {
  for (let i = 0; i < 4; i++) {
    const ox = (Math.sin(i * 2.3) * jitter);
    const oy = (Math.cos(i * 1.7) * jitter);
    g.fillStyle(color, alpha * (0.6 + i * 0.1));
    g.fillEllipse(cx + ox, cy + oy, w - i * 1.5, h - i * 1.5);
  }
}

// Helper: brushstroke line (multiple offset thin lines)
function brushLine(g, x1, y1, x2, y2, color, alpha, width = 2) {
  for (let i = 0; i < 3; i++) {
    const ox = Math.sin(i * 1.8) * 0.5;
    const oy = Math.cos(i * 1.3) * 0.5;
    g.lineStyle(width - i * 0.3, color, alpha * (0.8 + i * 0.07));
    g.lineBetween(x1 + ox, y1 + oy, x2 + ox, y2 + oy);
  }
}

// Helper: painterly arc
function brushArc(g, cx, cy, r, start, end, color, alpha, width = 2) {
  for (let i = 0; i < 3; i++) {
    g.lineStyle(width - i * 0.4, color, alpha * (0.7 + i * 0.1));
    g.beginPath();
    g.arc(cx + Math.sin(i) * 0.3, cy + Math.cos(i) * 0.3, r - i * 0.3, start, end);
    g.strokePath();
  }
}

// Helper: soft glow spot
function glowSpot(g, cx, cy, r, color, alpha) {
  g.fillStyle(color, alpha * 0.15);
  g.fillCircle(cx, cy, r * 2.5);
  g.fillStyle(color, alpha * 0.3);
  g.fillCircle(cx, cy, r * 1.5);
  g.fillStyle(color, alpha);
  g.fillCircle(cx, cy, r);
}

// ============================================================
// MALIK - Warm, youthful, soft features, painterly innocence
// ============================================================
export function drawMalik(g, cx, cy) {
  // Neck / shoulder hint
  softBlob(g, cx, cy + 22, 28, 14, 0x8a6a42, 0.5, 2);

  // Face base - warm layered skin
  softBlob(g, cx, cy, 36, 42, 0x7a5a38, 0.4, 4);
  softBlob(g, cx, cy, 34, 40, 0x9a7a52, 0.7, 3);
  softBlob(g, cx - 1, cy - 1, 32, 38, 0xb08a60, 0.6, 2);
  // Warm cheek highlights
  g.fillStyle(0xc89a6a, 0.3);
  g.fillEllipse(cx - 8, cy + 4, 10, 8);
  g.fillEllipse(cx + 8, cy + 4, 10, 8);
  // Forehead light
  g.fillStyle(0xd4aa78, 0.2);
  g.fillEllipse(cx, cy - 10, 18, 10);

  // Turban - layered cloth folds
  softBlob(g, cx, cy - 14, 38, 22, 0x2a7a44, 0.5, 3);
  softBlob(g, cx + 1, cy - 16, 36, 18, 0x3a9a56, 0.6, 2);
  softBlob(g, cx - 1, cy - 18, 30, 12, 0x4aba68, 0.5, 2);
  // Turban wrap fold
  g.fillStyle(0x2a6a3a, 0.5);
  g.fillEllipse(cx + 4, cy - 22, 14, 6);
  g.fillStyle(0x5acc78, 0.3);
  g.fillEllipse(cx - 2, cy - 20, 10, 4);
  // Turban highlight
  g.fillStyle(0x88dd99, 0.15);
  g.fillEllipse(cx - 4, cy - 18, 12, 5);

  // Eyes - large, round, youthful
  // Eye whites (soft)
  softBlob(g, cx - 7, cy - 3, 10, 8, 0xe8e0d8, 0.85, 1);
  softBlob(g, cx + 7, cy - 3, 10, 8, 0xe8e0d8, 0.85, 1);
  // Irises - warm brown with depth
  g.fillStyle(0x3a2a18, 0.9);
  g.fillCircle(cx - 6, cy - 3, 3.5);
  g.fillCircle(cx + 8, cy - 3, 3.5);
  g.fillStyle(0x5a4a2a, 0.6);
  g.fillCircle(cx - 6, cy - 3.5, 2);
  g.fillCircle(cx + 8, cy - 3.5, 2);
  // Pupils
  g.fillStyle(0x0a0a0a, 0.9);
  g.fillCircle(cx - 6, cy - 3, 1.8);
  g.fillCircle(cx + 8, cy - 3, 1.8);
  // Catchlights
  g.fillStyle(0xffffff, 0.8);
  g.fillCircle(cx - 7.5, cy - 4.5, 1.2);
  g.fillCircle(cx + 6.5, cy - 4.5, 1.2);
  // Soft eyelids
  brushArc(g, cx - 6, cy - 3, 5.5, Math.PI + 0.4, -0.4, 0x6a4a2a, 0.4, 1.5);
  brushArc(g, cx + 8, cy - 3, 5.5, Math.PI + 0.4, -0.4, 0x6a4a2a, 0.4, 1.5);

  // Eyebrows - soft, raised (surprised)
  brushLine(g, cx - 12, cy - 10, cx - 3, cy - 8.5, 0x4a3020, 0.5, 2);
  brushLine(g, cx + 3, cy - 8.5, cx + 12, cy - 10, 0x4a3020, 0.5, 2);

  // Nose - subtle warm shadow
  g.fillStyle(0x8a6a42, 0.25);
  g.fillEllipse(cx + 1, cy + 3, 5, 6);
  brushLine(g, cx, cy, cx + 1, cy + 5, 0x7a5a38, 0.35, 1);

  // Mouth - friendly smile
  brushArc(g, cx, cy + 9, 6, 0.15, Math.PI - 0.15, 0x7a4030, 0.6, 1.5);
  // Lower lip highlight
  g.fillStyle(0xc08060, 0.25);
  g.fillEllipse(cx, cy + 11, 8, 3);

  // Earring
  glowSpot(g, cx - 17, cy + 3, 2, 0x44ee66, 0.7);
  brushLine(g, cx - 17, cy - 1, cx - 17, cy + 1, 0x44cc66, 0.4, 1);

  // Scarf drape (soft fabric)
  g.fillStyle(0x3a8a4a, 0.25);
  g.fillEllipse(cx - 18, cy + 12, 6, 14);
  g.fillEllipse(cx + 18, cy + 12, 6, 14);

  // Satchel strap
  brushLine(g, cx + 10, cy + 14, cx + 16, cy + 22, 0x5a3a1a, 0.3, 2);
}

// ============================================================
// ZARA - Half-cybernetic, confident, gold & steel
// ============================================================
export function drawZara(g, cx, cy) {
  // Neck
  softBlob(g, cx, cy + 22, 24, 12, 0x6a4a2a, 0.4, 2);

  // Face base - warm skin with cool cyber side
  softBlob(g, cx - 2, cy, 34, 42, 0x6a4a2a, 0.4, 4);
  softBlob(g, cx - 2, cy, 30, 40, 0x8a6a42, 0.7, 3);
  softBlob(g, cx - 4, cy, 24, 38, 0xa07a50, 0.6, 2);

  // Cyber side face plate (right half)
  softBlob(g, cx + 8, cy, 18, 38, 0x2a3548, 0.6, 2);
  softBlob(g, cx + 10, cy, 14, 34, 0x3a4a60, 0.5, 1);
  // Metal texture strokes
  g.fillStyle(0x4a6080, 0.15);
  g.fillEllipse(cx + 12, cy - 6, 8, 14);

  // Warm cheek (human side)
  g.fillStyle(0xc09060, 0.25);
  g.fillEllipse(cx - 8, cy + 3, 10, 8);

  // Metal jaw plate
  g.fillStyle(0x3a4a5a, 0.5);
  g.fillPoints([
    { x: cx + 4, y: cy + 6 }, { x: cx + 16, y: cy + 2 },
    { x: cx + 14, y: cy + 16 }, { x: cx + 4, y: cy + 18 },
  ], true);
  g.fillStyle(0x4a6078, 0.2);
  g.fillPoints([
    { x: cx + 6, y: cy + 7 }, { x: cx + 14, y: cy + 4 },
    { x: cx + 12, y: cy + 12 }, { x: cx + 6, y: cy + 14 },
  ], true);
  brushLine(g, cx + 4, cy + 6, cx + 16, cy + 2, 0x5a7a9a, 0.35, 1);
  brushLine(g, cx + 14, cy + 2, cx + 14, cy + 16, 0x5a7a9a, 0.25, 1);

  // Left eye (human) - almond shaped, intense
  softBlob(g, cx - 7, cy - 4, 8, 6, 0xd8d0c8, 0.8, 1);
  g.fillStyle(0x006a8a, 0.85);
  g.fillCircle(cx - 7, cy - 4, 2.5);
  g.fillStyle(0x00aacc, 0.5);
  g.fillCircle(cx - 7, cy - 4.5, 1.5);
  g.fillStyle(0x0a0a0a, 0.9);
  g.fillCircle(cx - 7, cy - 4, 1.3);
  g.fillStyle(0xffffff, 0.7);
  g.fillCircle(cx - 8, cy - 5, 0.9);
  // Eyeliner / kohl
  brushArc(g, cx - 7, cy - 4, 4.5, Math.PI + 0.3, -0.2, 0x1a1a1a, 0.5, 1.5);

  // Right eye (cybernetic visor)
  g.fillStyle(0xff2222, 0.08);
  g.fillRect(cx + 1, cy - 8, 15, 7);
  g.fillStyle(0xff3333, 0.12);
  g.fillRect(cx + 2, cy - 7, 13, 5);
  glowSpot(g, cx + 8, cy - 4, 2.5, 0xff3333, 0.8);
  brushLine(g, cx + 2, cy - 4, cx + 14, cy - 4, 0xff4444, 0.2, 1);
  // Visor edge
  brushLine(g, cx + 1, cy - 8, cx + 16, cy - 8, 0xff4444, 0.3, 1);
  brushLine(g, cx + 1, cy - 1, cx + 16, cy - 1, 0xff4444, 0.2, 1);

  // Nose
  g.fillStyle(0x7a5a38, 0.2);
  g.fillEllipse(cx - 1, cy + 2, 4, 6);
  brushLine(g, cx - 2, cy - 1, cx - 1, cy + 5, 0x6a4a30, 0.35, 1);

  // Mouth - subtle smirk
  brushLine(g, cx - 6, cy + 10, cx + 4, cy + 10, 0x6a3a28, 0.5, 1.5);
  brushLine(g, cx + 4, cy + 10, cx + 6, cy + 9, 0x6a3a28, 0.4, 1);
  g.fillStyle(0x9a6a50, 0.2);
  g.fillEllipse(cx - 1, cy + 11, 8, 2.5);

  // Headscarf - rich gold fabric, layered
  softBlob(g, cx - 6, cy - 14, 32, 16, 0x8a6a20, 0.4, 3);
  brushArc(g, cx, cy - 8, 20, Math.PI + 0.3, -0.3, 0xc8a040, 0.6, 2.5);
  brushArc(g, cx, cy - 7, 19, Math.PI + 0.35, -0.35, 0xe0b850, 0.3, 1.5);
  brushArc(g, cx, cy - 9, 21, Math.PI + 0.25, -0.25, 0x8a6a20, 0.3, 1);
  // Scarf drape
  g.fillStyle(0xb08830, 0.3);
  g.fillEllipse(cx - 19, cy + 6, 5, 16);
  brushLine(g, cx - 18, cy - 2, cx - 20, cy + 14, 0xc8a040, 0.35, 2);
  brushLine(g, cx - 20, cy + 14, cx - 16, cy + 20, 0xc8a040, 0.25, 1.5);

  // Circuit traces (painterly glow)
  brushLine(g, cx + 14, cy - 10, cx + 16, cy + 2, 0x4a8adf, 0.25, 1);
  brushLine(g, cx + 16, cy + 2, cx + 12, cy + 8, 0x4a8adf, 0.2, 1);
  glowSpot(g, cx + 14, cy - 10, 1.5, 0x4a8adf, 0.5);
  glowSpot(g, cx + 16, cy + 2, 1.5, 0x4a8adf, 0.5);

  // Earpiece
  g.fillStyle(0x2a3a5a, 0.6);
  g.fillCircle(cx + 18, cy - 2, 3.5);
  g.fillStyle(0x3a5a7a, 0.3);
  g.fillCircle(cx + 18, cy - 2, 2.5);
  glowSpot(g, cx + 18, cy - 2, 1.2, 0x00d4ff, 0.6);
}

// ============================================================
// ORACLE - Ethereal, shadowy, mystical purple glow
// ============================================================
export function drawOracle(g, cx, cy) {
  // Ambient void glow
  g.fillStyle(0x6a2aaa, 0.04);
  g.fillCircle(cx, cy, 30);

  // Hood - deep layered darkness
  softBlob(g, cx, cy - 2, 42, 48, 0x0a0418, 0.6, 4);
  softBlob(g, cx, cy - 2, 40, 46, 0x140828, 0.7, 3);
  softBlob(g, cx, cy - 3, 38, 44, 0x1a0a30, 0.6, 2);

  // Hood outer edge (painterly drape)
  brushArc(g, cx, cy - 8, 22, Math.PI + 0.08, -0.08, 0x5a2a8a, 0.4, 2.5);
  brushArc(g, cx, cy - 7, 21, Math.PI + 0.12, -0.12, 0x7a3aaa, 0.2, 1.5);
  // Hood inner shadow
  brushArc(g, cx, cy - 6, 19, Math.PI + 0.15, -0.15, 0x3a1a5a, 0.25, 1);

  // Hood drape fabric
  g.fillStyle(0x1a0a2a, 0.4);
  g.fillEllipse(cx - 21, cy + 8, 6, 18);
  g.fillEllipse(cx + 21, cy + 8, 6, 18);
  brushLine(g, cx - 20, cy, cx - 22, cy + 18, 0x4a1a6a, 0.3, 2);
  brushLine(g, cx + 20, cy, cx + 22, cy + 18, 0x4a1a6a, 0.3, 2);

  // Face void - deep shadow
  softBlob(g, cx, cy + 2, 30, 36, 0x040208, 0.7, 2);
  softBlob(g, cx, cy + 2, 26, 32, 0x080410, 0.5, 1);

  // Faint face structure in shadow
  g.fillStyle(0x1a0a28, 0.3);
  g.fillEllipse(cx - 6, cy + 3, 8, 10);
  g.fillEllipse(cx + 6, cy + 3, 8, 10);

  // Eyes - twin cybernetic visors, deep purple glow
  // Left eye
  g.fillStyle(0x6a1aaa, 0.1);
  g.fillRect(cx - 15, cy - 7, 12, 6);
  g.fillStyle(0x8a3acc, 0.08);
  g.fillRect(cx - 14, cy - 6.5, 10, 5);
  glowSpot(g, cx - 9, cy - 4, 2.5, 0xaa44ff, 0.85);
  // Iris detail
  g.fillStyle(0xcc88ff, 0.3);
  g.fillCircle(cx - 9, cy - 4, 1.5);
  // Visor edges
  brushLine(g, cx - 15, cy - 7, cx - 3, cy - 7, 0xaa44ff, 0.25, 1);
  brushLine(g, cx - 15, cy - 1, cx - 3, cy - 1, 0xaa44ff, 0.15, 1);

  // Right eye
  g.fillStyle(0x6a1aaa, 0.1);
  g.fillRect(cx + 3, cy - 7, 12, 6);
  g.fillStyle(0x8a3acc, 0.08);
  g.fillRect(cx + 4, cy - 6.5, 10, 5);
  glowSpot(g, cx + 9, cy - 4, 2.5, 0xaa44ff, 0.85);
  g.fillStyle(0xcc88ff, 0.3);
  g.fillCircle(cx + 9, cy - 4, 1.5);
  brushLine(g, cx + 3, cy - 7, cx + 15, cy - 7, 0xaa44ff, 0.25, 1);
  brushLine(g, cx + 3, cy - 1, cx + 15, cy - 1, 0xaa44ff, 0.15, 1);

  // Eye bridge glow
  brushLine(g, cx - 3, cy - 4, cx + 3, cy - 4, 0xaa44ff, 0.2, 1);

  // Faint mouth line (barely visible)
  brushLine(g, cx - 4, cy + 10, cx + 4, cy + 10, 0x4a1a6a, 0.2, 1);

  // Cheek circuits (mystical symmetry)
  brushLine(g, cx - 12, cy, cx - 14, cy + 8, 0xaa44ff, 0.18, 1);
  brushLine(g, cx - 14, cy + 8, cx - 8, cy + 12, 0xaa44ff, 0.15, 1);
  brushLine(g, cx + 12, cy, cx + 14, cy + 8, 0xaa44ff, 0.18, 1);
  brushLine(g, cx + 14, cy + 8, cx + 8, cy + 12, 0xaa44ff, 0.15, 1);
  glowSpot(g, cx - 14, cy + 8, 1.2, 0xaa44ff, 0.4);
  glowSpot(g, cx + 14, cy + 8, 1.2, 0xaa44ff, 0.4);

  // Forehead rune (mystical third eye)
  g.fillStyle(0xaa44ff, 0.06);
  g.fillCircle(cx, cy - 12, 8);
  g.fillStyle(0xaa44ff, 0.12);
  g.fillCircle(cx, cy - 12, 5);
  glowSpot(g, cx, cy - 12, 2.5, 0xcc66ff, 0.6);
  // Rune emanations
  brushLine(g, cx, cy - 17, cx, cy - 21, 0xaa44ff, 0.3, 1);
  brushLine(g, cx - 4, cy - 16, cx - 6, cy - 19, 0xaa44ff, 0.2, 1);
  brushLine(g, cx + 4, cy - 16, cx + 6, cy - 19, 0xaa44ff, 0.2, 1);

  // Floating particles (ethereal)
  glowSpot(g, cx - 19, cy - 15, 1.2, 0xaa44ff, 0.3);
  glowSpot(g, cx + 17, cy - 17, 1, 0xcc66ff, 0.25);
  glowSpot(g, cx - 23, cy + 6, 0.8, 0x8833cc, 0.2);
  glowSpot(g, cx + 21, cy + 4, 1.1, 0xaa44ff, 0.25);
  glowSpot(g, cx - 8, cy - 22, 0.7, 0xcc88ff, 0.2);
  glowSpot(g, cx + 12, cy - 20, 0.9, 0xaa44ff, 0.15);
}
