const canvas = document.getElementById('pong');
const ctx = canvas.getContext('2d');

// Game settings
const PADDLE_WIDTH = 12;
const PADDLE_HEIGHT = 100;
const PADDLE_MARGIN = 24;
const BALL_SIZE = 16;
const BALL_SPEED = 6;
const AI_SPEED = 4;

// Game state
let playerY = (canvas.height - PADDLE_HEIGHT) / 2;
let aiY = (canvas.height - PADDLE_HEIGHT) / 2;
let ballX = canvas.width / 2 - BALL_SIZE / 2;
let ballY = canvas.height / 2 - BALL_SIZE / 2;
let ballVX = BALL_SPEED * (Math.random() > 0.5 ? 1 : -1);
let ballVY = BALL_SPEED * (Math.random() * 2 - 1);

let playerScore = 0;
let aiScore = 0;

// Utility functions
function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
}

// Draw everything
function draw() {
    // Background
    ctx.fillStyle = "#111";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Center line
    ctx.strokeStyle = "#fff4";
    ctx.setLineDash([14, 12]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);

    // Player paddle
    ctx.fillStyle = "#fff";
    ctx.fillRect(PADDLE_MARGIN, playerY, PADDLE_WIDTH, PADDLE_HEIGHT);

    // AI paddle
    ctx.fillStyle = "#fff";
    ctx.fillRect(canvas.width - PADDLE_MARGIN - PADDLE_WIDTH, aiY, PADDLE_WIDTH, PADDLE_HEIGHT);

    // Ball
    ctx.fillStyle = "#0ff";
    ctx.fillRect(ballX, ballY, BALL_SIZE, BALL_SIZE);

    // Scores
    ctx.font = "40px Arial";
    ctx.fillStyle = "#fff";
    ctx.fillText(playerScore, canvas.width / 2 - 60, 60);
    ctx.fillText(aiScore, canvas.width / 2 + 30, 60);
}

// Move AI paddle
function moveAI() {
    // Track the center of the ball with a simple delay
    const aiCenter = aiY + PADDLE_HEIGHT / 2;
    if (ballY + BALL_SIZE / 2 < aiCenter - 12) {
        aiY -= AI_SPEED;
    } else if (ballY + BALL_SIZE / 2 > aiCenter + 12) {
        aiY += AI_SPEED;
    }
    aiY = clamp(aiY, 0, canvas.height - PADDLE_HEIGHT);
}

// Move ball, check for collisions and scoring
function moveBall() {
    ballX += ballVX;
    ballY += ballVY;

    // Top and bottom walls
    if (ballY <= 0 || ballY + BALL_SIZE >= canvas.height) {
        ballVY = -ballVY;
        ballY = clamp(ballY, 0, canvas.height - BALL_SIZE);
    }

    // Player paddle collision
    if (
        ballX <= PADDLE_MARGIN + PADDLE_WIDTH &&
        ballY + BALL_SIZE > playerY &&
        ballY < playerY + PADDLE_HEIGHT
    ) {
        ballVX = Math.abs(ballVX);
        // Add spin based on where it hits the paddle
        let hitPos = (ballY + BALL_SIZE / 2 - (playerY + PADDLE_HEIGHT / 2)) / (PADDLE_HEIGHT / 2);
        ballVY = BALL_SPEED * hitPos;
        ballX = PADDLE_MARGIN + PADDLE_WIDTH;
    }

    // AI paddle collision
    if (
        ballX + BALL_SIZE >= canvas.width - PADDLE_MARGIN - PADDLE_WIDTH &&
        ballY + BALL_SIZE > aiY &&
        ballY < aiY + PADDLE_HEIGHT
    ) {
        ballVX = -Math.abs(ballVX);
        // Add spin based on where it hits the paddle
        let hitPos = (ballY + BALL_SIZE / 2 - (aiY + PADDLE_HEIGHT / 2)) / (PADDLE_HEIGHT / 2);
        ballVY = BALL_SPEED * hitPos;
        ballX = canvas.width - PADDLE_MARGIN - PADDLE_WIDTH - BALL_SIZE;
    }

    // Left wall (AI scores)
    if (ballX < 0) {
        aiScore++;
        resetBall(-1);
    }

    // Right wall (Player scores)
    if (ballX + BALL_SIZE > canvas.width) {
        playerScore++;
        resetBall(1);
    }
}

function resetBall(direction) {
    ballX = canvas.width / 2 - BALL_SIZE / 2;
    ballY = canvas.height / 2 - BALL_SIZE / 2;
    // Serve towards the scorer
    ballVX = BALL_SPEED * direction;
    ballVY = BALL_SPEED * (Math.random() * 2 - 1);
}

// Mouse control for player paddle
canvas.addEventListener('mousemove', function (e) {
    const rect = canvas.getBoundingClientRect();
    let mouseY = e.clientY - rect.top;
    playerY = clamp(mouseY - PADDLE_HEIGHT / 2, 0, canvas.height - PADDLE_HEIGHT);
});

// Main game loop
function loop() {
    moveAI();
    moveBall();
    draw();
    requestAnimationFrame(loop);
}

// Start the game
loop();