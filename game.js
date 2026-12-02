
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Game dimensions
const GAME_WIDTH = 1000;
const GAME_HEIGHT = 600;

// Animation state
let lastTime = 0;
let elapsedTime = 0;

// Canvas background
function drawBackground() {
    const gradient = ctx.createLinearGradient(
        0, 0, 0, GAME_HEIGHT
    );

    gradient.addColorStop(0, "#163d2b");
    gradient.addColorStop(1, "#071b14");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
}

// Draw the game title
function drawTitle() {
    ctx.save();

    ctx.fillStyle = "#c5e6a5";
    ctx.font = "bold 38px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "BONSAI METRONOME",
        GAME_WIDTH / 2,
        250
    );

    ctx.fillStyle = "#d0e6c5";
    ctx.font = "18px Arial";

    ctx.fillText(
        "Find Your Rhythm. Shape Your Canopy.",
        GAME_WIDTH / 2,
        290
    );

    ctx.restore();
}

// Animated floating particles
function drawParticles(time) {
    ctx.save();

    for (let i = 0; i < 25; i++) {
        const x = (i * 137 + time * 0.015) % GAME_WIDTH;
        const y = 80 + (i * 83) % 450;
        const pulse = 2 + Math.sin(time * 0.002 + i) * 1.2;

        ctx.beginPath();
        ctx.arc(x, y, pulse, 0, Math.PI * 2);

        ctx.fillStyle = "rgba(190, 230, 150, 0.45)";
        ctx.fill();
    }

    ctx.restore();
}

// Main rendering function
function drawGame(time) {
    drawBackground();
    drawParticles(time);
    drawTitle();
}

// Main animation loop
function gameLoop(timestamp) {
    const deltaTime = timestamp - lastTime;
    lastTime = timestamp;

    elapsedTime += Math.min(deltaTime, 100);

    drawGame(elapsedTime);

    requestAnimationFrame(gameLoop);
}

// Start the game
function startGame() {
    canvas.width = GAME_WIDTH;
    canvas.height = GAME_HEIGHT;

    lastTime = 0;
    elapsedTime = 0;

    requestAnimationFrame(gameLoop);
}

startGame();

console.log("G0805 Phase 02 - Game loop started!");
