import * as THREE from 'three';
import {
  CEIL_H,
  WALL_T,
  ROOMS,
  addBox,
  addWallSegment,
  addWindowUnit,
  addHingedDoor,
  addCeilingLight,
} from './helpers.js';

function addFloorRect(parent, xMin, xMax, zMin, zMax, shared, tint = 0xffffff) {
  const w = xMax - xMin;
  const d = zMax - zMin;
  const tex = shared.textures.floorTex.clone();
  tex.needsUpdate = true;
  tex.repeat.set(Math.max(1, w / 1.2), Math.max(1, d / 1.2));
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    color: tint,
    roughness: 0.65,
    metalness: 0.02,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set((xMin + xMax) / 2, 0.0, (zMin + zMax) / 2);
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/**
 * Builds the entire connected apartment shell:
 * - Tiled floors for every room
 * - Ceiling group (hidden automatically during Dollhouse/Top-Down view)
 * - Exterior & interior walls with open doorways and window cutouts
 * - Hinged wooden doors opened at 75°
 * - Minimalist connecting spaces (Living/Dining, Kitchen, Dry Balcony, Main Balcony, Toilets)
 */
export function buildApartmentShell(shared, colliders) {
  const group = new THREE.Group();
  group.name = 'ApartmentShell';

  const ceilingGroup = new THREE.Group();
  ceilingGroup.name = 'Ceilings';
  group.add(ceilingGroup);

  const wallMat = shared.wallCream;
  const T = WALL_T;
  const H = CEIL_H;

  // --- FLOORS ---
  Object.values(ROOMS).forEach((r) => {
    const isBalcony = r.name.includes('Balcony');
    const isToilet = r.name.includes('Toilet');
    const tint = isBalcony ? 0xd2cbc0 : isToilet ? 0xe9e4da : 0xffffff;
    addFloorRect(group, r.xMin, r.xMax, r.zMin, r.zMax, shared, tint);

    // Add ceiling slab per room (inside ceilingGroup so Top-Down hides it cleanly)
    const cw = r.xMax - r.xMin;
    const cd = r.zMax - r.zMin;
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(cw, cd), shared.ceilingCream);
    ceil.rotation.x = Math.PI / 2;
    ceil.position.set((r.xMin + r.xMax) / 2, H, (r.zMin + r.zMax) / 2);
    ceilingGroup.add(ceil);
  });

  // Baseboards along major rooms aren't strictly required on shell, kept clean & minimal

  // =========================================================================
  // 1. MY ROOM (x: -3.95..0.0, z: -3.90..0.0)
  // =========================================================================
  // North wall (z = -3.90) with window at x: -2.40..-0.95
  addWallSegment(group, -3.95, -3.90, -2.40, -3.90, 0, H, T, wallMat, colliders);
  addWallSegment(group, -0.95, -3.90, 0.0, -3.90, 0, H, T, wallMat, colliders);
  addWallSegment(group, -2.40, -3.90, -0.95, -3.90, 0, 0.72, T, wallMat, colliders);
  addWallSegment(group, -2.40, -3.90, -0.95, -3.90, 2.25, H, T, wallMat);
  addWindowUnit(group, {
    x: -1.675,
    y: 1.485,
    z: -3.90,
    width: 1.45,
    height: 1.53,
    axis: 'x',
    outwardSign: -1,
    shared,
    withRomanBlind: true,
    blindDropRatio: 0.48,
  });

  // West wall (x = -3.95) with window at z: -2.95..-1.55
  addWallSegment(group, -3.95, -3.90, -3.95, -2.95, 0, H, T, wallMat, colliders);
  addWallSegment(group, -3.95, -1.55, -3.95, 0.0, 0, H, T, wallMat, colliders);
  addWallSegment(group, -3.95, -2.95, -3.95, -1.55, 0, 0.72, T, wallMat, colliders);
  addWallSegment(group, -3.95, -2.95, -3.95, -1.55, 2.25, H, T, wallMat);
  addWindowUnit(group, {
    x: -3.95,
    y: 1.485,
    z: -2.25,
    width: 1.40,
    height: 1.53,
    axis: 'z',
    outwardSign: -1,
    shared,
    withRomanBlind: true,
    blindDropRatio: 0.50,
  });

  // South wall (z = 0.0) between My Room & outside/God's Room
  addWallSegment(group, -3.95, 0.0, 0.0, 0.0, 0, H, T, wallMat, colliders);

  // East wall (x = 0.0) shared with Upper Toilet (-3.90..-1.45) and doorway (-1.05..-0.15)
  addWallSegment(group, 0.0, -3.90, 0.0, -1.05, 0, H, T, wallMat, colliders);
  addWallSegment(group, 0.0, -0.15, 0.0, 0.0, 0, H, T, wallMat, colliders);
  addWallSegment(group, 0.0, -1.05, 0.0, -0.15, 2.15, H, T, wallMat); // door header
  addHingedDoor(group, {
    hingeX: -0.04,
    hingeZ: -1.03,
    width: 0.86,
    height: 2.15,
    closedAngle: -Math.PI / 2,
    openDeg: -75,
    shared,
  });

  // =========================================================================
  // 2. GOD'S ROOM (x: -2.40..0.0, z: 0.0..3.15)
  // =========================================================================
  // West wall (x = -2.40) with centered window z: 0.90..2.25
  addWallSegment(group, -2.40, 0.0, -2.40, 0.90, 0, H, T, wallMat, colliders);
  addWallSegment(group, -2.40, 2.25, -2.40, 3.15, 0, H, T, wallMat, colliders);
  addWallSegment(group, -2.40, 0.90, -2.40, 2.25, 0, 0.82, T, wallMat, colliders);
  addWallSegment(group, -2.40, 0.90, -2.40, 2.25, 2.25, H, T, wallMat);
  addWindowUnit(group, {
    x: -2.40,
    y: 1.535,
    z: 1.575,
    width: 1.35,
    height: 1.43,
    axis: 'z',
    outwardSign: -1,
    shared,
    withRomanBlind: true,
    blindDropRatio: 0.62,
  });

  // South wall (z = 3.15) separating God's Room & Parents' Room
  addWallSegment(group, -2.40, 3.15, 0.0, 3.15, 0, H, T, wallMat, colliders);

  // East wall (x = 0.0) with doorway near North-East corner (z: 0.25..1.15)
  addWallSegment(group, 0.0, 0.0, 0.0, 0.25, 0, H, T, wallMat, colliders);
  addWallSegment(group, 0.0, 1.15, 0.0, 3.15, 0, H, T, wallMat, colliders);
  addWallSegment(group, 0.0, 0.25, 0.0, 1.15, 2.15, H, T, wallMat);
  addHingedDoor(group, {
    hingeX: -0.04,
    hingeZ: 0.27,
    width: 0.86,
    height: 2.15,
    closedAngle: -Math.PI / 2,
    openDeg: -75,
    shared,
  });

  // =========================================================================
  // 3. PARENTS' ROOM (x: -4.25..0.0, z: 3.15..6.70)
  // =========================================================================
  // North wall extension (-4.25..-2.40)
  addWallSegment(group, -4.25, 3.15, -2.40, 3.15, 0, H, T, wallMat, colliders);
  // South wall (z = 6.70)
  addWallSegment(group, -4.25, 6.70, 0.0, 6.70, 0, H, T, wallMat, colliders);

  // West wall (x = -4.25) with large sliding window/balcony door (z: 4.05..6.05)
  addWallSegment(group, -4.25, 3.15, -4.25, 4.05, 0, H, T, wallMat, colliders);
  addWallSegment(group, -4.25, 6.05, -4.25, 6.70, 0, H, T, wallMat, colliders);
  addWallSegment(group, -4.25, 4.05, -4.25, 6.05, 0, 0.25, T, wallMat, colliders);
  addWallSegment(group, -4.25, 4.05, -4.25, 6.05, 2.30, H, T, wallMat);
  addWindowUnit(group, {
    x: -4.25,
    y: 1.275,
    z: 5.05,
    width: 2.00,
    height: 2.05,
    axis: 'z',
    outwardSign: -1,
    shared,
    withRomanBlind: false,
  });

  // East wall (x = 0.0) with entrance door (z: 3.32..4.22) and toilet door (z: 4.65..5.40)
  addWallSegment(group, 0.0, 3.15, 0.0, 3.32, 0, H, T, wallMat, colliders);
  addWallSegment(group, 0.0, 4.22, 0.0, 4.65, 0, H, T, wallMat, colliders);
  addWallSegment(group, 0.0, 5.40, 0.0, 6.70, 0, H, T, wallMat, colliders);
  addWallSegment(group, 0.0, 3.32, 0.0, 4.22, 2.15, H, T, wallMat);
  addWallSegment(group, 0.0, 4.65, 0.0, 5.40, 2.15, H, T, wallMat);
  addHingedDoor(group, {
    hingeX: -0.04,
    hingeZ: 3.34,
    width: 0.86,
    height: 2.15,
    closedAngle: -Math.PI / 2,
    openDeg: -75,
    shared,
  });
  addHingedDoor(group, {
    hingeX: 0.04,
    hingeZ: 4.67,
    width: 0.72,
    height: 2.15,
    closedAngle: -Math.PI / 2,
    openDeg: 75,
    shared,
  });

  // =========================================================================
  // 4. UPPER TOILET (x: 0.0..1.50, z: -3.90..-1.45)
  // =========================================================================
  addWallSegment(group, 0.0, -3.90, 1.50, -3.90, 0, H, T, wallMat, colliders);
  addWallSegment(group, 1.50, -3.90, 1.50, -1.45, 0, H, T, wallMat, colliders);
  addWallSegment(group, 0.0, -1.45, 0.35, -1.45, 0, H, T, wallMat, colliders);
  addWallSegment(group, 1.10, -1.45, 1.50, -1.45, 0, H, T, wallMat, colliders);
  addWallSegment(group, 0.35, -1.45, 1.10, -1.45, 2.15, H, T, wallMat);
  addHingedDoor(group, {
    hingeX: 0.37,
    hingeZ: -1.49,
    width: 0.72,
    height: 2.15,
    closedAngle: 0,
    openDeg: 75,
    shared,
  });

  // =========================================================================
  // 5. PARENTS' TOILET (x: 0.0..1.50, z: 4.25..6.70)
  // =========================================================================
  addWallSegment(group, 0.0, 4.25, 1.50, 4.25, 0, H, T, wallMat, colliders);
  addWallSegment(group, 1.50, 4.25, 1.50, 6.70, 0, H, T, wallMat, colliders);
  addWallSegment(group, 0.0, 6.70, 1.50, 6.70, 0, H, T, wallMat, colliders);

  // =========================================================================
  // 6. KITCHEN (x: 1.65..4.10, z: -2.55..0.0) & DRY BALCONY (z: -3.45..-2.55)
  // =========================================================================
  addWallSegment(group, 1.65, -3.45, 1.65, 0.0, 0, H, T, wallMat, colliders);
  addWallSegment(group, 4.10, -3.45, 4.10, 0.0, 0, H, T, wallMat, colliders);
  // Dry balcony outer wall with louvered/window opening
  addWallSegment(group, 1.65, -3.45, 4.10, -3.45, 0, 1.10, T, wallMat, colliders);
  addWindowUnit(group, {
    x: 2.875,
    y: 1.85,
    z: -3.45,
    width: 2.10,
    height: 1.45,
    axis: 'x',
    outwardSign: -1,
    shared,
    withRomanBlind: false,
  });
  // Partition between kitchen & dry balcony with open doorway
  addWallSegment(group, 1.65, -2.55, 2.20, -2.55, 0, H, T, wallMat, colliders);
  addWallSegment(group, 3.30, -2.55, 4.10, -2.55, 0, H, T, wallMat, colliders);
  addWallSegment(group, 2.20, -2.55, 3.30, -2.55, 2.20, H, T, wallMat);

  // Minimalist kitchen counter hint (keeps walkthrough unobstructed)
  addBox(group, 0.62, 0.86, 2.35, 3.74, 0.43, -1.30, new THREE.MeshStandardMaterial({ color: 0xebe6dc, roughness: 0.5 }));
  addBox(group, 0.66, 0.04, 2.38, 3.73, 0.88, -1.30, new THREE.MeshStandardMaterial({ color: 0x3b3834, roughness: 0.3 }));

  // =========================================================================
  // 7. MAIN BALCONY (x: 4.10..6.80, z: -1.80..0.0)
  // =========================================================================
  addWallSegment(group, 4.10, -1.80, 6.80, -1.80, 0, 1.05, T, wallMat, colliders);
  // Glass railing above parapet
  const rail = new THREE.Mesh(new THREE.BoxGeometry(2.70, 0.25, 0.04), shared.clearGlass);
  rail.position.set(5.45, 1.18, -1.80);
  group.add(rail);
  addWallSegment(group, 6.80, -1.80, 6.80, 0.0, 0, H, T, wallMat, colliders);

  // Wide sliding glass opening between Living/Dining and Main Balcony
  addWallSegment(group, 4.10, 0.0, 4.35, 0.0, 0, H, T, wallMat, colliders);
  addWallSegment(group, 6.55, 0.0, 6.80, 0.0, 0, H, T, wallMat, colliders);
  addWallSegment(group, 4.35, 0.0, 6.55, 0.0, 2.30, H, T, wallMat);
  addWindowUnit(group, {
    x: 5.45,
    y: 1.15,
    z: 0.0,
    width: 2.20,
    height: 2.30,
    axis: 'x',
    outwardSign: -1,
    shared,
    withRomanBlind: false,
  });

  // =========================================================================
  // 8. LIVING / DINING (x: 0.0..6.80, z: 0.0..3.65)
  // =========================================================================
  // East outer wall (x = 6.80)
  addWallSegment(group, 6.80, 0.0, 6.80, 3.65, 0, H, T, wallMat, colliders);
  // South wall (z = 3.65) with main entrance at x: 5.65..6.55
  addWallSegment(group, 1.65, 3.65, 5.65, 3.65, 0, H, T, wallMat, colliders);
  addWallSegment(group, 6.55, 3.65, 6.80, 3.65, 0, H, T, wallMat, colliders);
  addWallSegment(group, 5.65, 3.65, 6.55, 3.65, 2.20, H, T, wallMat);
  addHingedDoor(group, {
    hingeX: 6.53,
    hingeZ: 3.61,
    width: 0.90,
    height: 2.20,
    closedAngle: Math.PI,
    openDeg: -75,
    shared,
  });

  // Common Toilet + W.B. (x: 1.65..4.10, z: 3.65..5.00)
  addWallSegment(group, 1.65, 3.65, 1.65, 4.10, 0, H, T, wallMat, colliders);
  addWallSegment(group, 1.65, 4.85, 1.65, 5.00, 0, H, T, wallMat, colliders);
  addWallSegment(group, 1.65, 4.10, 1.65, 4.85, 2.15, H, T, wallMat);
  addWallSegment(group, 1.65, 5.00, 4.10, 5.00, 0, H, T, wallMat, colliders);
  addWallSegment(group, 4.10, 3.65, 4.10, 5.00, 0, H, T, wallMat, colliders);
  addHingedDoor(group, {
    hingeX: 1.69,
    hingeZ: 4.12,
    width: 0.72,
    height: 2.15,
    closedAngle: -Math.PI / 2,
    openDeg: 75,
    shared,
  });

  // Minimalist warm living/dining architectural lighting
  addCeilingLight(ceilingGroup, 0.85, 1.30, 4.5, 8.0);
  addCeilingLight(ceilingGroup, 2.95, 1.75, 7.5, 10.5);
  addCeilingLight(ceilingGroup, 5.40, 1.95, 7.5, 10.5);
  addCeilingLight(ceilingGroup, 2.85, -1.25, 5.5, 7.5);
  addCeilingLight(ceilingGroup, 0.75, -2.65, 3.0, 5.0);
  addCeilingLight(ceilingGroup, 0.75, 5.45, 3.0, 5.0);
  addCeilingLight(ceilingGroup, 2.85, 4.30, 3.0, 5.0);

  // Subtle cane-inlay wash basin vanity in Common Toilet alcove (nod to photo-11.jpg)
  const vanityX = 2.05;
  const vanityZ = 4.65;
  addBox(group, 0.72, 0.72, 0.42, vanityX, 0.36, vanityZ, shared.espressoWood);
  const caneMat = new THREE.MeshStandardMaterial({ map: shared.textures.caneTex, roughness: 0.82 });
  addBox(group, 0.28, 0.56, 0.02, vanityX - 0.16, 0.36, vanityZ - 0.215, caneMat);
  addBox(group, 0.28, 0.56, 0.02, vanityX + 0.16, 0.36, vanityZ - 0.215, caneMat);
  addBox(group, 0.74, 0.04, 0.45, vanityX, 0.74, vanityZ, shared.blackMetal);
  addBox(group, 0.40, 0.12, 0.30, vanityX, 0.82, vanityZ, shared.whiteFrame);

  // Minimalist dining table & low TV console cue in Living/Dining so it feels grounded
  const tableMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.35 });
  addBox(group, 1.45, 0.05, 0.82, 2.85, 0.75, 1.65, tableMat);
  for (const lx of [-0.60, 0.60]) {
    for (const lz of [-0.30, 0.30]) {
      addBox(group, 0.05, 0.73, 0.05, 2.85 + lx, 0.365, 1.65 + lz, shared.espressoWood);
    }
  }
  // Low walnut media console along South Living/Dining wall
  addBox(group, 2.80, 0.28, 0.36, 3.85, 0.44, 3.38, shared.espressoWood);
  addBox(group, 1.50, 0.86, 0.04, 3.85, 1.32, 3.55, new THREE.MeshStandardMaterial({
    map: shared.textures.tvTex,
    roughness: 0.25,
    metalness: 0.15,
  }));

  return { group, ceilingGroup };
}
