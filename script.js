const engines = [
    { name: 'Google', icon: '🔍', url: 'https://www.google.com/search', param: 'q', placeholder: 'Cari di Google...' },
    { name: 'YouTube', icon: '▶️', url: 'https://www.youtube.com/results', param: 'search_query', placeholder: 'Cari video di YouTube...' },
    { name: 'Wikipedia', icon: '📚', url: 'https://id.wikipedia.org/w/index.php', param: 'search', placeholder: 'Cari artikel di Wikipedia...' },
    { name: 'DuckDuckGo', icon: '🦆', url: 'https://duckduckgo.com/', param: 'q', placeholder: 'Cari secara privat di DuckDuckGo...' }
];
let currentEngineIdx = 0;

const engineBtn = document.getElementById('engine-btn');
const engineIcon = document.getElementById('engine-icon');
const engineName = document.getElementById('engine-name');
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');

engineBtn.addEventListener('click', () => {
    currentEngineIdx = (currentEngineIdx + 1) % engines.length;
    const selected = engines[currentEngineIdx];
    engineIcon.textContent = selected.icon;
    engineName.textContent = selected.name;
    searchForm.action = selected.url;
    searchInput.name = selected.param;
    searchInput.placeholder = selected.placeholder;
    searchInput.focus();
});

let activeSettings = {
    theme: 'rgb',
    cloudSpeed: 20,
    cursorWidth: 18
};

const themePresets = {
    rgb: { clouds: ['#ff007f', '#00f3ff', '#7000ff'], cursorHue: null },
    cyberpunk: { clouds: ['#ff007f', '#00f3ff', '#b800e6'], cursorHue: 320 },
    matrix: { clouds: ['#00ff41', '#008f11', '#003b00'], cursorHue: 130 },
    sunset: { clouds: ['#ff4e00', '#ec9f05', '#d90429'], cursorHue: 25 }
};

const clouds = [document.getElementById('c1'), document.getElementById('c2'), document.getElementById('c3')];
const themeSelect = document.getElementById('theme-select');
const speedRange = document.getElementById('speed-range');
const widthRange = document.getElementById('width-range');
const speedVal = document.getElementById('speed-val');
const widthVal = document.getElementById('width-val');
const saveStatus = document.getElementById('save-status');

document.getElementById('toggle-panel').addEventListener('click', () => {
    document.getElementById('control-panel').classList.toggle('active');
});

function applySettings(settings) {
    activeSettings = settings;
    themeSelect.value = settings.theme;
    speedRange.value = settings.cloudSpeed;
    widthRange.value = settings.cursorWidth;
    speedVal.textContent = `${settings.cloudSpeed}s`;
    widthVal.textContent = `${settings.cursorWidth}px`;

    const preset = themePresets[settings.theme] || themePresets.rgb;
    clouds.forEach((cloud, idx) => {
        cloud.style.background = preset.clouds[idx];
        cloud.style.animationDuration = `${settings.cloudSpeed}s`;
        cloud.style.animationName = settings.theme === 'rgb' ? 'auroraMove' : 'staticFloat';
    });
}

const saved = localStorage.getItem('neonSettings');
if (saved) {
    applySettings(JSON.parse(saved));
} else {
    applySettings(activeSettings);
}

function updateAndSave() {
    const newSettings = {
        theme: themeSelect.value,
        cloudSpeed: Number(speedRange.value),
        cursorWidth: Number(widthRange.value)
    };
    applySettings(newSettings);
    localStorage.setItem('neonSettings', JSON.stringify(newSettings));
    saveStatus.textContent = '✓ Tersimpan';
    setTimeout(() => saveStatus.textContent = '', 1500);
}

themeSelect.addEventListener('change', updateAndSave);
speedRange.addEventListener('input', updateAndSave);
widthRange.addEventListener('input', updateAndSave);

const canvas = document.getElementById('cursor-canvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const points = [];
const maxPoints = 35;
let hue = 0;

window.addEventListener('mousemove', (e) => {
    const preset = themePresets[activeSettings.theme] || themePresets.rgb;
    const currentHue = preset.cursorHue !== null ? preset.cursorHue : hue;

    points.push({ x: e.clientX, y: e.clientY, hue: currentHue, age: 0 });
    if (points.length > maxPoints) points.shift();
});

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    hue = (hue + 2.5) % 360;

    if (points.length > 1) {
        for (let i = 1; i < points.length; i++) {
            const prev = points[i - 1];
            const curr = points[i];
            const progress = i / points.length;

            ctx.beginPath();
            ctx.moveTo(prev.x, prev.y);
            ctx.lineTo(curr.x, curr.y);
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.lineWidth = progress * activeSettings.cursorWidth;

            const alpha = progress * 0.85;
            ctx.strokeStyle = `hsla(${curr.hue}, 100%, 60%, ${alpha})`;
            ctx.shadowBlur = 20;
            ctx.shadowColor = `hsl(${curr.hue}, 100%, 55%)`;
            ctx.stroke();
        }
    }

    if (points.length > 0) {
        points[0].age++;
        if (points[0].age > 1) points.shift();
    }

    requestAnimationFrame(animate);
}

animate();