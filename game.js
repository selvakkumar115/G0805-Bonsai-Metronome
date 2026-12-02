
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let lastTime = 0;
let elapsed = 0;

const player = {
    x: 500, y: 410, width: 34, height: 48, speed: 260
};

const pendulum = {
    originX: 500, originY: 155, length: 125,
    angle: 0, targetAngle: 0, speed: 1.8,
    weightRadius: 19, manualControl: false
};

const beatSystem = {
    bpm: 90,
    beatDuration: 60000 / 90,
    timer: 0,
    beatNumber: 0,
    pulse: 0,
    active: true,
    targetBpm: 90,
    tempoTimer: 0,
    tempoInterval: 8,
    changing: false,
    oldBpm: 90
};

const platforms = [
    { x: 90, y: 385, width: 155, pattern: [1, 0, 1, 0], phase: 0 },
    { x: 310, y: 335, width: 145, pattern: [1, 1, 0, 0], phase: 1 },
    { x: 535, y: 375, width: 150, pattern: [1, 0, 0, 1], phase: 2 },
    { x: 765, y: 315, width: 150, pattern: [1, 1, 1, 0], phase: 3 }
];

const particles = [];

function random(min, max) {
    return Math.random() * (max - min) + min;
}

function drawBackground() {
    const sky = ctx.createLinearGradient(0, 0, 0, 600);
    sky.addColorStop(0, "#102d27");
    sky.addColorStop(1, "#315c3b");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1000, 600);

    ctx.fillStyle = "#244b38";
    ctx.beginPath();
    ctx.moveTo(0, 300);
    ctx.lineTo(180, 155);
    ctx.lineTo(360, 300);
    ctx.lineTo(540, 170);
    ctx.lineTo(760, 300);
    ctx.lineTo(900, 190);
    ctx.lineTo(1000, 270);
    ctx.lineTo(1000, 600);
    ctx.lineTo(0, 600);
    ctx.fill();

    ctx.fillStyle = "#183d2d";
    ctx.fillRect(0, 455, 1000, 145);

    ctx.fillStyle = "#426b43";
    ctx.fillRect(0, 455, 1000, 12);

    for (let i = 0; i < 9; i++) {
        const x = i * 125 + 25;
        ctx.fillStyle = "#294f35";
        ctx.fillRect(x, 270, 7, 185);
        ctx.fillStyle = "#39734a";
        ctx.beginPath();
        ctx.ellipse(x + 3, 250, 24, 60, 0, 0, Math.PI * 2);
        ctx.fill();
    }

    drawBonsai(140, 405, 1);
    drawBonsai(850, 390, 1.15);
    drawBonsai(650, 445, 0.65);

    ctx.fillStyle = "#a9c77c";
    ctx.font = "bold 24px Arial";
    ctx.textAlign = "center";
    ctx.fillText("BONSAI METRONOME", 500, 45);

    ctx.font = "13px Arial";
    ctx.fillStyle = "#d7e8c4";
    ctx.fillText("Find Your Rhythm. Shape Your Canopy.", 500, 68);
}

function drawBonsai(x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.strokeStyle = "#795438";
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -65);
    ctx.lineTo(-25, -90);
    ctx.moveTo(0, -55);
    ctx.lineTo(30, -85);
    ctx.stroke();

    const leaves = [
        [-30, -100], [0, -115], [30, -100],
        [-15, -80], [25, -75], [0, -135]
    ];

    leaves.forEach(([lx, ly]) => {
        ctx.fillStyle = "#6eaa59";
        ctx.beginPath();
        ctx.ellipse(lx, ly, 29, 16, -0.3, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.restore();
}

function drawPlatforms() {
    platforms.forEach((platform, index) => {
        const active = platform.pattern[
            (beatSystem.beatNumber + platform.phase) % platform.pattern.length
        ] === 1;

        ctx.fillStyle = active ? "#a8d878" : "#526d4d";
        ctx.fillRect(platform.x, platform.y, platform.width, 15);

        ctx.fillStyle = "#79583c";
        ctx.fillRect(platform.x + 10, platform.y + 15, 12, 35);
        ctx.fillRect(platform.x + platform.width - 22, platform.y + 15, 12, 35);

        ctx.fillStyle = active ? "#e4ffad" : "#8a9b78";
        for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.arc(platform.x + 18 + i * 13, platform.y - 9, 4, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.fillStyle = "#e4e8d5";
        ctx.font = "11px Arial";
        ctx.textAlign = "center";
        ctx.fillText("P" + (index + 1), platform.x + platform.width / 2, platform.y + 40);
    });
}

function drawPlayer() {
    ctx.fillStyle = "#f0c58b";
    ctx.fillRect(player.x - 10, player.y - 43, 20, 22);

    ctx.fillStyle = "#477d55";
    ctx.fillRect(player.x - 13, player.y - 20, 26, 30);

    ctx.fillStyle = "#e5c79a";
    ctx.fillRect(player.x - 17, player.y + 7, 11, 17);
    ctx.fillRect(player.x + 6, player.y + 7, 11, 17);

    ctx.fillStyle = "#172c21";
    ctx.fillRect(player.x - 5, player.y - 35, 3, 3);
    ctx.fillRect(player.x + 3, player.y - 35, 3, 3);
}

function drawPendulum() {
    const endX = pendulum.originX +
        Math.sin(pendulum.angle) * pendulum.length;
    const endY = pendulum.originY +
        Math.cos(pendulum.angle) * pendulum.length;

    ctx.strokeStyle = "#d5c69a";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(pendulum.originX, pendulum.originY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    ctx.fillStyle = "#c69a54";
    ctx.beginPath();
    ctx.arc(endX, endY, pendulum.weightRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f1d99c";
    ctx.beginPath();
    ctx.arc(endX - 6, endY - 6, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#d6bd7c";
    ctx.beginPath();
    ctx.arc(pendulum.originX, pendulum.originY, 8, 0, Math.PI * 2);
    ctx.fill();
}

function drawBeatIndicator() {
    const radius = 13 + beatSystem.pulse * 18;

    ctx.strokeStyle = `rgba(220,255,160,${0.8 - beatSystem.pulse * 0.5})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(500, 110, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#dfff9b";
    ctx.beginPath();
    ctx.arc(500, 110, 6, 0, Math.PI * 2);
    ctx.fill();
}

function drawTempoStatus() {
    const remaining = Math.max(0, beatSystem.tempoInterval - beatSystem.tempoTimer);

    ctx.textAlign = "left";
    ctx.font = "bold 17px Arial";
    ctx.fillStyle = "#e5f5df";
    ctx.fillText("TEMPO: " + Math.round(beatSystem.bpm) + " BPM", 25, 35);

    ctx.font = "13px Arial";
    ctx.fillStyle = beatSystem.changing ? "#ffd477" : "#c8e3b5";
    ctx.fillText(
        beatSystem.changing
            ? "TEMPO SHIFTING..."
            : "Next tempo change: " + Math.ceil(remaining) + "s",
        25, 57
    );

    const barWidth = 180;
    ctx.fillStyle = "#354d38";
    ctx.fillRect(25, 67, barWidth, 7);

    ctx.fillStyle = beatSystem.changing ? "#e5b85d" : "#a8d878";
    ctx.fillRect(
        25, 67,
        barWidth * Math.min(1, beatSystem.tempoTimer / beatSystem.tempoInterval),
        7
    );
}

function drawHUD() {
    ctx.textAlign = "right";
    ctx.fillStyle = "#e5f5df";
    ctx.font = "bold 16px Arial";
    ctx.fillText("BEAT " + beatSystem.beatNumber, 970, 35);

    ctx.font = "13px Arial";
    ctx.fillText("Move: WASD / Arrows", 970, 58);
    ctx.fillText("Pendulum: Mouse / Space", 970, 78);
}

function updateBeat(deltaTime) {
    beatSystem.tempoTimer += deltaTime;

    if (!beatSystem.changing &&
        beatSystem.tempoTimer >= beatSystem.tempoInterval) {
        beatSystem.tempoTimer = 0;
        beatSystem.oldBpm = beatSystem.bpm;

        const choices = [70, 90, 110, 130, 150];
        const available = choices.filter(value => value !== beatSystem.bpm);
        beatSystem.targetBpm = available[
            Math.floor(Math.random() * available.length)
        ];

        beatSystem.changing = true;
    }

    if (beatSystem.changing) {
        const difference = beatSystem.targetBpm - beatSystem.bpm;
        const change = Math.sign(difference) * Math.min(
            Math.abs(difference),
            12 * deltaTime
        );

        beatSystem.bpm += change;

        if (Math.abs(beatSystem.targetBpm - beatSystem.bpm) < 0.1) {
            beatSystem.bpm = beatSystem.targetBpm;
            beatSystem.changing = false;
        }
    }

    beatSystem.beatDuration = 60000 / beatSystem.bpm;
    beatSystem.timer += deltaTime * 1000;

    while (beatSystem.timer >= beatSystem.beatDuration) {
        beatSystem.timer -= beatSystem.beatDuration;
        beatSystem.beatNumber++;
    }

    beatSystem.pulse = 1 - beatSystem.timer / beatSystem.beatDuration;
}

function update(deltaTime) {
    elapsed += deltaTime;

    updateBeat(deltaTime);

    const target = pendulum.manualControl
        ? pendulum.targetAngle
        : Math.sin(elapsed * (beatSystem.bpm / 60) * Math.PI) * 0.55;

    pendulum.angle +=
        (target - pendulum.angle) *
        Math.min(1, pendulum.speed * deltaTime);

    const keys = window.keys || {};

    if (keys["ArrowLeft"] || keys["a"] || keys["A"]) player.x -= player.speed * deltaTime;
    if (keys["ArrowRight"] || keys["d"] || keys["D"]) player.x += player.speed * deltaTime;
    if (keys["ArrowUp"] || keys["w"] || keys["W"]) player.y -= player.speed * deltaTime;
    if (keys["ArrowDown"] || keys["s"] || keys["S"]) player.y += player.speed * deltaTime;

    player.x = Math.max(20, Math.min(980, player.x));
    player.y = Math.max(300, Math.min(450, player.y));
}

function draw() {
    drawBackground();
    drawPlatforms();
    drawBeatIndicator();
    drawPendulum();
    drawPlayer();
    drawTempoStatus();
    drawHUD();
}

window.keys = {};

window.addEventListener("keydown", event => {
    window.keys[event.key] = true;

    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(event.key)) {
        event.preventDefault();
    }

    if (event.code === "Space") {
        pendulum.targetAngle = 0;
        pendulum.manualControl = true;
    }
});

window.addEventListener("keyup", event => {
    window.keys[event.key] = false;
});

canvas.addEventListener("mousemove", event => {
    const rect = canvas.getBoundingClientRect();
    const mouseX = (event.clientX - rect.left) * (canvas.width / rect.width);

    pendulum.targetAngle = Math.max(
        -0.65,
        Math.min(0.65, (mouseX - 500) / 500)
    );

    pendulum.manualControl = true;
});

canvas.addEventListener("mouseleave", () => {
    pendulum.manualControl = false;
});

function gameLoop(timestamp) {
    const deltaTime = Math.min((timestamp - lastTime) / 1000 || 0, 0.05);
    lastTime = timestamp;

    update(deltaTime);
    draw();

    requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
