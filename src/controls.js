import * as THREE from 'three';
import { PointerLockControls } from 'three/examples/jsm/controls/PointerLockControls.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EYE_LEVEL, ROOMS } from './rooms/helpers.js';

export const TELEPORT_PRESETS = {
  living: {
    label: 'Living/Dining',
    pos: new THREE.Vector3(5.6, EYE_LEVEL, 2.5),
    lookAt: new THREE.Vector3(1.2, 1.45, 1.6),
  },
  myRoom: {
    label: 'My Room',
    pos: new THREE.Vector3(-2.4, EYE_LEVEL, -1.55),
    lookAt: new THREE.Vector3(-0.3, 1.35, -2.35),
  },
  godsRoom: {
    label: "God's Room",
    pos: new THREE.Vector3(-1.15, EYE_LEVEL, 0.95),
    lookAt: new THREE.Vector3(-0.45, 1.35, 2.25),
  },
  parentsRoom: {
    label: "Parents' Room",
    pos: new THREE.Vector3(-2.05, EYE_LEVEL, 4.75),
    lookAt: new THREE.Vector3(-2.05, 1.30, 3.25),
  },
};

export function createNavigation({ camera, domElement, colliders, ceilingGroup, onModeChange, onLockChange }) {
  const fpControls = new PointerLockControls(camera, domElement);
  const orbitControls = new OrbitControls(camera, domElement);
  orbitControls.enableDamping = true;
  orbitControls.dampingFactor = 0.08;
  orbitControls.maxPolarAngle = Math.PI * 0.48;
  orbitControls.minDistance = 4;
  orbitControls.maxDistance = 26;
  orbitControls.target.set(1.0, 0.0, 1.4);
  orbitControls.enabled = false;

  let mode = 'walk'; // 'walk' | 'topdown'
  const keys = { w: false, a: false, s: false, d: false };
  const playerRadius = 0.24;
  const moveSpeed = 3.1;

  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();
  const moveVec = new THREE.Vector3();

  fpControls.addEventListener('lock', () => onLockChange?.(true));
  fpControls.addEventListener('unlock', () => onLockChange?.(false));

  // Click canvas in walk mode to lock pointer (with drag-to-look fallback for sandboxed iframes)
  let isDragging = false;
  let lastMouseX = 0;
  let lastMouseY = 0;
  const euler = new THREE.Euler(0, 0, 0, 'YXZ');

  domElement.addEventListener('pointerdown', (e) => {
    if (mode !== 'walk') return;
    isDragging = true;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
  });

  window.addEventListener('pointerup', () => {
    isDragging = false;
  });

  window.addEventListener('pointermove', (e) => {
    if (mode !== 'walk' || fpControls.isLocked || !isDragging) return;
    const dx = e.clientX - lastMouseX;
    const dy = e.clientY - lastMouseY;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;

    euler.setFromQuaternion(camera.quaternion);
    euler.y -= dx * 0.004;
    euler.x -= dy * 0.004;
    euler.x = Math.max(-Math.PI * 0.45, Math.min(Math.PI * 0.45, euler.x));
    camera.quaternion.setFromEuler(euler);
  });

  domElement.addEventListener('dblclick', () => {
    if (mode === 'walk' && !fpControls.isLocked) {
      try {
        fpControls.lock();
      } catch {
        // Fallback drag-to-look remains active
      }
    }
  });

  function onKey(e, isDown) {
    switch (e.code) {
      case 'KeyW':
      case 'ArrowUp':
        keys.w = isDown;
        break;
      case 'KeyS':
      case 'ArrowDown':
        keys.s = isDown;
        break;
      case 'KeyA':
      case 'ArrowLeft':
        keys.a = isDown;
        break;
      case 'KeyD':
      case 'ArrowRight':
        keys.d = isDown;
        break;
      default:
        break;
    }
  }

  window.addEventListener('keydown', (e) => onKey(e, true));
  window.addEventListener('keyup', (e) => onKey(e, false));

  function collides(x, z) {
    for (let i = 0; i < colliders.length; i++) {
      const b = colliders[i];
      if (
        x + playerRadius > b.xMin &&
        x - playerRadius < b.xMax &&
        z + playerRadius > b.zMin &&
        z - playerRadius < b.zMax
      ) {
        return true;
      }
    }
    return false;
  }

  function teleport(presetKey) {
    const preset = TELEPORT_PRESETS[presetKey];
    if (!preset) return;
    setMode('walk');
    camera.position.copy(preset.pos);
    camera.lookAt(preset.lookAt);
    camera.position.y = EYE_LEVEL;
  }

  function setMode(nextMode) {
    mode = nextMode;
    if (mode === 'topdown') {
      if (fpControls.isLocked) fpControls.unlock();
      orbitControls.enabled = true;
      ceilingGroup.visible = false;
      camera.position.set(1.2, 16.5, 9.2);
      orbitControls.target.set(1.1, 0.0, 1.35);
      orbitControls.update();
    } else {
      orbitControls.enabled = false;
      ceilingGroup.visible = true;
    }
    onModeChange?.(mode);
  }

  function detectCurrentRoom() {
    if (mode === 'topdown') return 'Dollhouse / Top-Down';
    const x = camera.position.x;
    const z = camera.position.z;
    for (const r of Object.values(ROOMS)) {
      if (x >= r.xMin && x <= r.xMax && z >= r.zMin && z <= r.zMax) {
        return r.name;
      }
    }
    return 'Apartment';
  }

  function update(dt) {
    if (mode === 'topdown') {
      orbitControls.update();
      return;
    }

    const inputZ = (keys.w ? 1 : 0) - (keys.s ? 1 : 0);
    const inputX = (keys.d ? 1 : 0) - (keys.a ? 1 : 0);
    if (inputZ === 0 && inputX === 0) return;

    camera.getWorldDirection(forward);
    forward.y = 0;
    if (forward.lengthSq() < 1e-6) forward.set(0, 0, -1);
    forward.normalize();

    right.crossVectors(forward, camera.up).normalize();

    moveVec.set(0, 0, 0);
    moveVec.addScaledVector(forward, inputZ);
    moveVec.addScaledVector(right, inputX);
    moveVec.normalize().multiplyScalar(moveSpeed * dt);

    // Axis-separated sliding collision
    const nextX = camera.position.x + moveVec.x;
    if (!collides(nextX, camera.position.z)) {
      camera.position.x = nextX;
    }
    const nextZ = camera.position.z + moveVec.z;
    if (!collides(camera.position.x, nextZ)) {
      camera.position.z = nextZ;
    }

    camera.position.y = EYE_LEVEL;
  }

  // Start in Living/Dining looking toward the bedrooms & dining zone
  teleport('living');

  return {
    teleport,
    setMode,
    update,
    detectCurrentRoom,
    getMode: () => mode,
  };
}
