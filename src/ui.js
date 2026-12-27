/**
 * Minimal floating HUD matching the project requirements:
 * 1. Quick-teleport buttons: Living/Dining, My Room, God's Room, Parents' Room, Top-Down View
 * 2. Live toggle button: Parents' Mirror: Option A / Option B
 * 3. On-screen instructions: Click to look around · WASD to move · Esc to unlock cursor
 */
export function createHUD({ onTeleport, onToggleTopDown, onToggleMirror }) {
  const hudRoot = document.getElementById('hud');

  const topBar = document.createElement('div');
  topBar.className = 'hud-top';

  const buttons = {};
  const navItems = [
    { key: 'living', label: 'Living/Dining' },
    { key: 'myRoom', label: 'My Room' },
    { key: 'godsRoom', label: "God's Room" },
    { key: 'parentsRoom', label: "Parents' Room" },
    { key: 'topdown', label: 'Top-Down View' },
  ];

  navItems.forEach((item) => {
    const btn = document.createElement('button');
    btn.className = 'hud-btn';
    btn.textContent = item.label;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (item.key === 'topdown') {
        onToggleTopDown();
      } else {
        onTeleport(item.key);
      }
      setActive(item.key);
    });
    buttons[item.key] = btn;
    topBar.appendChild(btn);
  });

  const divider = document.createElement('div');
  divider.className = 'hud-divider';
  topBar.appendChild(divider);

  let currentMirror = 'A';
  const mirrorBtn = document.createElement('button');
  mirrorBtn.className = 'hud-btn hud-mirror-btn';
  mirrorBtn.textContent = "Parents' Mirror: Option A";
  mirrorBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    currentMirror = currentMirror === 'A' ? 'B' : 'A';
    mirrorBtn.textContent = `Parents' Mirror: Option ${currentMirror}`;
    onToggleMirror(currentMirror);
  });
  topBar.appendChild(mirrorBtn);

  const roomBadge = document.createElement('div');
  roomBadge.className = 'hud-room-badge';
  roomBadge.textContent = 'Living / Dining';

  const crosshair = document.createElement('div');
  crosshair.className = 'hud-crosshair';

  const lockHint = document.createElement('div');
  lockHint.className = 'hud-lock-hint';
  lockHint.textContent = 'Click anywhere on the scene to look around';

  const bottomHint = document.createElement('div');
  bottomHint.className = 'hud-bottom';
  bottomHint.textContent = 'Click to look around · WASD to move · Esc to unlock cursor';

  hudRoot.append(topBar, roomBadge, crosshair, lockHint, bottomHint);

  function setActive(key) {
    Object.entries(buttons).forEach(([k, btn]) => {
      btn.classList.toggle('active', k === key);
    });
  }

  function setLocked(isLocked, mode) {
    crosshair.classList.toggle('visible', isLocked && mode === 'walk');
    lockHint.classList.toggle('visible', !isLocked && mode === 'walk');
  }

  function setRoomLabel(label) {
    if (roomBadge.textContent !== label) {
      roomBadge.textContent = label;
    }
  }

  setActive('living');
  setLocked(false, 'walk');

  return { setActive, setLocked, setRoomLabel };
}
