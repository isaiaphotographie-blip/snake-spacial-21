// ╔══════════════════════════════════════════════════════════╗
// ║  SNAKE COSMIC v4 — ULTIMATE EDITION                      ║
// ║  Écran titre · Fond animé · Musique · 3 Boss · NG+       ║
// ║  Coller dans arcade.makecode.com → JavaScript            ║
// ╚══════════════════════════════════════════════════════════╝

// ══ CONSTANTES ══════════════════════════════════════════════
const TILE = 8
const COLS = 20
const ROWS = 15
const MAX_LIVES = 3
const FOOD_PER_LVL = 5
// Niveaux boss : 4, 7, 10 (boss 1, 2, 3)
const BOSS1_LVL = 4
const BOSS2_LVL = 7
const BOSS3_LVL = 10

// ══ ÉTAT GLOBAL ═════════════════════════════════════════════
let snake: Sprite[] = []
let food: Sprite = null
let bonus: Sprite = null
let boss: Sprite = null
let bossHp = 0
let bossHpMax = 0
let bossPhase = 0
let bossId = 0   // 1=slime 2=robot 3=dragon
let bossDir = 1
let bossDy = 1
let bossMoveTmr = 0
let bossShootTmr = 0
let bossProj: Sprite[] = []
let isBoss = false
let gameState = 0   // 0=title 1=play 2=dead
let dx = 1, dy = 0
let ldx = 1, ldy = 0
let score = 0
let lives = MAX_LIVES
let level = 1
let ngPlus = 0
let foodEaten = 0
let combo = 0
let dead = false
let invincible = false
let invTimer = 0
let bonusTmr = 0
let blinkTmr = 0
let musicTmr = 0
let musicNote = 0
let bgStars: Sprite[] = []
let bgNebula: Sprite[] = []
let bgTmr = 0

// ══ VITESSE ══════════════════════════════════════════════════
function getSpeed(): number {
    let base = [320, 275, 240, 205, 175, 148, 124, 104, 88, 76]
    let spd = base[Math.min(level - 1, base.length - 1)]
    return Math.max(55, spd - ngPlus * 18)
}

// ══ COULEURS ══════════════════════════════════════════════════
function headCol(): number {
    if (isBoss) {
        let bc = [0, 7, 9, 4]
        return bc[bossId]
    }
    let c = [7, 9, 4, 5, 6, 2, 3, 10, 11, 13]
    return c[Math.min(level - 1, c.length - 1)]
}
function bodyCol(): number {
    if (isBoss) {
        let bc = [0, 9, 6, 3]
        return bc[bossId]
    }
    let c = [9, 6, 3, 13, 11, 10, 8, 7, 5, 4]
    return c[Math.min(level - 1, c.length - 1)]
}

// ══ PIXEL ART SERPENT ════════════════════════════════════════
function makeHead(): Image {
    let img = image.create(TILE, TILE)
    img.fill(headCol())
    img.setPixel(1, 2, 15); img.setPixel(2, 2, 15)
    img.setPixel(5, 2, 15); img.setPixel(6, 2, 15)
    img.setPixel(2, 5, 15); img.setPixel(3, 5, 15)
    img.setPixel(4, 5, 15); img.setPixel(5, 5, 15)
    img.setPixel(0, 0, 0); img.setPixel(7, 0, 0)
    img.setPixel(0, 7, 0); img.setPixel(7, 7, 0)
    return img
}
function makeBody(): Image {
    let img = image.create(TILE, TILE)
    img.fill(bodyCol())
    img.drawLine(1, 2, 6, 2, headCol())
    img.drawLine(1, 5, 6, 5, headCol())
    img.setPixel(0, 0, 0); img.setPixel(7, 0, 0)
    img.setPixel(0, 7, 0); img.setPixel(7, 7, 0)
    return img
}
function makeTail(): Image {
    let img = image.create(TILE, TILE)
    img.fill(bodyCol())
    img.setPixel(2, 3, headCol()); img.setPixel(5, 3, headCol())
    img.setPixel(3, 5, headCol()); img.setPixel(4, 5, headCol())
    return img
}
function makeInvHead(): Image {
    let img = image.create(TILE, TILE)
    img.fill(5)
    img.setPixel(1, 2, 15); img.setPixel(2, 2, 15)
    img.setPixel(5, 2, 15); img.setPixel(6, 2, 15)
    img.setPixel(2, 5, 15); img.setPixel(3, 5, 15)
    img.setPixel(4, 5, 15); img.setPixel(5, 5, 15)
    return img
}
function makeFood(): Image {
    let img = image.create(TILE, TILE)
    img.fill(2)
    img.setPixel(3, 0, 10); img.setPixel(4, 0, 10)
    img.setPixel(0, 3, 10); img.setPixel(7, 3, 10)
    img.setPixel(3, 7, 10); img.setPixel(4, 7, 10)
    img.setPixel(3, 3, 15); img.setPixel(4, 4, 15)
    img.setPixel(0, 0, 0); img.setPixel(7, 0, 0)
    img.setPixel(0, 7, 0); img.setPixel(7, 7, 0)
    return img
}
function makeBonus(): Image {
    let img = image.create(TILE, TILE)
    img.fill(5)
    img.setPixel(3, 0, 15); img.setPixel(4, 0, 15)
    img.setPixel(0, 3, 15); img.setPixel(7, 3, 15)
    img.setPixel(3, 7, 15); img.setPixel(4, 7, 15)
    img.setPixel(1, 1, 15); img.setPixel(6, 1, 15)
    img.setPixel(3, 3, 4); img.setPixel(4, 3, 4)
    img.setPixel(3, 4, 4); img.setPixel(4, 4, 4)
    return img
}

// ══ BOSS SPRITES (3 boss différents) ════════════════════════

// Boss 1 : Slime vert (niv 4)
function makeSlime(enraged: boolean): Image {
    let img = image.create(16, 16)
    let c = enraged ? 10 : 6
    img.fillRect(2, 6, 12, 8, c)
    img.fillRect(4, 4, 8, 4, c)
    img.fillRect(5, 2, 6, 3, c)
    img.drawRect(0, 0, 16, 16, 0)
    img.setPixel(4, 6, 15); img.setPixel(5, 6, 15)
    img.setPixel(10, 6, 15); img.setPixel(11, 6, 15)
    img.setPixel(4, 7, 15); img.setPixel(5, 7, 15)
    img.setPixel(10, 7, 15); img.setPixel(11, 7, 15)
    img.drawLine(5, 10, 10, 10, enraged ? 15 : 0)
    if (enraged) {
        img.setPixel(2, 4, 4); img.setPixel(13, 4, 4)
        img.setPixel(1, 5, 4); img.setPixel(14, 5, 4)
    }
    return img
}

// Boss 2 : Robot métallique (niv 7)
function makeRobot(enraged: boolean): Image {
    let img = image.create(16, 16)
    let c = enraged ? 2 : 9
    img.fillRect(1, 1, 14, 14, c)
    img.drawRect(0, 0, 16, 16, 0)
    img.fillRect(3, 3, 4, 4, enraged ? 4 : 15)
    img.fillRect(9, 3, 4, 4, enraged ? 4 : 15)
    img.fillRect(3, 3, 4, 4, enraged ? 4 : 15)
    img.setPixel(4, 4, 0); img.setPixel(10, 4, 0)
    img.drawLine(4, 10, 11, 10, 0)
    img.drawLine(4, 11, 11, 11, 0)
    img.setPixel(0, 7, 15); img.setPixel(15, 7, 15)
    img.setPixel(0, 8, 15); img.setPixel(15, 8, 15)
    img.drawLine(6, 13, 6, 15, 0)
    img.drawLine(9, 13, 9, 15, 0)
    if (enraged) {
        img.drawLine(0, 0, 3, 3, 4)
        img.drawLine(15, 0, 12, 3, 4)
    }
    return img
}

// Boss 3 : Dragon cosmique (niv 10)
function makeDragon(enraged: boolean): Image {
    let img = image.create(16, 16)
    let c = enraged ? 4 : 5
    img.fillRect(3, 2, 10, 12, c)
    img.fillRect(1, 5, 3, 6, c)
    img.fillRect(12, 5, 3, 6, c)
    img.fillRect(5, 0, 6, 3, c)
    img.drawRect(0, 0, 16, 16, 0)
    img.setPixel(4, 4, 15); img.setPixel(5, 4, 15)
    img.setPixel(10, 4, 15); img.setPixel(11, 4, 15)
    img.setPixel(4, 5, 15); img.setPixel(5, 5, 15)
    img.setPixel(10, 5, 15); img.setPixel(11, 5, 15)
    img.drawLine(5, 10, 10, 10, enraged ? 4 : 15)
    img.drawLine(4, 9, 11, 9, enraged ? 4 : 15)
    img.setPixel(7, 14, c); img.setPixel(8, 14, c)
    img.setPixel(7, 15, c); img.setPixel(8, 15, c)
    if (enraged) {
        img.setPixel(6, 0, 4); img.setPixel(7, 0, 4)
        img.setPixel(8, 0, 4); img.setPixel(9, 0, 4)
        img.setPixel(5, 1, 4); img.setPixel(10, 1, 4)
    }
    return img
}

function makeBossImg(enraged: boolean): Image {
    if (bossId === 1) return makeSlime(enraged)
    if (bossId === 2) return makeRobot(enraged)
    return makeDragon(enraged)
}

function makeProjImg(): Image {
    let img = image.create(4, 4)
    let c = bossId === 1 ? 6 : bossId === 2 ? 9 : 5
    img.fill(bossPhase === 1 ? 2 : c)
    img.setPixel(0, 0, 0); img.setPixel(3, 0, 0)
    img.setPixel(0, 3, 0); img.setPixel(3, 3, 0)
    img.setPixel(1, 1, 15); img.setPixel(2, 2, 15)
    return img
}

function makeHpBar(hp: number, hpMax: number): Image {
    let img = image.create(60, 7)
    img.fill(0)
    img.drawRect(0, 0, 60, 7, 15)
    let w = Math.floor(hp / hpMax * 58)
    let col = hp > hpMax / 2 ? 6 : hp > hpMax / 4 ? 5 : 2
    img.fillRect(1, 1, w, 5, col)
    return img
}

// ══ FOND ANIMÉ ═══════════════════════════════════════════════
function clearBg() {
    for (let s of bgStars) { s.destroy() }
    bgStars = []
    for (let s of bgNebula) { s.destroy() }
    bgNebula = []
}

function buildAnimBg(forBoss: boolean) {
    clearBg()
    scene.setBackgroundColor(forBoss ? 1 : 15)

    // Étoiles statiques de fond
    for (let i = 0; i < 35; i++) {
        let img = image.create(1, 1)
        img.fill(forBoss ? 9 : 15)
        let s = sprites.create(img, SpriteKind.Food)
        s.setPosition(
            Math.randomRange(2, COLS * TILE - 2),
            Math.randomRange(2, ROWS * TILE - 2)
        )
        s.setFlag(SpriteFlag.Ghost, true)
        bgStars.push(s)
    }

    // Nébuleuses colorées (grosses taches)
    let nebColors = forBoss ? [2, 4, 5] : [1, 5, 3]
    for (let i = 0; i < 5; i++) {
        let img = image.create(6, 4)
        img.fill(nebColors[i % nebColors.length])
        let s = sprites.create(img, SpriteKind.Food)
        s.setPosition(
            Math.randomRange(10, COLS * TILE - 10),
            Math.randomRange(10, ROWS * TILE - 10)
        )
        s.setFlag(SpriteFlag.Ghost, true)
        bgNebula.push(s)
    }
}

// Animation du fond (étoiles qui dérivent)
function animateBg() {
    bgTmr++
    if (bgTmr % 8 === 0) {
        for (let s of bgStars) {
            s.x -= 1
            if (s.x < 0) s.x = COLS * TILE - 1
        }
    }
    if (bgTmr % 20 === 0) {
        for (let i = 0; i < bgNebula.length; i++) {
            bgNebula[i].x -= 1
            bgNebula[i].y += (i % 2 === 0 ? 1 : -1)
            if (bgNebula[i].x < 0) bgNebula[i].x = COLS * TILE - 2
            if (bgNebula[i].y < 2) bgNebula[i].y = ROWS * TILE - 2
            if (bgNebula[i].y > ROWS * TILE - 2) bgNebula[i].y = 2
        }
    }
}

// ══ MUSIQUE ═══════════════════════════════════════════════════
// Mélodie principale (do-ré-mi-fa-sol-la en loop)
let melodyNormal = [262, 294, 330, 349, 392, 440, 494, 523,
    494, 440, 392, 349, 330, 294]
let melodyBoss = [196, 220, 196, 175, 196, 220, 247, 220,
    196, 175, 165, 175, 196, 220]
let melodyTitle = [523, 659, 784, 659, 523, 392, 440, 523]

function tickMusic() {
    musicTmr++
    if (musicTmr % 12 !== 0) return
    let mel = isBoss ? melodyBoss : melodyNormal
    music.playTone(mel[musicNote % mel.length], 80)
    musicNote++
}

// ══ PARTICULES ════════════════════════════════════════════════
function burst(px: number, py: number, c: number, n: number) {
    for (let i = 0; i < n; i++) {
        let img = image.create(3, 3)
        img.fill(c)
        let p = sprites.create(img, SpriteKind.Projectile)
        p.setPosition(px, py)
        p.setVelocity(Math.randomRange(-90, 90), Math.randomRange(-90, 90))
        p.lifespan = 500
        p.setFlag(SpriteFlag.Ghost, true)
    }
}

// ══ ÉCRAN TITRE ════════════════════════════════════════════════
function showTitleScreen() {
    gameState = 0
    scene.setBackgroundColor(15)
    // Étoiles titre
    for (let i = 0; i < 20; i++) {
        let img = image.create(1, 1)
        img.fill(15)
        let s = sprites.create(img, SpriteKind.Food)
        s.setPosition(Math.randomRange(0, COLS * TILE), Math.randomRange(0, ROWS * TILE))
        s.setFlag(SpriteFlag.Ghost, true)
    }
    // Musique titre
    for (let i = 0; i < melodyTitle.length; i++) {
        music.playTone(melodyTitle[i], 150)
        pause(120)
    }
    game.showLongText(
        "SNAKE COSMIC\nULTIMATE EDITION\n\n" +
        "3 BOSS A VAINCRE\nFond anime · Musique\nNew Game+\n\n" +
        "Appuie sur A pour jouer !",
        DialogLayout.Full
    )
    startGame()
}

// ══ SERPENT ═══════════════════════════════════════════════════
function makeSeg(col: number, row: number, img: Image): Sprite {
    let s = sprites.create(img, SpriteKind.Player)
    s.setPosition(col * TILE + TILE / 2, row * TILE + TILE / 2)
    s.setFlag(SpriteFlag.Ghost, true)
    return s
}
function refreshSnake() {
    if (snake.length === 0) return
    snake[0].setImage(invincible ? makeInvHead() : makeHead())
    for (let i = 1; i < snake.length - 1; i++)
        snake[i].setImage(makeBody())
    if (snake.length > 1)
        snake[snake.length - 1].setImage(makeTail())
}
function spawnSnake() {
    for (let s of snake) s.destroy()
    snake = []
    snake.push(makeSeg(5, 7, makeHead()))
    snake.push(makeSeg(4, 7, makeBody()))
    snake.push(makeSeg(3, 7, makeBody()))
    snake.push(makeSeg(2, 7, makeTail()))
    dx = 1; dy = 0; ldx = 1; ldy = 0
}

// ══ NOURRITURE ════════════════════════════════════════════════
function placeFood() {
    if (food) food.destroy()
    food = sprites.create(makeFood(), SpriteKind.Food)
    let fx = Math.randomRange(0, COLS - 1) * TILE + TILE / 2
    let fy = Math.randomRange(1, ROWS - 1) * TILE + TILE / 2
    if (isBoss && boss) {
        let tries = 0
        while (Math.abs(fx - boss.x) < 24 && Math.abs(fy - boss.y) < 24 && tries < 10) {
            fx = Math.randomRange(0, COLS - 1) * TILE + TILE / 2
            fy = Math.randomRange(1, ROWS - 1) * TILE + TILE / 2
            tries++
        }
    }
    food.setPosition(fx, fy)
    food.setFlag(SpriteFlag.Ghost, true)
}
function trySpawnBonus() {
    if (bonus || combo < 3 || isBoss) return
    bonus = sprites.create(makeBonus(), SpriteKind.Projectile)
    bonus.setPosition(
        Math.randomRange(2, COLS - 3) * TILE + TILE / 2,
        Math.randomRange(2, ROWS - 3) * TILE + TILE / 2
    )
    bonus.setFlag(SpriteFlag.Ghost, true)
    bonusTmr = 8000
}

// ══ BOSS — SPAWN ══════════════════════════════════════════════
function startBossFight(id: number) {
    isBoss = true
    bossId = id
    musicNote = 0

    // HP selon boss + NG+
    let baseHp = [0, 8, 12, 18]
    bossHpMax = baseHp[id] + ngPlus * 4
    bossHp = bossHpMax
    bossPhase = 0
    bossDir = 1
    bossDy = 1
    bossMoveTmr = 0
    bossShootTmr = 0

    buildAnimBg(true)

    boss = sprites.create(makeBossImg(false), SpriteKind.Enemy)
    boss.setPosition(COLS * TILE / 2, 20)
    boss.setFlag(SpriteFlag.Ghost, true)

    // Fanfare boss
    music.playTone(130, 200); pause(150)
    music.playTone(130, 200); pause(150)
    music.playTone(130, 200); pause(150)
    music.playTone(174, 500); pause(400)

    placeFood()
    spawnSnake()
    invincible = true
    invTimer = 2000
    blinkTmr = 0
    refreshSnake()
}

// ══ BOSS — MISE À JOUR ════════════════════════════════════════
function updateBoss() {
    if (!boss) return
    let enraged = bossPhase === 1
    let spd = enraged ? 2 : 5
    let shootSpd = enraged ? 3 : 7

    // Mouvements selon boss
    bossMoveTmr++
    if (bossMoveTmr >= spd) {
        bossMoveTmr = 0

        if (bossId === 1) {
            // Slime : rebondit en bas
            boss.x += bossDir * 5
            if (boss.x > COLS * TILE - 12) bossDir = -1
            if (boss.x < 12) bossDir = 1
            if (enraged) {
                boss.y = 18 + Math.abs(Math.sin(bgTmr * 0.2) * 12)
            }
        } else if (bossId === 2) {
            // Robot : déplacement en zigzag
            boss.x += bossDir * 6
            boss.y += bossDy * (enraged ? 4 : 2)
            if (boss.x > COLS * TILE - 12) bossDir = -1
            if (boss.x < 12) bossDir = 1
            if (boss.y > 45) bossDy = -1
            if (boss.y < 12) bossDy = 1
        } else {
            // Dragon : cercles + chasse le serpent
            boss.x += bossDir * 4
            if (enraged && snake.length > 0) {
                boss.y += snake[0].y > boss.y ? 3 : -3
                boss.y = Math.max(12, Math.min(boss.y, 50))
            } else {
                boss.y = 22 + Math.abs(Math.sin(bgTmr * 0.15) * 15)
            }
            if (boss.x > COLS * TILE - 12) bossDir = -1
            if (boss.x < 12) bossDir = 1
        }
    }

    // Tirs
    bossShootTmr++
    if (bossShootTmr >= shootSpd) {
        bossShootTmr = 0
        let nbShots = enraged ? (bossId === 3 ? 5 : 3) : 1

        for (let s = 0; s < nbShots; s++) {
            let p = sprites.create(makeProjImg(), SpriteKind.Enemy)
            let offsetX = (s - Math.floor(nbShots / 2)) * 7
            p.setPosition(boss.x + offsetX, boss.y + 8)

            let vx = 0
            let vy = 55 + ngPlus * 12
            if (bossId === 2) {
                // Robot : tirs en éventail
                vx = (s - Math.floor(nbShots / 2)) * 20
            } else if (bossId === 3 && enraged && snake.length > 0) {
                // Dragon enragé : tirs guidés
                let dx2 = snake[0].x - boss.x
                let dy2 = snake[0].y - boss.y
                let len = Math.sqrt(dx2 * dx2 + dy2 * dy2)
                if (len > 0) { vx = dx2 / len * 80; vy = dy2 / len * 80 }
            } else if (enraged) {
                vx = Math.randomRange(-35, 35)
            }

            p.setVelocity(vx, vy)
            p.setFlag(SpriteFlag.AutoDestroy, true)
            p.setFlag(SpriteFlag.Ghost, true)
            bossProj.push(p)
        }
    }

    // Barre de vie
    let hpSpr = sprites.create(makeHpBar(bossHp, bossHpMax), SpriteKind.Food)
    hpSpr.setPosition(COLS * TILE / 2, 4)
    hpSpr.setFlag(SpriteFlag.Ghost, true)
    hpSpr.lifespan = getSpeed() + 60

    // Collision projectiles → serpent
    bossProj = bossProj.filter(function (p) {
        if (!p) return false
        if (!invincible && snake.length > 0 &&
            Math.abs(p.x - snake[0].x) < 6 &&
            Math.abs(p.y - snake[0].y) < 6) {
            p.destroy()
            burst(snake[0].x, snake[0].y, 2, 6)
            loseLife()
            return false
        }
        return true
    })
}

// ══ BOSS — HIT ════════════════════════════════════════════════
function checkBossHit(nx: number, ny: number) {
    if (!boss || !isBoss) return
    if (Math.abs(nx - boss.x) < 13 && Math.abs(ny - boss.y) < 13) {
        bossHp--
        burst(boss.x, boss.y, bossPhase === 1 ? 2 : headCol(), 5)
        music.playTone(220, 40)

        // Passage phase enragée
        if (bossHp <= bossHpMax / 2 && bossPhase === 0) {
            bossPhase = 1
            boss.setImage(makeBossImg(true))
            music.playTone(110, 300)
            burst(boss.x, boss.y, 4, 12)
        }

        if (bossHp <= 0) killBoss()

        // Rebondit la tête
        if (dy > 0) dy = -dy
        else if (dx !== 0) dy = -1
    }
}

// ══ BOSS — MORT ═══════════════════════════════════════════════
function killBoss() {
    for (let i = 0; i < 8; i++) {
        burst(
            boss.x + Math.randomRange(-10, 10),
            boss.y + Math.randomRange(-10, 10),
            bossId === 1 ? 6 : bossId === 2 ? 9 : 5, 8
        )
        pause(60)
    }
    boss.destroy(); boss = null
    for (let p of bossProj) { p.destroy() }
    bossProj = []

    score += (300 + bossId * 200) * (ngPlus + 1)
    info.setScore(score)
    isBoss = false
    musicNote = 0

    // Victoire fanfare
    music.playTone(523, 100); pause(80)
    music.playTone(659, 100); pause(80)
    music.playTone(784, 100); pause(80)
    music.playTone(1046, 100); pause(80)
    music.playTone(1318, 300); pause(250)

    if (bossId < 3) {
        // Continue vers le prochain boss
        game.showLongText(
            "BOSS " + bossId + " VAINCU !\n\n+Score: " + score +
            "\n\nProchain boss\nencore plus fort...\n\nContinue !",
            DialogLayout.Full
        )
        level++
        foodEaten = 0
        combo = 0
        buildAnimBg(false)
        refreshSnake()
        placeFood()
        invincible = true
        invTimer = 2000
        blinkTmr = 0
    } else {
        // Fin du jeu → victoire totale
        showFinalVictory()
    }
}

// ══ VICTOIRE FINALE ════════════════════════════════════════════
function showFinalVictory() {
    dead = true
    let ng = ngPlus + 1
    game.showLongText(
        "VOUS AVEZ GAGNE !\n\n" +
        "Les 3 boss vaincus !\nScore final : " + score +
        "\n\n--- NEW GAME+ " + ng + " ---\n" +
        "Vitesse x" + ng +
        "\nBoss +4 HP chacun\nTirs +" + (ng * 12) + " vitesse" +
        "\n\nBonne chance !\nAppuie sur A",
        DialogLayout.Full
    )
    ngPlus++
    startGame()
}

// ══ INIT PARTIE ═══════════════════════════════════════════════
function startGame() {
    level = 1
    foodEaten = 0
    combo = 0
    isBoss = false
    dead = false
    lives = MAX_LIVES
    musicNote = 0
    bgTmr = 0
    info.setLife(lives)
    if (food) { food.destroy(); food = null }
    if (bonus) { bonus.destroy(); bonus = null }
    if (boss) { boss.destroy(); boss = null }
    for (let p of bossProj) { p.destroy() }
    bossProj = []
    buildAnimBg(false)
    spawnSnake()
    placeFood()
    refreshSnake()
    gameState = 1
}

// ══ PERTE DE VIE ══════════════════════════════════════════════
function loseLife() {
    lives--
    info.setLife(lives)
    if (lives <= 0) {
        music.playTone(330, 150); pause(150)
        music.playTone(262, 150); pause(150)
        music.playTone(196, 400); pause(400)
        dead = true
        game.over(false)
        return
    }
    music.playTone(440, 100); pause(80)
    music.playTone(330, 200); pause(200)
    spawnSnake()
    invincible = true
    invTimer = 3000
    blinkTmr = 0
    refreshSnake()
}

// ══ PASSAGE DE NIVEAU ══════════════════════════════════════════
function nextLevel() {
    level++
    foodEaten = 0
    combo = 0
    if (bonus) { bonus.destroy(); bonus = null }

    music.playTone(523, 80); pause(80)
    music.playTone(659, 80); pause(80)
    music.playTone(784, 80); pause(80)
    music.playTone(1046, 200); pause(200)

    if (level === BOSS1_LVL) {
        startBossFight(1)
    } else if (level === BOSS2_LVL) {
        startBossFight(2)
    } else if (level === BOSS3_LVL) {
        startBossFight(3)
    } else {
        buildAnimBg(false)
        refreshSnake()
        info.showScore(true)
    }
}

// ══ DÉPLACEMENT SERPENT ════════════════════════════════════════
function moveSnake() {
    ldx = dx; ldy = dy
    let head = snake[0]
    let nx = head.x + dx * TILE
    let ny = head.y + dy * TILE

    // Wrap bords
    if (nx < 0) nx = (COLS - 1) * TILE + TILE / 2
    else if (nx >= COLS * TILE) nx = TILE / 2
    if (ny < TILE) ny = (ROWS - 1) * TILE + TILE / 2
    else if (ny >= ROWS * TILE) ny = TILE + TILE / 2

    checkBossHit(nx, ny)

    // Collision corps
    if (!invincible) {
        for (let i = 2; i < snake.length; i++) {
            if (Math.abs(snake[i].x - nx) < 3 &&
                Math.abs(snake[i].y - ny) < 3) {
                burst(nx, ny, headCol(), 8)
                loseLife(); return
            }
        }
    }

    let ate = food && Math.abs(food.x - nx) < 5 && Math.abs(food.y - ny) < 5
    let ateB = bonus && Math.abs(bonus.x - nx) < 5 && Math.abs(bonus.y - ny) < 5

    let tx = snake[snake.length - 1].x
    let ty = snake[snake.length - 1].y
    for (let i = snake.length - 1; i > 0; i--)
        snake[i].setPosition(snake[i - 1].x, snake[i - 1].y)
    head.setPosition(nx, ny)

    // Invincibilité clignotante
    if (invincible) {
        blinkTmr += getSpeed()
        snake[0].setImage(blinkTmr % 200 < 100 ? makeInvHead() : makeHead())
        invTimer -= getSpeed()
        if (invTimer <= 0) { invincible = false; refreshSnake() }
    }

    // Mange pomme
    if (ate) {
        combo++
        let pts = 10 * level * (combo > 2 ? 2 : 1)
        if (isBoss) pts *= 3
        score += pts
        info.setScore(score)
        foodEaten++
        burst(nx, ny, headCol(), 5)
        let ns = makeSeg(0, 0, makeTail())
        ns.setPosition(tx, ty)
        snake.push(ns)
        refreshSnake()
        placeFood()
        if (!isBoss) trySpawnBonus()
        music.playTone(880, 50); pause(20); music.playTone(1108, 50)
        if (!isBoss && foodEaten >= FOOD_PER_LVL) nextLevel()
    } else { combo = 0 }

    // Mange bonus étoile
    if (ateB) {
        score += 50 * level
        info.setScore(score)
        burst(bonus.x, bonus.y, 5, 10)
        bonus.destroy(); bonus = null; bonusTmr = 0
        if (lives < MAX_LIVES) { lives++; info.setLife(lives) }
        music.playTone(1568, 60); pause(30); music.playTone(1976, 100)
    }
    if (bonus) {
        bonusTmr -= getSpeed()
        if (bonusTmr <= 0) { bonus.destroy(); bonus = null }
    }

    // Boss
    if (isBoss) updateBoss()

    // Musique + fond animé
    tickMusic()
    animateBg()
}

// ══ CONTRÔLES ══════════════════════════════════════════════════
controller.left.onEvent(ControllerButtonEvent.Pressed, () => {
    if (ldx !== 1) { dx = -1; dy = 0 }
})
controller.right.onEvent(ControllerButtonEvent.Pressed, () => {
    if (ldx !== -1) { dx = 1; dy = 0 }
})
controller.up.onEvent(ControllerButtonEvent.Pressed, () => {
    if (ldy !== 1) { dx = 0; dy = -1 }
})
controller.down.onEvent(ControllerButtonEvent.Pressed, () => {
    if (ldy !== -1) { dx = 0; dy = 1 }
})

// ══ LANCEMENT ═════════════════════════════════════════════════
info.setScore(0)
info.setLife(MAX_LIVES)
showTitleScreen()

// ══ BOUCLE PRINCIPALE ══════════════════════════════════════════
game.onUpdateInterval(getSpeed(), () => {
    if (!dead && gameState === 1) moveSnake()
})