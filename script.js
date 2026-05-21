const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const positionText = document.getElementById('positionText');
const combatText = document.getElementById('combatText');

const keys = new Set();
const world = {
  width: canvas.width,
  height: canvas.height,
  tileSize: 48,
};

const warrior = {
  width: 48,
  height: 56,
  x: canvas.width / 2 - 24,
  y: canvas.height / 2 - 28,
  speed: 220,
  facing: 'down',
};

const attack = {
  active: false,
  duration: 0.28,
  timer: 0,
  cooldown: 0.16,
  cooldownTimer: 0,
  direction: 'down',
  range: 54,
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

canvas.addEventListener('contextmenu', (event) => event.preventDefault());
canvas.addEventListener('mousedown', (event) => {
  if (event.button !== 0) return;
  event.preventDefault();
  startBasicAttack(event);
});

function clamp(value, min, max) {
  return Math.max(min, Math.min(value, max));
}

function getCanvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

function directionFromVector(dx, dy) {
  if (Math.abs(dx) > Math.abs(dy)) {
    return dx >= 0 ? 'right' : 'left';
  }
  return dy >= 0 ? 'down' : 'up';
}

function startBasicAttack(event) {
  if (attack.cooldownTimer > 0) return;

  const click = getCanvasPoint(event);
  const center = getWarriorCenter();
  attack.direction = directionFromVector(click.x - center.x, click.y - center.y);
  warrior.facing = attack.direction;
  attack.active = true;
  attack.timer = attack.duration;
  attack.cooldownTimer = attack.duration + attack.cooldown;

  if (combatText) {
    combatText.textContent = '좌클릭 평타: 검 휘두르기!';
  }
}

function getWarriorCenter() {
  return {
    x: warrior.x + warrior.width / 2,
    y: warrior.y + warrior.height / 2,
  };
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
    warrior.facing = directionFromVector(dx, dy);
  }

  warrior.x += dx * warrior.speed * deltaSeconds;
  warrior.y += dy * warrior.speed * deltaSeconds;

  warrior.x = clamp(warrior.x, 0, world.width - warrior.width);
  warrior.y = clamp(warrior.y, 0, world.height - warrior.height);

  attack.cooldownTimer = Math.max(0, attack.cooldownTimer - deltaSeconds);
  if (attack.active) {
    attack.timer -= deltaSeconds;
    if (attack.timer <= 0) {
      attack.active = false;
      attack.timer = 0;
      if (combatText) {
        combatText.textContent = '좌클릭으로 기본 평타';
      }
    }
  }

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

  ctx.strokeStyle = 'rgba(27, 55, 34, 0.9)';
  ctx.lineWidth = 12;
  ctx.strokeRect(6, 6, world.width - 12, world.height - 12);

  ctx.fillStyle = 'rgba(139, 92, 47, 0.32)';
  ctx.fillRect(0, world.height / 2 - 34, world.width, 68);
  ctx.fillRect(world.width / 2 - 34, 0, 68, world.height);
}

function rect(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawShield(baseX, baseY, side) {
  const shieldX = side === 'left' ? baseX - 8 : baseX + 34;
  rect(shieldX, baseY + 23, 14, 22, '#1e3a8a');
  rect(shieldX + 2, baseY + 25, 10, 18, '#60a5fa');
  rect(shieldX + 5, baseY + 28, 4, 12, '#dbeafe');
}

function drawSword(baseX, baseY, side, raised = false) {
  const swordX = side === 'left' ? baseX - 14 : baseX + 48;
  const tilt = raised ? -8 : 0;
  rect(swordX, baseY + 18 + tilt, 5, 30, '#e5e7eb');
  rect(swordX - 2, baseY + 17 + tilt, 9, 5, '#f8fafc');
  rect(swordX - 4, baseY + 45 + tilt, 13, 5, '#92400e');
  rect(swordX - 1, baseY + 50 + tilt, 7, 7, '#78350f');
}

function drawWarrior() {
  const baseX = warrior.x;
  const baseY = warrior.y;
  const isLeft = warrior.facing === 'left';
  const shieldSide = isLeft ? 'right' : 'left';
  const swordSide = isLeft ? 'left' : 'right';
  const attackLift = attack.active ? 1 : 0;

  rect(baseX + 7, baseY + 48, 42, 9, 'rgba(0, 0, 0, 0.26)');

  // legs / boots
  rect(baseX + 14, baseY + 39, 8, 10, '#1e293b');
  rect(baseX + 28, baseY + 39, 8, 10, '#1e293b');
  rect(baseX + 11, baseY + 49, 13, 5, '#0f172a');
  rect(baseX + 27, baseY + 49, 13, 5, '#0f172a');

  // blue armor body
  rect(baseX + 12, baseY + 21, 28, 22, '#1d4ed8');
  rect(baseX + 16, baseY + 24, 20, 16, '#2563eb');
  rect(baseX + 20, baseY + 25, 5, 15, '#93c5fd');
  rect(baseX + 29, baseY + 25, 4, 15, '#1e40af');

  // head / hair / face
  rect(baseX + 17, baseY + 7, 18, 17, '#f2c38b');
  rect(baseX + 15, baseY + 3, 22, 9, '#78350f');
  rect(baseX + 18, baseY + 11, 4, 3, '#111827');
  rect(baseX + 30, baseY + 11, 4, 3, '#111827');
  rect(baseX + 23, baseY + 18, 8, 3, '#92400e');

  // shoulders / arms
  rect(baseX + 8, baseY + 22, 8, 15, '#1e40af');
  rect(baseX + 36, baseY + 22, 8, 15, '#1e40af');
  rect(baseX + 7, baseY + 35, 8, 8, '#f2c38b');
  rect(baseX + 38, baseY + 35 - attackLift * 7, 8, 8, '#f2c38b');

  drawShield(baseX, baseY, shieldSide);
  drawSword(baseX, baseY, swordSide, attack.active);
}

function drawAttackEffect() {
  if (!attack.active) return;

  const progress = 1 - attack.timer / attack.duration;
  const center = getWarriorCenter();
  const alpha = 1 - progress;
  const length = attack.range + progress * 18;
  const thickness = 14 - progress * 4;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = thickness;
  ctx.lineCap = 'round';
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 18;

  ctx.beginPath();
  if (attack.direction === 'right') {
    ctx.arc(center.x + 13, center.y, length, -0.75, 0.75);
  } else if (attack.direction === 'left') {
    ctx.arc(center.x - 13, center.y, length, Math.PI - 0.75, Math.PI + 0.75);
  } else if (attack.direction === 'up') {
    ctx.arc(center.x, center.y - 13, length, -Math.PI - 0.75, -Math.PI + 0.75);
  } else {
    ctx.arc(center.x, center.y + 13, length, 0.82, Math.PI - 0.82);
  }
  ctx.stroke();

  ctx.globalAlpha = alpha * 0.65;
  ctx.fillStyle = '#fde68a';
  const sparkOffset = length * 0.7;
  const sparkX = center.x + (attack.direction === 'right' ? sparkOffset : attack.direction === 'left' ? -sparkOffset : 0);
  const sparkY = center.y + (attack.direction === 'down' ? sparkOffset : attack.direction === 'up' ? -sparkOffset : 0);
  rect(sparkX - 4, sparkY - 4, 8, 8, '#fde68a');
  ctx.restore();
}

function gameLoop(currentTime) {
  const deltaSeconds = Math.min((currentTime - lastTime) / 1000, 0.05);
  lastTime = currentTime;

  update(deltaSeconds);
  drawVillageGround();
  drawAttackEffect();
  drawWarrior();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
