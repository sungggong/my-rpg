const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const positionText = document.getElementById('positionText');

const keys = new Set();
const world = {
  width: canvas.width,
  height: canvas.height,
  tileSize: 48,
};

const warrior = {
  size: 34,
  x: canvas.width / 2 - 17,
  y: canvas.height / 2 - 17,
  speed: 220,
  color: '#2563eb',
  outline: '#bfdbfe',
};

let lastTime = performance.now();

const keyMap = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyW: 'up',
  KeyS: 'down',
  KeyA: 'left',
  KeyD: 'right',
};

window.addEventListener('keydown', (event) => {
  const direction = keyMap[event.code];
  if (!direction) return;
  event.preventDefault();
  keys.add(direction);
});

window.addEventListener('keyup', (event) => {
  const direction = keyMap[event.code];
  if (!direction) return;
  event.preventDefault();
  keys.delete(direction);
});

function clamp(value, min, max) {
  return Math.max(min, Math.min(value, max));
}

function update(deltaSeconds) {
  let dx = 0;
  let dy = 0;

  if (keys.has('up')) dy -= 1;
  if (keys.has('down')) dy += 1;
  if (keys.has('left')) dx -= 1;
  if (keys.has('right')) dx += 1;

  if (dx !== 0 || dy !== 0) {
    const length = Math.hypot(dx, dy);
    dx /= length;
    dy /= length;
  }

  warrior.x += dx * warrior.speed * deltaSeconds;
  warrior.y += dy * warrior.speed * deltaSeconds;

  warrior.x = clamp(warrior.x, 0, world.width - warrior.size);
  warrior.y = clamp(warrior.y, 0, world.height - warrior.size);

  positionText.textContent = `X: ${Math.round(warrior.x)} · Y: ${Math.round(warrior.y)}`;
}

function drawGrassTile(x, y, tileSize, index) {
  const isAlt = (x / tileSize + y / tileSize) % 2 === 0;
  ctx.fillStyle = isAlt ? '#4f9d57' : '#4a9351';
  ctx.fillRect(x, y, tileSize, tileSize);

  ctx.fillStyle = index % 3 === 0 ? 'rgba(33, 83, 45, 0.35)' : 'rgba(170, 220, 120, 0.18)';
  ctx.fillRect(x + 10, y + 12, 5, 16);
  ctx.fillRect(x + 25, y + 28, 4, 11);
}

function drawVillageGround() {
  ctx.clearRect(0, 0, world.width, world.height);

  let index = 0;
  for (let y = 0; y < world.height; y += world.tileSize) {
    for (let x = 0; x < world.width; x += world.tileSize) {
      drawGrassTile(x, y, world.tileSize, index);
      index += 1;
    }
  }

  // 부드러운 마을 경계선
  ctx.strokeStyle = 'rgba(27, 55, 34, 0.9)';
  ctx.lineWidth = 12;
  ctx.strokeRect(6, 6, world.width - 12, world.height - 12);

  // 중앙 광장 느낌의 은은한 흙길
  ctx.fillStyle = 'rgba(139, 92, 47, 0.32)';
  ctx.fillRect(0, world.height / 2 - 34, world.width, 68);
  ctx.fillRect(world.width / 2 - 34, 0, 68, world.height);
}

function drawWarrior() {
  const pixel = 6;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(warrior.x + 5, warrior.y + warrior.size - 2, warrior.size, 8);

  ctx.fillStyle = warrior.outline;
  ctx.fillRect(warrior.x - 3, warrior.y - 3, warrior.size + 6, warrior.size + 6);

  ctx.fillStyle = warrior.color;
  ctx.fillRect(warrior.x, warrior.y, warrior.size, warrior.size);

  ctx.fillStyle = '#93c5fd';
  ctx.fillRect(warrior.x + pixel, warrior.y + pixel, pixel * 2, pixel);
  ctx.fillRect(warrior.x + pixel * 4, warrior.y + pixel, pixel, pixel);
}

function gameLoop(currentTime) {
  const deltaSeconds = Math.min((currentTime - lastTime) / 1000, 0.05);
  lastTime = currentTime;

  update(deltaSeconds);
  drawVillageGround();
  drawWarrior();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
