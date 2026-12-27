import * as THREE from 'three';

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finalizeTexture(canvas, { repeatX = 1, repeatY = 1, srgb = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  if (srgb) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

// Deterministic pseudo-random helper for repeatable procedural textures
function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * 1. Matte beige floor tiles (#E3DCCB) with subtle stone veins and crisp grout lines
 */
export function createFloorTileTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#E3DCCB';
  ctx.fillRect(0, 0, 512, 512);

  const rand = seededRandom(101);
  // Subtle mineral mottling across tiles
  for (let i = 0; i < 45; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 40 + rand() * 110;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
    const tint = rand() > 0.5 ? 'rgba(255,252,244,0.22)' : 'rgba(195,186,168,0.16)';
    grad.addColorStop(0, tint);
    grad.addColorStop(1, 'rgba(227,220,203,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle tile-to-tile tone variation (2x2 grid)
  const tones = ['rgba(255,255,255,0.03)', 'rgba(170,160,140,0.04)', 'rgba(255,250,240,0.02)', 'rgba(180,170,150,0.03)'];
  for (let ty = 0; ty < 2; ty++) {
    for (let tx = 0; tx < 2; tx++) {
      ctx.fillStyle = tones[ty * 2 + tx];
      ctx.fillRect(tx * 256, ty * 256, 256, 256);
    }
  }

  // Thin grout lines
  ctx.strokeStyle = '#CFC6B3';
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, 509, 509);
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.moveTo(0, 256);
  ctx.lineTo(512, 256);
  ctx.stroke();

  return finalizeTexture(canvas, { repeatX: 1, repeatY: 1 });
}

/**
 * 2. Textured light-grey concrete wall behind bed in My Room (#D4D4D2)
 */
export function createConcreteTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#D4D4D2';
  ctx.fillRect(0, 0, 512, 512);

  const rand = seededRandom(202);
  for (let i = 0; i < 160; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 18 + rand() * 85;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
    const v = rand() > 0.5 ? 'rgba(235,235,232,0.2)' : 'rgba(175,175,172,0.2)';
    grad.addColorStop(0, v);
    grad.addColorStop(1, 'rgba(212,212,210,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine speckle grain
  for (let i = 0; i < 1800; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const shade = 185 + Math.floor(rand() * 50);
    ctx.fillStyle = `rgba(${shade},${shade},${shade - 2},0.16)`;
    ctx.fillRect(x, y, 2, 2);
  }

  return finalizeTexture(canvas, { repeatX: 2, repeatY: 2 });
}

/**
 * 3. Blue-and-white vertical-striped molding band for My Room bed wall
 */
export function createBlueStripeBandTexture() {
  const { canvas, ctx } = makeCanvas(256, 128);
  ctx.fillStyle = '#F2F3F4';
  ctx.fillRect(0, 0, 256, 128);

  const stripes = 12;
  const step = 256 / stripes;
  for (let i = 0; i < stripes; i++) {
    const x = i * step;
    const grad = ctx.createLinearGradient(x, 0, x + step * 0.52, 0);
    grad.addColorStop(0, '#1D446B');
    grad.addColorStop(0.5, '#2B5B8A');
    grad.addColorStop(1, '#1A3C5E');
    ctx.fillStyle = grad;
    ctx.fillRect(x + 2, 0, step * 0.46, 128);
  }

  // Top & bottom subtle bevel lines
  ctx.fillStyle = '#1B2B3A';
  ctx.fillRect(0, 0, 256, 5);
  ctx.fillRect(0, 123, 256, 5);

  return finalizeTexture(canvas, { repeatX: 4, repeatY: 1 });
}

/**
 * 4. Soft marbled laminate (generic tintable for My Room, God's Room & Parents' Room)
 */
export function createMarbleLaminateTexture(baseHex = '#EAE4D7', veinHex = '#CBC2B0', seed = 303) {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  const rand = seededRandom(seed);
  // Broad cloudy wash
  for (let i = 0; i < 36; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 45 + rand() * 140;
    const grad = ctx.createRadialGradient(x, y, 4, x, y, r);
    grad.addColorStop(0, i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(130,130,120,0.09)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Organic diagonal marble veins
  ctx.strokeStyle = veinHex;
  for (let v = 0; v < 9; v++) {
    ctx.globalAlpha = 0.22 + rand() * 0.25;
    ctx.lineWidth = 1.2 + rand() * 3.5;
    ctx.beginPath();
    let x = rand() * 512;
    let y = 0;
    ctx.moveTo(x, y);
    for (let step = 0; step < 12; step++) {
      x += (rand() - 0.35) * 65;
      y += 45;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  return finalizeTexture(canvas, { repeatX: 1, repeatY: 1 });
}

/**
 * 5. Onyx / marbled panel texture specifically for Parents' Room sage-framed wardrobes
 */
export function createOnyxPanelTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#D8DDD2');
  grad.addColorStop(0.5, '#E4E7DE');
  grad.addColorStop(1, '#CCD3C6');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const rand = seededRandom(404);
  for (let i = 0; i < 18; i++) {
    ctx.beginPath();
    const x1 = rand() * 512;
    const y1 = rand() * 512;
    const x2 = x1 + (rand() - 0.5) * 320;
    const y2 = y1 + (rand() - 0.5) * 320;
    const x3 = x1 + (rand() - 0.5) * 300;
    const y3 = y1 + (rand() - 0.5) * 300;
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.closePath();
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.16)' : 'rgba(130,145,126,0.11)';
    ctx.fill();
  }

  return finalizeTexture(canvas, { repeatX: 1, repeatY: 1 });
}

/**
 * 6. Fluted glass vertical ribbed texture + bump map
 */
export function createFlutedGlassTextures() {
  const color = makeCanvas(256, 256);
  const bump = makeCanvas(256, 256);

  const ribs = 28;
  const ribW = 256 / ribs;
  for (let i = 0; i < ribs; i++) {
    const x = i * ribW;
    const cg = color.ctx.createLinearGradient(x, 0, x + ribW, 0);
    cg.addColorStop(0, 'rgba(195,205,212,0.55)');
    cg.addColorStop(0.32, 'rgba(245,250,255,0.82)');
    cg.addColorStop(0.65, 'rgba(160,170,178,0.42)');
    cg.addColorStop(1, 'rgba(195,205,212,0.55)');
    color.ctx.fillStyle = cg;
    color.ctx.fillRect(x, 0, ribW + 0.5, 256);

    const bg = bump.ctx.createLinearGradient(x, 0, x + ribW, 0);
    bg.addColorStop(0, '#303030');
    bg.addColorStop(0.5, '#f0f0f0');
    bg.addColorStop(1, '#303030');
    bump.ctx.fillStyle = bg;
    bump.ctx.fillRect(x, 0, ribW + 0.5, 256);
  }

  return {
    map: finalizeTexture(color.canvas, { repeatX: 2, repeatY: 1 }),
    bumpMap: finalizeTexture(bump.canvas, { repeatX: 2, repeatY: 1, srgb: false }),
  };
}

/**
 * 7. Delicate floral white bedding (matches My Room & Parents' Room renders)
 */
export function createFloralBeddingTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#F3F0EA';
  ctx.fillRect(0, 0, 512, 512);

  const rand = seededRandom(505);
  ctx.strokeStyle = '#9D9385';
  ctx.fillStyle = '#C9BFB0';

  for (let i = 0; i < 28; i++) {
    const cx = rand() * 512;
    const cy = rand() * 512;
    const angle = rand() * Math.PI * 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 32);
    ctx.quadraticCurveTo(6, 0, 0, -34);
    ctx.stroke();

    // Small leaves
    for (let l = -2; l <= 2; l++) {
      if (l === 0) continue;
      const ly = l * 10;
      const dir = l % 2 === 0 ? 1 : -1;
      ctx.beginPath();
      ctx.ellipse(dir * 10, ly, 9, 4, dir * 0.45, 0, Math.PI * 2);
      ctx.fillStyle = rand() > 0.4 ? 'rgba(182,172,158,0.45)' : 'rgba(155,162,148,0.35)';
      ctx.fill();
      ctx.stroke();
    }

    // Blossom
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 6, -34 + Math.sin(a) * 6, 4.5, 2.5, a, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  return finalizeTexture(canvas, { repeatX: 2, repeatY: 2 });
}

/**
 * 8. Wood grain texture (doors, oak trim, dark espresso wood)
 */
export function createWoodTexture(baseHex = '#7A3B1E', grainHex = '#57250F', seed = 606) {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  const rand = seededRandom(seed);
  ctx.strokeStyle = grainHex;
  for (let i = 0; i < 65; i++) {
    ctx.globalAlpha = 0.08 + rand() * 0.18;
    ctx.lineWidth = 1 + rand() * 2.5;
    ctx.beginPath();
    const xBase = (i / 65) * 512;
    ctx.moveTo(xBase, 0);
    for (let y = 0; y <= 512; y += 64) {
      ctx.lineTo(xBase + Math.sin(y * 0.015 + i * 0.4) * (4 + rand() * 6), y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  return finalizeTexture(canvas, { repeatX: 1, repeatY: 1 });
}

/**
 * 9. Pleated Roman blind fabric texture
 */
export function createRomanBlindTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#CFC6B5';
  ctx.fillRect(0, 0, 256, 256);

  const pleats = 6;
  const h = 256 / pleats;
  for (let i = 0; i < pleats; i++) {
    const y = i * h;
    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, '#DCD4C4');
    grad.addColorStop(0.82, '#C7BDAB');
    grad.addColorStop(1, '#A99F8D');
    ctx.fillStyle = grad;
    ctx.fillRect(0, y, 256, h);
  }
  return finalizeTexture(canvas, { repeatX: 1, repeatY: 1 });
}

/**
 * 10. Framed blue/white sports grid art for My Room bed wall
 */
export function createSportsGridArtTexture() {
  const { canvas, ctx } = makeCanvas(512, 288);
  ctx.fillStyle = '#F2F4F7';
  ctx.fillRect(0, 0, 512, 288);

  const cols = 4;
  const rows = 2;
  const pad = 16;
  const cw = (512 - pad * (cols + 1)) / cols;
  const ch = (288 - pad * (rows + 1)) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = pad + c * (cw + pad);
      const y = pad + r * (ch + pad);
      const isBlue = (r + c) % 2 === 0;
      ctx.fillStyle = isBlue ? '#1F4B7A' : '#EEF2F7';
      ctx.fillRect(x, y, cw, ch);

      // Stylized sporty silhouette inside each cell
      ctx.fillStyle = isBlue ? '#FFFFFF' : '#1F4B7A';
      ctx.strokeStyle = isBlue ? '#FFFFFF' : '#1F4B7A';
      ctx.lineWidth = 4;
      const mx = x + cw / 2;
      const my = y + ch / 2;
      const idx = r * cols + c;
      if (idx % 4 === 0) {
        ctx.beginPath();
        ctx.arc(mx - 8, my - 22, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(mx - 6, my - 10);
        ctx.lineTo(mx + 12, my + 8);
        ctx.lineTo(mx - 4, my + 32);
        ctx.moveTo(mx + 2, my);
        ctx.lineTo(mx + 28, my - 26);
        ctx.stroke();
      } else if (idx % 4 === 1) {
        ctx.beginPath();
        ctx.arc(mx, my, 24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(mx - 24, my);
        ctx.lineTo(mx + 24, my);
        ctx.moveTo(mx, my - 24);
        ctx.lineTo(mx, my + 24);
        ctx.stroke();
      } else if (idx % 4 === 2) {
        ctx.beginPath();
        ctx.moveTo(mx - 26, my + 22);
        ctx.quadraticCurveTo(mx, my - 28, mx + 26, my + 12);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(mx + 10, my - 18, 9, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(mx - 22, my + 26);
        ctx.lineTo(mx + 20, my - 22);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(mx - 12, my - 14, 10, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  return finalizeTexture(canvas, { repeatX: 1, repeatY: 1 });
}

/**
 * 11. Monochrome geometric art texture for the 7-piece gallery wall in My Room
 */
export function createMonoGeoArtTexture(variant = 0) {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#F5F4F0';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = '#181A1D';
  ctx.strokeStyle = '#181A1D';
  switch (variant % 7) {
    case 0:
      ctx.fillRect(28, 28, 90, 90);
      ctx.beginPath();
      ctx.arc(170, 170, 56, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 1:
      ctx.beginPath();
      ctx.moveTo(28, 228);
      ctx.lineTo(228, 228);
      ctx.lineTo(128, 38);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#F5F4F0';
      ctx.beginPath();
      ctx.arc(128, 170, 32, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 2:
      ctx.fillStyle = '#8C8F92';
      ctx.fillRect(30, 30, 196, 196);
      ctx.fillStyle = '#33363A';
      ctx.beginPath();
      ctx.moveTo(30, 226);
      ctx.lineTo(128, 128);
      ctx.lineTo(226, 226);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#F5F4F0';
      ctx.fillRect(88, 30, 138, 98);
      break;
    case 3:
      ctx.beginPath();
      ctx.arc(128, 86, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(36, 162, 184, 54);
      break;
    case 4:
      ctx.lineWidth = 10;
      ctx.strokeRect(44, 44, 168, 168);
      ctx.beginPath();
      ctx.moveTo(128, 44);
      ctx.lineTo(128, 212);
      ctx.moveTo(44, 148);
      ctx.lineTo(212, 148);
      ctx.stroke();
      break;
    case 5:
      ctx.fillStyle = '#A8ABAE';
      ctx.fillRect(34, 34, 188, 120);
      ctx.fillStyle = '#1D2024';
      ctx.beginPath();
      ctx.moveTo(34, 154);
      ctx.lineTo(148, 224);
      ctx.lineTo(222, 154);
      ctx.closePath();
      ctx.fill();
      break;
    default:
      ctx.beginPath();
      ctx.arc(128, 150, 56, 0, Math.PI);
      ctx.fill();
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(128, 36);
      ctx.lineTo(128, 150);
      ctx.stroke();
      break;
  }

  return finalizeTexture(canvas, { repeatX: 1, repeatY: 1 });
}

/**
 * 12. Dark/gold forest-silhouette art frame for Parents' Room bed wall
 */
export function createForestGoldArtTexture(variant = 0) {
  const { canvas, ctx } = makeCanvas(256, 256);
  const bg = ctx.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, '#141B19');
  bg.addColorStop(0.55, '#2A362F');
  bg.addColorStop(1, '#101412');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  // Warm golden sky glow behind trees
  const sun = ctx.createRadialGradient(128, 130, 8, 128, 130, 120);
  sun.addColorStop(0, 'rgba(222,184,96,0.95)');
  sun.addColorStop(0.45, 'rgba(196,154,68,0.45)');
  sun.addColorStop(1, 'rgba(20,27,25,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, 256, 256);

  const rand = seededRandom(700 + variant * 19);
  // Pine silhouettes
  for (let i = 0; i < 14; i++) {
    const tx = 14 + (i / 13) * 228;
    const th = 70 + rand() * 115;
    const tw = 16 + rand() * 16;
    ctx.fillStyle = i % 3 === 0 ? '#0D1210' : '#18211C';
    ctx.beginPath();
    ctx.moveTo(tx, 256 - th);
    ctx.lineTo(tx - tw, 256);
    ctx.lineTo(tx + tw, 256);
    ctx.closePath();
    ctx.fill();
  }

  return finalizeTexture(canvas, { repeatX: 1, repeatY: 1 });
}

/**
 * 13. TV screen texture with subtle Netflix-style red 'N' logo on matte black
 */
export function createTvScreenTexture() {
  const { canvas, ctx } = makeCanvas(512, 288);
  ctx.fillStyle = '#09090B';
  ctx.fillRect(0, 0, 512, 288);

  // Subtle ambient vignette
  const v = ctx.createRadialGradient(256, 144, 15, 256, 144, 240);
  v.addColorStop(0, 'rgba(229,9,20,0.08)');
  v.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, 512, 288);

  // Stylized red N
  const x = 224;
  const y = 84;
  const w = 64;
  const h = 120;
  const bar = 17;
  ctx.fillStyle = '#B80710';
  ctx.fillRect(x, y, bar, h);
  ctx.fillRect(x + w - bar, y, bar, h);

  ctx.fillStyle = '#E50914';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + bar, y);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + w - bar, y + h);
  ctx.closePath();
  ctx.fill();

  return finalizeTexture(canvas, { repeatX: 1, repeatY: 1 });
}

/**
 * 14. Create a subtle outdoor sky/garden backdrop texture for windows
 */
export function createWindowBackdropTexture() {
  const { canvas, ctx } = makeCanvas(512, 256);
  const sky = ctx.createLinearGradient(0, 0, 0, 170);
  sky.addColorStop(0, '#88B4DC');
  sky.addColorStop(1, '#DCEAF5');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 170);

  // Soft clouds
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath();
  ctx.ellipse(120, 62, 65, 22, 0, 0, Math.PI * 2);
  ctx.ellipse(340, 48, 80, 26, 0, 0, Math.PI * 2);
  ctx.fill();

  // Trees/greenery horizon
  const grass = ctx.createLinearGradient(0, 155, 0, 256);
  grass.addColorStop(0, '#5E7C4D');
  grass.addColorStop(1, '#3D5431');
  ctx.fillStyle = grass;
  ctx.fillRect(0, 155, 512, 101);

  return finalizeTexture(canvas, { repeatX: 1, repeatY: 1 });
}

/**
 * 15. Cane / rattan weave pattern (for Living/Dining accents & bathroom vanity)
 */
export function createCaneTexture() {
  const { canvas, ctx } = makeCanvas(128, 128);
  ctx.fillStyle = '#C9AC7E';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#9D7F53';
  ctx.lineWidth = 3;
  for (let i = 0; i < 128; i += 12) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 128);
    ctx.moveTo(0, i);
    ctx.lineTo(128, i);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(235,214,174,0.6)';
  ctx.lineWidth = 2;
  for (let i = -128; i < 256; i += 16) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 128, 128);
    ctx.moveTo(i + 128, 0);
    ctx.lineTo(i, 128);
    ctx.stroke();
  }
  return finalizeTexture(canvas, { repeatX: 2, repeatY: 2 });
}

/**
 * Bundle of shared materials used across the apartment
 */
export function createSharedMaterials() {
  const floorTex = createFloorTileTexture();
  floorTex.repeat.set(1, 1);

  const fluted = createFlutedGlassTextures();

  return {
    textures: {
      floorTex,
      concreteTex: createConcreteTexture(),
      blueStripeTex: createBlueStripeBandTexture(),
      creamMarbleTex: createMarbleLaminateTexture('#EAE4D7', '#CEC4B2', 301),
      greyMarbleTex: createMarbleLaminateTexture('#DCDDE0', '#BCBEC4', 302),
      onyxTex: createOnyxPanelTexture(),
      flutedMap: fluted.map,
      flutedBump: fluted.bumpMap,
      floralBeddingTex: createFloralBeddingTexture(),
      doorWoodTex: createWoodTexture('#7A3B1E', '#57250F', 601),
      espressoWoodTex: createWoodTexture('#3E271E', '#261610', 602),
      oakWoodTex: createWoodTexture('#C4A886', '#9F8360', 603),
      romanBlindTex: createRomanBlindTexture(),
      sportsArtTex: createSportsGridArtTexture(),
      monoArtTex: Array.from({ length: 7 }, (_, i) => createMonoGeoArtTexture(i)),
      forestArtTex: Array.from({ length: 3 }, (_, i) => createForestGoldArtTexture(i)),
      tvTex: createTvScreenTexture(),
      windowBackdropTex: createWindowBackdropTexture(),
      caneTex: createCaneTexture(),
    },
    wallCream: new THREE.MeshStandardMaterial({
      color: 0xefe8d8,
      roughness: 0.9,
      metalness: 0.0,
    }),
    ceilingCream: new THREE.MeshStandardMaterial({
      color: 0xf4efe2,
      roughness: 0.95,
      metalness: 0.0,
    }),
    floorTile: new THREE.MeshStandardMaterial({
      map: floorTex,
      color: 0xffffff,
      roughness: 0.65,
      metalness: 0.02,
    }),
    doorWood: new THREE.MeshStandardMaterial({
      map: createWoodTexture('#7A3B1E', '#57250F', 601),
      roughness: 0.48,
      metalness: 0.04,
    }),
    espressoWood: new THREE.MeshStandardMaterial({
      map: createWoodTexture('#3E271E', '#261610', 602),
      roughness: 0.42,
      metalness: 0.05,
    }),
    oakWood: new THREE.MeshStandardMaterial({
      map: createWoodTexture('#C4A886', '#9F8360', 603),
      roughness: 0.55,
      metalness: 0.02,
    }),
    blackMetal: new THREE.MeshStandardMaterial({
      color: 0x1a1c1e,
      roughness: 0.35,
      metalness: 0.72,
    }),
    whiteFrame: new THREE.MeshStandardMaterial({
      color: 0xf0eee9,
      roughness: 0.45,
      metalness: 0.08,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xc9a35a,
      roughness: 0.25,
      metalness: 0.88,
    }),
    flutedGlass: new THREE.MeshPhysicalMaterial({
      map: fluted.map,
      bumpMap: fluted.bumpMap,
      bumpScale: 0.015,
      color: 0xeaf0f4,
      transparent: true,
      opacity: 0.62,
      roughness: 0.22,
      metalness: 0.05,
      transmission: 0.35,
      thickness: 0.02,
    }),
    clearGlass: new THREE.MeshPhysicalMaterial({
      color: 0xdcebf4,
      transparent: true,
      opacity: 0.22,
      roughness: 0.08,
      metalness: 0.05,
      side: THREE.DoubleSide,
    }),
    mirrorSurface: new THREE.MeshStandardMaterial({
      color: 0xd8dfe2,
      roughness: 0.06,
      metalness: 0.92,
    }),
    ledGlow: new THREE.MeshStandardMaterial({
      color: 0xfff8e6,
      emissive: 0xfff3d1,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    }),
    romanBlind: new THREE.MeshStandardMaterial({
      map: createRomanBlindTexture(),
      roughness: 0.88,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
  };
}
