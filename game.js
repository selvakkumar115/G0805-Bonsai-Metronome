
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const W = 1000, H = 600;

let lastTime = 0;
let elapsed = 0;
let gameState = "playing";
let moves = 30;
let score = 0;
let message = "The winds are shifting! Match all five targets.";

const beat = {
    bpm: 125,
    beatDuration: 480,
    timer: 0,
    number: 0,
    pulse: 0,
    targetBpm: 125,
    changeTimer: 0
};

const player = {
    x: 90,
    y: 290,
    lane: 0,
    radius: 16,
    speed: 270,
    invulnerable: 0
};

const lanes = [
    { y: 290, name: "UPPER CANOPY", color: "#a9e9a0" },
    { y: 430, name: "LOWER CANOPY", color: "#e5c77d" }
];

const platforms = [
    { x: 90, y: 290, lane: 0, phase: 0, matched: false },
    { x: 300, y: 290, lane: 0, phase: 1, matched: false },
    { x: 510, y: 430, lane: 1, phase: 2, matched: false },
    { x: 720, y: 430, lane: 1, phase: 3, matched: false },
    { x: 920, y: 290, lane: 0, phase: 2, matched: false }
];

const hazards = [
    { baseX: 195, x: 195, y: 350, range: 65, speed: 1.8, phase: 0, radius: 20 },
    { baseX: 405, x: 405, y: 350, range: 75, speed: 2.1, phase: 2, radius: 21 },
    { baseX: 615, x: 615, y: 350, range: 65, speed: 1.9, phase: 4, radius: 20 },
    { baseX: 825, x: 825, y: 350, range: 70, speed: 2.3, phase: 1, radius: 21 }
];

function resetGame() {
    elapsed = 0;
    lastTime = 0;
    gameState = "playing";
    moves = 30;
    score = 0;
    message = "The winds are shifting! Match all five targets.";

    player.x = 90;
    player.lane = 0;
    player.invulnerable = 0;

    platforms.forEach(p => p.matched = false);

    beat.bpm = 125;
    beat.targetBpm = 125;
    beat.beatDuration = 60000 / 125;
    beat.timer = 0;
    beat.number = 0;
    beat.pulse = 0;
    beat.changeTimer = 0;
}

function switchLane() {
    player.lane = player.lane === 0 ? 1 : 0;
    message = "Switched to " + lanes[player.lane].name;
}

document.addEventListener("keydown", e => {
    if (["ArrowLeft", "ArrowRight", " "].includes(e.key)) e.preventDefault();
    if (e.repeat) return;

    if (e.key.toLowerCase() === "r") {
        resetGame();
        return;
    }

    if (gameState !== "playing") return;

    if (e.key.toLowerCase() === "q") switchLane();
    if (e.code === "Space") attemptMatch();
});

const keys = {};

document.addEventListener("keydown", e => {
    keys[e.key.toLowerCase()] = true;
});

document.addEventListener("keyup", e => {
    keys[e.key.toLowerCase()] = false;
});

function attemptMatch() {
    if (gameState !== "playing") return;

    const target = platforms.find(p =>
        !p.matched &&
        p.lane === player.lane &&
        Math.abs(player.x - p.x) < 65
    );

    if (!target) {
        moves--;
        message = "No target nearby! One move lost.";
        checkGameOver();
        return;
    }

    const error = Math.min(
        beat.timer,
        beat.beatDuration - beat.timer
    );

    const active = (beat.number + target.phase) % 4 < 2;

    if (error <= beat.beatDuration * 0.12 && active) {
        target.matched = true;
        score += 150;
        moves += 2;
        message = "PERFECT WIND MATCH! +2 moves";

        if (platforms.every(p => p.matched)) {
            gameState = "won";
            message = "YOU MASTERED THE SHIFTING WINDS!";
        }
    } else {
        moves--;
        message = "The wind disrupted your rhythm! Try again.";
    }

    checkGameOver();
}

function checkGameOver() {
    if (moves <= 0 && gameState === "playing") {
        gameState = "lost";
        message = "The wind defeated your rhythm!";
    }
}

function update(dt) {
    if (gameState !== "playing") return;

    elapsed += dt;
    player.invulnerable = Math.max(0, player.invulnerable - dt);

    if (keys["arrowleft"] || keys["a"]) player.x -= player.speed * dt;
    if (keys["arrowright"] || keys["d"]) player.x += player.speed * dt;

    player.x = Math.max(30, Math.min(970, player.x));
    player.y = lanes[player.lane].y - 20;

    // Moving wind hazards
    hazards.forEach(h => {
        h.x = h.baseX + Math.sin(elapsed * h.speed + h.phase) * h.range;

        const dx = player.x - h.x;
        const dy = player.y - h.y;

        if (
            player.invulnerable <= 0 &&
            Math.sqrt(dx * dx + dy * dy) < player.radius + h.radius
        ) {
            moves -= 2;
            player.invulnerable = 1.2;

            player.x += dx >= 0 ? 45 : -45;
            player.x = Math.max(30, Math.min(970, player.x));

            message = "Wind collision! 2 moves lost.";
            checkGameOver();
        }
    });

    // Tempo changes every six seconds
    beat.changeTimer += dt;

    if (beat.changeTimer >= 6) {
        beat.changeTimer = 0;

        const tempos = [105, 120, 135, 150, 165];
        beat.targetBpm = tempos[Math.floor(Math.random() * tempos.length)];
        message = "TEMPO SHIFT! New rhythm: " + beat.targetBpm + " BPM";
    }

    beat.bpm += (beat.targetBpm - beat.bpm) * Math.min(1, dt * 2);
    beat.beatDuration = 60000 / beat.bpm;

    beat.timer += dt * 1000;

    while (beat.timer >= beat.beatDuration) {
        beat.timer -= beat.beatDuration;
        beat.number++;
    }

    beat.pulse = Math.max(0, 1 - beat.timer / beat.beatDuration);
}

function drawBackground() {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#173c32");
    g.addColorStop(1, "#06160f");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Moon
    ctx.fillStyle = "#dcebbd";
    ctx.beginPath();
    ctx.arc(850, 95, 32, 0, Math.PI * 2);
    ctx.fill();

    // Distant trees
    for (let i = 0; i < 9; i++) {
        const x = i * 125 + 10;
        ctx.fillStyle = "#214c34";
        ctx.beginPath();
        ctx.arc(x, 190, 70, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.fillStyle = "#163b27";
    ctx.fillRect(0, 490, W, 110);
}

function drawLanes() {
    lanes.forEach((lane, i) => {
        ctx.fillStyle = player.lane === i
            ? "rgba(170,230,140,0.13)"
            : "rgba(170,230,140,0.035)";

        ctx.fillRect(20, lane.y - 45, 960, 90);

        ctx.strokeStyle = lane.color;
        ctx.lineWidth = player.lane === i ? 3 : 1;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.moveTo(25, lane.y + 25);
        ctx.lineTo(975, lane.y + 25);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = lane.color;
        ctx.font = "bold 13px Arial";
        ctx.fillText(lane.name, 30, lane.y - 27);
    });
}

function drawPlatforms() {
    platforms.forEach(p => {
        const scale = 1 + beat.pulse * 0.12;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.scale(scale, scale);

        ctx.fillStyle = p.matched ? "#a3e9a0" : "#986c3f";
        ctx.fillRect(-42, 8, 84, 13);

        ctx.fillStyle = p.matched ? "#d7ffbb" : "#593b24";
        ctx.fillRect(-36, 21, 72, 8);

        ctx.beginPath();
        ctx.arc(0, -8, 18, 0, Math.PI * 2);
        ctx.fillStyle = p.matched ? "#a4f5a2" : "#e2d18a";
        ctx.fill();

        ctx.strokeStyle = "#f5edc5";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = "#18321e";
        ctx.font = "bold 15px Arial";
        ctx.textAlign = "center";
        ctx.fillText(p.matched ? "✓" : "♪", 0, -3);

        ctx.restore();
    });
}

function drawHazards() {
    hazards.forEach(h => {
        ctx.strokeStyle = "rgba(255,190,130,0.35)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius + 9, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#b9533f";
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ffc08d";
        ctx.lineWidth = 3;
        ctx.stroke();
    });
}

function drawPlayer() {
    ctx.save();

    if (player.invulnerable > 0) {
        ctx.globalAlpha = 0.45 + Math.sin(elapsed * 25) * 0.3;
    }

    ctx.fillStyle = "#f0d98d";
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#fff3c4";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#173923";
    ctx.beginPath();
    ctx.arc(player.x + 5, player.y - 4, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function drawHUD() {
    ctx.fillStyle = "rgba(0,0,0,0.65)";
    ctx.fillRect(15, 12, 970, 82);

    ctx.fillStyle = "#d9efc9";
    ctx.font = "bold 22px Arial";
    ctx.fillText("LEVEL 4 — SHIFTING WINDS", 32, 42);

    ctx.font = "15px Arial";
    ctx.fillText("BPM: " + Math.round(beat.bpm), 35, 72);
    ctx.fillText("MOVES: " + moves, 165, 72);
    ctx.fillText("SCORE: " + score, 285, 72);

    const done = platforms.filter(p => p.matched).length;
    ctx.fillText("TARGETS: " + done + "/5", 410, 72);

    ctx.fillStyle = "#304c37";
    ctx.fillRect(700, 58, 240, 12);
    ctx.fillStyle = "#a4e6a0";
    ctx.fillRect(700, 58, 240 * done / 5, 12);

    ctx.fillStyle = "#263e2e";
    ctx.fillRect(500, 20, 140, 12);
    ctx.fillStyle = "#e9d68e";
    ctx.fillRect(500, 20, 140 * (1 - beat.timer / beat.beatDuration), 12);
}

function drawMessage() {
    ctx.textAlign = "center";
    ctx.fillStyle = "#e9edca";
    ctx.font = "bold 17px Arial";
    ctx.fillText(message, W / 2, 555);

    ctx.font = "14px Arial";
    ctx.fillStyle = "#bad3a9";
    ctx.fillText(
        "A/D or Arrows: Move | Q: Switch Lane | SPACE: Match | R: Restart",
        W / 2, 580
    );
    ctx.textAlign = "left";
}

function drawEndScreen() {
    if (gameState === "playing") return;

    ctx.fillStyle = "rgba(0,0,0,0.75)";
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = "center";
    ctx.fillStyle = gameState === "won" ? "#baf4a9" : "#ffb29e";
    ctx.font = "bold 42px Arial";
    ctx.fillText(
        gameState === "won" ? "LEVEL 4 COMPLETE!" : "WIND CHALLENGE FAILED",
        W / 2, 260
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "21px Arial";
    ctx.fillText(message, W / 2, 310);
    ctx.fillText("Press R to retry", W / 2, 360);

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

requestAnimationFrame(loop);
