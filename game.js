
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const W = canvas.width;
const H = canvas.height;

const LEVELS = [
    { name: "Gentle Beginnings", targets: 3, moves: 18, bpm: 80, hazards: 0, timing: 0.20 },
    { name: "Rhythm Garden", targets: 4, moves: 22, bpm: 100, hazards: 3, timing: 0.16 },
    { name: "Split Canopy", targets: 4, moves: 26, bpm: 110, hazards: 3, timing: 0.15 },
    { name: "Shifting Winds", targets: 5, moves: 30, bpm: 125, hazards: 4, timing: 0.12, shift: 6 },
    { name: "Master of the Canopy", targets: 6, moves: 32, bpm: 150, hazards: 5, timing: 0.10, shift: 4 }
];

let gameState = "menu";
let currentLevel = 0;
let unlockedLevel = Number(localStorage.getItem("bonsaiUnlocked") || 1);

let player;
let targets = [];
let hazards = [];
let particles = [];

let moves = 0;
let score = 0;
let matched = 0;

let bpm = 80;
let beatDuration = 750;
let beatTimer = 0;
let tempoTimer = 0;

let lastTime = 0;
let screenShake = 0;
let invulnerable = 0;
let muted = false;
let audioContext = null;

function playSound(frequency = 440, duration = 0.12) {
    if (muted) return;

    try {
        audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();

        if (audioContext.state === "suspended") audioContext.resume();

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.frequency.value = frequency;
        oscillator.type = "sine";

        gain.gain.setValueAtTime(0.12, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + duration);
    } catch (error) {
        // Sound is optional.
    }
}

function startLevel(number) {
    currentLevel = number - 1;

    const config = LEVELS[currentLevel];

    player = {
        x: 80,
        lane: 0,
        radius: 15
    };

    moves = config.moves;
    score = 0;
    matched = 0;

    bpm = config.bpm;
    beatDuration = 60000 / bpm;
    beatTimer = 0;
    tempoTimer = 0;

    screenShake = 0;
    invulnerable = 0;
    particles = [];

    targets = [];

    for (let i = 0; i < config.targets; i++) {
        targets.push({
            x: 210 + i * (570 / Math.max(1, config.targets - 1)),
            lane: i % 2,
            matched: false,
            phase: Math.random() * Math.PI * 2
        });
    }

    hazards = [];

    for (let i = 0; i < config.hazards; i++) {
        hazards.push({
            x: 250 + i * (480 / Math.max(1, config.hazards - 1)),
            baseX: 250 + i * (480 / Math.max(1, config.hazards - 1)),
            lane: i % 2,
            phase: Math.random() * 6,
            speed: 1 + Math.random() * 1.5,
            radius: 18
        });
    }

    gameState = "playing";
    playSound(520, 0.15);
}

function returnToMenu() {
    gameState = "menu";
    particles = [];
}

function restartLevel() {
    startLevel(currentLevel + 1);
}

function pauseGame() {
    if (gameState === "playing") {
        gameState = "paused";
        playSound(300, 0.1);
    } else if (gameState === "paused") {
        gameState = "playing";
        playSound(500, 0.1);
    }
}

function winLevel() {
    if (gameState !== "playing") return;

    gameState = "won";
    playSound(880, 0.3);

    const completedLevel = currentLevel + 1;

    if (completedLevel < LEVELS.length && completedLevel + 1 > unlockedLevel) {
        unlockedLevel = completedLevel + 1;
        localStorage.setItem("bonsaiUnlocked", unlockedLevel);
    }
}

function loseLevel() {
    if (gameState !== "playing") return;

    gameState = "lost";
    playSound(130, 0.35);
}

function createParticles(x, y, count = 18, color = "#a8e68a") {
    for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1 + Math.random() * 4;

        particles.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1,
            color,
            size: 2 + Math.random() * 4
        });
    }
}

function update(dt) {
    if (gameState !== "playing") return;

    const config = LEVELS[currentLevel];

    beatTimer += dt;
    tempoTimer += dt;

    if (config.shift && tempoTimer >= config.shift * 1000) {
        tempoTimer = 0;

        const tempos = [120, 140, 160, 180, 200];
        bpm = tempos[Math.floor(Math.random() * tempos.length)];
        beatDuration = 60000 / bpm;

        playSound(700, 0.1);
    }

    for (const target of targets) {
        target.phase += dt * 0.003;
    }

    for (const hazard of hazards) {
        hazard.phase += dt * 0.001 * hazard.speed;
        hazard.x = hazard.baseX + Math.sin(hazard.phase) * 55;
    }

    if (invulnerable > 0) invulnerable -= dt / 1000;

    if (screenShake > 0) screenShake *= 0.88;

    for (const particle of particles) {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.04;
        particle.life -= dt / 650;
    }

    particles = particles.filter(p => p.life > 0);

    for (const hazard of hazards) {
        if (invulnerable <= 0 &&
            hazard.lane === player.lane &&
            Math.abs(hazard.x - player.x) < 30) {

            moves = Math.max(0, moves - 2);
            invulnerable = 1.2;
            screenShake = 12;

            createParticles(player.x, player.lane === 0 ? 350 : 465, 16, "#ff7777");
            playSound(150, 0.2);

            break;
        }
    }

    if (moves <= 0 && matched < targets.length) {
        loseLevel();
    }
}

function matchTarget() {
    if (gameState !== "playing") return;

    const beatPosition = beatTimer % beatDuration;
    const beatError = Math.min(beatPosition, beatDuration - beatPosition);

    const config = LEVELS[currentLevel];

    if (beatError > beatDuration * config.timing) {
        moves--;
        playSound(180, 0.1);

        if (moves <= 0) loseLevel();
        return;
    }

    const target = targets.find(t =>
        !t.matched &&
        t.lane === player.lane &&
        Math.abs(t.x - player.x) < 55
    );

    if (target) {
        target.matched = true;
        matched++;
        moves += 2;
        score += 100 * (currentLevel + 1);

        createParticles(target.x, target.lane === 0 ? 350 : 465, 25);
        playSound(650, 0.12);

        if (matched === targets.length) {
            winLevel();
        }
    } else {
        moves--;
        playSound(180, 0.1);

        if (moves <= 0) loseLevel();
    }
}

function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, H);
    gradient.addColorStop(0, "#102d20");
    gradient.addColorStop(1, "#06150f");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "#183b27";
    ctx.fillRect(0, 515, W, 85);

    ctx.strokeStyle = "rgba(180,220,150,0.12)";
    ctx.lineWidth = 2;

    for (let i = 0; i < 9; i++) {
        const x = i * 130 + 30;

        ctx.beginPath();
        ctx.moveTo(x, 515);
        ctx.lineTo(x - 20, 560);
        ctx.stroke();
    }

    // Decorative bonsai trees.
    for (let i = 0; i < 5; i++) {
        const x = 100 + i * 200;

        ctx.strokeStyle = "#805b38";
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(x, 515);
        ctx.lineTo(x, 370);
        ctx.stroke();

        ctx.fillStyle = "#2d7145";

        for (let j = 0; j < 3; j++) {
            ctx.beginPath();
            ctx.arc(x + (j - 1) * 22, 370 - j * 20, 38, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // Garden lanes.
    ctx.strokeStyle = "rgba(180,220,150,0.25)";
    ctx.setLineDash([8, 10]);

    [350, 465].forEach(y => {
        ctx.beginPath();
        ctx.moveTo(70, y);
        ctx.lineTo(930, y);
        ctx.stroke();
    });

    ctx.setLineDash([]);
}

function drawTarget(target) {
    if (target.matched) return;

    const y = target.lane === 0 ? 350 : 465;
    const pulse = Math.sin(target.phase) * 4;

    ctx.shadowBlur = 18;
    ctx.shadowColor = "#a8e68a";

    ctx.fillStyle = "#9bdc77";
    ctx.beginPath();
    ctx.arc(target.x, y, 17 + pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;

    ctx.fillStyle = "#163d26";
    ctx.beginPath();
    ctx.arc(target.x, y, 7, 0, Math.PI * 2);
    ctx.fill();
}

function drawHazard(hazard) {
    const y = hazard.lane === 0 ? 350 : 465;

    ctx.shadowBlur = 15;
    ctx.shadowColor = "#ff5555";

    ctx.fillStyle = "#d94e4e";
    ctx.beginPath();
    ctx.arc(hazard.x, y, hazard.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;

    ctx.strokeStyle = "#ffd0a0";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(hazard.x - 8, y - 8);
    ctx.lineTo(hazard.x + 8, y + 8);
    ctx.moveTo(hazard.x + 8, y - 8);
    ctx.lineTo(hazard.x - 8, y + 8);
    ctx.stroke();
}

function drawPlayer() {
    if (invulnerable > 0 && Math.floor(performance.now() / 100) % 2 === 0) return;

    const y = player.lane === 0 ? 350 : 465;

    ctx.shadowBlur = 20;
    ctx.shadowColor = "#ffffff";

    ctx.fillStyle = "#f5e6a5";
    ctx.beginPath();
    ctx.arc(player.x, y, player.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;

    ctx.fillStyle = "#5d4425";
    ctx.beginPath();
    ctx.arc(player.x, y, 6, 0, Math.PI * 2);
    ctx.fill();
}

function drawParticles() {
    for (const p of particles) {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.globalAlpha = 1;
}

function drawHUD() {
    const config = LEVELS[currentLevel];

    ctx.fillStyle = "#e5f5df";
    ctx.font = "bold 19px Arial";
    ctx.fillText(config.name, 25, 35);

    ctx.font = "15px Arial";
    ctx.fillText("LEVEL " + (currentLevel + 1) + " / 5", 25, 62);
    ctx.fillText("BPM: " + bpm, 25, 90);
    ctx.fillText("MOVES: " + moves, 190, 35);
    ctx.fillText("SCORE: " + score, 190, 62);
    ctx.fillText("TARGETS: " + matched + " / " + targets.length, 190, 90);

    ctx.fillText("SOUND: " + (muted ? "OFF" : "ON") + " (M)", 820, 35);

    // Beat indicator.
    const progress = (beatTimer % beatDuration) / beatDuration;

    ctx.fillStyle = "#294a34";
    ctx.fillRect(690, 65, 230, 12);

    ctx.fillStyle = "#a8e68a";
    ctx.fillRect(690, 65, 230 * progress, 12);

    ctx.strokeStyle = "#d5efc5";
    ctx.strokeRect(690, 65, 230, 12);

    ctx.font = "13px Arial";
    ctx.fillStyle = "#d5efc5";
    ctx.fillText("BEAT", 650, 76);

    ctx.font = "13px Arial";
    ctx.fillText("A/D Move  |  Q Switch Lane  |  SPACE Match  |  P Pause", 260, 580);
}

function drawOverlay(title, subtitle, color = "#a8e68a") {
    ctx.fillStyle = "rgba(0,0,0,0.76)";
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = "center";

    ctx.fillStyle = color;
    ctx.font = "bold 48px Arial";
    ctx.fillText(title, W / 2, 220);

    ctx.fillStyle = "#f0f5e8";
    ctx.font = "21px Arial";
    ctx.fillText(subtitle, W / 2, 270);

    ctx.font = "17px Arial";
    ctx.fillText("R - Restart Level", W / 2, 340);
    ctx.fillText("L - Level Selection", W / 2, 375);

    ctx.textAlign = "left";
}

function drawMenu() {
    drawBackground();

    ctx.textAlign = "center";

    ctx.fillStyle = "#b6e99a";
    ctx.font = "bold 43px Arial";
    ctx.fillText("BONSAI METRONOME", W / 2, 105);

    ctx.fillStyle = "#e5f5df";
    ctx.font = "18px Arial";
    ctx.fillText("Find Your Rhythm. Shape Your Canopy.", W / 2, 145);

    ctx.font = "bold 23px Arial";
    ctx.fillStyle = "#f0e8bd";
    ctx.fillText("SELECT YOUR LEVEL", W / 2, 220);

    LEVELS.forEach((level, i) => {
        const y = 270 + i * 48;
        const unlocked = i + 1 <= unlockedLevel;

        ctx.fillStyle = unlocked ? "#a8e68a" : "#718075";
        ctx.font = "bold 19px Arial";

        ctx.fillText(
            (i + 1) + ". " + level.name + (unlocked ? "" : "  🔒"),
            W / 2,
            y
        );
    });

    ctx.font = "15px Arial";
    ctx.fillStyle = "#e5f5df";
    ctx.fillText("Press 1 - " + unlockedLevel + " to select an unlocked level", W / 2, 535);
    ctx.fillText("M - Toggle Sound", W / 2, 565);

    ctx.textAlign = "left";
}

function draw() {
    ctx.save();

    if (screenShake > 0 && gameState === "playing") {
        ctx.translate(
            (Math.random() - 0.5) * screenShake,
            (Math.random() - 0.5) * screenShake
        );
    }

    drawBackground();

    if (gameState === "menu") {
        drawMenu();
        ctx.restore();
        return;
    }

    for (const target of targets) drawTarget(target);
    for (const hazard of hazards) drawHazard(hazard);

    drawPlayer();
    drawParticles();
    drawHUD();

    ctx.restore();

    if (gameState === "paused") {
        drawOverlay("PAUSED", "Press P or ESC to resume");
        ctx.fillText("M - Toggle Sound", W / 2, 410);
    }

    if (gameState === "won") {
        const finalLevel = currentLevel === LEVELS.length - 1;

        drawOverlay(
            finalLevel ? "GARDEN MASTER!" : "LEVEL COMPLETE!",
            finalLevel
                ? "You mastered the Bonsai Metronome!"
                : "Great rhythm! Press ENTER for the next level.",
            "#b9ed83"
        );

        ctx.textAlign = "center";
        ctx.fillStyle = "#ffffff";
        ctx.font = "18px Arial";
        ctx.fillText("FINAL SCORE: " + score, W / 2, 305);
        ctx.textAlign = "left";
    }

    if (gameState === "lost") {
        drawOverlay("GAME OVER", "Your rhythm was lost. Try again!", "#ff8888");
    }
}

function gameLoop(timestamp) {
    const dt = lastTime ? Math.min(timestamp - lastTime, 50) : 0;
    lastTime = timestamp;

    update(dt);
    draw();

    requestAnimationFrame(gameLoop);
}

window.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();

    if ([" ", "arrowleft", "arrowright", "escape"].includes(key)) {
        event.preventDefault();
    }

    if (key === "m") {
        muted = !muted;
        if (!muted) playSound(600, 0.1);
        return;
    }

    if (gameState === "menu") {
        const number = Number(key);

        if (number >= 1 && number <= unlockedLevel) {
            startLevel(number);
        }

        return;
    }

    if (key === "p" || key === "escape") {
        if (gameState === "playing" || gameState === "paused") {
            pauseGame();
        }
        return;
    }

    if (key === "r") {
        restartLevel();
        return;
    }

    if (key === "l") {
        returnToMenu();
        return;
    }

    if (gameState === "won") {
        if (key === "enter" && currentLevel < LEVELS.length - 1) {
            startLevel(currentLevel + 2);
        }
        return;
    }

    if (gameState !== "playing") return;

    if (key === "a" || key === "arrowleft") {
        player.x = Math.max(75, player.x - 25);
    }

    if (key === "d" || key === "arrowright") {
        player.x = Math.min(925, player.x + 25);
    }

    if (key === "q") {
        player.lane = 1 - player.lane;
        playSound(400, 0.06);
    }

    if (key === " ") {
        matchTarget();
    }
});

requestAnimationFrame(gameLoop);
