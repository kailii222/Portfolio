const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Route
const roadWidth = 300;
const laneWidth = roadWidth / 4;
const roadX = (canvas.width - roadWidth) / 2;

// Jeu
let gameOver = false;
let invincible = false;
let invincibleTimer = 0;
let missileReady = false;
let missileTimer = 0;
let speed = 3;
let frame = 0;
let score = 0;
let bgOffset = 0;

// Bouton
const replayBtn = document.getElementById("replayBtn");

// Joueur
const player = {
    lane: 1,
    width: 40,
    height: 70,
    y: canvas.height - 120,
    color: "#d62828"
};

function playerX() {
    return roadX + player.lane * laneWidth + (laneWidth - player.width) / 2;
}

// Ennemis + bonus
let enemies = [];
let ghost = null;
let missileItem = null;
let blasts = [];
let rays = [];

// ---------- SPAWN ----------
function spawnGhost() {
    const lane = Math.floor(Math.random() * 4);

    ghost = {
        lane,
        x: roadX + lane * laneWidth + (laneWidth - 40) / 2,
        y: -80,
        width: 40,
        height: 40
    };
}

function spawnMissile() {
    const lane = Math.floor(Math.random() * 4);

    missileItem = {
        lane,
        x: roadX + lane * laneWidth + (laneWidth - 30) / 2,
        y: -80,
        width: 30,
        height: 50
    };
}

function spawnEnemy() {
    const lane = Math.floor(Math.random() * 4);
    const isPolice = Math.random() < 0.2;

    enemies.push({
        lane,
        x: roadX + lane * laneWidth + (laneWidth - 40) / 2,
        y: -80,
        width: 40,
        height: 70,
        isPolice,
        color: isPolice ? "#111" : getRandomColor(),
        roofColor: isPolice ? "#333" : "rgba(255,255,255,0.5)"
    });
}

function getRandomColor() {
    const spriteColors = ["#0077cc", "#8e44ad", "#16a085", "#e67e22"];
    return spriteColors[Math.floor(Math.random() * spriteColors.length)];
}

// ---------- DESSINS ----------
function drawScrollingRoad() {
    bgOffset += speed;

    ctx.fillStyle = "#111";
    ctx.fillRect(roadX, 0, roadWidth, canvas.height);

    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.lineWidth = 4;
    ctx.setLineDash([25, 25]);

    for (let i = 1; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(roadX + i * laneWidth, (bgOffset % 60) - 60);
        ctx.lineTo(roadX + i * laneWidth, canvas.height);
        ctx.stroke();
    }

    ctx.setLineDash([]);
}

// Phares
function drawHeadlights() {
    if (invincible) return;

    const px = playerX() + player.width / 2;
    const py = player.y;

    const gradient = ctx.createRadialGradient(px, py, 10, px, py - 200, 250);
    gradient.addColorStop(0, "rgba(255,255,200,0.9)");
    gradient.addColorStop(1, "rgba(0,0,0,0)");

    ctx.fillStyle = gradient;

    ctx.beginPath();
    ctx.moveTo(px - 60, py);
    ctx.lineTo(px + 60, py);
    ctx.lineTo(px + 220, py - 320);
    ctx.lineTo(px - 220, py - 320);
    ctx.closePath();
    ctx.fill();
}

// Halo violet (invincible)
function drawPurpleHalo(x, y, width, height) {
    ctx.save();
    ctx.globalAlpha = 0.6;

    const cx = x + width / 2;
    const cy = y + height / 2;

    const gradient = ctx.createRadialGradient(cx, cy, 10, cx, cy, 90);
    gradient.addColorStop(0, "rgba(255,0,255,0.8)");
    gradient.addColorStop(1, "rgba(255,0,255,0)");

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(cx, cy, width, height, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

// Dessin voitures
function drawCar(car) {
    ctx.fillStyle = car.color;
    ctx.fillRect(car.x, car.y, car.width, car.height);

    ctx.fillStyle = car.roofColor;
    ctx.fillRect(car.x + 6, car.y + 10, car.width - 12, car.height * 0.45);

    if (car.isPolice) {
        const flash = Math.floor(frame / 10) % 2;
        ctx.fillStyle = flash ? "red" : "blue";
        ctx.fillRect(car.x + 5, car.y + 5, 10, 10);
        ctx.fillStyle = flash ? "blue" : "red";
        ctx.fillRect(car.x + car.width - 15, car.y + 5, 10, 10);
    }
}

// Dessin du fantôme
function drawGhost() {
    if (!ghost) return;
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = "violet";
    ctx.fillRect(ghost.x, ghost.y, ghost.width, ghost.height);
    ctx.globalAlpha = 1;
}

// Dessin missile
function drawMissile() {
    if (!missileItem) return;

    ctx.fillStyle = "orange";
    ctx.fillRect(missileItem.x + 10, missileItem.y, 10, 40); // corps
    ctx.fillStyle = "red";
    ctx.fillRect(missileItem.x + 7, missileItem.y + 35, 16, 12); // queue
}

// Rayon tiré
function drawRays() {
    ctx.fillStyle = "yellow";

    rays.forEach(r => {
        ctx.fillRect(r.x, r.y, 4, 20);
    });
}

// Explosion
function drawExplosions() {
    blasts.forEach(b => {
        ctx.globalAlpha = b.life / 20;
        ctx.fillStyle = "orange";
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    });
}

// ---------- UPDATES ----------
function updateEnemies() {
    enemies.forEach(e => e.y += speed);
    enemies = enemies.filter(e => e.y < canvas.height + 80);
}

function updateGhost() {
    if (!ghost) return;
    ghost.y += speed;
    if (ghost.y > canvas.height + 80) ghost = null;
}

function updateMissileItem() {
    if (!missileItem) return;
    missileItem.y += speed;
    if (missileItem.y > canvas.height + 80) missileItem = null;
}

function updateRays() {
    rays.forEach(r => r.y -= 10);
    rays = rays.filter(r => r.y > -20);
}

function updateExplosions() {
    blasts.forEach(b => b.life--);
    blasts = blasts.filter(b => b.life > 0);
}

// ---------- COLLISIONS ----------
function checkCollisions() {
    if (invincible) return;

    const px = playerX();

    const pHit = {
        x: px + 8,
        y: player.y + 10,
        w: player.width - 16,
        h: player.height - 20
    };

    for (let e of enemies) {
        const eHit = {
            x: e.x + 8,
            y: e.y + 10,
            w: e.width - 16,
            h: e.height - 20
        };

        if (
            pHit.x < eHit.x + eHit.w &&
            pHit.x + pHit.w > eHit.x &&
            pHit.y < eHit.y + eHit.h &&
            pHit.y + pHit.h > eHit.y
        ) {
            gameOver = true;
        }
    }
}

function checkGhostPickup() {
    if (!ghost) return;

    const px = playerX();

    if (
        px < ghost.x + ghost.width &&
        px + player.width > ghost.x &&
        player.y < ghost.y + ghost.height &&
        player.y + player.height > ghost.y
    ) {
        invincible = true;
        invincibleTimer = 60 * 5;
        ghost = null;
    }
}

function checkMissilePickup() {
    if (!missileItem) return;

    const px = playerX();

    if (
        px < missileItem.x + missileItem.width &&
        px + player.width > missileItem.x &&
        player.y < missileItem.y + missileItem.height &&
        player.y + player.height > missileItem.y
    ) {
        missileReady = true;
        missileTimer = 60 * 5;
        missileItem = null;
    }
}

function checkRayHit() {
    rays.forEach(r => {
        enemies.forEach((e, index) => {
            if (
                r.x < e.x + e.width &&
                r.x + 4 > e.x &&
                r.y < e.y + e.height &&
                r.y + 20 > e.y
            ) {
                // explosion
                blasts.push({
                    x: e.x + e.width / 2,
                    y: e.y + e.height / 2,
                    size: 25,
                    life: 20
                });

                enemies.splice(index, 1);
            }
        });
    });
}

// ---------- SCORE ----------
function drawScore() {
    ctx.fillStyle = "white";
    ctx.font = "24px Arial";
    ctx.fillText("Score : " + score, 10, 30);

    if (invincible) {
        ctx.fillStyle = "violet";
        ctx.fillText("Invincible : " + Math.ceil(invincibleTimer / 60), 230, 30);
    }

    if (missileReady) {
        ctx.fillStyle = "orange";
        ctx.fillText("Missile : " + Math.ceil(missileTimer / 60), 230, 60);
    }
}

// ---------- GAME LOOP ----------
function update() {
    if (gameOver) return;

    frame++;

    if (frame % 70 === 0) spawnEnemy();
    if (frame % 500 === 0 && !ghost) spawnGhost();
    if (score % 500 === 0 && score !== 0 && !missileItem && !missileReady)
        spawnMissile();

    if (frame % 300 === 0) speed += 0.3;

    score = Math.floor(frame / 5);

    updateEnemies();
    updateGhost();
    updateMissileItem();
    updateRays();
    updateExplosions();
    checkGhostPickup();
    checkMissilePickup();
    checkCollisions();
    checkRayHit();

    if (invincible) {
        invincibleTimer--;
        if (invincibleTimer <= 0) invincible = false;
    }

    if (missileReady) {
        missileTimer--;
        if (missileTimer <= 0) missileReady = false;
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawScrollingRoad();
    drawHeadlights();

    drawGhost();
    drawMissile();

    drawRays();
    drawExplosions();

    if (invincible) {
        drawPurpleHalo(playerX(), player.y, player.width, player.height);
    }

    drawCar({
        x: playerX(),
        y: player.y,
        width: player.width,
        height: player.height,
        color: invincible ? "#ff66ff" : player.color,
        roofColor: "rgba(255,255,255,0.6)",
        isPlayer: true
    });

    enemies.forEach(drawCar);
    drawScore();

    if (gameOver) {
        ctx.fillStyle = "white";
        ctx.font = "45px Arial";
        ctx.fillText("GAME OVER", 60, 300);
        replayBtn.style.display = "block";
    }
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}
gameLoop();

// ---------- CONTROLES ----------
document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" && player.lane > 0) player.lane--;
    if (e.key === "ArrowRight" && player.lane < 3) player.lane++;

    if (e.key === " " && missileReady) {
        // tirer
        rays.push({
            x: playerX() + player.width / 2 - 2,
            y: player.y
        });
    }
});

// ---------- RESET ----------
function resetGame() {
    gameOver = false;
    invincible = false;
    invincibleTimer = 0;
    missileReady = false;
    missileTimer = 0;
    speed = 3;
    frame = 0;
    score = 0;
    enemies = [];
    ghost = null;
    missileItem = null;
    blasts = [];
    rays = [];
    bgOffset = 0;
    player.lane = 1;

    replayBtn.style.display = "none";
}
replayBtn.addEventListener("click", resetGame);
