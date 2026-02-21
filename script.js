const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const config = {
  gravity: 0.45,
  jumpVelocity: -7.5,
  pipeSpeed: 2.8,
  pipeWidth: 68,
  pipeGap: 150,
  pipeSpacing: 230,
  floorHeight: 80
};

const state = {
  bird: {
    x: 90,
    y: canvas.height / 2,
    radius: 15,
    velocity: 0
  },
  pipes: [],
  score: 0,
  gameOver: false,
  started: false
};

function resetGame() {
  state.bird.y = canvas.height / 2;
  state.bird.velocity = 0;
  state.pipes = [];
  state.score = 0;
  state.gameOver = false;
  state.started = false;
}

function jump() {
  if (state.gameOver) {
    resetGame();
    return;
  }
  state.started = true;
  state.bird.velocity = config.jumpVelocity;
}

function randomPipeTop() {
  const min = 50;
  const max = canvas.height - config.floorHeight - config.pipeGap - 50;
  return Math.random() * (max - min) + min;
}

function spawnPipe() {
  const lastPipe = state.pipes[state.pipes.length - 1];
  if (!lastPipe || lastPipe.x < canvas.width - config.pipeSpacing) {
    state.pipes.push({
      x: canvas.width + 20,
      topHeight: randomPipeTop(),
      passed: false
    });
  }
}

function intersectsRectCircle(rx, ry, rw, rh, cx, cy, cr) {
  const nearestX = Math.max(rx, Math.min(cx, rx + rw));
  const nearestY = Math.max(ry, Math.min(cy, ry + rh));
  const dx = cx - nearestX;
  const dy = cy - nearestY;
  return dx * dx + dy * dy < cr * cr;
}

function detectCollision() {
  const birdTop = state.bird.y - state.bird.radius;
  const birdBottom = state.bird.y + state.bird.radius;
  const floorY = canvas.height - config.floorHeight;

  if (birdTop <= 0 || birdBottom >= floorY) {
    return true;
  }

  for (const pipe of state.pipes) {
    const topRect = {
      x: pipe.x,
      y: 0,
      w: config.pipeWidth,
      h: pipe.topHeight
    };
    const bottomRect = {
      x: pipe.x,
      y: pipe.topHeight + config.pipeGap,
      w: config.pipeWidth,
      h: canvas.height - config.floorHeight - (pipe.topHeight + config.pipeGap)
    };

    if (
      intersectsRectCircle(
        topRect.x,
        topRect.y,
        topRect.w,
        topRect.h,
        state.bird.x,
        state.bird.y,
        state.bird.radius
      ) ||
      intersectsRectCircle(
        bottomRect.x,
        bottomRect.y,
        bottomRect.w,
        bottomRect.h,
        state.bird.x,
        state.bird.y,
        state.bird.radius
      )
    ) {
      return true;
    }
  }

  return false;
}

function update() {
  if (!state.started || state.gameOver) {
    return;
  }

  state.bird.velocity += config.gravity;
  state.bird.y += state.bird.velocity;

  spawnPipe();

  for (const pipe of state.pipes) {
    pipe.x -= config.pipeSpeed;

    if (!pipe.passed && pipe.x + config.pipeWidth < state.bird.x) {
      pipe.passed = true;
      state.score += 1;
    }
  }

  state.pipes = state.pipes.filter((pipe) => pipe.x + config.pipeWidth > -10);

  if (detectCollision()) {
    state.gameOver = true;
  }
}

function drawBackground() {
  ctx.fillStyle = "#7ac9f7";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#c7f0ff";
  ctx.beginPath();
  ctx.arc(80, 90, 38, 0, Math.PI * 2);
  ctx.arc(115, 90, 28, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(290, 140, 34, 0, Math.PI * 2);
  ctx.arc(320, 140, 24, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#8ccf65";
  ctx.fillRect(0, canvas.height - config.floorHeight, canvas.width, config.floorHeight);
}

function drawPipes() {
  ctx.fillStyle = "#3f9d3a";
  for (const pipe of state.pipes) {
    ctx.fillRect(pipe.x, 0, config.pipeWidth, pipe.topHeight);
    ctx.fillRect(
      pipe.x,
      pipe.topHeight + config.pipeGap,
      config.pipeWidth,
      canvas.height - config.floorHeight - (pipe.topHeight + config.pipeGap)
    );
  }
}

function drawBird() {
  ctx.save();
  ctx.translate(state.bird.x, state.bird.y);
  ctx.rotate(Math.min(state.bird.velocity / 12, 0.55));

  ctx.fillStyle = "#ffd93d";
  ctx.beginPath();
  ctx.arc(0, 0, state.bird.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#f97316";
  ctx.beginPath();
  ctx.moveTo(12, -3);
  ctx.lineTo(25, 1);
  ctx.lineTo(12, 7);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#111827";
  ctx.beginPath();
  ctx.arc(4, -5, 2.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawScore() {
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 34px Trebuchet MS";
  ctx.textAlign = "center";
  ctx.fillText(String(state.score), canvas.width / 2, 58);
}

function drawMessages() {
  ctx.textAlign = "center";
  if (!state.started && !state.gameOver) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.font = "bold 26px Trebuchet MS";
    ctx.fillText("Press Space", canvas.width / 2, canvas.height / 2 - 16);
    ctx.font = "18px Trebuchet MS";
    ctx.fillText("or click to fly", canvas.width / 2, canvas.height / 2 + 14);
  }

  if (state.gameOver) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
    ctx.fillRect(26, canvas.height / 2 - 82, canvas.width - 52, 136);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 34px Trebuchet MS";
    ctx.fillText("Game Over", canvas.width / 2, canvas.height / 2 - 30);
    ctx.font = "22px Trebuchet MS";
    ctx.fillText(`Score: ${state.score}`, canvas.width / 2, canvas.height / 2 + 6);
    ctx.font = "16px Trebuchet MS";
    ctx.fillText("Press Space to restart", canvas.width / 2, canvas.height / 2 + 34);
  }
}

function render() {
  drawBackground();
  drawPipes();
  drawBird();
  drawScore();
  drawMessages();
}

function loop() {
  update();
  render();
  requestAnimationFrame(loop);
}

function onActionKey(event) {
  if (event.code !== "Space") {
    return;
  }
  event.preventDefault();
  jump();
}

window.addEventListener("keydown", onActionKey);
canvas.addEventListener("mousedown", jump);
canvas.addEventListener("touchstart", (event) => {
  event.preventDefault();
  jump();
}, { passive: false });

resetGame();
loop();
