const caseTrack = document.getElementById("caseTrack");
const openBtn = document.getElementById("openBtn");
const testBtn = document.getElementById("testBtn");
const seedText = document.getElementById("seedText");
const logEl = document.getElementById("log");

const envelopeScreen = document.getElementById("envelopeScreen");
const gameScreen = document.getElementById("gameScreen");
const openEnvelope = document.getElementById("openEnvelope");
const envelope = document.querySelector(".envelope");

const tickSound = new Audio("assets/Lottery.mp3");
tickSound.volume = 1;
const itemWidth = 170;
let lastTickIndex = -1;

/* =======================
   Màn khởi đầu
======================= */
openEnvelope.onclick = () => {
    envelope.classList.add("opening");

    // delay cho hiệu ứng bung sáng
    setTimeout(() => {
        envelopeScreen.style.display = "none";
        gameScreen.style.display = "block";
    }, 900);
};

/* =======================
   SEED RANDOM (anti gian)
======================= */
let seed = Date.now() % 1000000000;
seedText.textContent = seed;

function seededRandom() {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
}

/* =======================
   RARITY CONFIG
======================= */
const rarities = [
    { name: "Common", vname: "Khởi Xuân", vdes: "🐉 Khởi Xuân: 🌸 Chúc năm mới khởi đầu rực rỡ, vạn sự hanh thông, may mắn gõ cửa mỗi ngày!", min: 10, max: 100, weight: 45.98 },
    { name: "Rare", vname: "Tấn Tài", vdes: "💰 Tấn Tài: 💎 Tiền vào như nước, công danh rộng mở, tài lộc dâng tràn suốt bốn mùa!", min: 101, max: 200, weight: 34.48 },
    { name: "Mythic", vname: "Phát Lộc", vdes: "🧧 Phát Lộc: 🌟 Lộc xuân đong đầy, làm đâu thắng đó, phúc khí ngập tràn quanh năm!", min: 201, max: 400, weight: 13.79 },
    { name: "Legendary", vname: "Phú Quý", vdes: "🏮 Phú Quý: 👑 Gia đạo hưng thịnh, phú quý song toàn, vinh hoa rực rỡ khắp lối đi!", min: 401, max: 500, weight: 4.60 },
    { name: "God", vname: "Đại Phát", vdes: "🎆 Đại Phát: 🐲 Đại cát đại lợi, phát tài phát lộc, một bước lên mây – cả năm bùng nổ!", min: 1000, max: 1000, weight: 1.15 }
];

function rollRarity() {
    const total = rarities.reduce((s, r) => s + r.weight, 0);
    let r = seededRandom() * total;
    for (const rarity of rarities) {
        r -= rarity.weight;
        if (r <= 0) return rarity;
    }
    return rarities[0];
}

function createItem() {
    const rarity = rollRarity();
    const value =
        rarity.min === rarity.max
            ? rarity.min
            : Math.floor(seededRandom() * (rarity.max - rarity.min + 1)) + rarity.min;

    const div = document.createElement("div");
    div.className = `item ${rarity.name}`;
    div.textContent = value;

    return div;
}

function generateTrack() {
    caseTrack.innerHTML = "";
    for (let i = 0; i < 30; i++) {
        caseTrack.appendChild(createItem());
    }
}

/* =======================
   OPEN CASE
======================= */
openBtn.onclick = () => {
    openBtn.disabled = true;
    logEl.textContent = "";

    generateTrack();

    const winIndex = 20 + Math.floor(seededRandom() * 5);

    const items = caseTrack.children;
    const winItem = items[winIndex];

    const itemRect = winItem.getBoundingClientRect();
    const wrapperRect = document
        .querySelector(".case-wrapper")
        .getBoundingClientRect();

    const totalOffset =
        itemRect.left
        - wrapperRect.left
        - wrapperRect.width / 2
        + itemRect.width / 2;


    const FAST_TIME = 10000; // 10s đầu cực nhanh
    const SLOW_TIME = 4000 + Math.floor(seededRandom() * 3000);
    const FAST_RATIO = 0.75 + seededRandom() * 0.15; // 75% – 90%

    const fastOffset = totalOffset * FAST_RATIO;

    caseTrack.style.transition = "none";
    caseTrack.style.transform = "translateX(0)";

    const SLOW_EASING = [
        "cubic-bezier(.15,.85,.25,1)",
        "cubic-bezier(.2,.8,.3,1)",
        "cubic-bezier(.18,.9,.3,1)"
    ][Math.floor(seededRandom() * 3)];

    lastTickIndex = -1;

    const tickInterval = setInterval(() => {
        checkTickSound();
    }, 16);

    requestAnimationFrame(() => {
        // Phase 1 – cực nhanh
        caseTrack.style.transition =
            `transform ${FAST_TIME}ms cubic-bezier(.1,1,.2,1)`;
        caseTrack.style.transform = `translateX(-${fastOffset}px)`;
    });

    // Phase 2 – chậm dần + khó đoán
    setTimeout(() => {
        caseTrack.style.transition =
            `transform ${SLOW_TIME}ms ${SLOW_EASING}`;
        caseTrack.style.transform = `translateX(-${totalOffset}px)`;
    }, FAST_TIME);

    setTimeout(() => {
        openBtn.disabled = false;

        if (winItem) {
            const rarity = rarities.find(r =>
                winItem.classList.contains(r.name)
            );

            const value = winItem.textContent;

            winItem.classList.add("win");
            startFireworks();

            logEl.textContent =
                `🎉 ${rarity.vdes}\n\n` +
                `Tỉ lệ: ~${rarity.weight}%\n` +
                `Giá trị: ${value}`;

            openBtn.style.display = "none";
            testBtn.style.display = "none";
        }

        caseTrack.style.transition = "transform 300ms ease-out";
        caseTrack.style.transform =
            `translateX(-${totalOffset - 15}px)`;
        clearInterval(tickInterval);
    }, FAST_TIME + SLOW_TIME - 300);
};

/* =======================
   TEST 10K
======================= */
testBtn.onclick = () => {
    const result = {};
    rarities.forEach(r => result[r.name] = 0);

    for (let i = 0; i < 10000; i++) {
        const r = rollRarity();
        result[r.name]++;
    }

    logEl.textContent =
        "KẾT QUẢ TEST 10.000 LẦN\n\n" +
        rarities
            .map(r => {
                const count = result[r.name] || 0;
                const range = r.min === r.max
                    ? r.min
                    : `${r.min}-${r.max}`;

                return `${r.vname} (${range}): ${count} (${(count / 100).toFixed(2)}%)`;
            })
            .join("\n");
};

/* ================= FIREWORKS (CANVAS) ================= */
const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");
resize();
window.onresize = resize;

let particles = [];

function resize() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
}

const FIREWORK_COLORS = [
    "#ffd700", // vàng
    "#ff3b3b", // đỏ
    "#00eaff", // xanh lam
    "#9d4edd", // tím
    "#00ff6a", // xanh lá
    "#ff8c00"  // cam
];

function startFireworks() {
    const centerX = innerWidth / 2;
    const centerY = innerHeight / 2;

    const startTime = Date.now();
    const duration = 10000; // 10s
    let spawning = true;

    const spawnInterval = setInterval(() => {
        if (!spawning) return;

        for (let i = 0; i < 3; i++) {
            explode(
                centerX + (Math.random() - 0.5) * 160,
                centerY + (Math.random() - 0.5) * 160
            );
        }
    }, 400);

    setTimeout(() => {
        spawning = false;
        clearInterval(spawnInterval);
    }, duration);

    function loop() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => p.update());
        particles = particles.filter(p => p.life > 0);

        if (spawning || particles.length > 0) {
            requestAnimationFrame(loop);
        }
    }

    loop();
}

function explode(x, y) {
    for (let i = 0; i < 40; i++) {
        particles.push(new Particle(x, y));
    }
}

class Particle {
    constructor(x, y) {
        this.x = x;
        this.y = y;

        const a = Math.random() * Math.PI * 2;
        const s = Math.random() * 6 + 3;

        this.vx = Math.cos(a) * s;
        this.vy = Math.sin(a) * s;
        this.life = 70;

        this.color =
            FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
    }

    update() {
        this.life--;
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.07;

        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.life / 70;

        ctx.beginPath();
        ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 1;
    }
}

function checkTickSound() {
    const wrapper = document.querySelector(".case-wrapper");
    const centerX = wrapper.offsetWidth / 2;

    // Lấy vị trí hiện tại của track
    const matrix = new WebKitCSSMatrix(
        window.getComputedStyle(caseTrack).transform
    );
    const trackX = Math.abs(matrix.m41);

    // item đang ở vị trí vạch vàng
    const currentIndex = Math.floor(
        (trackX + centerX) / itemWidth
    );

    if (currentIndex !== lastTickIndex) {
        lastTickIndex = currentIndex;

        // reset để play liên tục
        tickSound.currentTime = 0;
        tickSound.play();
    }
}

