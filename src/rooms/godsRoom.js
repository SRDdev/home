import * as THREE from 'three';
import {
  CEIL_H,
  addBox,
  addCeilingLight,
} from './helpers.js';

/**
 * God's Room (Middle-Left Study: x -2.40..0.00, z 0.00..3.15)
 * Matches references photo-16.jpg (Mandir & door) and photo-18.jpg (daybed, molding, wardrobe).
 */
export function buildGodsRoom(shared, colliders) {
  const group = new THREE.Group();
  group.name = 'GodsRoom';

  const espresso = shared.espressoWood;
  const creamLam = new THREE.MeshStandardMaterial({
    map: shared.textures.creamMarbleTex,
    roughness: 0.45,
    metalness: 0.02,
  });
  const upholstery = new THREE.MeshStandardMaterial({
    color: 0xe6dfd0,
    roughness: 0.88,
    metalness: 0.0,
  });
  const whiteSheet = new THREE.MeshStandardMaterial({
    color: 0xf6f3ee,
    roughness: 0.9,
  });
  const brownThrow = new THREE.MeshStandardMaterial({
    color: 0x4f3021,
    roughness: 0.92,
  });
  const moldingMat = new THREE.MeshStandardMaterial({
    color: 0xe5ddcb,
    roughness: 0.82,
  });

  // Warm ceiling light
  addCeilingLight(group, -1.20, 1.55, 6.2, 7.5, 0xfff0d4);

  // =========================================================================
  // WEST / WINDOW & DAYBED SIDE (x = -2.40, z = 0..3.15)
  // =========================================================================
  // Vertical decorative wall molding on left (South wall) and left of window
  for (let i = 0; i < 4; i++) {
    addBox(group, 0.028, CEIL_H - 0.1, 0.02, -2.31, CEIL_H / 2, 2.38 + i * 0.22, moldingMat, { castShadow: false });
  }
  for (let i = 0; i < 4; i++) {
    addBox(group, 0.02, CEIL_H - 0.1, 0.028, -2.18 + i * 0.36, CEIL_H / 2, 3.06, moldingMat, { castShadow: false });
  }

  // Cream upholstered daybed with lower pull-out drawer tucked in South-West corner
  const bedX = -1.78; // 0.98m wide along X (-2.27..-1.29)
  const bedZ = 2.02;  // 1.98m long along Z (1.03..3.01)
  addBox(group, 0.98, 0.36, 1.98, bedX, 0.18, bedZ, upholstery);
  // Subtle lower pull-out drawer front + handle tab
  addBox(group, 0.02, 0.24, 1.78, bedX + 0.495, 0.15, bedZ, new THREE.MeshStandardMaterial({ color: 0xd9d1c0, roughness: 0.85 }));
  addBox(group, 0.03, 0.04, 0.10, bedX + 0.51, 0.24, bedZ, shared.whiteFrame);
  // Side backrest (West) & head backrest (South)
  addBox(group, 0.08, 0.78, 1.98, -2.27, 0.39, bedZ, upholstery);
  addBox(group, 0.98, 0.78, 0.08, bedX, 0.39, 3.01, upholstery);
  // Mattress
  addBox(group, 0.90, 0.15, 1.88, bedX + 0.02, 0.43, bedZ - 0.02, whiteSheet);
  // Dark brown throw blanket draped near North end
  addBox(group, 0.93, 0.165, 0.42, bedX + 0.02, 0.435, 1.46, brownThrow);
  // 2 white pillows against South backrest
  for (const offset of [-0.20, 0.20]) {
    const p = addBox(group, 0.42, 0.18, 0.26, bedX + offset, 0.60, 2.78, whiteSheet);
    p.rotation.x = 0.22;
  }
  colliders.push({ xMin: -2.35, xMax: -1.26, zMin: 1.00, zMax: 3.10 });

  // Low 2-drawer side unit bridging bed to right-corner wardrobe (North-West side)
  addBox(group, 0.52, 0.48, 0.38, -2.06, 0.24, 0.84, espresso);
  addBox(group, 0.46, 0.19, 0.02, -1.795, 0.13, 0.84, creamLam);
  addBox(group, 0.46, 0.19, 0.02, -1.795, 0.35, 0.84, creamLam);

  // Tall corner floor-to-ceiling wardrobe (North-West corner: z 0.08..0.64, x -2.32..-1.56)
  const wX = -1.94;
  const wZ = 0.36;
  addBox(group, 0.76, CEIL_H, 0.56, wX, CEIL_H / 2, wZ, espresso);
  // Dual cream doors facing East/South? Facing +Z toward the daybed (like photo-18.jpg)
  addBox(group, 0.34, 1.98, 0.025, wX - 0.18, 1.15, wZ + 0.285, creamLam);
  addBox(group, 0.34, 1.98, 0.025, wX + 0.18, 1.15, wZ + 0.285, creamLam);
  // Curved dark center handle diamond detail
  addBox(group, 0.03, 0.90, 0.03, wX, 1.15, wZ + 0.295, espresso);
  addBox(group, 0.08, 0.08, 0.035, wX, 1.05, wZ + 0.295, espresso).rotation.z = Math.PI / 4;
  // Overhead loft panel
  addBox(group, 0.72, 0.62, 0.025, wX, 2.54, wZ + 0.285, creamLam);
  colliders.push({ xMin: -2.36, xMax: -1.52, zMin: 0.04, zMax: 0.68 });

  // =========================================================================
  // EAST / OPPOSITE WALL — MANDIR UNIT (photo-16.jpg)
  // Positioned along East wall (x = -0.08, z: 1.50..2.98), facing West (-X)
  // =========================================================================
  const mandir = new THREE.Group();
  mandir.position.set(-0.34, 0, 2.22); // depth 0.52m, front faces -X
  mandir.rotation.y = -Math.PI / 2;

  const mW = 1.48;
  const mD = 0.50;
  const mH = 2.48;

  // Main Mandir left bay (width 1.02)
  const bayX = -0.23;
  // Back panel in cream laminate
  addBox(mandir, 1.02, 1.72, 0.03, bayX, 1.62, -mD / 2 + 0.015, creamLam);
  // Outer dark brown frame & side walls
  addBox(mandir, 0.04, mH, mD, bayX - 0.51, mH / 2, 0, espresso);
  addBox(mandir, 0.04, mH, mD, bayX + 0.51, mH / 2, 0, espresso);
  addBox(mandir, 1.04, 0.06, mD, bayX, mH - 0.03, 0, espresso);
  // Counter shelf at y = 0.86
  addBox(mandir, 1.02, 0.06, mD + 0.04, bayX, 0.86, 0.02, espresso);
  // Under-counter drawer (with open knee recess underneath!)
  addBox(mandir, 0.98, 0.16, mD, bayX, 0.75, 0, espresso);
  // Left leg pedestal in cream laminate
  addBox(mandir, 0.24, 0.67, mD, bayX - 0.39, 0.335, 0, creamLam);

  // Turned pillars at left & right front of mandir niche
  for (const px of [bayX - 0.45, bayX + 0.45]) {
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.032, 1.40, 12),
      espresso
    );
    pillar.position.set(px, 1.58, mD / 2 - 0.03);
    mandir.add(pillar);
    // Decorative rings
    for (const ry of [1.05, 1.55, 2.02]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.012, 8, 16), espresso);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(px, ry, mD / 2 - 0.03);
      mandir.add(ring);
    }
  }

  // Scalloped outer arch shape
  const outerArch = new THREE.Shape();
  outerArch.moveTo(-0.49, 0);
  outerArch.lineTo(-0.49, 0.22);
  outerArch.lineTo(0.49, 0.22);
  outerArch.lineTo(0.49, 0);
  outerArch.quadraticCurveTo(0.28, 0.02, 0.18, 0.08);
  outerArch.quadraticCurveTo(0.06, 0.12, 0, 0.17);
  outerArch.quadraticCurveTo(-0.06, 0.12, -0.18, 0.08);
  outerArch.quadraticCurveTo(-0.28, 0.02, -0.49, 0);
  const outerArchMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outerArch, { depth: 0.04, bevelEnabled: false }),
    espresso
  );
  outerArchMesh.position.set(bayX, 2.24, mD / 2 - 0.05);
  mandir.add(outerArchMesh);

  // Scalloped inner backdrop frame
  addBox(mandir, 0.025, 0.96, 0.025, bayX - 0.31, 1.46, -mD / 2 + 0.045, espresso);
  addBox(mandir, 0.025, 0.96, 0.025, bayX + 0.31, 1.46, -mD / 2 + 0.045, espresso);
  addBox(mandir, 0.64, 0.025, 0.025, bayX, 1.94, -mD / 2 + 0.045, espresso);

  // Stepped platform inside mandir
  addBox(mandir, 0.52, 0.055, 0.30, bayX, 0.92, -0.06, espresso);
  addBox(mandir, 0.36, 0.055, 0.22, bayX, 0.975, -0.08, espresso);

  // Ganesha idol stylized sculpture placeholder
  const idolGroup = new THREE.Group();
  idolGroup.position.set(bayX, 1.00, -0.08);
  const idolRed = new THREE.MeshStandardMaterial({ color: 0xb63228, roughness: 0.45 });
  const idolGold = new THREE.MeshStandardMaterial({ color: 0xe3b878, roughness: 0.35, metalness: 0.25 });
  // Base cushion + seated body + head + crown + ears
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.10, 0.05, 16), idolRed);
  base.position.y = 0.025;
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 16), idolGold);
  torso.scale.set(1.0, 1.15, 0.85);
  torso.position.y = 0.10;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.052, 16, 16), idolGold);
  head.position.y = 0.21;
  const crown = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.08, 12), shared.brass);
  crown.position.y = 0.28;
  const earL = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 12), idolGold);
  earL.scale.set(0.35, 1.0, 0.9);
  earL.position.set(-0.06, 0.21, 0);
  const earR = earL.clone();
  earR.position.x = 0.06;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.07, 8), idolGold);
  trunk.position.set(0, 0.175, 0.045);
  trunk.rotation.x = 0.35;
  idolGroup.add(base, torso, head, crown, earL, earR, trunk);
  mandir.add(idolGroup);

  // Brass diyas on counter
  for (const dx of [-0.18, 0.14]) {
    const diya = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.02, 0.018, 14), shared.brass);
    diya.position.set(bayX + dx, 0.90, 0.12);
    const flame = new THREE.Mesh(
      new THREE.SphereGeometry(0.01, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffd266 })
    );
    flame.scale.set(0.7, 1.6, 0.7);
    flame.position.set(bayX + dx, 0.922, 0.12);
    mandir.add(diya, flame);
  }

  // Tall slim right-side cream storage cabinet with dark edge notch
  addBox(mandir, 0.44, mH, mD, 0.52, mH / 2, 0, creamLam);
  addBox(mandir, 0.46, 0.025, mD + 0.01, 0.52, mH, 0, espresso);
  addBox(mandir, 0.46, 0.04, mD + 0.01, 0.52, 0.02, 0, espresso);
  // Notch handle indicator on left edge of tall cabinet
  addBox(mandir, 0.035, 0.08, 0.03, 0.31, 1.02, mD / 2 + 0.005, espresso).rotation.z = Math.PI / 4;

  // Gentle warm glow inside mandir
  const mandirGlow = new THREE.PointLight(0xffdca0, 1.8, 3.0, 1.6);
  mandirGlow.position.set(bayX, 1.82, 0.05);
  mandir.add(mandirGlow);

  group.add(mandir);
  colliders.push({ xMin: -0.62, xMax: -0.02, zMin: 1.46, zMax: 2.98 });

  return group;
}
