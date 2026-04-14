'use strict';

/* ══════════════════════════════════════════════════════
   EL COSMOS DE NOSOTROS — Interactive Cosmic Love Journey
   ══════════════════════════════════════════════════════ */

// ─── Configuration ────────────────────────────────────
const CONFIG = {
    PARTICLE_COUNT: 500,
    LERP_SPEED: 0.035,
    SCROLL_SENSITIVITY: 0.00028,
    TOUCH_SENSITIVITY: 0.0015,
};

const SCENE_DEFS = [
    { name: 'void',      start: 0.00, end: 0.13 },
    { name: 'origin',    start: 0.13, end: 0.27 },
    { name: 'collision', start: 0.27, end: 0.40 },
    { name: 'nebula',    start: 0.40, end: 0.55 },
    { name: 'stars',     start: 0.55, end: 0.70 },
    { name: 'galaxy',    start: 0.70, end: 0.85 },
    { name: 'infinite',  start: 0.85, end: 1.00 },
];

// ─── Utilities ────────────────────────────────────────
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const map = (v, a, b, c, d) => c + ((v - a) / (b - a)) * (d - c);

// ─── Particle ─────────────────────────────────────────
class Particle {
    constructor(i, total) {
        this.i = i;
        this.total = total;
        // Seeds for deterministic randomness
        this.s1 = Math.random();
        this.s2 = Math.random();
        this.s3 = Math.random();
        this.s4 = Math.random();
        this.s5 = Math.random();
        this.s6 = Math.random();
        // State
        this.x = Math.random() * innerWidth;
        this.y = Math.random() * innerHeight;
        this.tx = this.x; this.ty = this.y;
        this.size = 1; this.ts = 1;
        this.opacity = 0; this.to = 0;
        this.r = 200; this.g = 200; this.b = 255;
        this.tr = 200; this.tg = 200; this.tb = 255;
        // Physics
        this.angle = Math.random() * Math.PI * 2;
        this.orbitSpeed = 0.003 + Math.random() * 0.006;
        this.wobX = Math.random() * Math.PI * 2;
        this.wobY = Math.random() * Math.PI * 2;
        this.wobSX = 0.006 + Math.random() * 0.015;
        this.wobSY = 0.006 + Math.random() * 0.015;
        this.wobAmp = 1.5 + Math.random() * 5;
    }

    setTarget(x, y, s, o, r, g, b) {
        this.tx = x; this.ty = y; this.ts = s; this.to = o;
        this.tr = r; this.tg = g; this.tb = b;
    }

    update(spd) {
        this.x = lerp(this.x, this.tx, spd);
        this.y = lerp(this.y, this.ty, spd);
        this.size = lerp(this.size, this.ts, spd);
        this.opacity = lerp(this.opacity, this.to, spd);
        this.r = lerp(this.r, this.tr, spd);
        this.g = lerp(this.g, this.tg, spd);
        this.b = lerp(this.b, this.tb, spd);
        this.wobX += this.wobSX;
        this.wobY += this.wobSY;
        this.angle += this.orbitSpeed;
    }

    draw(ctx, px, py) {
        if (this.opacity < 0.008) return;
        const wx = Math.sin(this.wobX) * this.wobAmp;
        const wy = Math.cos(this.wobY) * this.wobAmp;
        const dx = this.x + wx + px;
        const dy = this.y + wy + py;
        const R = Math.round(this.r), G = Math.round(this.g), B = Math.round(this.b);

        // Glow for larger particles
        if (this.size > 2.5 && this.opacity > 0.25) {
            ctx.beginPath();
            ctx.arc(dx, dy, this.size * 3.5, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${R},${G},${B},${this.opacity * 0.06})`;
            ctx.fill();
        }
        // Main dot
        ctx.beginPath();
        ctx.arc(dx, dy, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${R},${G},${B},${this.opacity})`;
        ctx.fill();
    }
}

// ─── Nebula Stroke ────────────────────────────────────
class NebulaStroke {
    constructor(x, y, hue) {
        this.x = x; this.y = y;
        this.radius = 15 + Math.random() * 35;
        this.hue = hue;
        this.life = 1;
    }
    update() {
        this.radius += 0.2;
        this.life -= 0.002;
    }
    draw(ctx) {
        if (this.life <= 0) return;
        const op = this.life * 0.45;
        const g = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius);
        g.addColorStop(0, `hsla(${this.hue}, 80%, 65%, ${op})`);
        g.addColorStop(0.5, `hsla(${this.hue + 30}, 70%, 55%, ${op * 0.4})`);
        g.addColorStop(1, `hsla(${this.hue + 60}, 60%, 45%, 0)`);
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
    }
}

// ─── Star Label (for Stars Scene) ─────────────────────
const STAR_MEMORIES = [
    { label: 'Tu sonrisa',         nx: 0.18, ny: 0.22 },
    { label: 'Tus ojitos lindos',  nx: 0.78, ny: 0.18 },
    { label: 'Tu risa',            nx: 0.12, ny: 0.62 },
    { label: 'Tu voz',             nx: 0.82, ny: 0.58 },
    { label: 'Tus cachetes',       nx: 0.38, ny: 0.14 },
    { label: 'Tu corazón',         nx: 0.50, ny: 0.48 },
    { label: 'Tu locura',          nx: 0.68, ny: 0.78 },
    { label: 'Tu ternura',         nx: 0.30, ny: 0.80 },
    { label: 'Tu alma',            nx: 0.60, ny: 0.32 },
    { label: 'Tu abrazo',          nx: 0.88, ny: 0.38 },
];

// ─── Galaxy Words ─────────────────────────────────────
const GALAXY_WORDS = [
    'amor', 'tu risa', 'besos', 'abrazos', 'alegría', 'tus ojos',
    'felicidad', 'sueños', 'aventuras', 'ternura', 'complicidad',
    'locura', 'momentos', 'pasión', 'tus manos', 'tu voz',
    'promesas', 'siempre', 'nuestro', 'magia', 'destino',
    'corazón', 'infinito', 'refugio', 'hogar', 'suspiros',
    'miradas', 'caricias', 'risas', 'futuro', 'eternidad',
    'latidos', 'calor', 'paz', 'luz', 'vida', 'fe',
    'entrega', 'secretos', 'confianza', 'libertad', 'vuelo',
];

// ═══════════════════════════════════════════════════════
//  COSMOS APPLICATION
// ═══════════════════════════════════════════════════════
class CosmosApp {
    constructor() {
        this.canvas = document.getElementById('cosmos');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.nebulaStrokes = [];

        this.progress = 0;
        this.targetProgress = 0;
        this.mouseX = innerWidth / 2;
        this.mouseY = innerHeight / 2;
        this.mouseDown = false;
        this.frame = 0;
        this.lastScene = '';

        // Audio - uses the <audio> element for Perfect by Ed Sheeran
        this.bgMusic = document.getElementById('bg-music');
        this.soundPlaying = false;

        // DOM
        this.sceneTexts = document.querySelectorAll('.scene-text');
        this.progressFill = document.getElementById('progress-fill');
        this.navDots = document.querySelectorAll('.nav-dot');
        this.scrollHint = document.getElementById('scroll-hint');
        this.soundBtn = document.getElementById('sound-btn');

        // Constellation lines (built during stars scene)
        this.constellationProgress = 0;

        // Heart click beat
        this.heartBeatIntensity = 0;

        this.init();
    }

    init() {
        this.resize();
        for (let i = 0; i < CONFIG.PARTICLE_COUNT; i++) {
            this.particles.push(new Particle(i, CONFIG.PARTICLE_COUNT));
        }
        this.bindEvents();
        this.animate();
    }

    resize() {
        this.W = this.canvas.width = innerWidth;
        this.H = this.canvas.height = innerHeight;
        this.cx = this.W / 2;
        this.cy = this.H / 2;
    }

    // ─── Events ───────────────────────────────────────
    bindEvents() {
        window.addEventListener('resize', () => this.resize());

        // Wheel scroll
        window.addEventListener('wheel', (e) => {
            e.preventDefault();
            this.targetProgress += e.deltaY * CONFIG.SCROLL_SENSITIVITY;
            this.targetProgress = clamp(this.targetProgress, 0, 1);
        }, { passive: false });

        // Touch
        let ty = 0;
        window.addEventListener('touchstart', (e) => {
            ty = e.touches[0].clientY;
            this.mouseX = e.touches[0].clientX;
            this.mouseY = e.touches[0].clientY;
            this.mouseDown = true;
        }, { passive: true });
        window.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const d = ty - e.touches[0].clientY;
            this.targetProgress += d * CONFIG.TOUCH_SENSITIVITY;
            this.targetProgress = clamp(this.targetProgress, 0, 1);
            ty = e.touches[0].clientY;
            this.mouseX = e.touches[0].clientX;
            this.mouseY = e.touches[0].clientY;
        }, { passive: false });
        window.addEventListener('touchend', () => { this.mouseDown = false; });

        // Mouse
        window.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        });
        window.addEventListener('mousedown', () => { this.mouseDown = true; });
        window.addEventListener('mouseup', () => { this.mouseDown = false; });

        // Nav dots
        this.navDots.forEach(dot => {
            dot.addEventListener('click', () => {
                this.targetProgress = parseFloat(dot.dataset.target);
            });
        });

        // Sound
        this.soundBtn.addEventListener('click', () => this.toggleSound());

        // Heart click - beat the heart on click during infinite scene
        this.canvas.addEventListener('click', () => {
            const sc = this.getScene();
            if (sc.name === 'infinite') {
                this.heartBeatIntensity = 1.0;
                // Trigger CSS pulse on text too
                document.body.classList.add('heart-pulse');
                setTimeout(() => document.body.classList.remove('heart-pulse'), 600);
            }
        });
    }

    // ─── Scene Helpers ────────────────────────────────
    getScene() {
        for (let i = SCENE_DEFS.length - 1; i >= 0; i--) {
            if (this.progress >= SCENE_DEFS[i].start) {
                return { ...SCENE_DEFS[i], idx: i };
            }
        }
        return { ...SCENE_DEFS[0], idx: 0 };
    }

    sceneProg(sc) {
        return clamp((this.progress - sc.start) / (sc.end - sc.start), 0, 1);
    }

    // ─── Update Targets per Scene ─────────────────────
    updateTargets() {
        const sc = this.getScene();
        const sp = this.sceneProg(sc);

        switch (sc.name) {
            case 'void':      this.targetVoid(sp); break;
            case 'origin':    this.targetOrigin(sp); break;
            case 'collision': this.targetCollision(sp); break;
            case 'nebula':    this.targetNebula(sp); break;
            case 'stars':     this.targetStars(sp); break;
            case 'galaxy':    this.targetGalaxy(sp); break;
            case 'infinite':  this.targetInfinite(sp); break;
        }
    }

    targetVoid(sp) {
        const opacity = Math.min(sp * 2, 0.35);
        this.particles.forEach(p => {
            p.setTarget(
                p.s1 * this.W, p.s2 * this.H,
                0.3 + p.s3 * 1.2,
                opacity * (0.1 + p.s4 * 0.5),
                160 + p.s5 * 80, 150 + p.s5 * 80, 200 + p.s6 * 55
            );
        });
    }

    targetOrigin(sp) {
        const half = Math.floor(this.particles.length / 2);
        const separation = 160 - sp * 100; // Get closer as progress increases
        this.particles.forEach((p, i) => {
            const group = i < half ? -1 : 1;
            const r = 30 + p.s3 * 70;
            const a = p.angle;
            const cX = this.cx + group * separation;
            const cY = this.cy;
            p.setTarget(
                cX + Math.cos(a) * r, cY + Math.sin(a) * r * 0.7,
                1 + p.s3 * 2.5,
                0.35 + p.s4 * 0.45,
                group === -1 ? 255 : 180,
                group === -1 ? 140 + p.s5 * 60 : 170 + p.s5 * 50,
                group === -1 ? 200 + p.s6 * 55 : 255
            );
        });
    }

    targetCollision(sp) {
        const explodePower = Math.pow(sp, 0.6);
        this.particles.forEach((p, i) => {
            const a = (i / this.particles.length) * Math.PI * 2 + p.s1 * 1.5;
            const dist = explodePower * (80 + p.s2 * Math.max(this.W, this.H) * 0.45);
            const hue = (p.s5 * 360) | 0;
            // Convert hue to RGB (simplified)
            const h = hue / 60;
            const c = 200;
            const x = c * (1 - Math.abs(h % 2 - 1));
            let rr, gg, bb;
            if (h < 1)      { rr = c; gg = x; bb = 0; }
            else if (h < 2) { rr = x; gg = c; bb = 0; }
            else if (h < 3) { rr = 0; gg = c; bb = x; }
            else if (h < 4) { rr = 0; gg = x; bb = c; }
            else if (h < 5) { rr = x; gg = 0; bb = c; }
            else            { rr = c; gg = 0; bb = x; }
            p.setTarget(
                this.cx + Math.cos(a) * dist,
                this.cy + Math.sin(a) * dist,
                1 + explodePower * p.s3 * 4,
                0.3 + p.s4 * 0.5,
                120 + rr * 0.5, 80 + gg * 0.6, 140 + bb * 0.4
            );
        });
    }

    targetNebula(sp) {
        // Gentle floating particles
        this.particles.forEach(p => {
            const driftX = Math.sin(this.frame * 0.001 + p.s1 * 10) * 50;
            const driftY = Math.cos(this.frame * 0.001 + p.s2 * 10) * 30;
            p.setTarget(
                p.s1 * this.W + driftX,
                p.s2 * this.H + driftY,
                0.5 + p.s3 * 1.5,
                0.08 + p.s4 * 0.15,
                180, 160, 220
            );
        });
        // Add nebula strokes on mouse move
        if (this.mouseDown || true) { // Always paint on move in nebula scene
            const scene = this.getScene();
            if (scene.name === 'nebula') {
                this.addNebulaStroke();
            }
        }
    }

    targetStars(sp) {
        const starCount = STAR_MEMORIES.length;
        const bgCount = this.particles.length - starCount;
        this.particles.forEach((p, i) => {
            if (i < starCount) {
                // Named star
                const mem = STAR_MEMORIES[i];
                const appear = clamp(sp * starCount - i, 0, 1);
                p.setTarget(
                    mem.nx * this.W, mem.ny * this.H,
                    3 + appear * 4,
                    appear * 0.9,
                    255, 220 + p.s5 * 35, 150 + p.s6 * 50
                );
            } else {
                // Background dim stars
                p.setTarget(
                    p.s1 * this.W, p.s2 * this.H,
                    0.3 + p.s3,
                    0.05 + p.s4 * 0.08,
                    180, 180, 220
                );
            }
        });
        this.constellationProgress = sp;
    }

    targetGalaxy(sp) {
        const arms = 3;
        const rotOff = this.frame * 0.0008;
        this.particles.forEach((p, i) => {
            const arm = i % arms;
            const armAngle = (arm / arms) * Math.PI * 2;
            const dist = i / this.particles.length;
            const spiralAngle = dist * 8 + armAngle + rotOff;
            const radius = dist * Math.min(this.W, this.H) * 0.38;
            const spread = p.s3 * 25 * dist;
            p.setTarget(
                this.cx + Math.cos(spiralAngle) * radius + (p.s1 - 0.5) * spread,
                this.cy + Math.sin(spiralAngle) * radius * 0.55 + (p.s2 - 0.5) * spread,
                0.5 + (1 - dist) * 3,
                0.15 + p.s4 * 0.55,
                arm === 0 ? 230 : arm === 1 ? 190 : 160,
                arm === 0 ? 120 : arm === 1 ? 170 : 200,
                arm === 0 ? 200 : arm === 1 ? 255 : 240
            );
        });
    }

    targetInfinite(sp) {
        const scale = Math.min(this.W, this.H) * 0.018;
        // Continuous subtle beat + click intensity
        this.heartBeatIntensity *= 0.96; // Decay click intensity
        const clickBeat = this.heartBeatIntensity * 0.3;
        const baseBeat = 1 + Math.sin(this.frame * 0.06) * 0.06;
        const beat = baseBeat + clickBeat;
        this.particles.forEach((p, i) => {
            const t = (i / this.particles.length) * Math.PI * 2;
            const hx = 16 * Math.pow(Math.sin(t), 3);
            const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
            const jitter = p.s3 * 8;
            p.setTarget(
                this.cx + hx * scale * beat + (p.s1 - 0.5) * jitter,
                this.cy * 0.82 + hy * scale * beat + (p.s2 - 0.5) * jitter - 20,
                1.2 + p.s3 * 2.5,
                0.4 + p.s4 * 0.5,
                255, 80 + p.s5 * 100, 120 + p.s6 * 80
            );
        });
    }

    // ─── Nebula Interaction ───────────────────────────
    lastNebulaX = 0;
    lastNebulaY = 0;
    nebulaHue = 270;

    addNebulaStroke() {
        const dx = this.mouseX - this.lastNebulaX;
        const dy = this.mouseY - this.lastNebulaY;
        if (Math.abs(dx) + Math.abs(dy) < 5) return;
        this.lastNebulaX = this.mouseX;
        this.lastNebulaY = this.mouseY;
        this.nebulaHue = (this.nebulaHue + 2) % 360;
        this.nebulaStrokes.push(new NebulaStroke(this.mouseX, this.mouseY, this.nebulaHue));
        if (this.nebulaStrokes.length > 300) this.nebulaStrokes.shift();
    }

    // ─── Draw Extras ──────────────────────────────────
    drawBackground() {
        const sc = this.getScene();
        let cr, cg, cb;
        switch (sc.name) {
            case 'void':      cr = 3; cg = 0; cb = 20; break;
            case 'origin':    cr = 6; cg = 0; cb = 30; break;
            case 'collision': cr = 12; cg = 2; cb = 25; break;
            case 'nebula':    cr = 5; cg = 0; cb = 20; break;
            case 'stars':     cr = 3; cg = 0; cb = 15; break;
            case 'galaxy':    cr = 4; cg = 0; cb = 18; break;
            case 'infinite':  cr = 8; cg = 0; cb = 12; break;
            default:          cr = 3; cg = 0; cb = 20;
        }
        const grad = this.ctx.createRadialGradient(
            this.cx, this.cy, 0, this.cx, this.cy, Math.max(this.W, this.H) * 0.7
        );
        grad.addColorStop(0, `rgb(${cr + 6},${cg + 2},${cb + 12})`);
        grad.addColorStop(1, `rgb(${cr},${cg},${cb})`);
        this.ctx.fillStyle = grad;
        this.ctx.fillRect(0, 0, this.W, this.H);
    }

    drawNebula() {
        const sc = this.getScene();
        const isNeb = sc.name === 'nebula';
        this.nebulaStrokes.forEach(s => {
            s.update();
            s.draw(this.ctx);
        });
        this.nebulaStrokes = this.nebulaStrokes.filter(s => s.life > 0);
    }

    drawConstellations() {
        const sc = this.getScene();
        if (sc.name !== 'stars') return;
        const sp = this.constellationProgress;
        const ctx = this.ctx;

        // Draw lines between stars
        const lines = [
            [0, 4], [4, 8], [8, 5], [5, 3], [3, 1],
            [1, 9], [5, 6], [5, 2], [2, 7], [7, 6],
        ];
        ctx.strokeStyle = `rgba(255, 220, 150, ${sp * 0.25})`;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 6]);
        lines.forEach(([a, b], i) => {
            const lineProgress = clamp(sp * lines.length - i, 0, 1);
            if (lineProgress <= 0) return;
            const ma = STAR_MEMORIES[a], mb = STAR_MEMORIES[b];
            const ax = ma.nx * this.W, ay = ma.ny * this.H;
            const bx = mb.nx * this.W, by = mb.ny * this.H;
            ctx.globalAlpha = lineProgress * sp * 0.3;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(ax + (bx - ax) * lineProgress, ay + (by - ay) * lineProgress);
            ctx.stroke();
        });
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;

        // Draw star labels
        ctx.font = `300 ${clamp(this.W * 0.014, 11, 16)}px 'Outfit', sans-serif`;
        ctx.textAlign = 'center';
        STAR_MEMORIES.forEach((mem, i) => {
            const appear = clamp(sp * STAR_MEMORIES.length - i, 0, 1);
            if (appear <= 0) return;
            const x = mem.nx * this.W;
            const y = mem.ny * this.H;
            ctx.fillStyle = `rgba(255, 220, 170, ${appear * 0.8})`;
            ctx.fillText(mem.label, x, y + 22);
        });
    }

    drawGalaxyWords() {
        const sc = this.getScene();
        if (sc.name !== 'galaxy') return;
        const sp = this.sceneProg(sc);
        const ctx = this.ctx;
        const rotOff = this.frame * 0.0008;

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        GALAXY_WORDS.forEach((word, i) => {
            const dist = (i + 1) / (GALAXY_WORDS.length + 1);
            const spiralAngle = dist * 10 + rotOff;
            const radius = dist * Math.min(this.W, this.H) * 0.32 + 40;
            const x = this.cx + Math.cos(spiralAngle) * radius;
            const y = this.cy + Math.sin(spiralAngle) * radius * 0.55;
            const fontSize = clamp((1 - dist) * 18 + 8, 8, 20);
            const opacity = sp * (0.3 + (1 - dist) * 0.5);

            ctx.font = `300 ${fontSize}px 'Cormorant Garamond', serif`;
            ctx.fillStyle = `rgba(230, 200, 255, ${opacity})`;
            ctx.fillText(word, x, y);
        });
    }

    drawOriginTrails() {
        const sc = this.getScene();
        if (sc.name !== 'origin') return;
        const ctx = this.ctx;
        const sp = this.sceneProg(sc);
        const half = Math.floor(this.particles.length / 2);

        // Draw glow at center of each group
        const sep = 160 - sp * 100;
        [[-1, 'rgba(200,140,255,'], [1, 'rgba(140,180,255,']].forEach(([g, col]) => {
            const cx = this.cx + g * sep;
            const grad = ctx.createRadialGradient(cx, this.cy, 0, cx, this.cy, 100);
            grad.addColorStop(0, col + '0.12)');
            grad.addColorStop(1, col + '0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(cx, this.cy, 100, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    drawCollisionFlash() {
        const sc = this.getScene();
        if (sc.name !== 'collision') return;
        const sp = this.sceneProg(sc);
        if (sp > 0.3) return;
        const flash = Math.max(0, 1 - sp * 5);
        const ctx = this.ctx;
        const grad = ctx.createRadialGradient(this.cx, this.cy, 0, this.cx, this.cy, 300);
        grad.addColorStop(0, `rgba(255,240,220,${flash * 0.6})`);
        grad.addColorStop(1, `rgba(200,140,255,0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(this.cx, this.cy, 300, 0, Math.PI * 2);
        ctx.fill();
    }

    drawHeartGlow() {
        const sc = this.getScene();
        if (sc.name !== 'infinite') return;
        const ctx = this.ctx;
        const beat = 1 + Math.sin(this.frame * 0.06) * 0.1;
        const r = 180 * beat;
        const heartCy = this.cy * 0.82 - 20;
        const grad = ctx.createRadialGradient(this.cx, heartCy, 0, this.cx, heartCy, r);
        grad.addColorStop(0, 'rgba(255, 80, 130, 0.12)');
        grad.addColorStop(0.5, 'rgba(200, 60, 120, 0.04)');
        grad.addColorStop(1, 'rgba(150, 40, 100, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(this.cx, this.cy - 20, r, 0, Math.PI * 2);
        ctx.fill();
    }

    // ─── Update UI ────────────────────────────────────
    updateUI() {
        // Progress fill
        this.progressFill.style.height = (this.progress * 100) + '%';

        // Nav dots
        const sc = this.getScene();
        this.navDots.forEach((dot, i) => {
            dot.classList.toggle('active', i === sc.idx);
        });

        // Scroll hint
        this.scrollHint.classList.toggle('hidden', this.progress > 0.03);

        // Text overlays
        this.sceneTexts.forEach(el => {
            const start = parseFloat(el.dataset.start);
            const end = parseFloat(el.dataset.end);
            const range = end - start;
            const fadeInEnd = start + range * 0.25;
            const fadeOutStart = end - range * 0.25;
            let opacity = 0;
            if (this.progress >= start && this.progress <= end) {
                if (this.progress < fadeInEnd) {
                    opacity = (this.progress - start) / (fadeInEnd - start);
                } else if (this.progress > fadeOutStart) {
                    opacity = 1 - (this.progress - fadeOutStart) / (end - fadeOutStart);
                } else {
                    opacity = 1;
                }
            }
            el.style.opacity = opacity;
            el.style.transform = `translateY(${(1 - Math.min(opacity * 2, 1)) * 25}px)`;
        });

        // Heartbeat text
        const hbt = document.querySelector('.heartbeat-text');
        if (hbt) hbt.classList.toggle('active', sc.name === 'infinite');
    }

    // ─── Sound ────────────────────────────────────────
    toggleSound() {
        if (this.soundPlaying) {
            this.bgMusic.pause();
            this.soundBtn.classList.remove('playing');
            this.soundBtn.querySelector('.sound-off').classList.remove('hidden-svg');
            this.soundBtn.querySelector('.sound-on').classList.add('hidden-svg');
        } else {
            this.bgMusic.volume = 0.5;
            this.bgMusic.play().catch(() => {
                // Autoplay blocked - user needs to interact first, we already have the click
                console.log('Audio play blocked by browser. Click again.');
            });
            this.soundBtn.classList.add('playing');
            this.soundBtn.querySelector('.sound-off').classList.add('hidden-svg');
            this.soundBtn.querySelector('.sound-on').classList.remove('hidden-svg');
        }
        this.soundPlaying = !this.soundPlaying;
    }

    // ─── Main Loop ────────────────────────────────────
    animate() {
        this.frame++;

        // Smooth progress
        this.progress = lerp(this.progress, this.targetProgress, 0.05);

        // Parallax offset from mouse
        const px = (this.mouseX - this.cx) * 0.012;
        const py = (this.mouseY - this.cy) * 0.012;

        // Update targets
        this.updateTargets();

        // Update particles
        this.particles.forEach(p => p.update(CONFIG.LERP_SPEED));

        // ── Draw ──
        this.drawBackground();
        this.drawOriginTrails();
        this.drawCollisionFlash();
        this.drawHeartGlow();

        // Nebula
        this.drawNebula();

        // Particles
        this.particles.forEach(p => p.draw(this.ctx, px, py));

        // Overlays
        this.drawConstellations();
        this.drawGalaxyWords();

        // UI
        this.updateUI();

        requestAnimationFrame(() => this.animate());
    }
}

// ─── Initialize ───────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    new CosmosApp();
});
