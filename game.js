
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let lastTime = 0;
let elapsed = 0;
let message = "Avoid branch knots and match the rhythm!";
let messageTimer = 5;
let collisionFlash = 0;

const player = {
    x: 165, y: 410, width: 34, height: 48, speed: 260
};

const pendulum = {
    originX: 500, originY: 155, length: 125,
    angle: 0, speed: 5, weightRadius: 19
};

const beatSystem = {
    bpm: 90,
    beatDuration: 60000 / 90,
    timer: 0,
    beatNumber: 0,
    pulse: 0,
    tempoTimer: 0,
    tempoInterval: 8,
    targetBpm: 90,
    changing: false
};

const platforms = [
    { x: 90, y: 385, width: 155, pattern: [1, 0, 1, 0], phase: 0, matched: false },
    { x: 310, y: 335, width: 145, pattern: [1, 1, 0, 0], phase: 1, matched: false },
    { x: 535, y: 375, width: 150, pattern: [1, 0, 0, 1], phase: 2, matched: false },
    { x: 765, y: 315, width: 150, pattern: [1, 1, 1, 0], phase: 3, matched: false }
];

const hazards = [
    { x: 260, y: 405, radius: 22, phase: 0 },
    { x: 485, y: 445, radius: 24, phase: 1 },
    { x: 710, y: 390, radius: 22, phase: 2 }
];

let moves = 14;
let refunds = 0;
let gameWon = false;
let gameOver = false;
let invulnerable = 0;

window.keys = {};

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

    ctx.textAlign = "center";
    ctx.fillStyle = "#a9c77c";
    ctx.font = "bold 24px Arial";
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

    [[-30, -100], [0, -115], [30, -100],
    [-15, -80], [25, -75], [0, -135]].forEach(([lx, ly]) => {
        ctx.fillStyle = "#6eaa59";
        ctx.beginPath();
        ctx.ellipse(lx, ly, 29, 16, -0.3, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.restore();
}

function drawPlatforms() {
    platforms.forEach((p, i) => {
        const active = p.pattern[
            (beatSystem.beatNumber + p.phase) % 4
        ] === 1;

        ctx.fillStyle = p.matched ? "#e9d47a" :
            active ? "#a8d878" : "#526d4d";

        ctx.fillRect(p.x, p.y, p.width, 15);

        ctx.fillStyle = "#79583c";
        ctx.fillRect(p.x + 10, p.y + 15, 12, 35);
        ctx.fillRect(p.x + p.width - 22, p.y + 15, 12, 35);

        ctx.textAlign = "center";
        ctx.font = "bold 12px Arial";
        ctx.fillStyle = "#ffffff";
        ctx.fillText(
            p.matched ? "MATCHED!" : "PLATFORM " + (i + 1),
            p.x + p.width / 2, p.y - 16
        );

        for (let j = 0; j < 4; j++) {
            ctx.fillStyle = p.pattern[j] ? "#e4ffad" : "#52604c";
            ctx.beginPath();
            ctx.arc(p.x + 18 + j * 13, p.y + 40, 4, 0, Math.PI * 2);
            ctx.fill();
        }
    });
}

function drawHazards() {
    hazards.forEach(h => {
        ctx.save();
        ctx.translate(h.x, h.y);

        ctx.strokeStyle = "#a56e45";
        ctx.lineWidth = 10;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-h.radius, h.radius);
        ctx.lineTo(h.radius, -h.radius);
        ctx.moveTo(-h.radius, -h.radius);
        ctx.lineTo(h.radius, h.radius);
        ctx.stroke();

        ctx.fillStyle = "#e4a45e";
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    });
}

function drawPlayer() {
    if (invulnerable > 0 && Math.floor(elapsed * 12) % 2 === 0) return;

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
    const endX = 500 + Math.sin(pendulum.angle) * pendulum.length;
    const endY = 155 + Math.cos(pendulum.angle) * pendulum.length;

    ctx.strokeStyle = "#d5c69a";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(500, 155);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    ctx.fillStyle = "#c69a54";
    ctx.beginPath();
    ctx.arc(endX, endY, pendulum.weightRadius, 0, Math.PI * 2);
    ctx.fill();
}

function drawHUD() {
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 17px Arial";
    ctx.fillText("TEMPO: " + Math.round(beatSystem.bpm) + " BPM", 25, 35);
    ctx.fillText("MOVES: " + moves, 25, 62);
    ctx.fillText("REFUNDS: " + refunds, 25, 89);

    ctx.textAlign = "right";
    ctx.fillText("BEAT: " + beatSystem.beatNumber, 970, 35);
    ctx.font = "13px Arial";
    ctx.fillText("WASD / Arrows: Move", 970, 58);
    ctx.fillText("SPACE: Timing Match", 970, 78);

    ctx.textAlign = "center";
    ctx.font = "bold 16px Arial";
    ctx.fillStyle = message.startsWith("PERFECT") ? "#dfff9b" :
        message.startsWith("COLLISION") || message.startsWith("MISS")
            ? "#ff9b86" : "#ffffff";
    ctx.fillText(message, 500, 550);

    ctx.font = "14px Arial";
    ctx.fillStyle = "#d7e8c4";
    ctx.fillText(
        platforms.filter(p => p.matched).length + " / 4 platforms matched",
        500, 580
    );
}

function updateBeat(dt) {
    beatSystem.tempoTimer += dt;

    if (!beatSystem.changing &&
        beatSystem.tempoTimer >= beatSystem.tempoInterval) {
        beatSystem.tempoTimer = 0;
        const choices = [70, 90, 110, 130, 150];
        const options = choices.filter(b => b !== beatSystem.bpm);
        beatSystem.targetBpm = options[
            Math.floor(Math.random() * options.length)
        ];
        beatSystem.changing = true;
    }

    if (beatSystem.changing) {
        const diff = beatSystem.targetBpm - beatSystem.bpm;
        beatSystem.bpm += Math.sign(diff) *
            Math.min(Math.abs(diff), 12 * dt);

        if (Math.abs(beatSystem.targetBpm - beatSystem.bpm) < 0.1) {
            beatSystem.bpm = beatSystem.targetBpm;
            beatSystem.changing = false;
        }
    }

    beatSystem.beatDuration = 60000 / beatSystem.bpm;
    beatSystem.timer += dt * 1000;

    while (beatSystem.timer >= beatSystem.beatDuration) {
        beatSystem.timer -= beatSystem.beatDuration;
        beatSystem.beatNumber++;
    }

    beatSystem.pulse = 1 - beatSystem.timer / beatSystem.beatDuration;
}

function showMessage(text) {
    message = text;
    messageTimer = 2;
}

function checkCollision() {
    if (invulnerable > 0 || gameWon || gameOver) return;

    for (const h of hazards) {
        const dx = player.x - h.x;
        const dy = (player.y - 10) - h.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < h.radius + 20) {
            moves -= 2;
            invulnerable = 1.2;
            collisionFlash = 0.25;
            player.x = Math.max(40, Math.min(960, player.x - Math.sign(dx || 1) * 45));

            showMessage("COLLISION! -2 MOVES");

            if (moves <= 0) {
                moves = 0;
                gameOver = true;
            }
            return;
        }
    }
}

function attemptMatch() {
    if (gameWon || gameOver) return;

    if (moves <= 0) {
        gameOver = true;
        return;
    }

    const nearby = platforms.find(p =>
        !p.matched &&
        player.x >= p.x - 10 &&
        player.x <= p.x + p.width + 10 &&
        Math.abs(player.y - (p.y + 25)) < 75
    );

    if (!nearby) {
        showMessage("Move closer to an unmatched platform!");
        return;
    }

    moves--;

    const timingError = Math.min(
        beatSystem.timer,
        beatSystem.beatDuration - beatSystem.timer
    );

    const perfectWindow = beatSystem.beatDuration * 0.16;
    const active = nearby.pattern[
        (beatSystem.beatNumber + nearby.phase) % 4
    ] === 1;

    if (timingError <= perfectWindow && active) {
        nearby.matched = true;
        moves += 2;
        refunds += 2;
        showMessage("PERFECT MATCH! +2 STEP REFUNDS");

        if (platforms.every(p => p.matched)) {
            gameWon = true;
            message = "BONSAI MASTER! RHYTHM GARDEN COMPLETE!";
        }
    } else {
        showMessage("MISS! WAIT FOR THE CORRECT BEAT");
    }

    if (moves <= 0 && !gameWon) {
        gameOver = true;
    }
}

function update(dt) {
    if (gameWon || gameOver) return;

    elapsed += dt;
    updateBeat(dt);

    const target = Math.sin(
        elapsed * (beatSystem.bpm / 60) * Math.PI
    ) * 0.55;

    pendulum.angle +=
        (target - pendulum.angle) * Math.min(1, pendulum.speed * dt);

    const oldX = player.x;
    const oldY = player.y;

    if (window.keys["ArrowLeft"] || window.keys["a"] || window.keys["A"]) player.x -= player.speed * dt;
    if (window.keys["ArrowRight"] || window.keys["d"] || window.keys["D"]) player.x += player.speed * dt;
    if (window.keys["ArrowUp"] || window.keys["w"] || window.keys["W"]) player.y -= player.speed * dt;
    if (window.keys["ArrowDown"] || window.keys["s"] || window.keys["S"]) player.y += player.speed * dt;

    player.x = Math.max(20, Math.min(980, player.x));
    player.y = Math.max(300, Math.min(450, player.y));

    checkCollision();

    if (invulnerable > 0) invulnerable -= dt;
    if (collisionFlash > 0) collisionFlash -= dt;
    if (messageTimer > 0) messageTimer -= dt;
}

function drawEndScreen() {
    if (!gameWon && !gameOver) return;

    ctx.fillStyle = "rgba(0,0,0,0.78)";
    ctx.fillRect(0, 0, 1000, 600);

    ctx.textAlign = "center";
    ctx.fillStyle = gameWon ? "#dfff9b" : "#ff9b86";
    ctx.font = "bold 38px Arial";
    ctx.fillText(gameWon ? "RHYTHM MASTER!" : "OUT OF MOVES!", 500, 260);

    ctx.fillStyle = "#ffffff";
    ctx.font = "19px Arial";
    ctx.fillText(
        gameWon ? "All platforms matched!" : "Avoid hazards and manage your moves.",
        500, 305
    );

    ctx.font = "17px Arial";
    ctx.fillText("Press R to restart", 500, 355);
}

function restartGame() {
    player.x = 165;
    player.y = 410;
    moves = 14;
    refunds = 0;
    gameWon = false;
    gameOver = false;
    elapsed = 0;
    message = "Avoid branch knots and match the rhythm!";
    messageTimer = 5;
    invulnerable = 0;
    collisionFlash = 0;

    platforms.forEach(p => p.matched = false);

    beatSystem.bpm = 90;
    beatSystem.beatDuration = 60000 / 90;
    beatSystem.timer = 0;
    beatSystem.beatNumber = 0;
    beatSystem.tempoTimer = 0;
    beatSystem.targetBpm = 90;
    beatSystem.changing = false;
}

window.addEventListener("keydown", event => {
    window.keys[event.key] = true;

    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(event.key)) {
        event.preventDefault();
    }

    if (event.code === "Space" && !event.repeat) attemptMatch();

    if ((event.key === "r" || event.key === "R") && (gameWon || gameOver)) {
        restartGame();
    }
});

window.addEventListener("keyup", event => {
    window.keys[event.key] = false;
});

function gameLoop(timestamp) {
    const dt = Math.min((timestamp - lastTime) / 1000 || 0, 0.05);
    lastTime = timestamp;

    update(dt);
    drawBackground();
    drawPlatforms();
    drawHazards();
    drawPendulum();
    drawPlayer();
    drawHUD();

    if (collisionFlash > 0) {
        ctx.fillStyle = `rgba(255,70,50,${collisionFlash * 0.6})`;
        ctx.fillRect(0, 0, 1000, 600);
    }

    drawEndScreen();
    requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
