import Phaser from 'phaser';
import { CARD_WIDTH, CARD_HEIGHT, CARD_THEMES, CARD_LABELS } from '../constants.js';

const W = CARD_WIDTH;
const H = CARD_HEIGHT;
const HW = W / 2;
const HH = H / 2;

const BACK_THEME = { primary: 0x1a1a2e, dark: 0x0d0d18, glow: 0x4a3a6a, accent: 0x6a5a8a, symbol: 0x4a3a6a };

export class CardSprite extends Phaser.GameObjects.Container {
  constructor(scene, x, y, card, faceUp = true) {
    super(scene, x, y);

    this.card = card;
    this.faceUp = faceUp;
    this.selected = false;
    this.originalY = y;

    this.bg = scene.add.graphics();

    this.label = scene.add.text(0, HH - 18, '', {
      fontSize: '9px',
      fontFamily: '"Courier New", monospace',
      color: '#ffffff',
      fontStyle: 'bold',
      align: 'center',
      letterSpacing: 2,
    }).setOrigin(0.5);

    // Invisible hit area that covers the full card
    this.hitZone = scene.add.rectangle(0, 0, W + 10, H + 10, 0x000000, 0);

    this.add([this.bg, this.label, this.hitZone]);
    this.drawCard();
    this.updateDisplay();

    this.setSize(W + 10, H + 10);
    scene.add.existing(this);
  }

  getTheme() {
    if (!this.faceUp) return BACK_THEME;
    return CARD_THEMES[this.card.type] || BACK_THEME;
  }

  drawCard() {
    const g = this.bg;
    g.clear();
    const theme = this.getTheme();

    // Outer glow
    if (this.selected) {
      g.fillStyle(0xffee00, 0.35);
      g.fillRoundedRect(-HW - 5, -HH - 5, W + 10, H + 10, 10);
      g.fillStyle(0xffee00, 0.15);
      g.fillRoundedRect(-HW - 8, -HH - 8, W + 16, H + 16, 12);
    } else {
      g.fillStyle(theme.glow, 0.12);
      g.fillRoundedRect(-HW - 3, -HH - 3, W + 6, H + 6, 9);
    }

    // Border
    g.fillStyle(this.selected ? 0xffee00 : theme.accent, 1);
    g.fillRoundedRect(-HW - 1, -HH - 1, W + 2, H + 2, 7);

    // Body
    g.fillStyle(theme.dark, 1);
    g.fillRoundedRect(-HW, -HH, W, H, 6);
    g.fillStyle(theme.primary, 1);
    g.fillRoundedRect(-HW + 3, -HH + 3, W - 6, H - 6, 4);

    if (this.faceUp) {
      this.drawFaceUp(g, theme);
    } else {
      this.drawFaceDown(g, theme);
    }
  }

  drawFaceUp(g, theme) {
    const type = this.card.type;

    // Corner symbols (top-left, bottom-right)
    this.drawCornerSymbol(g, -HW + 14, -HH + 16, 0.45, theme, type);
    this.drawCornerSymbol(g, HW - 14, HH - 24, 0.45, theme, type);

    // Subtle corner brackets
    g.lineStyle(1, theme.glow, 0.3);
    g.lineBetween(-HW + 6, -HH + 7, -HW + 6, -HH + 14);
    g.lineBetween(-HW + 6, -HH + 7, -HW + 13, -HH + 7);
    g.lineBetween(HW - 6, HH - 7, HW - 6, HH - 14);
    g.lineBetween(HW - 6, HH - 7, HW - 13, HH - 7);

    // Central illustration area - dark panel
    const artY = -8;
    g.fillStyle(theme.dark, 0.7);
    g.fillRoundedRect(-HW + 8, artY - 28, W - 16, 56, 4);
    g.lineStyle(1, theme.glow, 0.25);
    g.strokeRoundedRect(-HW + 8, artY - 28, W - 16, 56, 4);

    // Scan lines in art area
    g.lineStyle(1, theme.glow, 0.03);
    for (let y = artY - 26; y < artY + 26; y += 3) {
      g.lineBetween(-HW + 10, y, HW - 10, y);
    }

    // Draw the central illustration
    this.drawCentralArt(g, 0, artY, theme);

    // Bottom label bar
    g.fillStyle(theme.dark, 0.9);
    g.fillRoundedRect(-HW + 8, HH - 25, W - 16, 16, 3);
    g.lineStyle(1, theme.glow, 0.35);
    g.strokeRoundedRect(-HW + 8, HH - 25, W - 16, 16, 3);

    // Side circuit traces
    g.lineStyle(1, theme.glow, 0.15);
    g.lineBetween(-HW + 5, -HH + 28, -HW + 5, HH - 28);
    g.lineBetween(HW - 5, -HH + 28, HW - 5, HH - 28);
  }

  drawFaceDown(g, theme) {
    const cx = 0, cy = 0;
    g.lineStyle(1, theme.glow, 0.25);
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      g.lineBetween(cx + Math.cos(angle) * 15, cy + Math.sin(angle) * 15,
        cx + Math.cos(angle) * 28, cy + Math.sin(angle) * 28);
    }
    g.lineStyle(1, theme.accent, 0.3);
    this.strokePoly(g, cx, cy, 12, 8);
    g.lineStyle(1, theme.glow, 0.15);
    this.strokePoly(g, cx, cy, 22, 8);
    this.strokePoly(g, cx, cy, 30, 8);

    for (const [dx, dy] of [[-HW + 12, -HH + 12], [HW - 12, -HH + 12], [-HW + 12, HH - 12], [HW - 12, HH - 12]]) {
      g.fillStyle(theme.glow, 0.3);
      g.fillCircle(dx, dy, 3);
    }
    g.lineStyle(1, theme.accent, 0.2);
    g.strokeRoundedRect(-HW + 6, -HH + 6, W - 12, H - 12, 3);
  }

  // ============================================================
  // CORNER SYMBOLS (small iconic version)
  // ============================================================

  drawCornerSymbol(g, cx, cy, scale, theme, type) {
    g.fillStyle(theme.glow, 0.8);
    switch (type) {
      case 'diamonds': {
        const s = 7 * scale;
        const pts = [{ x: cx, y: cy - s * 2 }, { x: cx + s, y: cy }, { x: cx, y: cy + s * 1.5 }, { x: cx - s, y: cy }];
        g.fillPoints(pts, true);
        g.lineStyle(1, theme.accent, 0.9);
        g.strokePoints(pts, true);
        break;
      }
      case 'gold': {
        g.fillCircle(cx, cy, 5 * scale);
        g.lineStyle(1, theme.accent, 0.9);
        g.strokeCircle(cx, cy, 5 * scale);
        g.fillStyle(theme.dark, 0.6);
        g.fillCircle(cx, cy, 2.5 * scale);
        break;
      }
      case 'silver': {
        this.fillPoly(g, cx, cy, 5 * scale, 6, theme.glow, 0.7);
        g.lineStyle(1, theme.accent, 0.9);
        this.strokePoly(g, cx, cy, 5 * scale, 6);
        break;
      }
      case 'cloth': {
        g.lineStyle(1.5, theme.glow, 0.8);
        for (let i = -1; i <= 1; i++) {
          const pts = [];
          for (let x = -5; x <= 5; x += 2) {
            pts.push({ x: cx + x, y: cy + i * 4 + Math.sin(x * 0.8) * 2 });
          }
          g.strokePoints(pts, false);
        }
        break;
      }
      case 'spice': {
        const pts = [];
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
          const r = (i % 2 === 0 ? 5 : 2.5) * scale;
          pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
        }
        g.fillPoints(pts, true);
        g.lineStyle(1, theme.accent, 0.8);
        g.strokePoints(pts, true);
        break;
      }
      case 'leather': {
        const pts = [
          { x: cx - 4, y: cy - 5 }, { x: cx + 4, y: cy - 5 }, { x: cx + 5, y: cy - 1 },
          { x: cx + 3, y: cy + 4 }, { x: cx, y: cy + 6 }, { x: cx - 3, y: cy + 4 }, { x: cx - 5, y: cy - 1 }
        ];
        g.fillPoints(pts, true);
        g.lineStyle(1, theme.accent, 0.8);
        g.strokePoints(pts, true);
        break;
      }
      case 'camel': {
        g.fillCircle(cx - 1, cy, 4);
        g.fillStyle(theme.primary, 1);
        g.fillCircle(cx + 2, cy - 1, 3.5);
        g.fillStyle(theme.accent, 0.9);
        g.fillCircle(cx + 4, cy - 3, 1.2);
        break;
      }
    }
  }

  // ============================================================
  // CENTRAL ART (detailed cyberpunk illustrations)
  // ============================================================

  drawCentralArt(g, cx, cy, theme) {
    switch (this.card.type) {
      case 'diamonds': this.artDiamond(g, cx, cy, theme); break;
      case 'gold': this.artGold(g, cx, cy, theme); break;
      case 'silver': this.artSilver(g, cx, cy, theme); break;
      case 'cloth': this.artCloth(g, cx, cy, theme); break;
      case 'spice': this.artSpice(g, cx, cy, theme); break;
      case 'leather': this.artLeather(g, cx, cy, theme); break;
      case 'camel': this.artCamel(g, cx, cy, theme); break;
    }
  }

  // --- DIAMOND: Hovering holographic crystal with energy field ---
  artDiamond(g, cx, cy, theme) {
    // Energy field rings
    g.lineStyle(1, theme.glow, 0.15);
    g.strokeEllipse(cx, cy + 4, 60, 16);
    g.lineStyle(1, theme.glow, 0.1);
    g.strokeEllipse(cx, cy + 4, 50, 12);

    // Shadow beneath crystal
    g.fillStyle(theme.glow, 0.08);
    g.fillEllipse(cx, cy + 16, 30, 6);

    // Main crystal body - large faceted gem
    const top = cy - 20;
    const mid = cy - 6;
    const bot = cy + 14;

    // Lower half (pavilion)
    g.fillStyle(theme.glow, 0.35);
    g.fillTriangle(cx - 16, mid, cx + 16, mid, cx, bot);
    g.lineStyle(1, theme.accent, 0.6);
    g.strokeTriangle(cx - 16, mid, cx + 16, mid, cx, bot);

    // Upper half (crown)
    const crownPts = [
      { x: cx, y: top }, { x: cx + 10, y: top + 5 },
      { x: cx + 16, y: mid }, { x: cx - 16, y: mid },
      { x: cx - 10, y: top + 5 },
    ];
    g.fillStyle(theme.glow, 0.5);
    g.fillPoints(crownPts, true);
    g.lineStyle(1.5, theme.accent, 0.8);
    g.strokePoints(crownPts, true);

    // Facet lines
    g.lineStyle(1, theme.accent, 0.35);
    g.lineBetween(cx - 10, top + 5, cx - 8, mid);
    g.lineBetween(cx + 10, top + 5, cx + 8, mid);
    g.lineBetween(cx, top, cx, mid);
    g.lineBetween(cx - 8, mid, cx, bot);
    g.lineBetween(cx + 8, mid, cx, bot);

    // Highlight facet (brighter shard)
    g.fillStyle(0xffffff, 0.15);
    g.fillTriangle(cx, top, cx + 10, top + 5, cx + 8, mid);

    // Sparkle particles
    g.fillStyle(theme.accent, 0.7);
    g.fillCircle(cx - 20, cy - 12, 1.2);
    g.fillCircle(cx + 18, cy - 8, 1);
    g.fillCircle(cx - 14, cy + 6, 0.8);
    g.fillCircle(cx + 22, cy + 2, 1);

    // Floating data lines
    g.lineStyle(1, theme.glow, 0.2);
    g.lineBetween(cx + 18, cy - 6, cx + 28, cy - 10);
    g.lineBetween(cx - 18, cy - 10, cx - 26, cy - 6);
  }

  // --- GOLD: Stacked cyber-credits with circuit pattern ---
  artGold(g, cx, cy, theme) {
    // Stack of 4 coins, perspective view
    for (let i = 3; i >= 0; i--) {
      const oy = cy + 10 - i * 6;

      // Coin edge (thickness)
      g.fillStyle(theme.dark, 0.9);
      g.fillEllipse(cx, oy + 3, 44, 14);

      // Coin face
      g.fillStyle(theme.glow, 0.3 + i * 0.1);
      g.fillEllipse(cx, oy, 44, 14);
      g.lineStyle(1, theme.accent, 0.6);
      g.strokeEllipse(cx, oy, 44, 14);

      // Inner ring on top coin
      if (i === 3) {
        g.lineStyle(1, theme.accent, 0.4);
        g.strokeEllipse(cx, oy, 32, 10);
        g.strokeEllipse(cx, oy, 18, 6);

        // Circuit traces on coin face
        g.lineStyle(1, theme.glow, 0.3);
        g.lineBetween(cx - 8, oy - 1, cx - 14, oy - 2);
        g.lineBetween(cx + 8, oy - 1, cx + 14, oy - 2);
        g.lineBetween(cx, oy - 3, cx, oy + 3);

        // Center emblem
        g.fillStyle(theme.accent, 0.6);
        g.fillCircle(cx, oy, 3);

        // Holographic shimmer
        g.fillStyle(0xffffff, 0.08);
        g.fillEllipse(cx - 6, oy - 2, 16, 6);
      }
    }

    // Glow beneath stack
    g.fillStyle(theme.glow, 0.06);
    g.fillEllipse(cx, cy + 18, 50, 10);

    // Floating value particles
    g.fillStyle(theme.accent, 0.5);
    g.fillCircle(cx + 24, cy - 14, 1.2);
    g.fillCircle(cx - 22, cy - 10, 1);
  }

  // --- SILVER: Nano-forged ingot with tech markings ---
  artSilver(g, cx, cy, theme) {
    // 3D parallelogram ingot
    const w = 32, h = 14;

    // Top face
    const topPts = [
      { x: cx - w / 2 + 4, y: cy - 10 },
      { x: cx + w / 2 + 4, y: cy - 10 },
      { x: cx + w / 2 - 4, y: cy - 2 },
      { x: cx - w / 2 - 4, y: cy - 2 },
    ];
    g.fillStyle(theme.glow, 0.45);
    g.fillPoints(topPts, true);
    g.lineStyle(1, theme.accent, 0.7);
    g.strokePoints(topPts, true);

    // Front face
    const frontPts = [
      { x: cx - w / 2 - 4, y: cy - 2 },
      { x: cx + w / 2 - 4, y: cy - 2 },
      { x: cx + w / 2 - 4, y: cy + h - 2 },
      { x: cx - w / 2 - 4, y: cy + h - 2 },
    ];
    g.fillStyle(theme.glow, 0.25);
    g.fillPoints(frontPts, true);
    g.lineStyle(1, theme.accent, 0.5);
    g.strokePoints(frontPts, true);

    // Right face
    const rightPts = [
      { x: cx + w / 2 - 4, y: cy - 2 },
      { x: cx + w / 2 + 4, y: cy - 10 },
      { x: cx + w / 2 + 4, y: cy + h - 10 },
      { x: cx + w / 2 - 4, y: cy + h - 2 },
    ];
    g.fillStyle(theme.glow, 0.15);
    g.fillPoints(rightPts, true);
    g.lineStyle(1, theme.accent, 0.4);
    g.strokePoints(rightPts, true);

    // Tech engravings on top face
    g.lineStyle(1, theme.accent, 0.3);
    g.lineBetween(cx - 10, cy - 7, cx + 10, cy - 7);
    g.lineBetween(cx - 6, cy - 5, cx + 14, cy - 5);

    // Stamp/seal on front face
    g.lineStyle(1, theme.accent, 0.35);
    g.strokeCircle(cx - 2, cy + 4, 4);
    g.fillStyle(theme.accent, 0.2);
    g.fillCircle(cx - 2, cy + 4, 4);
    this.fillPoly(g, cx - 2, cy + 4, 2.5, 6, theme.glow, 0.5);

    // Second smaller ingot behind
    g.fillStyle(theme.glow, 0.15);
    g.fillRect(cx - 8, cy + h, 24, 5);
    g.lineStyle(1, theme.accent, 0.25);
    g.strokeRect(cx - 8, cy + h, 24, 5);

    // Gleam line
    g.fillStyle(0xffffff, 0.12);
    g.fillRect(cx - 12, cy - 9, 20, 2);
  }

  // --- CLOTH: Cyber-silk fabric roll with fiber-optic threads ---
  artCloth(g, cx, cy, theme) {
    // Fabric roll - cylinder shape
    const rw = 16, rh = 24;

    // Unrolled fabric trailing down
    g.fillStyle(theme.glow, 0.15);
    const fabricPts = [
      { x: cx - rw + 2, y: cy - 4 },
      { x: cx + rw - 2, y: cy - 4 },
      { x: cx + rw + 4, y: cy + 18 },
      { x: cx + rw - 2, y: cy + 20 },
      { x: cx - rw + 6, y: cy + 16 },
      { x: cx - rw, y: cy + 18 },
    ];
    g.fillPoints(fabricPts, true);
    g.lineStyle(1, theme.accent, 0.3);
    g.strokePoints(fabricPts, true);

    // Fiber-optic threads in fabric
    g.lineStyle(1, theme.glow, 0.4);
    for (let i = 0; i < 5; i++) {
      const x = cx - rw + 6 + i * 7;
      const pts = [];
      for (let t = 0; t <= 6; t++) {
        pts.push({ x: x + Math.sin(t * 0.8 + i) * 2, y: cy - 2 + t * 3.5 });
      }
      g.strokePoints(pts, false);
    }

    // Data pulses along fibers
    g.fillStyle(theme.accent, 0.7);
    g.fillCircle(cx - 8, cy + 6, 1.2);
    g.fillCircle(cx + 5, cy + 12, 1);
    g.fillCircle(cx - 2, cy + 2, 0.8);
    g.fillCircle(cx + 12, cy + 8, 1.1);

    // Roll cylinder body
    g.fillStyle(theme.primary, 0.9);
    g.fillEllipse(cx, cy - 6, rw * 2, 16);
    g.fillStyle(theme.glow, 0.3);
    g.fillEllipse(cx, cy - 6, rw * 2, 16);
    g.lineStyle(1.5, theme.accent, 0.7);
    g.strokeEllipse(cx, cy - 6, rw * 2, 16);

    // Roll texture rings
    g.lineStyle(1, theme.accent, 0.2);
    g.strokeEllipse(cx, cy - 6, rw * 2 - 6, 12);
    g.strokeEllipse(cx, cy - 6, rw * 2 - 14, 8);

    // Highlight
    g.fillStyle(0xffffff, 0.1);
    g.fillEllipse(cx - 4, cy - 8, 14, 4);
  }

  // --- SPICE: Futuristic vial with glowing particles ---
  artSpice(g, cx, cy, theme) {
    // Vial body
    const vialW = 14, vialH = 30;
    const top = cy - 16, bot = cy + 14;

    // Glow behind vial
    g.fillStyle(theme.glow, 0.08);
    g.fillCircle(cx, cy, 22);

    // Vial neck
    g.fillStyle(theme.dark, 0.9);
    g.fillRect(cx - 4, top - 4, 8, 8);
    g.lineStyle(1, theme.accent, 0.6);
    g.strokeRect(cx - 4, top - 4, 8, 8);

    // Cap
    g.fillStyle(theme.accent, 0.5);
    g.fillRect(cx - 5, top - 6, 10, 3);

    // Main body
    g.fillStyle(theme.dark, 0.8);
    g.fillRoundedRect(cx - vialW / 2, top + 3, vialW, vialH, 3);

    // Liquid fill (glowing)
    const fillH = vialH * 0.7;
    g.fillStyle(theme.glow, 0.35);
    g.fillRoundedRect(cx - vialW / 2 + 1, bot - fillH, vialW - 2, fillH - 1, { tl: 0, tr: 0, bl: 2, br: 2 });

    // Glass outline
    g.lineStyle(1.5, theme.accent, 0.7);
    g.strokeRoundedRect(cx - vialW / 2, top + 3, vialW, vialH, 3);

    // Floating spice particles inside
    g.fillStyle(theme.accent, 0.8);
    g.fillCircle(cx - 3, cy + 2, 1.5);
    g.fillCircle(cx + 2, cy + 6, 1.2);
    g.fillCircle(cx - 1, cy - 2, 1);
    g.fillCircle(cx + 4, cy + 10, 1.3);
    g.fillCircle(cx - 4, cy + 8, 0.9);

    // Measurement lines
    g.lineStyle(1, theme.accent, 0.25);
    for (let y = top + 8; y < bot - 2; y += 5) {
      g.lineBetween(cx + vialW / 2 - 1, y, cx + vialW / 2 + 3, y);
    }

    // Vapor wisps rising from top
    g.lineStyle(1, theme.glow, 0.2);
    const v1 = [{ x: cx - 2, y: top - 6 }, { x: cx - 3, y: top - 12 }, { x: cx - 1, y: top - 18 }];
    g.strokePoints(v1, false);
    const v2 = [{ x: cx + 2, y: top - 6 }, { x: cx + 4, y: top - 14 }, { x: cx + 2, y: top - 20 }];
    g.strokePoints(v2, false);

    // Second smaller vial
    g.fillStyle(theme.dark, 0.6);
    g.fillRoundedRect(cx + vialW / 2 + 4, cy - 4, 7, 16, 2);
    g.fillStyle(theme.glow, 0.2);
    g.fillRoundedRect(cx + vialW / 2 + 5, cy + 2, 5, 9, 1);
    g.lineStyle(1, theme.accent, 0.4);
    g.strokeRoundedRect(cx + vialW / 2 + 4, cy - 4, 7, 16, 2);
  }

  // --- LEATHER: Cyber-enhanced armor piece ---
  artLeather(g, cx, cy, theme) {
    // Main armor plate (shoulder pad / chest piece shape)
    const armorPts = [
      { x: cx - 20, y: cy - 12 },
      { x: cx - 10, y: cy - 20 },
      { x: cx + 10, y: cy - 20 },
      { x: cx + 20, y: cy - 12 },
      { x: cx + 22, y: cy + 2 },
      { x: cx + 16, y: cy + 14 },
      { x: cx + 6, y: cy + 20 },
      { x: cx - 6, y: cy + 20 },
      { x: cx - 16, y: cy + 14 },
      { x: cx - 22, y: cy + 2 },
    ];
    g.fillStyle(theme.glow, 0.25);
    g.fillPoints(armorPts, true);
    g.lineStyle(1.5, theme.accent, 0.7);
    g.strokePoints(armorPts, true);

    // Inner armor panel
    const innerPts = armorPts.map(p => ({
      x: cx + (p.x - cx) * 0.7,
      y: cy + (p.y - cy) * 0.7,
    }));
    g.fillStyle(theme.dark, 0.6);
    g.fillPoints(innerPts, true);
    g.lineStyle(1, theme.accent, 0.4);
    g.strokePoints(innerPts, true);

    // Leather texture - stitching lines
    g.lineStyle(1, theme.glow, 0.3);
    g.lineBetween(cx - 14, cy - 10, cx - 14, cy + 10);
    g.lineBetween(cx + 14, cy - 10, cx + 14, cy + 10);

    // Stitch dots
    g.fillStyle(theme.accent, 0.5);
    for (let y = cy - 8; y <= cy + 8; y += 4) {
      g.fillCircle(cx - 14, y, 0.8);
      g.fillCircle(cx + 14, y, 0.8);
    }

    // Metal studs / rivets
    g.fillStyle(theme.accent, 0.6);
    g.fillCircle(cx - 8, cy - 14, 2);
    g.fillCircle(cx + 8, cy - 14, 2);
    g.fillCircle(cx - 10, cy + 10, 2);
    g.fillCircle(cx + 10, cy + 10, 2);

    // Tech circuit inlay in center
    g.lineStyle(1, theme.glow, 0.5);
    g.strokeCircle(cx, cy, 6);
    g.fillStyle(theme.glow, 0.3);
    g.fillCircle(cx, cy, 4);
    g.lineBetween(cx, cy - 6, cx, cy - 12);
    g.lineBetween(cx, cy + 6, cx, cy + 12);
    g.lineBetween(cx - 6, cy, cx - 10, cy);
    g.lineBetween(cx + 6, cy, cx + 10, cy);

    // Power indicator
    g.fillStyle(theme.glow, 0.7);
    g.fillCircle(cx, cy, 2);
  }

  // --- CAMEL: Cybernetically enhanced camel ---
  artCamel(g, cx, cy, theme) {
    cx -= 2;

    // === LEGS (mechanical, segmented) ===
    g.lineStyle(2, theme.accent, 0.6);
    // Front legs
    g.lineBetween(cx - 4, cy + 6, cx - 6, cy + 12);
    g.lineBetween(cx - 6, cy + 12, cx - 4, cy + 18);
    g.lineBetween(cx + 1, cy + 6, cx - 1, cy + 12);
    g.lineBetween(cx - 1, cy + 12, cx + 1, cy + 18);
    // Back legs
    g.lineBetween(cx + 16, cy + 6, cx + 18, cy + 12);
    g.lineBetween(cx + 18, cy + 12, cx + 16, cy + 18);
    g.lineBetween(cx + 22, cy + 4, cx + 24, cy + 12);
    g.lineBetween(cx + 24, cy + 12, cx + 22, cy + 18);

    // Leg joints (glowing dots)
    g.fillStyle(theme.glow, 0.7);
    g.fillCircle(cx - 6, cy + 12, 1.5);
    g.fillCircle(cx - 1, cy + 12, 1.5);
    g.fillCircle(cx + 18, cy + 12, 1.5);
    g.fillCircle(cx + 24, cy + 12, 1.5);

    // Hooves (small plates)
    g.fillStyle(theme.accent, 0.5);
    g.fillRect(cx - 6, cy + 17, 4, 2);
    g.fillRect(cx - 1, cy + 17, 4, 2);
    g.fillRect(cx + 15, cy + 17, 4, 2);
    g.fillRect(cx + 21, cy + 17, 4, 2);

    // === BODY (armored plating) ===
    const bodyPts = [
      { x: cx - 6, y: cy + 2 },
      { x: cx - 4, y: cy - 6 },
      { x: cx + 4, y: cy - 12 },   // front hump start
      { x: cx + 10, y: cy - 16 },  // hump peak
      { x: cx + 16, y: cy - 12 },  // between humps
      { x: cx + 22, y: cy - 8 },   // rear
      { x: cx + 26, y: cy },
      { x: cx + 24, y: cy + 6 },
      { x: cx - 2, y: cy + 8 },
    ];
    g.fillStyle(theme.glow, 0.25);
    g.fillPoints(bodyPts, true);
    g.lineStyle(1.5, theme.accent, 0.7);
    g.strokePoints(bodyPts, true);

    // Armor plates on body
    g.lineStyle(1, theme.glow, 0.3);
    g.lineBetween(cx + 2, cy - 8, cx + 2, cy + 6);
    g.lineBetween(cx + 10, cy - 14, cx + 10, cy + 4);
    g.lineBetween(cx + 18, cy - 8, cx + 18, cy + 4);

    // Tech lines on armor
    g.lineStyle(1, theme.glow, 0.2);
    g.lineBetween(cx, cy - 2, cx + 8, cy - 2);
    g.lineBetween(cx + 12, cy - 6, cx + 20, cy - 6);

    // Glowing vents on body
    g.fillStyle(theme.glow, 0.5);
    g.fillRect(cx + 5, cy - 4, 3, 1);
    g.fillRect(cx + 5, cy - 2, 3, 1);
    g.fillRect(cx + 14, cy - 4, 3, 1);

    // === NECK (segmented mechanical) ===
    g.fillStyle(theme.glow, 0.2);
    const neckPts = [
      { x: cx - 4, y: cy - 6 },
      { x: cx - 8, y: cy - 16 },
      { x: cx - 12, y: cy - 22 },
      { x: cx - 8, y: cy - 24 },
      { x: cx - 2, y: cy - 14 },
      { x: cx - 1, y: cy - 8 },
    ];
    g.fillPoints(neckPts, true);
    g.lineStyle(1.5, theme.accent, 0.6);
    g.strokePoints(neckPts, true);

    // Neck segments
    g.lineStyle(1, theme.glow, 0.3);
    g.lineBetween(cx - 6, cy - 12, cx - 2, cy - 10);
    g.lineBetween(cx - 9, cy - 18, cx - 5, cy - 16);

    // === HEAD ===
    const headPts = [
      { x: cx - 12, y: cy - 22 },
      { x: cx - 18, y: cy - 22 },
      { x: cx - 20, y: cy - 20 },
      { x: cx - 18, y: cy - 18 },
      { x: cx - 8, y: cy - 20 },
    ];
    g.fillStyle(theme.glow, 0.3);
    g.fillPoints(headPts, true);
    g.lineStyle(1.5, theme.accent, 0.7);
    g.strokePoints(headPts, true);

    // Cyber visor/eye (glowing red-ish)
    g.fillStyle(0xff3333, 0.9);
    g.fillCircle(cx - 16, cy - 21, 1.5);
    // Eye glow
    g.fillStyle(0xff3333, 0.2);
    g.fillCircle(cx - 16, cy - 21, 3);

    // Ear / antenna
    g.lineStyle(1, theme.accent, 0.6);
    g.lineBetween(cx - 14, cy - 23, cx - 14, cy - 27);
    g.fillStyle(theme.glow, 0.8);
    g.fillCircle(cx - 14, cy - 27, 1.2);

    // === TAIL (mechanical whip) ===
    g.lineStyle(1.5, theme.accent, 0.5);
    const tailPts = [
      { x: cx + 26, y: cy - 1 },
      { x: cx + 30, y: cy - 6 },
      { x: cx + 28, y: cy - 12 },
    ];
    g.strokePoints(tailPts, false);
    g.fillStyle(theme.glow, 0.6);
    g.fillCircle(cx + 28, cy - 12, 1.2);

    // Ground line
    g.lineStyle(1, theme.glow, 0.1);
    g.lineBetween(cx - 12, cy + 20, cx + 30, cy + 20);
  }

  // ============================================================
  // HELPERS
  // ============================================================

  strokePoly(g, cx, cy, r, sides) {
    const pts = [];
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2 - Math.PI / 2;
      pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
    }
    g.strokePoints(pts, true);
  }

  fillPoly(g, cx, cy, r, sides, color, alpha) {
    g.fillStyle(color, alpha);
    const pts = [];
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2 - Math.PI / 2;
      pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
    }
    g.fillPoints(pts, true);
  }

  updateDisplay() {
    if (this.faceUp) {
      const theme = this.getTheme();
      this.label.setText(CARD_LABELS[this.card.type] || this.card.type);
      this.label.setColor('#' + theme.accent.toString(16).padStart(6, '0'));
      this.label.setFontSize(9);
      this.label.setY(HH - 18);
    } else {
      this.label.setText('?');
      this.label.setColor('#4a3a6a');
      this.label.setFontSize(18);
      this.label.setY(0);
    }
    this.drawCard();
  }

  setSelected(selected) {
    this.selected = selected;
    this.drawCard();
    this.y = selected ? this.originalY - 15 : this.originalY;
  }

  setFaceUp(faceUp) {
    this.faceUp = faceUp;
    this.updateDisplay();
  }

  makeInteractive(callback) {
    this.hitZone.setInteractive({ useHandCursor: true });
    this.hitZone.on('pointerdown', () => callback(this));
    this.hitZone.on('pointerover', () => {
      if (!this.selected) this.y = this.originalY - 5;
    });
    this.hitZone.on('pointerout', () => {
      if (!this.selected) this.y = this.originalY;
    });
  }

  removeInteractive() {
    this.hitZone.disableInteractive();
    this.hitZone.removeAllListeners();
  }
}
