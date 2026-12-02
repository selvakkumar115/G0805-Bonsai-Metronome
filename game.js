
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const GAME_WIDTH = 1000;
const GAME_HEIGHT = 600;

let lastTime = 0;
let elapsedTime = 0;

// Draw the sky
function drawSky() {
    const gradient = ctx.createLinearGradient(0, 0, 0, 600);
    gradient.addColorStop(0, "#102e28");
    gradient.addColorStop(0.55, "#315b43");
    gradient.addColorStop(1, "#9b9b61");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
}

// Draw distant mountains
function drawMountains() {
    ctx.save();

    ctx.fillStyle = "#284b3b";
    ctx.beginPath();
    ctx.moveTo(0, 330);
    ctx.lineTo(150, 150);
    ctx.lineTo(290, 330);
    ctx.lineTo(450, 175);
    ctx.lineTo(650, 340);
    ctx.lineTo(820, 160);
    ctx.lineTo(1000, 330);
    ctx.lineTo(1000, 600);
    ctx.lineTo(0, 600);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#1c3d30";
    ctx.beginPath();
    ctx.moveTo(0, 390);
    ctx.lineTo(220, 250);
    ctx.lineTo(420, 390);
    ctx.lineTo(650, 235);
    ctx.lineTo(850, 390);
    ctx.lineTo(1000, 280);
    ctx.lineTo(1000, 600);
    ctx.lineTo(0, 600);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

// Draw the garden floor
function drawTerrace() {
    ctx.save();

    ctx.fillStyle = "#142d20";
    ctx.fillRect(0, 420, GAME_WIDTH, 180);

    // Stone terrace
    ctx.fillStyle = "#53634a";
    ctx.fillRect(0, 475, GAME_WIDTH, 125);

    ctx.fillStyle = "#718064";
    ctx.fillRect(0, 475, GAME_WIDTH, 12);

    // Stone floor lines
    ctx.strokeStyle = "rgba(15, 35, 22, 0.45)";
    ctx.lineWidth = 2;

    for (let x = 0; x < GAME_WIDTH; x += 125) {
        ctx.beginPath();
        ctx.moveTo(x, 487);
        ctx.lineTo(x, 600);
        ctx.stroke();
    }

    for (let y = 525; y < 600; y += 38) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(GAME_WIDTH, y);
        ctx.stroke();
    }

    ctx.restore();
}

// Draw a Japanese garden lantern
function drawLantern(x, y) {
    ctx.save();

    // Base
    ctx.fillStyle = "#374438";
    ctx.fillRect(x - 22, y + 42, 44, 12);

    // Pillar
    ctx.fillStyle = "#68725d";
    ctx.fillRect(x - 13, y + 10, 26, 32);

    // Light
    ctx.fillStyle = "#f5d98b";
    ctx.fillRect(x - 12, y - 8, 24, 22);

    // Roof
    ctx.fillStyle = "#293b30";
    ctx.beginPath();
    ctx.moveTo(x - 28, y - 8);
    ctx.lineTo(x, y - 25);
    ctx.lineTo(x + 28, y - 8);
    ctx.closePath();
    ctx.fill();

    // Roof tip
    ctx.fillStyle = "#52624a";
    ctx.fillRect(x - 3, y - 31, 6, 7);

    ctx.restore();
}

// Draw bamboo plants
function drawBamboo(x, y) {
    ctx.save();

    ctx.strokeStyle = "#8ca96a";
    ctx.lineWidth = 7;

    for (let i = 0; i < 4; i++) {
        const bx = x + i * 13;

        ctx.beginPath();
        ctx.moveTo(bx, y);
        ctx.lineTo(bx - 3, y - 130 - (i % 2) * 25);
        ctx.stroke();

        ctx.strokeStyle = "#426c43";
        ctx.lineWidth = 2;

        for (let j = 0; j < 4; j++) {
            const leafY = y - 35 - j * 25;

            ctx.beginPath();
            ctx.moveTo(bx, leafY);
            ctx.lineTo(bx + 24, leafY - 15);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(bx, leafY - 12);
            ctx.lineTo(bx - 22, leafY - 25);
            ctx.stroke();
        }

        ctx.strokeStyle = "#8ca96a";
        ctx.lineWidth = 7;
    }

    ctx.restore();
}

// Draw small floating garden particles
function drawParticles(time) {
    ctx.save();

    for (let i = 0; i < 25; i++) {
        const x = (i * 137 + time * 0.015) % GAME_WIDTH;
        const y = 70 + (i * 83) % 400;
        const pulse = 2 + Math.sin(time * 0.002 + i) * 1.2;

        ctx.beginPath();
        ctx.arc(x, y, pulse, 0, Math.PI * 2);

        ctx.fillStyle = "rgba(210, 235, 160, 0.6)";
        ctx.fill();
    }

    ctx.restore();
}

// Draw the game title
function drawTitle() {
    ctx.save();

    ctx.fillStyle = "#d7edb6";
    ctx.font = "bold 38px Arial";
    ctx.textAlign = "center";

    ctx.shadowColor = "#000000";
    ctx.shadowBlur = 10;

    ctx.fillText("BONSAI METRONOME", 500, 75);

    ctx.shadowBlur = 0;
    ctx.font = "18px Arial";
    ctx.fillStyle = "#e0eacb";

    ctx.fillText(
        "Find Your Rhythm. Shape Your Canopy.",
        500,
        108
    );

    ctx.restore();
}

// Main drawing function
function drawGame(time) {
    drawSky();
    drawMountains();
    drawTerrace();

    drawBamboo(70, 475);
    drawBamboo(875, 475);

    drawLantern(230, 425);
    drawLantern(770, 425);

    drawParticles(time);
    drawTitle();
}

// Animation loop
function gameLoop(timestamp) {
    const deltaTime = timestamp - lastTime;
    lastTime = timestamp;

    elapsedTime += Math.min(deltaTime, 100);

    drawGame(elapsedTime);

    requestAnimationFrame(gameLoop);
}

// Start game
function startGame() {
    canvas.width = GAME_WIDTH;
    canvas.height = GAME_HEIGHT;

    lastTime = 0;
    elapsedTime = 0;

    requestAnimationFrame(gameLoop);
}

startGame();

console.log("G0805 Phase 03 - Bonsai Terrace Environment loaded!");
