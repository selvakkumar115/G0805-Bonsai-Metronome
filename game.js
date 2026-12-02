
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let lastTime = 0;
let elapsed = 0;
let message = "";
let messageTimer = 0;
let gameWon = false;
let gameOver = false;
let invulnerable = 0;

const player = {
    x: 165, y: 410, speed: 250
};

const pendulum = {
    angle: 0,
    speed: 5,
    length: 125
};

const beatSystem = {
    bpm: 80,
    beatDuration: 750,
    timer: 0,
    beatNumber: 0,
    pulse: 0
};

const platforms = [
    { x: 100, y: 385, width: 170, phase: 0, matched: false },
    { x: 410, y: 335, width: 170, phase: 1, matched: false },
    { x: 720, y: 385, width: 170, phase: 2, matched: false }
];

const hazards = [
    { x: 330, y: 430, radius: 19 },
    { x: 650, y: 430, radius: 19 }
];

let moves = 18;
let refunds = 0;
let tutorialStep = 0;
let collisionCooldown = 0;

const tutorialMessages = [
    "STEP 1: Use WASD or arrow keys to move.",
    "STEP 2: Reach a platform and press SPACE on the beat.",
    "STEP 3: Match all three platforms to finish Level 1!"
];

window.keys = {};

function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, 600);
    gradient.addColorStop(0, "#102d27");
    gradient.addColorStop(1, "#315c3b");
    ctx.fillStyle = gradient;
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

    drawBonsai(140, 405, 1);
    drawBonsai(850, 390, 1.15);
    drawBonsai(650, 445, 0.65);

    ctx.textAlign = "center";
    ctx.fillStyle = "#a9c77c";
    ctx.font = "bold 24px Arial";
    ctx.fillText("BONSAI METRONOME", 500, 45);
    ctx.font = "14px Arial";
    ctx.fillStyle = "#d7e8c4";
    ctx.fillText("LEVEL 1 - GENTLE BEGINNINGS", 500, 70);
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
    [-15, -80], [25, -75], [0, -135]].forEach(([x, y]) => {
        ctx.fillStyle = "#6eaa59";
        ctx.beginPath();
        ctx.ellipse(x, y, 29, 16, -0.3, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.restore();
}

function drawPlatforms() {
    platforms.forEach((p, i) => {
        const active = (beatSystem.beatNumber + p.phase) % 2 === 0;

        ctx.fillStyle = p.matched ? "#e9d47a" :
            active ? "#a8d878" : "#526d4d";

        ctx.fillRect(p.x, p.y, p.width, 15);

        ctx.fillStyle = "#79583c";
        ctx.fillRect(p.x + 10, p.y + 15, 12, 35);
        ctx.fillRect(p.x + p.width - 22, p.y + 15, 12, 35);

        ctx.textAlign = "center";
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 13px Arial";
        ctx.fillText(
            p.matched ? "COMPLETED" : "TARGET " + (i + 1),
            p.x + p.width / 2,
            p.y - 14
        );
    });
}

function drawHazards() {
    hazards.forEach(h => {
        ctx.strokeStyle = "#b8794a";
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(h.x - 15, h.y - 15);
        ctx.lineTo(h.x + 15, h.y + 15);
        ctx.moveTo(h.x + 15, h.y - 15);
        ctx.lineTo(h.x - 15, h.y + 15);
        ctx.stroke();

        ctx.fillStyle = "#e8a35f";
        ctx.beginPath();
        ctx.arc(h.x, h.y, 5, 0, Math.PI * 2);
        ctx.fill();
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
    ctx.arc(endX, endY, 19, 0, Math.PI * 2);
    ctx.fill();
}

function drawHUD() {
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 17px Arial";
    ctx.fillText("BPM: " + beatSystem.bpm, 25, 35);
    ctx.fillText("MOVES: " + moves, 25, 62);
    ctx.fillText("REFUNDS: " + refunds, 25, 89);

    ctx.textAlign = "right";
    ctx.fillText("BEAT: " + beatSystem.beatNumber, 970, 35);

    ctx.textAlign = "center";
    ctx.fillStyle = "#e5f5df";
    ctx.font = "bold 15px Arial";
    ctx.fillText(tutorialMessages[tutorialStep] || "Tutorial completed!", 500, 515);

    ctx.font = "14px Arial";
    ctx.fillText(
        platforms.filter(p => p.matched).length + " / 3 targets completed",
        500, 550
    );

    ctx.fillStyle = "#3c5940";
    ctx.fillRect(300, 565, 400, 12);
    ctx.fillStyle = "#a8d878";
    ctx.fillRect(
        300, 565,
        400 * (platforms.filter(p => p.matched).length / 3),
        12
    );
}

function updateBeat(dt) {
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

function attemptMatch() {
    if (gameWon || gameOver) return;

    const nearby = platforms.find(p =>
        !p.matched &&
        player.x >= p.x - 15 &&
        player.x <= p.x + p.width + 15 &&
        Math.abs(player.y - (p.y + 25)) < 75
    );

    if (!nearby) {
        showMessage("Move closer to a target platform!");
        return;
    }

    if (moves <= 0) {
        gameOver = true;
        return;
    }

    moves--;

    const error = Math.min(
        beatSystem.timer,
        beatSystem.beatDuration - beatSystem.timer
    );

    const active = (beatSystem.beatNumber + nearby.phase) % 2 === 0;

    if (error <= beatSystem.beatDuration * 0.20 && active) {
        nearby.matched = true;
        moves += 2;
        refunds++;

        showMessage("PERFECT! +2 MOVES");

        tutorialStep = Math.min(2, tutorialStep + 1);

        if (platforms.every(p => p.matched)) {
            gameWon = true;
        }
    } else {
        showMessage("MISS! Try again on the glowing beat.");
    }

    if (moves <= 0 && !gameWon) gameOver = true;
}

function checkCollision() {
    if (collisionCooldown > 0) return;

    for (const h of hazards) {
        const dx = player.x - h.x;
        const dy = player.y - h.y;

        if (Math.sqrt(dx * dx + dy * dy) < h.radius + 19) {
            moves -= 2;
            collisionCooldown = 1.2;
            player.x = Math.max(30, Math.min(970, player.x - Math.sign(dx || 1) * 40));

            showMessage("BRANCH KNOT! -2 MOVES");

            if (moves <= 0) {
                moves = 0;
                gameOver = true;
            }
            return;
        }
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

    if (window.keys["ArrowLeft"] || window.keys["a"] || window.keys["A"]) player.x -= player.speed * dt;
    if (window.keys["ArrowRight"] || window.keys["d"] || window.keys["D"]) player.x += player.speed * dt;
    if (window.keys["ArrowUp"] || window.keys["w"] || window.keys["W"]) player.y -= player.speed * dt;
    if (window.keys["ArrowDown"] || window.keys["s"] || window.keys["S"]) player.y += player.speed * dt;

    player.x = Math.max(20, Math.min(980, player.x));
    player.y = Math.max(300, Math.min(450, player.y));

    checkCollision();

    if (collisionCooldown > 0) collisionCooldown -= dt;
    if (invulnerable > 0) invulnerable -= dt;
    if (messageTimer > 0) messageTimer -= dt;
}

function drawEndScreen() {
    if (!gameWon && !gameOver) return;

    ctx.fillStyle = "rgba(0,0,0,0.78)";
    ctx.fillRect(0, 0, 1000, 600);

    ctx.textAlign = "center";
    ctx.fillStyle = gameWon ? "#dfff9b" : "#ff9b86";
    ctx.font = "bold 38px Arial";
    ctx.fillText(gameWon ? "LEVEL 1 COMPLETE!" : "OUT OF MOVES!", 500, 260);

    ctx.fillStyle = "#ffffff";
    ctx.font = "19px Arial";
    ctx.fillText(
        gameWon ? "You mastered the gentle rhythm!" : "Try again and avoid the branch knots.",
        500, 305
    );

    ctx.font = "17px Arial";
    ctx.fillText("Press R to restart Level 1", 500, 355);
}

function restartGame() {
    player.x = 165;
    player.y = 410;
    moves = 18;
    refunds = 0;
    gameWon = false;
    gameOver = false;
    elapsed = 0;
    tutorialStep = 0;
    collisionCooldown = 0;
    message = "";
    messageTimer = 0;

    platforms.forEach(p => p.matched = false);

    beatSystem.timer = 0;
    beatSystem.beatNumber = 0;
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

    if (messageTimer > 0 && message) {
        ctx.textAlign = "center";
        ctx.font = "bold 17px Arial";
        ctx.fillStyle = "#ffe5a3";
        ctx.fillText(message, 500, 480);
    }

    drawEndScreen();
    requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
