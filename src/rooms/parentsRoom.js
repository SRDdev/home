import * as THREE from 'three';
import {
  CEIL_H,
  addBox,
  addFramedArt,
  addCeilingLight,
} from './helpers.js';

/**
 * Parents' Room (Bottom-Left Bedroom: x -4.25..0.00, z 3.15..6.70)
 * Matches photo-19.jpg (bed & L-wardrobe) and photo-20.jpg (TV, desk & dressing mirror).
 * Returns `{ group, setMirrorOption }` to live-toggle `Mirror_Option_A` vs `Mirror_Option_B`.
 */
export function buildParentsRoom(shared, colliders) {
  const group = new THREE.Group();
  group.name = 'ParentsRoom';

  const sage = new THREE.MeshStandardMaterial({
    color: 0x7a8e7e,
    roughness: 0.52,
    metalness: 0.04,
  });
  const marbled = new THREE.MeshStandardMaterial({
    map: shared.textures.onyxTex,
    roughness: 0.40,
    metalness: 0.04,
  });
  const oak = shared.oakWood;
  const black = shared.blackMetal;
  const headboardMat = new THREE.MeshStandardMaterial({
    color: 0xd9d2c4,
    roughness: 0.88,
  });
  const floralMat = new THREE.MeshStandardMaterial({
    map: shared.textures.floralBeddingTex,
    roughness: 0.85,
  });
  const pillowMat = new THREE.MeshStandardMaterial({
    color: 0xe6d6c7,
    roughness: 0.88,
  });
  const curtainMat = new THREE.MeshStandardMaterial({
    color: 0x9b9082,
    roughness: 0.9,
  });
  const chairFabric = new THREE.MeshStandardMaterial({
    color: 0xe8e2d5,
    roughness: 0.86,
  });

  // Warm ceiling light
  addCeilingLight(group, -2.10, 4.90, 7.2, 10.0, 0xfff2dc);

  // =========================================================================
  // 1. WEST WALL CURTAINS (flanking large sliding window at x = -4.25, z: 4.05..6.05)
  // =========================================================================
  for (const cz of [3.96, 6.14]) {
    const curtain = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.55, 0.34), curtainMat);
    curtain.position.set(-4.08, 1.32, cz);
    curtain.castShadow = true;
    group.add(curtain);
  }

  // =========================================================================
  // 2. BED & L-WARDROBE WALL — SOUTH WALL (z = 6.62) facing North (-Z)
  // Matches photo-19.jpg: L-wardrobe on LEFT (East side), bed center, window on RIGHT (West side)
  // =========================================================================
  // Vertical slatted light-wood wainscoting behind bed
  const wainW = 2.68;
  const wainX = -2.68;
  addBox(group, wainW, 1.24, 0.03, wainX, 0.62, 6.60, oak, { castShadow: false });
  for (let i = 0; i < 24; i++) {
    const sx = wainX - wainW / 2 + 0.05 + i * (wainW / 24);
    addBox(group, 0.035, 1.24, 0.045, sx, 0.62, 6.585, new THREE.MeshStandardMaterial({ color: 0xe8dfd0, roughness: 0.85 }), { castShadow: false });
  }

  // 3 dark/gold forest-silhouette art frames centered above bed
  const bedX = -2.48;
  for (let i = 0; i < 3; i++) {
    addFramedArt(group, {
      x: bedX - 0.56 + i * 0.56,
      y: 1.76,
      z: 6.59,
      rotY: Math.PI,
      width: 0.42,
      height: 0.44,
      texture: shared.textures.forestArtTex[i],
      frameColor: 0x3b2d22,
      frameWidth: 0.024,
    });
  }

  // Sage/oak bed frame with vertical-channel beige headboard & floral bedding
  const bedW = 1.66;
  const bedL = 2.02;
  const bedCenterZ = 6.56 - bedL / 2;
  addBox(group, bedW, 0.30, bedL, bedX, 0.15, bedCenterZ, sage);
  addBox(group, bedW + 0.04, 0.05, bedL + 0.04, bedX, 0.32, bedCenterZ, oak);
  addBox(group, bedW - 0.08, 0.22, bedL - 0.08, bedX, 0.42, bedCenterZ + 0.01, floralMat);
  // Headboard
  addBox(group, bedW + 0.06, 1.02, 0.09, bedX, 0.60, 6.55, oak);
  for (let i = 0; i < 8; i++) {
    const px = bedX - bedW / 2 + 0.11 + i * ((bedW - 0.22) / 7);
    addBox(group, 0.16, 0.86, 0.07, px, 0.62, 6.52, headboardMat);
  }
  // 2 pillows
  for (const dx of [-0.36, 0.36]) {
    const p = addBox(group, 0.52, 0.16, 0.30, bedX + dx, 0.62, 6.26, pillowMat);
    p.rotation.x = 0.22;
  }
  colliders.push({ xMin: bedX - bedW / 2 - 0.06, xMax: bedX + bedW / 2 + 0.06, zMin: 6.56 - bedL - 0.04, zMax: 6.66 });

  // 2-tier nightstand on right (West side of bed) + 2 staggered brass/white globe pendant lights
  addBox(group, 0.52, 0.66, 0.44, -3.58, 0.33, 6.32, oak);
  addBox(group, 0.48, 0.22, 0.42, -3.58, 0.16, 6.30, sage);
  for (const [px, py, len] of [[-3.52, 1.56, 1.32], [-3.74, 1.30, 1.58]]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, len, 8), black);
    cord.position.set(px, CEIL_H - len / 2, 6.22);
    const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.12, 14), shared.brass);
    holder.position.set(px, py + 0.12, 6.22);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 16), shared.ledGlow);
    globe.position.set(px, py, 6.22);
    group.add(cord, holder, globe);
  }
  const pendantGlow = new THREE.PointLight(0xffe7b8, 2.2, 4.0, 1.5);
  pendantGlow.position.set(-3.60, 1.40, 6.18);
  group.add(pendantGlow);

  // L-shaped floor-to-ceiling sage & marbled-white wardrobe (South-East corner, East of bed)
  // South wing: x -1.35..-0.08, z 6.02..6.62 (front faces -Z)
  addBox(group, 1.28, CEIL_H, 0.60, -0.72, CEIL_H / 2, 6.32, sage);
  for (const dx of [-1.02, -0.44]) {
    addBox(group, 0.54, 1.92, 0.025, dx, 1.22, 6.01, marbled);
    // Thin black handles
    addBox(group, 0.018, 0.24, 0.025, dx < -0.7 ? dx + 0.22 : dx - 0.22, 1.08, 5.99, black);
  }
  // Slatted light-wood base skirting
  addBox(group, 1.28, 0.24, 0.03, -0.72, 0.12, 6.01, oak);
  for (let i = 0; i < 16; i++) {
    addBox(group, 0.02, 0.24, 0.04, -1.30 + i * 0.078, 0.12, 6.005, black, { castShadow: false });
  }
  // Overhead loft
  addBox(group, 1.24, 0.52, 0.025, -0.72, 2.58, 6.01, marbled);
  addBox(group, 1.28, 0.05, 0.62, -0.72, 2.24, 6.32, oak);

  // East wing of L-wardrobe: x -0.68..-0.08, z 5.45..6.05 (front faces -X)
  addBox(group, 0.60, CEIL_H, 0.60, -0.38, CEIL_H / 2, 5.75, sage);
  addBox(group, 0.025, 1.92, 0.54, -0.69, 1.22, 5.75, marbled);
  addBox(group, 0.03, 0.24, 0.60, -0.69, 0.12, 5.75, oak);
  addBox(group, 0.025, 0.52, 0.56, -0.69, 2.58, 5.75, marbled);
  colliders.push({ xMin: -1.38, xMax: -0.02, zMin: 5.42, zMax: 6.66 });

  // =========================================================================
  // 3. TV, DESK & DRESSING WALL — NORTH WALL (z = 3.22) facing South (+Z)
  // Matches photo-20.jpg: Desk (left/West), TV unit (center), Dressing Mirror (right/East)
  // =========================================================================
  const wallZ = 3.22;

  // Left: Oak/sage study desk + curved cream chair + floating shelf + 3 rounded-trim overhead cabinets
  addBox(group, 1.32, 0.05, 0.58, -3.44, 0.74, wallZ + 0.30, oak);
  addBox(group, 0.38, 0.72, 0.56, -3.90, 0.36, wallZ + 0.30, sage);
  addBox(group, 0.28, 0.56, 0.02, -3.90, 0.34, wallZ + 0.59, marbled);
  addBox(group, 0.88, 0.12, 0.02, -3.26, 0.65, wallZ + 0.59, sage);
  addBox(group, 0.04, 0.72, 0.54, -2.80, 0.36, wallZ + 0.30, oak);
  // Floating shelf
  addBox(group, 1.26, 0.03, 0.22, -3.44, 1.44, wallZ + 0.12, oak);
  // 3 overhead rounded-trim cabinets
  for (let i = 0; i < 3; i++) {
    const cx = -3.86 + i * 0.43;
    addBox(group, 0.42, 0.58, 0.32, cx, 1.98, wallZ + 0.16, sage);
    addBox(group, 0.34, 0.48, 0.02, cx, 1.98, wallZ + 0.33, marbled);
  }
  // Curved cream chair
  const pChair = new THREE.Group();
  pChair.position.set(-3.32, 0, wallZ + 0.78);
  addBox(pChair, 0.48, 0.06, 0.46, 0, 0.46, 0, chairFabric);
  addBox(pChair, 0.48, 0.38, 0.06, 0, 0.66, 0.21, chairFabric);
  for (const lx of [-0.18, 0.18]) {
    for (const lz of [-0.17, 0.17]) {
      addBox(pChair, 0.03, 0.44, 0.03, lx, 0.22, lz, shared.espressoWood);
    }
  }
  group.add(pChair);

  // Center: Wall-mounted TV framed by 2 cabinets above and 2 below
  const tvX = -2.26;
  // Lower 2 cabinets
  for (const dx of [-0.26, 0.26]) {
    addBox(group, 0.50, 0.68, 0.36, tvX + dx, 0.36, wallZ + 0.18, sage);
    addBox(group, 0.40, 0.54, 0.02, tvX + dx, 0.36, wallZ + 0.37, marbled);
  }
  // TV backing frame + screen with subtle red 'N' logo
  addBox(group, 1.02, 0.66, 0.08, tvX, 1.18, wallZ + 0.10, oak);
  const tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 0.54),
    new THREE.MeshStandardMaterial({ map: shared.textures.tvTex, roughness: 0.22, metalness: 0.15 })
  );
  tvScreen.position.set(tvX, 1.18, wallZ + 0.15);
  group.add(tvScreen);
  // Upper 2 cabinets
  for (const dx of [-0.26, 0.26]) {
    addBox(group, 0.50, 0.58, 0.32, tvX + dx, 1.98, wallZ + 0.16, sage);
    addBox(group, 0.40, 0.48, 0.02, tvX + dx, 1.98, wallZ + 0.33, marbled);
  }
  colliders.push({ xMin: -4.16, xMax: -1.70, zMin: 3.16, zMax: 3.84 });

  // =========================================================================
  // 4. TOGGLEABLE DRESSING MIRROR SECTION (x: -1.70..-1.12, z: 3.22..3.60)
  // =========================================================================
  const mirrorX = -1.42;
  const mirrorOptionA = new THREE.Group();
  mirrorOptionA.name = 'Mirror_Option_A';

  // Option A: Full-height LED-lit mirror panel with concealed wooden shelving behind right side
  addBox(mirrorOptionA, 0.56, 2.28, 0.34, mirrorX, 1.14, wallZ + 0.17, oak);
  // Full-height mirror on front
  addBox(mirrorOptionA, 0.44, 2.08, 0.025, mirrorX - 0.02, 1.14, wallZ + 0.35, shared.mirrorSurface);
  // LED border frame
  addBox(mirrorOptionA, 0.38, 0.018, 0.032, mirrorX - 0.02, 2.08, wallZ + 0.355, shared.ledGlow, { castShadow: false });
  addBox(mirrorOptionA, 0.38, 0.018, 0.032, mirrorX - 0.02, 0.22, wallZ + 0.355, shared.ledGlow, { castShadow: false });
  addBox(mirrorOptionA, 0.018, 1.86, 0.032, mirrorX - 0.20, 1.15, wallZ + 0.355, shared.ledGlow, { castShadow: false });
  addBox(mirrorOptionA, 0.018, 1.86, 0.032, mirrorX + 0.16, 1.15, wallZ + 0.355, shared.ledGlow, { castShadow: false });
  // Concealed wooden shelving peeking behind right edge
  for (let s = 0; s < 5; s++) {
    addBox(mirrorOptionA, 0.16, 0.03, 0.28, mirrorX + 0.22, 0.42 + s * 0.40, wallZ + 0.16, oak);
  }
  group.add(mirrorOptionA);

  // Option B: Exposed narrow wooden shelves on left + shorter LED-lit mirror + 2 sage drawers underneath
  const mirrorOptionB = new THREE.Group();
  mirrorOptionB.name = 'Mirror_Option_B';
  // Left narrow exposed shelving column
  addBox(mirrorOptionB, 0.20, 2.28, 0.32, mirrorX - 0.19, 1.14, wallZ + 0.16, oak);
  for (let s = 0; s < 6; s++) {
    addBox(mirrorOptionB, 0.18, 0.028, 0.30, mirrorX - 0.19, 0.34 + s * 0.34, wallZ + 0.16, shared.espressoWood);
  }
  // Right column: 2 sage drawers at bottom + shorter LED-lit mirror above
  addBox(mirrorOptionB, 0.38, 0.48, 0.34, mirrorX + 0.10, 0.24, wallZ + 0.17, sage);
  addBox(mirrorOptionB, 0.34, 0.19, 0.02, mirrorX + 0.10, 0.14, wallZ + 0.35, marbled);
  addBox(mirrorOptionB, 0.34, 0.19, 0.02, mirrorX + 0.10, 0.36, wallZ + 0.35, marbled);
  // Shorter mirror panel
  addBox(mirrorOptionB, 0.38, 1.76, 0.06, mirrorX + 0.10, 1.38, wallZ + 0.18, oak);
  addBox(mirrorOptionB, 0.34, 1.62, 0.025, mirrorX + 0.10, 1.38, wallZ + 0.22, shared.mirrorSurface);
  addBox(mirrorOptionB, 0.28, 0.018, 0.032, mirrorX + 0.10, 2.12, wallZ + 0.225, shared.ledGlow, { castShadow: false });
  addBox(mirrorOptionB, 0.28, 0.018, 0.032, mirrorX + 0.10, 0.64, wallZ + 0.225, shared.ledGlow, { castShadow: false });
  addBox(mirrorOptionB, 0.018, 1.48, 0.032, mirrorX - 0.03, 1.38, wallZ + 0.225, shared.ledGlow, { castShadow: false });
  addBox(mirrorOptionB, 0.018, 1.48, 0.032, mirrorX + 0.23, 1.38, wallZ + 0.225, shared.ledGlow, { castShadow: false });
  mirrorOptionB.visible = false;
  group.add(mirrorOptionB);

  colliders.push({ xMin: -1.72, xMax: -1.10, zMin: 3.16, zMax: 3.62 });

  function setMirrorOption(option) {
    const isA = option === 'A';
    mirrorOptionA.visible = isA;
    mirrorOptionB.visible = !isA;
  }

  return { group, setMirrorOption };
}
