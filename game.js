
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const GAME_WIDTH = 1000;
const GAME_HEIGHT = 600;

let lastTime = 0;
let elapsedTime = 0;

// Sky background
function drawSky() {
    const gradient = ctx.createLinearGradient(0, 0, 0, 600);
    gradient.addColorStop(0, "#102e28");
    gradient.addColorStop(0.55, "#315b43");
    gradient.addColorStop(1, "#9b9b61");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1000, 600);
}

// Mountains
function drawMountains() {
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
}

// Garden floor
function drawTerrace() {
    ctx.fillStyle = "#142d20";
    ctx.fillRect(0, 420, 1000, 180);

    ctx.fillStyle = "#53634a";
    ctx.fillRect(0, 475, 1000, 125);

    ctx.fillStyle = "#718064";
    ctx.fillRect(0, 475, 1000, 12);

    ctx.strokeStyle = "rgba(15, 35, 22, 0.45)";
    ctx.lineWidth = 2;

    for (let x = 0; x < 1000; x += 125) {
        ctx.beginPath();
        ctx.moveTo(x, 487);
        ctx.lineTo(x, 600);
        ctx.stroke();
    }

    for (let y = 525; y < 600; y += 38) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(1000, y);
        ctx.stroke();
    }
}

// Draw bonsai trunk and branches
function drawBonsai(x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Tree trunk
    ctx.strokeStyle = "#68452d";
    ctx.lineWidth = 20;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-20, -65, 0, -135);
    ctx.quadraticCurveTo(15, -190, -15, -235);
    ctx.stroke();

    // Main branches
    ctx.lineWidth = 11;

    ctx.beginPath();
    ctx.moveTo(-3, -105);
    ctx.quadraticCurveTo(-70, -135, -110, -180);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -145);
    ctx.quadraticCurveTo(65, -170, 115, -215);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-12, -205);
    ctx.quadraticCurveTo(-65, -235, -80, -270);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -180);
    ctx.quadraticCurveTo(45, -225, 50, -270);
    ctx.stroke();

    // Smaller twigs
    ctx.lineWidth = 5;

    ctx.beginPath();
    ctx.moveTo(-85, -160);
    ctx.lineTo(-145, -195);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(90, -195);
    ctx.lineTo(155, -220);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-65, -240);
    ctx.lineTo(-120, -260);
    ctx.stroke();

    // Leaf clusters
    drawLeafCluster(-120, -185, 1);
    drawLeafCluster(-145, -205, 0.8);
    drawLeafCluster(125, -220, 1);
    drawLeafCluster(155, -235, 0.8);
    drawLeafCluster(-80, -270, 0.9);
    drawLeafCluster(50, -280, 1);
    drawLeafCluster(0, -240, 1.1);

    // Roots
    ctx.strokeStyle = "#68452d";
    ctx.lineWidth = 9;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-45, 12);
    ctx.moveTo(0, 0);
    ctx.lineTo(45, 12);
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 20);
    ctx.stroke();

    ctx.restore();
}

// Leaf cluster
function drawLeafCluster(x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);

    const colors = ["#557f3f", "#6e9b4b", "#86ae58", "#3f6c39"];

    for (let i = 0; i < 13; i++) {
        const angle = i * 2.4;
        const radius = 12 + (i % 4) * 8;

        const lx = Math.cos(angle) * radius;
        const ly = Math.sin(angle) * radius * 0.7;

        ctx.beginPath();
        ctx.ellipse(lx, ly, 17, 10, angle, 0, Math.PI * 2);

        ctx.fillStyle = colors[i % colors.length];
        ctx.fill();
    }

    ctx.restore();
}

// Floating game platforms
const platforms = [
    { x: 90, y: 385, width: 155 },
    { x: 310, y: 335, width: 145 },
    { x: 535, y: 375, width: 150 },
    { x: 765, y: 315, width: 150 }
];

function drawPlatforms() {
    platforms.forEach((platform, index) => {
        ctx.save();

        ctx.fillStyle = "#493c2b";
        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            18
        );

        ctx.fillStyle = "#9bba70";
        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            6
        );

        // Decorative support
        ctx.strokeStyle = "#72583b";
        ctx.lineWidth = 5;

        ctx.beginPath();
        ctx.moveTo(platform.x + 20, platform.y + 18);
        ctx.lineTo(platform.x + 35, platform.y + 35);
        ctx.moveTo(platform.x + platform.width - 20, platform.y + 18);
        ctx.lineTo(platform.x + platform.width - 35, platform.y + 35);
        ctx.stroke();

        // Platform number
        ctx.fillStyle = "#e5edc8";
        ctx.font = "12px Arial";
        ctx.textAlign = "center";
        ctx.fillText(
            "PLATFORM " + (index + 1),
            platform.x + platform.width / 2,
            platform.y - 10
        );

        ctx.restore();
    });
}

// Garden lantern
function drawLantern(x, y) {
    ctx.fillStyle = "#374438";
    ctx.fillRect(x - 22, y + 42, 44, 12);

    ctx.fillStyle = "#68725d";
    ctx.fillRect(x - 13, y + 10, 26, 32);

    ctx.fillStyle = "#f5d98b";
    ctx.fillRect(x - 12, y - 8, 24, 22);

    ctx.fillStyle = "#293b30";
    ctx.beginPath();
    ctx.moveTo(x - 28, y - 8);
    ctx.lineTo(x, y - 25);
    ctx.lineTo(x + 28, y - 8);
    ctx.closePath();
    ctx.fill();
}

// Bamboo
function drawBamboo(x, y) {
    ctx.save();

    for (let i = 0; i < 4; i++) {
        const bx = x + i * 13;

        ctx.strokeStyle = "#8ca96a";
        ctx.lineWidth = 7;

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
    }

    ctx.restore();
}

// Floating particles
function drawParticles(time) {
    for (let i = 0; i < 25; i++) {
        const x = (i * 137 + time * 0.015) % 1000;
        const y = 70 + (i * 83) % 400;
        const pulse = 2 + Math.sin(time * 0.002 + i) * 1.2;

        ctx.beginPath();
        ctx.arc(x, y, pulse, 0, Math.PI * 2);

        ctx.fillStyle = "rgba(210, 235, 160, 0.6)";
        ctx.fill();
    }
}

// Title
function drawTitle() {
    ctx.save();

    ctx.fillStyle = "#d7edb6";
    ctx.font = "bold 36px Arial";
    ctx.textAlign = "center";
    ctx.shadowColor = "#000";
    ctx.shadowBlur = 10;

    ctx.fillText("BONSAI METRONOME", 500, 65);

    ctx.shadowBlur = 0;
    ctx.font = "17px Arial";
    ctx.fillText("Find Your Rhythm. Shape Your Canopy.", 500, 95);

    ctx.restore();
}

// Main rendering
function drawGame(time) {
    drawSky();
    drawMountains();
    drawTerrace();

    drawBamboo(45, 475);
    drawBamboo(900, 475);

    // Bonsai trees
    drawBonsai(500, 475, 0.85);
    drawBonsai(280, 475, 0.48);
    drawBonsai(750, 475, 0.52);

    drawPlatforms();

    drawLantern(130, 425);
    drawLantern(870, 425);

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

console.log("G0805 Phase 04 - Trees, Branches and Platforms loaded!");
