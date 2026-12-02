
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const GAME_WIDTH = 1000;
const GAME_HEIGHT = 600;

let lastTime = 0;
let elapsedTime = 0;

const player = {
    x: 500,
    y: 410,
    width: 34,
    height: 48,
    speed: 260
};

const pendulum = {
    originX: 500,
    originY: 155,
    length: 125,
    angle: 0,
    targetAngle: 0,
    speed: 1.8,
    weightRadius: 19,
    manualControl: false
};

const keys = {};

window.addEventListener("keydown", event => {
    keys[event.key.toLowerCase()] = true;

    if (["arrowleft", "arrowright", " "].includes(event.key.toLowerCase())) {
        event.preventDefault();
    }

    if (event.code === "Space") {
        pendulum.targetAngle = 0;
        pendulum.manualControl = true;
    }
});

window.addEventListener("keyup", event => {
    keys[event.key.toLowerCase()] = false;
});

canvas.addEventListener("mousemove", event => {
    const rect = canvas.getBoundingClientRect();

    const mouseX =
        (event.clientX - rect.left) * (GAME_WIDTH / rect.width);

    const relativeX = mouseX - pendulum.originX;

    pendulum.targetAngle = Math.max(
        -0.65,
        Math.min(0.65, relativeX / pendulum.length)
    );

    pendulum.manualControl = true;
});

canvas.addEventListener("mouseleave", () => {
    pendulum.manualControl = false;
});

function drawSky() {
    const gradient = ctx.createLinearGradient(0, 0, 0, 600);
    gradient.addColorStop(0, "#102e28");
    gradient.addColorStop(0.55, "#315b43");
    gradient.addColorStop(1, "#9b9b61");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1000, 600);
}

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

function drawTerrace() {
    ctx.fillStyle = "#142d20";
    ctx.fillRect(0, 420, 1000, 180);

    ctx.fillStyle = "#53634a";
    ctx.fillRect(0, 475, 1000, 125);

    ctx.fillStyle = "#718064";
    ctx.fillRect(0, 475, 1000, 12);

    ctx.strokeStyle = "rgba(15,35,22,0.45)";
    ctx.lineWidth = 2;

    for (let x = 0; x < 1000; x += 125) {
        ctx.beginPath();
        ctx.moveTo(x, 487);
        ctx.lineTo(x, 600);
        ctx.stroke();
    }
}

function drawLeafCluster(x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);

    const colors = ["#557f3f", "#6e9b4b", "#86ae58", "#3f6c39"];

    for (let i = 0; i < 13; i++) {
        const angle = i * 2.4;
        const radius = 12 + (i % 4) * 8;

        ctx.beginPath();
        ctx.ellipse(
            Math.cos(angle) * radius,
            Math.sin(angle) * radius * 0.7,
            17, 10, angle, 0, Math.PI * 2
        );

        ctx.fillStyle = colors[i % colors.length];
        ctx.fill();
    }

    ctx.restore();
}

function drawBonsai(x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.strokeStyle = "#68452d";
    ctx.lineWidth = 20;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-20, -65, 0, -135);
    ctx.quadraticCurveTo(15, -190, -15, -235);
    ctx.stroke();

    ctx.lineWidth = 11;

    ctx.beginPath();
    ctx.moveTo(-3, -105);
    ctx.quadraticCurveTo(-70, -135, -110, -180);
    ctx.moveTo(0, -145);
    ctx.quadraticCurveTo(65, -170, 115, -215);
    ctx.moveTo(-12, -205);
    ctx.quadraticCurveTo(-65, -235, -80, -270);
    ctx.moveTo(0, -180);
    ctx.quadraticCurveTo(45, -225, 50, -270);
    ctx.stroke();

    drawLeafCluster(-120, -185, 1);
    drawLeafCluster(-145, -205, 0.8);
    drawLeafCluster(125, -220, 1);
    drawLeafCluster(155, -235, 0.8);
    drawLeafCluster(-80, -270, 0.9);
    drawLeafCluster(50, -280, 1);
    drawLeafCluster(0, -240, 1.1);

    ctx.restore();
}

const platforms = [
    { x: 90, y: 385, width: 155 },
    { x: 310, y: 335, width: 145 },
    { x: 535, y: 375, width: 150 },
    { x: 765, y: 315, width: 150 }
];

function drawPlatforms() {
    platforms.forEach((p, i) => {
        ctx.fillStyle = "#493c2b";
        ctx.fillRect(p.x, p.y, p.width, 18);

        ctx.fillStyle = "#9bba70";
        ctx.fillRect(p.x, p.y, p.width, 6);

        ctx.fillStyle = "#e5edc8";
        ctx.font = "12px Arial";
        ctx.textAlign = "center";
        ctx.fillText("PLATFORM " + (i + 1), p.x + p.width / 2, p.y - 10);
    });
}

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

function drawBamboo(x, y) {
    for (let i = 0; i < 4; i++) {
        const bx = x + i * 13;

        ctx.strokeStyle = "#8ca96a";
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(bx, y);
        ctx.lineTo(bx - 3, y - 140);
        ctx.stroke();

        ctx.strokeStyle = "#426c43";
        ctx.lineWidth = 2;

        for (let j = 0; j < 4; j++) {
            const leafY = y - 35 - j * 25;

            ctx.beginPath();
            ctx.moveTo(bx, leafY);
            ctx.lineTo(bx + 24, leafY - 15);
            ctx.moveTo(bx, leafY - 12);
            ctx.lineTo(bx - 22, leafY - 25);
            ctx.stroke();
        }
    }
}

function updatePlayer(deltaTime) {
    const movement = player.speed * deltaTime;

    if (keys["arrowleft"] || keys["a"]) player.x -= movement;
    if (keys["arrowright"] || keys["d"]) player.x += movement;
    if (keys["arrowup"] || keys["w"]) player.y -= movement;
    if (keys["arrowdown"] || keys["s"]) player.y += movement;

    player.x = Math.max(15, Math.min(951, player.x));
    player.y = Math.max(130, Math.min(427, player.y));
}

function drawPlayer() {
    ctx.save();

    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.beginPath();
    ctx.ellipse(player.x + 17, player.y + 49, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#a85e3b";
    ctx.fillRect(player.x + 5, player.y + 19, 24, 26);

    ctx.fillStyle = "#f2d28a";
    ctx.beginPath();
    ctx.arc(player.x + 17, player.y + 11, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#3c3025";
    ctx.beginPath();
    ctx.arc(player.x + 17, player.y + 5, 11, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#26352a";
    ctx.fillRect(player.x + 12, player.y + 10, 2, 3);
    ctx.fillRect(player.x + 21, player.y + 10, 2, 3);

    ctx.strokeStyle = "#29382b";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(player.x + 11, player.y + 44);
    ctx.lineTo(player.x + 8, player.y + 51);
    ctx.moveTo(player.x + 23, player.y + 44);
    ctx.lineTo(player.x + 26, player.y + 51);
    ctx.stroke();

    ctx.restore();
}

// Pendulum controls
function updatePendulum(deltaTime, time) {
    if (keys["arrowleft"] || keys["a"]) {
        pendulum.targetAngle -= deltaTime * 1.5;
        pendulum.manualControl = true;
    }

    if (keys["arrowright"] || keys["d"]) {
        pendulum.targetAngle += deltaTime * 1.5;
        pendulum.manualControl = true;
    }

    pendulum.targetAngle = Math.max(
        -0.65,
        Math.min(0.65, pendulum.targetAngle)
    );

    if (!pendulum.manualControl) {
        pendulum.targetAngle = Math.sin(time * 0.0018) * 0.65;
    }

    // Smooth movement
    pendulum.angle +=
        (pendulum.targetAngle - pendulum.angle) *
        Math.min(1, deltaTime * 7);
}

function drawPendulum() {
    const endX = pendulum.originX +
        Math.sin(pendulum.angle) * pendulum.length;

    const endY = pendulum.originY +
        Math.cos(pendulum.angle) * pendulum.length;

    ctx.save();

    ctx.fillStyle = "#d8c18b";
    ctx.beginPath();
    ctx.arc(pendulum.originX, pendulum.originY, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#d8c18b";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(pendulum.originX, pendulum.originY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    ctx.shadowColor = "#e9bd62";
    ctx.shadowBlur = 15;
    ctx.fillStyle = "#d5a34f";
    ctx.beginPath();
    ctx.arc(endX, endY, pendulum.weightRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#80582d";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.restore();
}

function drawParticles(time) {
    for (let i = 0; i < 25; i++) {
        const x = (i * 137 + time * 0.015) % 1000;
        const y = 70 + (i * 83) % 400;

        ctx.beginPath();
        ctx.arc(x, y, 2 + Math.sin(time * 0.002 + i), 0, Math.PI * 2);
        ctx.fillStyle = "rgba(210,235,160,0.6)";
        ctx.fill();
    }
}

function drawTitle() {
    ctx.fillStyle = "#d7edb6";
    ctx.font = "bold 32px Arial";
    ctx.textAlign = "center";
    ctx.fillText("BONSAI METRONOME", 500, 65);

    ctx.font = "16px Arial";
    ctx.fillText("Find Your Rhythm. Shape Your Canopy.", 500, 95);
}

function drawHUD() {
    ctx.fillStyle = "#d7edb6";
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "left";
    ctx.fillText("MOVE: WASD / ARROWS", 25, 35);
    ctx.fillText("PENDULUM: MOVE MOUSE OR USE LEFT/RIGHT", 25, 565);
    ctx.textAlign = "right";
    ctx.fillText("SPACE: RESET PENDULUM", 975, 35);
}

function updateGame(deltaTime, time) {
    updatePlayer(deltaTime);
    updatePendulum(deltaTime, time);
}

function drawGame(time) {
    drawSky();
    drawMountains();
    drawTerrace();

    drawBamboo(45, 475);
    drawBamboo(900, 475);

    drawBonsai(500, 475, 0.85);
    drawBonsai(280, 475, 0.48);
    drawBonsai(750, 475, 0.52);

    drawPlatforms();
    drawLantern(130, 425);
    drawLantern(870, 425);

    drawPendulum();
    drawPlayer();
    drawParticles(time);
    drawTitle();
    drawHUD();
}

function gameLoop(timestamp) {
    const deltaTime = lastTime === 0
        ? 0
        : Math.min((timestamp - lastTime) / 1000, 0.05);

    lastTime = timestamp;
    elapsedTime += deltaTime * 1000;

    updateGame(deltaTime, elapsedTime);
    drawGame(elapsedTime);

    requestAnimationFrame(gameLoop);
}

function startGame() {
    canvas.width = GAME_WIDTH;
    canvas.height = GAME_HEIGHT;

    lastTime = 0;
    elapsedTime = 0;

    requestAnimationFrame(gameLoop);
}

startGame();

console.log("G0805 Phase 06 - Sliding Pendulum Controls loaded!");
