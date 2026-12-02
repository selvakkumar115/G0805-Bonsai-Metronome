
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const W = 1000;
const H = 600;

let lastTime = 0;
let elapsed = 0;
let gameState = "menu";
let currentLevel = 1;
let unlockedLevel = Number(localStorage.getItem("bonsaiUnlocked") || 1);
let moves = 0;
let score = 0;
let message = "Choose your level and begin your journey.";

const beat = {
    bpm: 90,
    targetBpm: 90,
    beatDuration: 60000 / 90,
    timer: 0,
    number: 0,
    changeTimer: 0,
    pulse: 0
};

const player = {
    x: 80,
    y: 270,
    lane: 0,
    radius: 16,
    speed: 270,
    invulnerable: 0
};

const lanes = [
    { y: 270, name: "UPPER CANOPY", color: "#a9efa0" },
    { y: 440, name: "LOWER CANOPY", color: "#e9d18b" }
];

const levelData = {
    1: {
        name: "Gentle Beginnings",
        bpm: 80,
        moves: 18,
        timing: 0.20,
        shift: 0,
        targets: [
            [100, 0], [500, 1], [850, 0]
        ],
        hazards: []
    },
    2: {
        name: "Rhythm Garden",
        bpm: 100,
        moves: 22,
        timing: 0.16,
        shift: 0,
        targets: [
            [80, 0], [350, 1], [650, 0], [900, 1]
        ],
        hazards: [
            [230, 350, 45, 1.5],
            [500, 350, 55, 1.8],
            [760, 350, 45, 1.6]
        ]
    },
    3: {
        name: "Split Canopy",
        bpm: 110,
        moves: 26,
        timing: 0.15,
        shift: 0,
        targets: [
            [100, 0], [370, 0], [630, 1], [890, 1]
        ],
        hazards: [
            [245, 355, 45, 1.7],
            [500, 355, 55, 1.9],
            [755, 355, 45, 1.8]
        ]
    },
    4: {
        name: "Shifting Winds",
        bpm: 125,
        moves: 30,
        timing: 0.12,
        shift: 6,
        targets: [
            [90, 0], [300, 0], [510, 1],
            [720, 1], [920, 0]
        ],
        hazards: [
            [195, 350, 55, 1.8],
            [405, 350, 65, 2.1],
            [615, 350, 55, 1.9],
            [825, 350, 60, 2.2]
        ]
    },
    5: {
        name: "Master of the Canopy",
        bpm: 150,
        moves: 32,
        timing: 0.10,
        shift: 4,
        targets: [
            [80, 0], [245, 1], [410, 0],
            [575, 1], [740, 0], [915, 1]
        ],
        hazards: [
            [160, 355, 50, 2.5],
            [330, 355, 60, 2.8],
            [500, 355, 50, 3.0],
            [670, 355, 60, 2.7],
            [840, 355, 50, 3.1]
        ]
    }
};

let platforms = [];
let hazards = [];

function startLevel(number) {
    if (number > unlockedLevel || number < 1 || number > 5) return;

    currentLevel = number;

    const config = levelData[number];

    platforms = config.targets.map((target, i) => ({
        x: target[0],
        y: lanes[target[1]].y,
        lane: target[1],
        phase: i % 4,
        matched: false
    }));

    hazards = config.hazards.map((h, i) => ({
        baseX: h[0],
        x: h[0],
        y: h[1],
        range: h[2],
        speed: h[3],
        phase: i,
        radius: 19
    }));

    moves = config.moves;
    score = 0;
    elapsed = 0;

    player.x = 80;
    player.lane = 0;
    player.invulnerable = 0;

    beat.bpm = config.bpm;
    beat.targetBpm = config.bpm;
    beat.beatDuration = 60000 / config.bpm;
    beat.timer = 0;
    beat.number = 0;
    beat.changeTimer = 0;
    beat.pulse = 0;

    message = config.name + " — Find your rhythm!";
    gameState = "playing";
}

function returnToMenu() {
    gameState = "menu";
    message = "Choose your next challenge.";
}

function switchLane() {
    if (gameState !== "playing") return;

    player.lane = player.lane === 0 ? 1 : 0;
    message = "Switched to " + lanes[player.lane].name;
}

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
    const timing = levelData[currentLevel].timing;

    if (error <= beat.beatDuration * timing && active) {
        target.matched = true;
        moves += 2;
        score += 100 * currentLevel;

        message = "PERFECT MATCH! +2 MOVES";

        if (platforms.every(p => p.matched)) {
            gameState = "won";

            if (currentLevel < 5) {
                unlockedLevel = Math.max(unlockedLevel, currentLevel + 1);
            }

            localStorage.setItem("bonsaiUnlocked", unlockedLevel);

            message = currentLevel === 5
                ? "YOU ARE THE MASTER OF THE CANOPY!"
                : "LEVEL COMPLETE! NEXT LEVEL UNLOCKED!";
        }
    } else {
        moves--;
        message = "Rhythm missed! One move lost.";
    }

    checkGameOver();
}

function checkGameOver() {
    if (moves <= 0 && gameState === "playing") {
        gameState = "lost";
        message = "Out of moves! Try again.";
    }
}

const keys = {};

document.addEventListener("keydown", e => {
    if (["ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
    }

    if (e.repeat) return;

    const key = e.key.toLowerCase();

    if (gameState === "menu") {
        if ("12345".includes(e.key)) {
            startLevel(Number(e.key));
        }
        return;
    }

    if (key === "l") {
        returnToMenu();
        return;
    }

    if (key === "r") {
        startLevel(currentLevel);
        return;
    }

    if (gameState !== "playing") {
        if (key === "enter" && gameState === "won") {
            if (currentLevel < 5 && unlockedLevel > currentLevel) {
                startLevel(currentLevel + 1);
            } else {
                returnToMenu();
            }
        }
        return;
    }

    if (key === "q") switchLane();
    if (e.code === "Space") attemptMatch();
});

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

    player.x = Math.max(25, Math.min(975, player.x));
    player.y = lanes[player.lane].y - 20;

    hazards.forEach(h => {
        h.x = h.baseX + Math.sin(elapsed * h.speed + h.phase) * h.range;

        const dx = player.x - h.x;
        const dy = player.y - h.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (
            distance < player.radius + h.radius &&
            player.invulnerable <= 0
        ) {
            moves -= 2;
            player.invulnerable = 1.2;
            player.x += dx >= 0 ? 45 : -45;
            player.x = Math.max(25, Math.min(975, player.x));

            message = "Hazard collision! 2 moves lost.";
            checkGameOver();
        }
    });

    const config = levelData[currentLevel];

    if (config.shift > 0) {
        beat.changeTimer += dt;

        if (beat.changeTimer >= config.shift) {
            beat.changeTimer = 0;

            const tempos = [110, 125, 140, 155, 170, 185];
            beat.targetBpm = tempos[
                Math.floor(Math.random() * tempos.length)
            ];

            message = "TEMPO SHIFT! " + beat.targetBpm + " BPM";
        }

        beat.bpm += (beat.targetBpm - beat.bpm) * Math.min(1, dt * 2);
    }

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
    g.addColorStop(1, "#06150e");

    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "#e3edc3";
    ctx.beginPath();
    ctx.arc(850, 95, 34, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 9; i++) {
        ctx.fillStyle = "#204a33";
        ctx.beginPath();
        ctx.arc(i * 125 + 10, 190, 72, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.fillStyle = "#153b27";
    ctx.fillRect(0, 500, W, 100);
}

function drawLanes() {
    lanes.forEach((lane, i) => {
        ctx.fillStyle = player.lane === i
            ? "rgba(170,235,145,0.13)"
            : "rgba(170,235,145,0.035)";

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
        ctx.save();

        const scale = 1 + beat.pulse * 0.12;
        ctx.translate(p.x, p.y);
        ctx.scale(scale, scale);

        ctx.fillStyle = p.matched ? "#a5eda1" : "#987044";
        ctx.fillRect(-42, 8, 84, 13);

        ctx.fillStyle = p.matched ? "#dfffc1" : "#573b24";
        ctx.fillRect(-35, 21, 70, 8);

        ctx.beginPath();
        ctx.arc(0, -8, 19, 0, Math.PI * 2);
        ctx.fillStyle = p.matched ? "#a6f4a1" : "#e6d28c";
        ctx.fill();

        ctx.strokeStyle = "#fff0c2";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = "#19321e";
        ctx.font = "bold 16px Arial";
        ctx.textAlign = "center";
        ctx.fillText(p.matched ? "✓" : "♪", 0, -3);

        ctx.restore();
    });
}

function drawHazards() {
    hazards.forEach(h => {
        ctx.strokeStyle = "rgba(255,180,130,0.35)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius + 9, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#b7503e";
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ffd09a";
        ctx.lineWidth = 3;
        ctx.stroke();
    });
}

function drawPlayer() {
    ctx.save();

    if (player.invulnerable > 0) {
        ctx.globalAlpha = 0.5 + Math.sin(elapsed * 25) * 0.3;
    }

    ctx.fillStyle = "#f1dc94";
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#fff3c5";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.restore();
}

function drawHUD() {
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillRect(15, 12, 970, 85);

    ctx.fillStyle = "#e1efcf";
    ctx.font = "bold 22px Arial";
    ctx.fillText("LEVEL " + currentLevel + " — " + levelData[currentLevel].name.toUpperCase(), 32, 42);

    ctx.font = "15px Arial";
    ctx.fillText("BPM: " + Math.round(beat.bpm), 35, 73);
    ctx.fillText("MOVES: " + moves, 160, 73);
    ctx.fillText("SCORE: " + score, 285, 73);

    const done = platforms.filter(p => p.matched).length;
    ctx.fillText("TARGETS: " + done + "/" + platforms.length, 420, 73);

    ctx.fillStyle = "#304c37";
    ctx.fillRect(700, 59, 240, 12);

    ctx.fillStyle = "#a8ed9d";
    ctx.fillRect(700, 59, 240 * done / platforms.length, 12);

    ctx.fillStyle = "#263e2e";
    ctx.fillRect(500, 22, 140, 12);

    ctx.fillStyle = "#e9d58e";
    ctx.fillRect(
        500, 22,
        140 * (1 - beat.timer / beat.beatDuration),
        12
    );
}

function drawMenu() {
    ctx.fillStyle = "rgba(0,0,0,0.78)";
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = "center";

    ctx.fillStyle = "#b8ed9e";
    ctx.font = "bold 43px Arial";
    ctx.fillText("BONSAI METRONOME", W / 2, 105);

    ctx.fillStyle = "#e2edcf";
    ctx.font = "20px Arial";
    ctx.fillText("SELECT YOUR LEVEL", W / 2, 155);

    for (let i = 1; i <= 5; i++) {
        const y = 195 + (i - 1) * 65;
        const unlocked = i <= unlockedLevel;

        ctx.fillStyle = unlocked ? "#315d3d" : "#343d36";
        ctx.fillRect(250, y, 500, 48);

        ctx.strokeStyle = unlocked ? "#a8db92" : "#657064";
        ctx.lineWidth = 2;
        ctx.strokeRect(250, y, 500, 48);

        ctx.fillStyle = unlocked ? "#edffdc" : "#929b8e";
        ctx.font = "bold 17px Arial";

        ctx.fillText(
            unlocked
                ? i + ". " + levelData[i].name + "  [Press " + i + "]"
                : i + ". " + levelData[i].name + "  [LOCKED]",
            W / 2,
            y + 30
        );
    }

    ctx.fillStyle = "#c5dcb3";
    ctx.font = "16px Arial";
    ctx.fillText("Complete a level to unlock the next one.", W / 2, 545);

    ctx.textAlign = "left";
}

function drawMessage() {
    ctx.textAlign = "center";

    ctx.fillStyle = "#eef0d0";
    ctx.font = "bold 17px Arial";
    ctx.fillText(message, W / 2, 555);

    ctx.fillStyle = "#bdd6aa";
    ctx.font = "14px Arial";
    ctx.fillText(
        "A/D or Arrows: Move | Q: Switch Lane | SPACE: Match | R: Restart | L: Levels",
        W / 2, 580
    );

    ctx.textAlign = "left";
}

function drawEndScreen() {
    if (gameState !== "won" && gameState !== "lost") return;

    ctx.fillStyle = "rgba(0,0,0,0.78)";
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = "center";

    ctx.fillStyle = gameState === "won" ? "#c1f5a8" : "#ffb29d";
    ctx.font = "bold 39px Arial";

    ctx.fillText(
        gameState === "won" ? "LEVEL COMPLETE!" : "CHALLENGE FAILED",
        W / 2,
        245
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "20px Arial";
    ctx.fillText(message, W / 2, 295);

    if (gameState === "won") {
        ctx.fillText("Score: " + score, W / 2, 335);

        if (currentLevel < 5 && unlockedLevel > currentLevel) {
            ctx.fillText("Press ENTER for Level " + (currentLevel + 1), W / 2, 380);
        } else if (currentLevel === 5) {
            ctx.fillText("You completed all five levels!", W / 2, 380);
        }
    }

    ctx.font = "17px Arial";
    ctx.fillText("Press L for Level Selection | R to Retry", W / 2, 425);

    ctx.textAlign = "left";
}

function draw() {
    drawBackground();

    if (gameState === "menu") {
        drawMenu();
        return;
    }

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
