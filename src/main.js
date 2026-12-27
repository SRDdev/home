import * as THREE from 'three';
import { createSharedMaterials } from './textures.js';
import { buildApartmentShell } from './rooms/shell.js';
import { buildGodsRoom } from './rooms/godsRoom.js';
import { buildMyRoom } from './rooms/myRoom.js';
import { buildParentsRoom } from './rooms/parentsRoom.js';
import { createNavigation } from './controls.js';
import { createHUD } from './ui.js';

const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdce6f0);

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.08, 80);

// Gentle hemisphere fill + warm soft directional sunlight
const hemi = new THREE.HemisphereLight(0xf6f8fb, 0xd8c9b2, 0.85);
hemi.position.set(0, 12, 0);
scene.add(hemi);

const sun = new THREE.DirectionalLight(0xfff5e4, 0.95);
sun.position.set(-10, 14, -4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 40;
sun.shadow.camera.left = -12;
sun.shadow.camera.right = 12;
sun.shadow.camera.top = 12;
sun.shadow.camera.bottom = -12;
sun.shadow.bias = -0.0006;
scene.add(sun);

// Shared PBR materials + procedural canvas textures
const shared = createSharedMaterials();
const colliders = [];

// Build connected apartment shell & detailed rooms
const { group: shellGroup, ceilingGroup } = buildApartmentShell(shared, colliders);
const godsRoom = buildGodsRoom(shared, colliders);
const myRoom = buildMyRoom(shared, colliders);
const { group: parentsRoom, setMirrorOption } = buildParentsRoom(shared, colliders);

scene.add(shellGroup, godsRoom, myRoom, parentsRoom);

// UI + Navigation Controls
let nav;
const hud = createHUD({
  onTeleport: (key) => nav.teleport(key),
  onToggleTopDown: () => {
    const next = nav.getMode() === 'topdown' ? 'walk' : 'topdown';
    nav.setMode(next);
    if (next === 'walk') {
      hud.setActive('living');
    }
  },
  onToggleMirror: (option) => setMirrorOption(option),
});

nav = createNavigation({
  camera,
  domElement: canvas,
  colliders,
  ceilingGroup,
  onModeChange: (mode) => hud.setLocked(false, mode),
  onLockChange: (isLocked) => hud.setLocked(isLocked, nav.getMode()),
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  nav.update(dt);
  hud.setRoomLabel(nav.detectCurrentRoom());
  renderer.render(scene, camera);
}
animate();
