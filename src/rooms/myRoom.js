import * as THREE from 'three';
import {
  CEIL_H,
  addBox,
  addFramedArt,
  addCeilingLight,
} from './helpers.js';

/**
 * My Room (Top-Left Bedroom: x -3.95..0.00, z -3.90..0.00)
 * Matches photo-12.jpg, photo-13.jpg, photo-14.jpg, photo-15.jpg, photo-17.jpg.
 */
export function buildMyRoom(shared, colliders) {
  const group = new THREE.Group();
  group.name = 'MyRoom';

  const navy = new THREE.MeshStandardMaterial({
    color: 0x1b2b3a,
    roughness: 0.42,
    metalness: 0.08,
  });
  const greyLam = new THREE.MeshStandardMaterial({
    map: shared.textures.greyMarbleTex,
    roughness: 0.55,
    metalness: 0.02,
  });
  const concrete = new THREE.MeshStandardMaterial({
    map: shared.textures.concreteTex,
    roughness: 0.88,
    metalness: 0.0,
  });
  const stripeBand = new THREE.MeshStandardMaterial({
    map: shared.textures.blueStripeTex,
    roughness: 0.72,
    metalness: 0.0,
  });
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
  const chairFabric = new THREE.MeshStandardMaterial({
    color: 0xe8e2d5,
    roughness: 0.86,
  });

  // Ceiling light
  addCeilingLight(group, -1.95, -1.95, 7.2, 9.5, 0xfff2dc);

  // =========================================================================
  // 1. BED WALL — EAST WALL (x = -0.075, z: -3.90..-1.12) facing -X
  // Matches photo-17.jpg (window on left, door hallway on right!)
  // =========================================================================
  // Stepped light-grey concrete accent wall
  addBox(group, 0.05, CEIL_H, 2.75, -0.09, CEIL_H / 2, -2.50, concrete, { castShadow: false });
  addBox(group, 0.06, CEIL_H, 1.35, -0.115, CEIL_H / 2, -2.42, concrete, { castShadow: false });
  // Horizontal blue-and-white vertical-striped molding band
  addBox(group, 0.04, 0.28, 2.72, -0.14, 1.56, -2.50, stripeBand, { castShadow: false });

  // Framed blue/white sports grid art above band
  addFramedArt(group, {
    x: -0.155,
    y: 2.08,
    z: -2.45,
    rotY: -Math.PI / 2,
    width: 0.88,
    height: 0.48,
    texture: shared.textures.sportsArtTex,
    frameColor: 0x4b3220,
    frameWidth: 0.03,
  });

  // Bed centered on East concrete wall (head at x = -0.16, extends toward -X)
  const bedZ = -2.28;
  const bedLen = 2.02;
  const bedW = 1.62;
  const bedCenterX = -0.16 - bedLen / 2;

  // Bed base with navy border trim
  addBox(group, bedLen, 0.28, bedW, bedCenterX, 0.14, bedZ, navy);
  // Floral white mattress/duvet
  addBox(group, bedLen - 0.06, 0.22, bedW - 0.08, bedCenterX - 0.01, 0.36, bedZ, floralMat);
  // Folded floral top sheet band
  addBox(group, 0.52, 0.235, bedW - 0.06, bedCenterX + 0.30, 0.365, bedZ, new THREE.MeshStandardMaterial({
    color: 0xf4f1eb,
    roughness: 0.88,
  }));
  // Vertical-channel beige headboard with navy border
  addBox(group, 0.10, 1.05, bedW + 0.06, -0.19, 0.62, bedZ, navy);
  for (let i = 0; i < 8; i++) {
    const cz = bedZ - bedW / 2 + 0.10 + i * ((bedW - 0.20) / 7);
    addBox(group, 0.08, 0.86, 0.16, -0.22, 0.64, cz, headboardMat);
  }
  // 2 blush/beige pillows
  for (const pz of [-0.36, 0.36]) {
    const pillow = addBox(group, 0.32, 0.16, 0.52, -0.44, 0.56, bedZ + pz, pillowMat);
    pillow.rotation.z = -0.24;
  }
  colliders.push({ xMin: -2.22, xMax: -0.12, zMin: bedZ - bedW / 2 - 0.05, zMax: bedZ + bedW / 2 + 0.05 });

  // Wall-mounted navy folding side table on left of bed (North side: z = -3.45) + white headphones prop
  addBox(group, 0.55, 0.035, 0.56, -0.42, 0.72, -3.44, navy);
  addBox(group, 0.03, 0.34, 0.03, -0.62, 0.53, -3.22, shared.blackMetal);
  addBox(group, 0.03, 0.34, 0.03, -0.62, 0.53, -3.66, shared.blackMetal);
  // White headphones prop
  const hpGroup = new THREE.Group();
  hpGroup.position.set(-0.42, 0.76, -3.44);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.014, 10, 20, Math.PI), shared.whiteFrame);
  band.rotation.x = Math.PI / 2;
  const cupL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 14), shared.whiteFrame);
  cupL.rotation.z = Math.PI / 2;
  cupL.position.set(-0.075, 0, 0.02);
  const cupR = cupL.clone();
  cupR.position.x = 0.075;
  hpGroup.add(band, cupL, cupR);
  group.add(hpGroup);

  // =========================================================================
  // 2. GALLERY & STUDY WALL — SOUTH WALL (z = -0.08, x: -3.95..0.0) facing -Z
  // Matches photo-14.jpg & photo-15.jpg
  // =========================================================================
  // Top navy horizontal trim strip
  addBox(group, 2.72, 0.05, 0.04, -1.55, 2.28, -0.09, navy, { castShadow: false });

  // 7-piece monochrome geometric wall art cluster
  const artSpecs = [
    { x: -1.75, y: 1.82, w: 0.30, h: 0.34, i: 0 },
    { x: -1.35, y: 1.72, w: 0.42, h: 0.46, i: 1 },
    { x: -0.95, y: 1.88, w: 0.24, h: 0.26, i: 2 },
    { x: -1.80, y: 1.40, w: 0.36, h: 0.36, i: 3 },
    { x: -1.35, y: 1.24, w: 0.40, h: 0.40, i: 4 },
    { x: -0.95, y: 1.46, w: 0.28, h: 0.32, i: 5 },
    { x: -1.80, y: 1.06, w: 0.22, h: 0.22, i: 6 },
  ];
  artSpecs.forEach((a) => {
    addFramedArt(group, {
      x: a.x,
      y: a.y,
      z: -0.10,
      rotY: Math.PI,
      width: a.w,
      height: a.h,
      texture: shared.textures.monoArtTex[a.i],
      frameColor: 0x1a1c1e,
      frameWidth: 0.02,
    });
  });

  // L-shaped navy study desk in South-West corner (along South wall x -3.86..-2.22)
  addBox(group, 1.66, 0.045, 0.56, -3.04, 0.74, -0.36, navy);
  // Drawer return connecting to window seat
  addBox(group, 0.52, 0.72, 0.54, -3.60, 0.36, -0.36, greyLam);
  // Wall bracket support legs
  addBox(group, 0.03, 0.68, 0.03, -2.26, 0.38, -0.16, shared.blackMetal);
  addBox(group, 0.03, 0.03, 0.45, -2.26, 0.68, -0.36, shared.blackMetal);

  // Laptop prop on desk
  addBox(group, 0.34, 0.015, 0.23, -2.72, 0.77, -0.36, shared.blackMetal);
  const lid = addBox(group, 0.34, 0.22, 0.012, -2.72, 0.87, -0.255, shared.blackMetal);
  lid.rotation.x = -0.22;
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.31, 0.19),
    new THREE.MeshStandardMaterial({ color: 0x3b6e9c, emissive: 0x1d3f5e, emissiveIntensity: 0.6 })
  );
  screen.position.set(-2.72, 0.87, -0.264);
  screen.rotation.set(0.22, Math.PI, 0);
  group.add(screen);

  // Stack of books prop
  addBox(group, 0.22, 0.035, 0.16, -3.18, 0.78, -0.36, navy);
  addBox(group, 0.19, 0.03, 0.14, -3.18, 0.812, -0.36, shared.whiteFrame);

  // Curved cream study chair
  const chair = new THREE.Group();
  chair.position.set(-2.74, 0, -0.92);
  chair.rotation.y = Math.PI + 0.18;
  addBox(chair, 0.48, 0.06, 0.46, 0, 0.46, 0, chairFabric);
  addBox(chair, 0.48, 0.38, 0.06, 0, 0.66, -0.21, chairFabric);
  for (const lx of [-0.18, 0.18]) {
    for (const lz of [-0.17, 0.17]) {
      addBox(chair, 0.03, 0.44, 0.03, lx, 0.22, lz, shared.espressoWood);
    }
  }
  group.add(chair);

  // Floating navy shelf above desk
  addBox(group, 1.62, 0.032, 0.20, -3.05, 1.44, -0.18, navy);

  // Overhead cabinet: light-grey side doors + 2 central black-framed fluted glass doors
  const ocY = 1.98;
  addBox(group, 1.64, 0.64, 0.34, -3.05, ocY, -0.25, navy);
  addBox(group, 0.40, 0.60, 0.02, -3.65, ocY, -0.43, greyLam);
  addBox(group, 0.40, 0.60, 0.02, -2.45, ocY, -0.43, greyLam);
  // Central fluted glass doors
  for (const gx of [-3.24, -2.86]) {
    addBox(group, 0.36, 0.60, 0.025, gx, ocY, -0.43, shared.blackMetal);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.30, 0.52), shared.flutedGlass);
    pane.position.set(gx, ocY, -0.445);
    pane.rotation.y = Math.PI;
    group.add(pane);
  }
  colliders.push({ xMin: -3.90, xMax: -2.20, zMin: -0.68, zMax: -0.04 });

  // =========================================================================
  // 3. WINDOW SEAT & L-WARDROBE (West wall x = -3.95 & North wall z = -3.90)
  // Matches photo-12.jpg, photo-13.jpg, photo-14.jpg
  // =========================================================================
  // Built-in white-cushioned window seat beneath West window (z: -2.85..-1.40)
  addBox(group, 0.58, 0.44, 1.48, -3.58, 0.22, -2.06, greyLam);
  addBox(group, 0.58, 0.10, 1.44, -3.58, 0.49, -2.06, new THREE.MeshStandardMaterial({ color: 0xf6f5f2, roughness: 0.85 }));
  colliders.push({ xMin: -3.92, xMax: -3.26, zMin: -2.85, zMax: -1.32 });

  // West wing of L-wardrobe: fluted glass display over 2 drawers + 2-door solid grey wardrobe + loft
  const westWDepth = 0.60;
  // Display cabinet bay (z: -3.32..-2.78)
  addBox(group, westWDepth, CEIL_H, 0.58, -3.58, CEIL_H / 2, -3.05, navy);
  // 2 lower drawers
  addBox(group, 0.025, 0.24, 0.54, -3.27, 0.18, -3.05, greyLam);
  addBox(group, 0.025, 0.24, 0.54, -3.27, 0.45, -3.05, greyLam);
  // Fluted glass doors above drawers
  for (const gz of [-3.18, -2.92]) {
    addBox(group, 0.03, 1.56, 0.25, -3.27, 1.38, gz, shared.blackMetal);
    const gp = new THREE.Mesh(new THREE.PlaneGeometry(0.20, 1.46), shared.flutedGlass);
    gp.position.set(-3.252, 1.38, gz);
    gp.rotation.y = Math.PI / 2;
    group.add(gp);
  }
  // Overhead loft
  addBox(group, 0.025, 0.52, 0.54, -3.27, 2.52, -3.05, greyLam);

  // North wing of L-wardrobe (along z = -3.82, x: -3.88..-2.48)
  // Corner + 2-door grey wardrobe + LED-bordered full-length mirror + curved navy open shelves
  addBox(group, 1.42, CEIL_H, 0.58, -3.17, CEIL_H / 2, -3.54, navy);
  // Solid grey door
  addBox(group, 0.46, 2.15, 0.025, -3.58, 1.12, -3.24, greyLam);
  // LED-bordered full-length mirror door facing South (+Z)
  addBox(group, 0.52, 2.15, 0.03, -3.05, 1.12, -3.24, shared.mirrorSurface);
  const ledX = -3.05;
  addBox(group, 0.42, 0.018, 0.036, ledX, 2.02, -3.235, shared.ledGlow, { castShadow: false });
  addBox(group, 0.42, 0.018, 0.036, ledX, 0.24, -3.235, shared.ledGlow, { castShadow: false });
  addBox(group, 0.018, 1.78, 0.036, ledX - 0.20, 1.13, -3.235, shared.ledGlow, { castShadow: false });
  addBox(group, 0.018, 1.78, 0.036, ledX + 0.20, 1.13, -3.235, shared.ledGlow, { castShadow: false });
  // Overhead loft facing South
  addBox(group, 1.36, 0.54, 0.025, -3.17, 2.54, -3.24, greyLam);
  // Curved navy open end shelves facing the bed (+X)
  for (let s = 0; s < 5; s++) {
    const shelf = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.03, 18, 1, false, 0, Math.PI / 2),
      navy
    );
    shelf.position.set(-2.46, 0.42 + s * 0.42, -3.54);
    shelf.rotation.y = Math.PI / 2;
    group.add(shelf);
  }
  colliders.push({ xMin: -3.92, xMax: -2.40, zMin: -3.88, zMax: -3.20 });

  return group;
}
