import * as THREE from 'three';

export const CEIL_H = 2.90;
export const WALL_T = 0.15;
export const EYE_LEVEL = 1.60;

/**
 * Master floor-plan room bounds in meters (matches photo-1.jpg visually from above):
 *   -X = Left (East on floor-plan arrow E ←), +X = Right
 *   -Z = Top/North, +Z = Bottom/South
 */
export const ROOMS = {
  myRoom: {
    name: 'My Room',
    xMin: -3.95,
    xMax: 0.0,
    zMin: -3.90,
    zMax: 0.0,
    width: 3.95,
    depth: 3.90,
  },
  godsRoom: {
    name: "God's Room",
    xMin: -2.40,
    xMax: 0.0,
    zMin: 0.0,
    zMax: 3.15,
    width: 2.40,
    depth: 3.15,
  },
  parentsRoom: {
    name: "Parents' Room",
    xMin: -4.25,
    xMax: 0.0,
    zMin: 3.15,
    zMax: 6.70,
    width: 4.25,
    depth: 3.55,
  },
  upperToilet: {
    name: 'Upper Toilet',
    xMin: 0.0,
    xMax: 1.50,
    zMin: -3.90,
    zMax: -1.45,
  },
  passage: {
    name: 'Central Passage',
    xMin: 0.0,
    xMax: 1.65,
    zMin: -1.45,
    zMax: 4.25,
  },
  livingDining: {
    name: 'Living / Dining',
    xMin: 0.0,
    xMax: 6.80,
    zMin: 0.0,
    zMax: 3.65,
  },
  kitchen: {
    name: 'Kitchen',
    xMin: 1.65,
    xMax: 4.10,
    zMin: -2.55,
    zMax: 0.0,
  },
  dryBalcony: {
    name: 'Dry Balcony',
    xMin: 1.65,
    xMax: 4.10,
    zMin: -3.45,
    zMax: -2.55,
  },
  balcony: {
    name: 'Main Balcony',
    xMin: 4.10,
    xMax: 6.80,
    zMin: -1.80,
    zMax: 0.0,
  },
  commonToilet: {
    name: 'Common Toilet + W.B.',
    xMin: 1.65,
    xMax: 4.10,
    zMin: 3.65,
    zMax: 5.00,
  },
  parentsToilet: {
    name: "Parents' Toilet",
    xMin: 0.0,
    xMax: 1.50,
    zMin: 4.25,
    zMax: 6.70,
  },
};

export function addBox(parent, w, h, d, x, y, z, material, { castShadow = true, receiveShadow = true } = {}) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  parent.add(mesh);
  return mesh;
}

/**
 * Create a wall slab aligned along X or Z axis.
 * Also pushes a 2D AABB collider if `colliders` is provided.
 */
export function addWallSegment(parent, x1, z1, x2, z2, yBottom, yTop, thickness, material, colliders = null) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  if (len < 0.005) return null;

  const h = yTop - yBottom;
  const isHoriz = Math.abs(dx) >= Math.abs(dz);
  const w = isHoriz ? len : thickness;
  const d = isHoriz ? thickness : len;
  const cx = (x1 + x2) / 2;
  const cz = (z1 + z2) / 2;
  const cy = (yBottom + yTop) / 2;

  const mesh = addBox(parent, w, h, d, cx, cy, cz, material, {
    castShadow: true,
    receiveShadow: true,
  });

  if (colliders && yBottom < 1.8 && yTop > 0.4) {
    colliders.push({
      xMin: cx - w / 2,
      xMax: cx + w / 2,
      zMin: cz - d / 2,
      zMax: cz + d / 2,
    });
  }
  return mesh;
}

/**
 * Create a framed window sitting in a wall opening, complete with bright sky backdrop plane
 * and soft natural daylight fill plane.
 */
export function addWindowUnit(parent, {
  x,
  y,
  z,
  width,
  height,
  axis = 'z', // 'z' means wall runs along Z (faces +/-X); 'x' means wall runs along X (faces +/-Z)
  outwardSign = -1,
  shared,
  withRomanBlind = true,
  blindDropRatio = 0.55,
}) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  if (axis === 'z') {
    group.rotation.y = outwardSign < 0 ? Math.PI / 2 : -Math.PI / 2;
  } else {
    group.rotation.y = outwardSign < 0 ? Math.PI : 0;
  }

  const f = 0.055; // frame thickness
  const fd = 0.14;
  // Outer frame
  addBox(group, width, f, fd, 0, height / 2 - f / 2, 0, shared.whiteFrame, { castShadow: false });
  addBox(group, width, f, fd, 0, -height / 2 + f / 2, 0, shared.whiteFrame, { castShadow: false });
  addBox(group, f, height, fd, -width / 2 + f / 2, 0, 0, shared.whiteFrame, { castShadow: false });
  addBox(group, f, height, fd, width / 2 - f / 2, 0, 0, shared.whiteFrame, { castShadow: false });
  // Center vertical mullion
  addBox(group, 0.04, height - f * 2, 0.08, 0, 0, 0, shared.whiteFrame, { castShadow: false });

  // Glass pane
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(width - f * 2, height - f * 2),
    shared.clearGlass
  );
  glass.position.z = 0;
  group.add(glass);

  // Exterior daylight sky/garden backdrop slightly outside the wall
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(width + 0.18, height + 0.18),
    new THREE.MeshBasicMaterial({ map: shared.textures.windowBackdropTex, side: THREE.DoubleSide })
  );
  backdrop.position.z = 0.22;
  group.add(backdrop);

  // Soft interior daylight sheen plane right at window
  const daylight = new THREE.PointLight(0xeef6ff, 1.35, 6.5, 1.6);
  daylight.position.set(0, 0.1, -0.55);
  group.add(daylight);

  // Optional beige pleated Roman blind
  if (withRomanBlind) {
    const blindH = height * blindDropRatio;
    const blind = new THREE.Mesh(
      new THREE.PlaneGeometry(width - 0.06, blindH),
      shared.romanBlind
    );
    blind.position.set(0, height / 2 - blindH / 2 - 0.02, -0.10);
    blind.castShadow = true;
    blind.receiveShadow = true;
    group.add(blind);
    // Headrail
    addBox(group, width - 0.02, 0.045, 0.06, 0, height / 2 - 0.02, -0.095, shared.whiteFrame);
  }

  parent.add(group);
  return group;
}

/**
 * Create a hinged reddish-brown wooden door opened at `openDeg` (default 75°).
 */
export function addHingedDoor(parent, {
  hingeX,
  hingeZ,
  width = 0.88,
  height = 2.15,
  thickness = 0.045,
  closedAngle = 0, // angle of door leaf when closed in radians (around Y)
  openDeg = 75,
  shared,
}) {
  const pivot = new THREE.Group();
  pivot.position.set(hingeX, 0, hingeZ);
  pivot.rotation.y = closedAngle + THREE.MathUtils.degToRad(openDeg);

  // Door panel extends along +X from hinge
  const panel = addBox(pivot, width, height, thickness, width / 2, height / 2, 0, shared.doorWood, {
    castShadow: true,
    receiveShadow: true,
  });

  // Subtle vertical border frame trim
  addBox(pivot, 0.025, height, thickness + 0.012, width - 0.012, height / 2, 0, shared.espressoWood);
  // Brass knob/handle on both sides
  const knobGeo = new THREE.SphereGeometry(0.026, 12, 12);
  const k1 = new THREE.Mesh(knobGeo, shared.brass);
  k1.position.set(width - 0.11, 1.0, thickness / 2 + 0.028);
  const k2 = k1.clone();
  k2.position.z = -thickness / 2 - 0.028;
  pivot.add(k1, k2);

  parent.add(pivot);
  return { pivot, panel };
}

/**
 * Add a framed procedural artwork panel facing +Z in local space.
 */
export function addFramedArt(parent, {
  x,
  y,
  z,
  rotY = 0,
  width,
  height,
  texture,
  frameColor = 0x1a1c1e,
  frameWidth = 0.032,
  frameDepth = 0.025,
}) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  group.rotation.y = rotY;

  const frameMat = new THREE.MeshStandardMaterial({ color: frameColor, roughness: 0.45, metalness: 0.25 });
  // Frame bars
  addBox(group, width, frameWidth, frameDepth, 0, height / 2 - frameWidth / 2, 0, frameMat, { castShadow: false });
  addBox(group, width, frameWidth, frameDepth, 0, -height / 2 + frameWidth / 2, 0, frameMat, { castShadow: false });
  addBox(group, frameWidth, height, frameDepth, -width / 2 + frameWidth / 2, 0, 0, frameMat, { castShadow: false });
  addBox(group, frameWidth, height, frameDepth, width / 2 - frameWidth / 2, 0, 0, frameMat, { castShadow: false });

  // Canvas print
  const artMat = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.65, metalness: 0.0 });
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(width - frameWidth * 1.9, height - frameWidth * 1.9),
    artMat
  );
  plane.position.z = frameDepth * 0.28;
  group.add(plane);

  parent.add(group);
  return group;
}

/**
 * Helper to create a warm ceiling recessed light fixture + soft point light.
 */
export function addCeilingLight(parent, x, z, intensity = 6.5, distance = 9.0, color = 0xfff0d4) {
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.018, 20),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: color,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    })
  );
  rim.position.set(x, CEIL_H - 0.01, z);
  parent.add(rim);

  const light = new THREE.PointLight(color, intensity, distance, 1.5);
  light.position.set(x, CEIL_H - 0.18, z);
  light.castShadow = false;
  parent.add(light);
  return { rim, light };
}
