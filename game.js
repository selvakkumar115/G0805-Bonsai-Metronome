
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const W = 1000;
const H = 600;

let lastTime = 0;
let elapsed = 0;
let gameState = "playing";

const beatSystem = {
    bpm: 110,
    beatDuration: 60000 / 110,
    timer: 0,
    beatNumber: 0,
    pulse: 0
};

let moves = 26;
let score = 0;
let message = "Match all targets in both canopy lanes!";

const player = {
    x: 110,
    y: 0,
    radius: 17,
    speed: 260,
    lane: 0,
    invulnerable: 0
};

const lanes = [
    { name: "UPPER CANOPY", y: 310, color: "#9be7a1" },
    { name: "LOWER CANOPY", y: 440, color: "#e5c77d" }
];

const platforms = [
    { x: 110, y: 310, lane: 0, phase: 0, matched: false },
    { x: 370, y: 310, lane: 0, phase: 1, matched: false },
    { x: 630, y: 440, lane: 1, phase: 2, matched: false },
    { x: 890, y: 440, lane: 1, phase: 3, matched: false }
];

const hazards = [
    { x: 245, y: 375, radius: 18 },
    { x: 500, y: 375, radius: 18 },
    { x: 755, y: 375, radius: 18 }
];

function resetGame() {
    player.x = 110;
    player.lane = 0;
    player.invulnerable = 0;

    platforms.forEach(p => p.matched = false);

    moves = 26;
    score = 0;
    elapsed = 0;
    gameState = "playing";

    beatSystem.bpm = 110;
    beatSystem.beatDuration = 60000 / 110;
    beatSystem.timer = 0;
    beatSystem.beatNumber = 0;
    beatSystem.pulse = 0;

    message = "Match all targets in both canopy lanes!";
}

function switchLane() {
    if (gameState !== "playing") return;

    player.lane = player.lane === 0 ? 1 : 0;
    player.y = lanes[player.lane].y - 20;
    message = "Switched to " + lanes[player.lane].name;
}

document.addEventListener("keydown", e => {
    if (["ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
    }

    if (e.repeat) return;

    if (e.key.toLowerCase() === "r") {
        resetGame();
        return;
    }

    if (gameState !== "playing") return;

    if (e.key.toLowerCase() === "q") {
        switchLane();
    }

    if (e.code === "Space") {
        attemptMatch();
    }
});

function attemptMatch() {
    if (gameState !== "playing") return;

    const target = platforms.find(p =>
        !p.matched &&
        p.lane === player.lane &&
        Math.abs(player.x - p.x) < 65
    );

    if (!target) {
        message = "Move close to an unmatched target in this lane!";
        moves--;
        checkGameOver();
        return;
    }

    const beatError = Math.min(
        beatSystem.timer,
        beatSystem.beatDuration - beatSystem.timer
    );

    const active = (beatSystem.beatNumber + target.phase) % 4 < 2;

    if (beatError <= beatSystem.beatDuration * 0.18 && active) {
        target.matched = true;
        moves += 2;
        score += 100;
        message = "PERFECT! Target matched! +2 moves";

        if (platforms.every(p => p.matched)) {
            gameState = "won";
            message = "SPLIT CANOPY MASTERED!";
        }
    } else {
        moves--;
        message = "Wrong rhythm! One move lost.";
    }

    checkGameOver();
}

function checkGameOver() {
    if (moves <= 0 && gameState === "playing") {
        gameState = "lost";
        message = "Out of moves! Press R to retry.";
    }
}

const keys = {};

document.addEventListener("keydown", e => {
    keys[e.key.toLowerCase()] = true;
});

document.addEventListener("keyup", e => {
    keys[e.key.toLowerCase()] = false;
});

function update(dt) {
    if (gameState !== "playing") return;

    elapsed += dt;
    player.invulnerable = Math.max(0, player.invulnerable - dt);

    if (keys["arrowleft"] || keys["a"]) {
        player.x -= player.speed * dt;
    }

    if (keys["arrowright"] || keys["d"]) {
        player.x += player.speed * dt;
    }

    player.x = Math.max(35, Math.min(W - 35, player.x));

    player.y = lanes[player.lane].y - 20;

    beatSystem.timer += dt * 1000;

    while (beatSystem.timer >= beatSystem.beatDuration) {
        beatSystem.timer -= beatSystem.beatDuration;
        beatSystem.beatNumber++;
    }

    beatSystem.pulse = Math.max(
        0,
        1 - beatSystem.timer / beatSystem.beatDuration
    );
}

function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, H);
    gradient.addColorStop(0, "#102d21");
    gradient.addColorStop(1, "#06150f");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);

    // Moon
    ctx.fillStyle = "#d4e9b8";
    ctx.beginPath();
    ctx.arc(850, 85, 34, 0, Math.PI * 2);
    ctx.fill();

    // Background trees
    for (let i = 0; i < 9; i++) {
        const x = i * 125 + 20;

        ctx.fillStyle = "#163c2b";
        ctx.beginPath();
        ctx.arc(x, 210, 75, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#28583b";
        ctx.beginPath();
        ctx.arc(x + 25, 230, 55, 0, Math.PI * 2);
        ctx.fill();
    }

    // Garden floor
    ctx.fillStyle = "#183c27";
    ctx.fillRect(0, 490, W, 110);

    ctx.strokeStyle = "#567b48";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 490);
    ctx.lineTo(W, 490);
    ctx.stroke();
}

function drawLanes() {
    lanes.forEach((lane, index) => {
        const active = player.lane === index;

        ctx.fillStyle = active
            ? "rgba(150,220,140,0.12)"
            : "rgba(150,220,140,0.04)";

        ctx.fillRect(25, lane.y - 42, 950, 84);

        ctx.strokeStyle = active ? lane.color : "#47634a";
        ctx.lineWidth = active ? 3 : 1;
        ctx.setLineDash([10, 8]);

        ctx.beginPath();
        ctx.moveTo(30, lane.y + 25);
        ctx.lineTo(970, lane.y + 25);
        ctx.stroke();

        ctx.setLineDash([]);

        ctx.fillStyle = lane.color;
        ctx.font = "bold 14px Arial";
        ctx.fillText(lane.name, 35, lane.y - 28);
    });
}

function drawPlatforms() {
    platforms.forEach(p => {
        const pulse = 1 + beatSystem.pulse * 0.12;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.scale(pulse, pulse);

        ctx.fillStyle = p.matched ? "#9fe7a1" : "#a47743";
        ctx.fillRect(-48, 8, 96, 13);

        ctx.fillStyle = p.matched ? "#d7ffbc" : "#614326";
        ctx.fillRect(-42, 21, 84, 8);

        ctx.beginPath();
        ctx.arc(0, -8, p.matched ? 23 : 19, 0, Math.PI * 2);

        ctx.fillStyle = p.matched
            ? "#9df5a2"
            : (player.lane === p.lane ? "#e6d28c" : "#829276");

        ctx.fill();

        ctx.strokeStyle = "#f0f2c2";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = "#17321f";
        ctx.font = "bold 15px Arial";
        ctx.textAlign = "center";
        ctx.fillText(p.matched ? "✓" : "♪", 0, -3);

        ctx.restore();
    });
}

function drawHazards() {
    hazards.forEach(h => {
        ctx.fillStyle = "#a34e3e";
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#e7a17b";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = "#f5c19a";
        ctx.beginPath();
        ctx.arc(h.x - 5, h.y - 5, 4, 0, Math.PI * 2);
        ctx.fill();
    });
}

function drawPlayer() {
    ctx.save();

    if (player.invulnerable > 0) {
        ctx.globalAlpha = 0.5 + Math.sin(elapsed * 25) * 0.3;
    }

    ctx.fillStyle = "#e9d68e";
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#fff2c0";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#183b27";
    ctx.beginPath();
    ctx.arc(player.x + 5, player.y - 4, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function drawHUD() {
    ctx.fillStyle = "rgba(2,12,8,0.8)";
    ctx.fillRect(15, 12, 970, 85);

    ctx.fillStyle = "#d9edc7";
    ctx.font = "bold 22px Arial";
    ctx.fillText("LEVEL 3 — SPLIT CANOPY", 32, 42);

    ctx.font = "15px Arial";
    ctx.fillText("BPM: " + beatSystem.bpm, 35, 72);
    ctx.fillText("MOVES: " + moves, 160, 72);
    ctx.fillText("SCORE: " + score, 280, 72);

    const completed = platforms.filter(p => p.matched).length;

    ctx.fillText("TARGETS: " + completed + "/4", 410, 72);

    ctx.fillStyle = "#38533c";
    ctx.fillRect(700, 58, 240, 12);

    ctx.fillStyle = "#a8e69a";
    ctx.fillRect(700, 58, 240 * (completed / 4), 12);

    ctx.fillStyle = "#d9edc7";
    ctx.font = "13px Arial";
    ctx.fillText("BEAT", 650, 70);

    ctx.fillStyle = "#263f2e";
    ctx.fillRect(500, 20, 140, 12);

    ctx.fillStyle = "#f3d98a";
    ctx.fillRect(500, 20, 140 * (1 - beatSystem.timer / beatSystem.beatDuration), 12);
}

function drawMessage() {
    ctx.textAlign = "center";
    ctx.font = "bold 18px Arial";
    ctx.fillStyle = "#e9edc9";
    ctx.fillText(message, W / 2, 555);

    ctx.font = "14px Arial";
    ctx.fillStyle = "#b9d4a9";
    ctx.fillText(
        "A/D or ←/→ Move   |   Q Switch Lane   |   SPACE Match   |   R Restart",
        W / 2,
        580
    );

    ctx.textAlign = "left";
}

function drawEndScreen() {
    if (gameState === "playing") return;

    ctx.fillStyle = "rgba(0,0,0,0.72)";
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = "center";

    ctx.fillStyle = gameState === "won" ? "#b9f5a5" : "#ffb2a0";
    ctx.font = "bold 42px Arial";
    ctx.fillText(
        gameState === "won" ? "CANOPY COMPLETE!" : "GARDEN CHALLENGE OVER",
        W / 2,
        260
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "22px Arial";
    ctx.fillText(message, W / 2, 310);

    ctx.font = "18px Arial";
    ctx.fillText("Press R to play again", W / 2, 365);

    ctx.textAlign = "left";
}

function draw() {
    drawBackground();
    drawLanes();
    drawPlatforms();
    drawHazards();
    drawPlayer();
    drawHUD();
    drawMessage();
    drawEndScreen();
}

function loop(timestamp) {
    const dt = Math.min((timestamp - lastTime) / 1000 || 0, 0.04);
    lastTime = timestamp;

    update(dt);
    draw();

    requestAnimationFrame(loop);
}

player.y = lanes[player.lane].y - 20;
requestAnimationFrame(loop);
