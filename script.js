// ═══════════════════════════════════════════════════════════════════════════
// ENDLESS SCENES - Charcoal Sketch Art Experiences
// ═══════════════════════════════════════════════════════════════════════════

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// ─────────────────────────────────────────────────────────────────────────────
// Configuration
// ─────────────────────────────────────────────────────────────────────────────
const CONFIG = {
    dayNightCycleDuration: 60,
    baseSpeed: 2,
    maxSpeed: 6,
    minSpeed: 0.5,
    steeringSensitivity: 0.08,
    maxSteerAngle: 0.3,
};

// ─────────────────────────────────────────────────────────────────────────────
// Shared State
// ─────────────────────────────────────────────────────────────────────────────
let state = {
    width: 0,
    height: 0,
    time: 0,
    dayPhase: 0,
    speed: CONFIG.baseSpeed,
    targetSpeed: CONFIG.baseSpeed,
    steerAngle: 0,
    targetSteerAngle: 0,
    offset: 0,
    started: false,
    currentScene: 'bridge',
};

const input = {
    up: false,
    down: false,
    left: false,
    right: false,
    touchStartX: null,
    touchStartY: null,
};

// ─────────────────────────────────────────────────────────────────────────────
// Color Palettes for Day/Night
// ─────────────────────────────────────────────────────────────────────────────
const PALETTES = {
    night: {
        sky: ['#0a0a12', '#151525', '#1a1a2e'],
        horizon: '#1f1f35',
        mountains: ['#12121f', '#1a1a2d', '#222238'],
        ground: '#1a1a1a',
        groundAccent: '#2a2a2a',
        water: ['#0a1520', '#1a2a3a'],
        waterHighlight: 'rgba(255, 255, 255, 0.05)',
        figure: '#1a1a1a',
        figureHighlight: '#2a2a2a',
        stars: '#ffffff',
    },
    dawn: {
        sky: ['#1a1525', '#352a40', '#5a4055'],
        horizon: '#8b5a5a',
        mountains: ['#2a2030', '#3a3040', '#4a4050'],
        ground: '#2a2025',
        groundAccent: '#3a3035',
        water: ['#2a3540', '#3a4550'],
        waterHighlight: 'rgba(255, 200, 150, 0.1)',
        figure: '#2a2025',
        figureHighlight: '#3a3035',
        stars: '#ffffff',
    },
    day: {
        sky: ['#87a5b8', '#a8c4d4', '#c5dae5'],
        horizon: '#d4c5a8',
        mountains: ['#5a5a5a', '#6b6b6b', '#7a7a7a'],
        ground: '#5a5045',
        groundAccent: '#6a6055',
        water: ['#3a6a8a', '#4a7a9a'],
        waterHighlight: 'rgba(255, 255, 255, 0.2)',
        figure: '#3a3a3a',
        figureHighlight: '#4a4a4a',
        stars: 'transparent',
    },
    dusk: {
        sky: ['#2a2035', '#4a3050', '#6a4055'],
        horizon: '#9a6050',
        mountains: ['#2a2535', '#3a3545', '#4a4555'],
        ground: '#2a2530',
        groundAccent: '#3a3540',
        water: ['#1a3040', '#2a4050'],
        waterHighlight: 'rgba(255, 150, 100, 0.1)',
        figure: '#2a2530',
        figureHighlight: '#3a3540',
        stars: '#ffffff',
    },
};

// ─────────────────────────────────────────────────────────────────────────────
// Utility Functions
// ─────────────────────────────────────────────────────────────────────────────
function lerp(a, b, t) {
    return a + (b - a) * t;
}

function lerpColor(color1, color2, t) {
    if (color1 === 'transparent' || color2 === 'transparent') {
        return t < 0.5 ? color1 : color2;
    }
    const r1 = parseInt(color1.slice(1, 3), 16);
    const g1 = parseInt(color1.slice(3, 5), 16);
    const b1 = parseInt(color1.slice(5, 7), 16);
    const r2 = parseInt(color2.slice(1, 3), 16);
    const g2 = parseInt(color2.slice(3, 5), 16);
    const b2 = parseInt(color2.slice(5, 7), 16);
    
    const r = Math.round(lerp(r1, r2, t));
    const g = Math.round(lerp(g1, g2, t));
    const b = Math.round(lerp(b1, b2, t));
    
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function getBlendedPalette(phase) {
    let palette1, palette2, t;
    
    if (phase < 0.15) {
        palette1 = PALETTES.night;
        palette2 = PALETTES.dawn;
        t = phase / 0.15;
    } else if (phase < 0.35) {
        palette1 = PALETTES.dawn;
        palette2 = PALETTES.day;
        t = (phase - 0.15) / 0.2;
    } else if (phase < 0.65) {
        palette1 = PALETTES.day;
        palette2 = PALETTES.day;
        t = 0;
    } else if (phase < 0.85) {
        palette1 = PALETTES.day;
        palette2 = PALETTES.dusk;
        t = (phase - 0.65) / 0.2;
    } else {
        palette1 = PALETTES.dusk;
        palette2 = PALETTES.night;
        t = (phase - 0.85) / 0.15;
    }
    
    const blended = {};
    for (const key in palette1) {
        if (Array.isArray(palette1[key])) {
            blended[key] = palette1[key].map((c, i) => {
                if (c.startsWith('rgba') || palette2[key][i].startsWith('rgba')) {
                    return t < 0.5 ? c : palette2[key][i];
                }
                return lerpColor(c, palette2[key][i], t);
            });
        } else if (typeof palette1[key] === 'string' && palette1[key].startsWith('#')) {
            blended[key] = lerpColor(palette1[key], palette2[key], t);
        } else {
            blended[key] = t < 0.5 ? palette1[key] : palette2[key];
        }
    }
    return blended;
}

function random(min, max) {
    return Math.random() * (max - min) + min;
}

function noise(x, seed = 0) {
    const n = Math.sin(x * 12.9898 + seed * 78.233) * 43758.5453;
    return n - Math.floor(n);
}

// ─────────────────────────────────────────────────────────────────────────────
// Charcoal Drawing Helpers
// ─────────────────────────────────────────────────────────────────────────────
function charcoalLine(x1, y1, x2, y2, color, width = 2) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    
    const dist = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    const segments = Math.max(1, Math.floor(dist / 20));
    
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    
    for (let i = 1; i <= segments; i++) {
        const t = i / segments;
        const x = lerp(x1, x2, t) + (Math.random() - 0.5) * width * 0.5;
        const y = lerp(y1, y2, t) + (Math.random() - 0.5) * width * 0.5;
        ctx.lineTo(x, y);
    }
    
    ctx.stroke();
    ctx.restore();
}

function charcoalShape(points, fillColor, strokeColor = null, strokeWidth = 2) {
    if (points.length < 2) return;
    
    ctx.save();
    ctx.beginPath();
    
    const variedPoints = points.map(p => ({
        x: p.x + (Math.random() - 0.5) * 2,
        y: p.y + (Math.random() - 0.5) * 2,
    }));
    
    ctx.moveTo(variedPoints[0].x, variedPoints[0].y);
    
    for (let i = 1; i < variedPoints.length; i++) {
        ctx.lineTo(variedPoints[i].x, variedPoints[i].y);
    }
    
    ctx.closePath();
    
    if (fillColor) {
        ctx.fillStyle = fillColor;
        ctx.fill();
    }
    
    if (strokeColor) {
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = strokeWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
    }
    
    ctx.restore();
}

function addCharcoalTexture(x, y, width, height, intensity = 0.1) {
    ctx.save();
    ctx.globalAlpha = intensity;
    
    const density = Math.floor((width * height) / 200);
    for (let i = 0; i < density; i++) {
        const px = x + Math.random() * width;
        const py = y + Math.random() * height;
        const size = Math.random() * 2 + 0.5;
        
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(0,0,0,0.3)' : 'rgba(255,255,255,0.1)';
        ctx.beginPath();
        ctx.arc(px, py, size, 0, Math.PI * 2);
        ctx.fill();
    }
    
    ctx.restore();
}

// ─────────────────────────────────────────────────────────────────────────────
// Shared Drawing Functions
// ─────────────────────────────────────────────────────────────────────────────
function drawSky(palette) {
    const gradient = ctx.createLinearGradient(0, 0, 0, state.height * 0.6);
    palette.sky.forEach((color, i) => {
        gradient.addColorStop(i / (palette.sky.length - 1), color);
    });
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, state.width, state.height);
}

function drawStars(palette) {
    if (state.dayPhase > 0.2 && state.dayPhase < 0.8) return;
    
    const starOpacity = state.dayPhase < 0.2 
        ? 1 - state.dayPhase / 0.2 
        : (state.dayPhase - 0.8) / 0.2;
    
    ctx.save();
    ctx.fillStyle = palette.stars;
    
    for (let i = 0; i < 80; i++) {
        const x = (noise(i, 1) * state.width);
        const y = (noise(i, 2) * state.height * 0.4);
        const size = noise(i, 3) * 2 + 0.5;
        const twinkle = Math.sin(state.time * 2 + i) * 0.3 + 0.7;
        
        ctx.globalAlpha = starOpacity * twinkle * 0.8;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
    }
    
    ctx.restore();
}

function drawMoon(palette) {
    if (state.dayPhase > 0.25 && state.dayPhase < 0.75) return;
    
    const moonOpacity = state.dayPhase < 0.25 
        ? 1 - state.dayPhase / 0.25 
        : (state.dayPhase - 0.75) / 0.25;
    
    const moonX = state.width * 0.8;
    const moonY = state.height * 0.15;
    const moonRadius = 40;
    
    ctx.save();
    ctx.globalAlpha = moonOpacity * 0.9;
    
    const glow = ctx.createRadialGradient(moonX, moonY, 0, moonX, moonY, moonRadius * 3);
    glow.addColorStop(0, 'rgba(255, 250, 240, 0.3)');
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonRadius * 3, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#f5f0e0';
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonRadius, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.globalAlpha = moonOpacity * 0.3;
    for (let i = 0; i < 20; i++) {
        const angle = noise(i, 10) * Math.PI * 2;
        const dist = noise(i, 11) * moonRadius * 0.7;
        const x = moonX + Math.cos(angle) * dist;
        const y = moonY + Math.sin(angle) * dist;
        const size = noise(i, 12) * 8 + 2;
        
        ctx.fillStyle = 'rgba(100, 95, 85, 0.4)';
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
    }
    
    ctx.restore();
}

function drawSun(palette) {
    if (state.dayPhase < 0.2 || state.dayPhase > 0.8) return;
    
    let sunOpacity;
    if (state.dayPhase < 0.35) {
        sunOpacity = (state.dayPhase - 0.2) / 0.15;
    } else if (state.dayPhase > 0.65) {
        sunOpacity = (0.8 - state.dayPhase) / 0.15;
    } else {
        sunOpacity = 1;
    }
    
    const sunProgress = (state.dayPhase - 0.2) / 0.6;
    const sunX = lerp(state.width * 0.1, state.width * 0.9, sunProgress);
    const sunY = state.height * 0.15 + Math.sin(sunProgress * Math.PI) * -state.height * 0.1;
    const sunRadius = 50;
    
    ctx.save();
    ctx.globalAlpha = sunOpacity * 0.9;
    
    const glow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, sunRadius * 4);
    glow.addColorStop(0, 'rgba(255, 220, 150, 0.4)');
    glow.addColorStop(0.5, 'rgba(255, 200, 100, 0.1)');
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunRadius * 4, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#fff5d0';
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
}

function drawClouds(palette, numClouds = 5) {
    if (!state.clouds) {
        state.clouds = [];
        for (let i = 0; i < numClouds; i++) {
            state.clouds.push({
                x: random(0, state.width),
                y: random(state.height * 0.05, state.height * 0.25),
                width: random(80, 200),
                height: random(30, 60),
                speed: random(0.1, 0.3),
            });
        }
    }
    
    ctx.save();
    
    state.clouds.forEach(cloud => {
        cloud.x += cloud.speed * state.speed * 0.1;
        if (cloud.x > state.width + cloud.width) {
            cloud.x = -cloud.width;
        }
        
        let cloudOpacity = 0.4;
        if (state.dayPhase > 0.3 && state.dayPhase < 0.7) {
            cloudOpacity = 0.6;
        }
        
        ctx.globalAlpha = cloudOpacity;
        
        const numPuffs = 5;
        ctx.fillStyle = state.dayPhase > 0.3 && state.dayPhase < 0.7 ? '#d8d4cf' : '#3a3a4a';
        
        for (let i = 0; i < numPuffs; i++) {
            const puffX = cloud.x + (i / numPuffs) * cloud.width;
            const puffY = cloud.y + Math.sin(i * 1.5) * cloud.height * 0.3;
            const puffRadius = cloud.height * (0.4 + Math.sin(i * 2) * 0.2);
            
            ctx.beginPath();
            ctx.arc(puffX, puffY, puffRadius, 0, Math.PI * 2);
            ctx.fill();
        }
    });
    
    ctx.restore();
}

// ═══════════════════════════════════════════════════════════════════════════
// SCENE: BRIDGE
// ═══════════════════════════════════════════════════════════════════════════
const BridgeScene = {
    name: 'bridge',
    mountains: [],
    bridgePillars: [],
    
    init() {
        this.generateMountains();
        this.initBridgePillars();
        state.clouds = null;
    },
    
    generateMountains() {
        this.mountains = [];
        for (let layer = 0; layer < 3; layer++) {
            const peaks = [];
            const numPeaks = 8 + layer * 3;
            
            for (let i = 0; i < numPeaks; i++) {
                peaks.push({
                    x: (i / numPeaks) * state.width * 1.5 - state.width * 0.25,
                    height: random(0.1, 0.25) * state.height * (1 - layer * 0.2),
                    width: random(0.1, 0.2) * state.width,
                });
            }
            
            this.mountains.push({ layer, peaks });
        }
    },
    
    initBridgePillars() {
        this.bridgePillars = [];
        const spacing = 300;
        const numPillars = Math.ceil(state.width / spacing) + 2;
        
        for (let i = 0; i < numPillars; i++) {
            this.bridgePillars.push({ x: i * spacing });
        }
    },
    
    drawMountains(palette) {
        const horizonY = state.height * 0.55;
        
        this.mountains.forEach((mountainLayer, layerIndex) => {
            const parallax = 1 - layerIndex * 0.3;
            const offset = (state.offset * parallax * 0.1) % state.width;
            
            ctx.save();
            ctx.fillStyle = palette.mountains[layerIndex];
            ctx.beginPath();
            ctx.moveTo(-50, horizonY);
            
            mountainLayer.peaks.forEach((peak) => {
                const x = ((peak.x - offset) % (state.width * 1.5)) - state.width * 0.25;
                const peakX = x + peak.width / 2;
                const peakY = horizonY - peak.height;
                
                ctx.lineTo(x + (Math.random() - 0.5) * 5, horizonY);
                ctx.lineTo(peakX + (Math.random() - 0.5) * 10, peakY + (Math.random() - 0.5) * 5);
                ctx.lineTo(x + peak.width + (Math.random() - 0.5) * 5, horizonY);
            });
            
            ctx.lineTo(state.width + 50, horizonY);
            ctx.lineTo(state.width + 50, state.height);
            ctx.lineTo(-50, state.height);
            ctx.closePath();
            ctx.fill();
            
            ctx.globalAlpha = 0.3;
            mountainLayer.peaks.forEach((peak) => {
                const x = ((peak.x - offset) % (state.width * 1.5)) - state.width * 0.25;
                const peakX = x + peak.width / 2;
                const peakY = horizonY - peak.height;
                
                for (let j = 0; j < 3; j++) {
                    const startX = peakX + (Math.random() - 0.5) * 20;
                    const endX = x + peak.width * Math.random();
                    charcoalLine(startX, peakY + j * 10, endX, horizonY - 10, palette.mountains[layerIndex], 1);
                }
            });
            
            ctx.restore();
        });
    },
    
    drawWater(palette) {
        const waterY = state.height * 0.73;
        
        const waterGradient = ctx.createLinearGradient(0, waterY, 0, state.height);
        waterGradient.addColorStop(0, palette.water[1]);
        waterGradient.addColorStop(1, palette.water[0]);
        
        ctx.fillStyle = waterGradient;
        ctx.fillRect(0, waterY, state.width, state.height - waterY);
        
        ctx.save();
        ctx.strokeStyle = palette.waterHighlight;
        ctx.lineWidth = 1;
        
        for (let i = 0; i < 15; i++) {
            const rippleY = waterY + 20 + i * 15;
            const phase = state.time * 0.5 + i * 0.5;
            
            ctx.beginPath();
            for (let x = 0; x < state.width; x += 5) {
                const y = rippleY + Math.sin(x * 0.02 + phase) * 3;
                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
        
        ctx.restore();
    },
    
    drawBridge(palette) {
        const bridgeY = state.height * 0.65;
        const bridgeHeight = state.height * 0.08;
        const railHeight = 30;
        const pillarWidth = 20;
        const pillarHeight = state.height * 0.35;
        const cableHeight = 80;
        
        ctx.save();
        
        this.bridgePillars.forEach((pillar) => {
            const x = ((pillar.x - state.offset) % (300 * this.bridgePillars.length));
            const adjustedX = x < -50 ? x + 300 * this.bridgePillars.length : x;
            
            if (adjustedX < -100 || adjustedX > state.width + 100) return;
            
            ctx.fillStyle = palette.ground;
            charcoalShape([
                { x: adjustedX - pillarWidth / 2, y: bridgeY },
                { x: adjustedX - pillarWidth / 2 - 5, y: bridgeY - pillarHeight },
                { x: adjustedX + pillarWidth / 2 + 5, y: bridgeY - pillarHeight },
                { x: adjustedX + pillarWidth / 2, y: bridgeY },
            ], palette.ground, palette.groundAccent, 2);
            
            ctx.strokeStyle = palette.groundAccent;
            ctx.lineWidth = 2;
            
            for (let side = -1; side <= 1; side += 2) {
                ctx.beginPath();
                const startX = adjustedX;
                const endX = adjustedX + 300 * side;
                
                for (let t = 0; t <= 1; t += 0.1) {
                    const cx = lerp(startX, endX, t);
                    const sag = Math.sin(t * Math.PI) * cableHeight;
                    const cy = bridgeY - pillarHeight + sag + 10;
                    
                    if (t === 0) ctx.moveTo(cx, cy);
                    else ctx.lineTo(cx, cy);
                }
                ctx.stroke();
            }
            
            for (let j = 1; j < 6; j++) {
                const suspenderX = adjustedX + j * 50;
                const sag = Math.sin((j / 6) * Math.PI) * cableHeight;
                charcoalLine(
                    suspenderX, 
                    bridgeY - pillarHeight + sag + 10, 
                    suspenderX, 
                    bridgeY - railHeight, 
                    palette.groundAccent, 
                    1
                );
            }
        });
        
        ctx.restore();
        
        ctx.fillStyle = palette.ground;
        ctx.fillRect(0, bridgeY, state.width, bridgeHeight);
        
        ctx.fillStyle = palette.figure;
        ctx.fillRect(0, bridgeY + 5, state.width, bridgeHeight - 10);
        
        ctx.save();
        ctx.strokeStyle = palette.groundAccent;
        ctx.lineWidth = 3;
        ctx.setLineDash([40, 30]);
        ctx.lineDashOffset = -state.offset;
        
        ctx.beginPath();
        ctx.moveTo(0, bridgeY + bridgeHeight / 2);
        ctx.lineTo(state.width, bridgeY + bridgeHeight / 2);
        ctx.stroke();
        
        ctx.restore();
        
        ctx.fillStyle = palette.groundAccent;
        ctx.fillRect(0, bridgeY - railHeight, state.width, 4);
        ctx.fillRect(0, bridgeY + bridgeHeight - 4, state.width, 4);
        
        const postSpacing = 30;
        const numPosts = Math.ceil(state.width / postSpacing);
        
        for (let i = 0; i < numPosts; i++) {
            const postX = ((i * postSpacing) - (state.offset % postSpacing));
            charcoalLine(postX, bridgeY - railHeight, postX, bridgeY, palette.groundAccent, 2);
        }
    },
    
    drawCar(palette) {
        const carWidth = 80;
        const carHeight = 35;
        const wheelRadius = 10;
        
        const carX = state.width * 0.35;
        const bridgeY = state.height * 0.65;
        const baseCarY = bridgeY - carHeight / 2 - wheelRadius + 5;
        
        const tiltAngle = state.steerAngle * 0.2;
        
        ctx.save();
        ctx.translate(carX + carWidth / 2, baseCarY + carHeight / 2);
        ctx.rotate(tiltAngle);
        ctx.translate(-(carX + carWidth / 2), -(baseCarY + carHeight / 2));
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(carX + carWidth / 2, baseCarY + carHeight + 5, carWidth * 0.4, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        
        charcoalShape([
            { x: carX, y: baseCarY + carHeight * 0.5 },
            { x: carX + carWidth * 0.1, y: baseCarY + carHeight * 0.3 },
            { x: carX + carWidth * 0.25, y: baseCarY + carHeight * 0.1 },
            { x: carX + carWidth * 0.7, y: baseCarY + carHeight * 0.1 },
            { x: carX + carWidth * 0.85, y: baseCarY + carHeight * 0.3 },
            { x: carX + carWidth, y: baseCarY + carHeight * 0.5 },
            { x: carX + carWidth, y: baseCarY + carHeight },
            { x: carX, y: baseCarY + carHeight },
        ], palette.figure, palette.figureHighlight, 2);
        
        ctx.fillStyle = state.dayPhase > 0.3 && state.dayPhase < 0.7 ? '#8ba4b8' : '#2a2a3a';
        charcoalShape([
            { x: carX + carWidth * 0.28, y: baseCarY + carHeight * 0.15 },
            { x: carX + carWidth * 0.45, y: baseCarY + carHeight * 0.15 },
            { x: carX + carWidth * 0.45, y: baseCarY + carHeight * 0.35 },
            { x: carX + carWidth * 0.25, y: baseCarY + carHeight * 0.35 },
        ], ctx.fillStyle);
        
        charcoalShape([
            { x: carX + carWidth * 0.5, y: baseCarY + carHeight * 0.15 },
            { x: carX + carWidth * 0.68, y: baseCarY + carHeight * 0.15 },
            { x: carX + carWidth * 0.72, y: baseCarY + carHeight * 0.35 },
            { x: carX + carWidth * 0.5, y: baseCarY + carHeight * 0.35 },
        ], ctx.fillStyle);
        
        const wheelRotation = state.offset * 0.05;
        
        for (let i = 0; i < 2; i++) {
            const wheelX = carX + carWidth * (0.2 + i * 0.6);
            const wheelY = baseCarY + carHeight;
            
            ctx.fillStyle = '#1a1a1a';
            ctx.beginPath();
            ctx.arc(wheelX, wheelY, wheelRadius, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.strokeStyle = '#3a3a3a';
            ctx.lineWidth = 2;
            for (let j = 0; j < 5; j++) {
                const angle = (j / 5) * Math.PI * 2 + wheelRotation;
                ctx.beginPath();
                ctx.moveTo(wheelX, wheelY);
                ctx.lineTo(
                    wheelX + Math.cos(angle) * wheelRadius * 0.7,
                    wheelY + Math.sin(angle) * wheelRadius * 0.7
                );
                ctx.stroke();
            }
            
            ctx.fillStyle = '#2a2a2a';
            ctx.beginPath();
            ctx.arc(wheelX, wheelY, wheelRadius * 0.3, 0, Math.PI * 2);
            ctx.fill();
        }
        
        if (state.dayPhase < 0.3 || state.dayPhase > 0.7) {
            ctx.save();
            
            const beamGradient = ctx.createRadialGradient(
                carX + carWidth + 100, baseCarY + carHeight * 0.6,
                0,
                carX + carWidth + 100, baseCarY + carHeight * 0.6,
                250
            );
            beamGradient.addColorStop(0, 'rgba(255, 240, 200, 0.15)');
            beamGradient.addColorStop(1, 'transparent');
            
            ctx.fillStyle = beamGradient;
            ctx.beginPath();
            ctx.moveTo(carX + carWidth, baseCarY + carHeight * 0.4);
            ctx.lineTo(carX + carWidth + 300, baseCarY - 30);
            ctx.lineTo(carX + carWidth + 300, baseCarY + carHeight + 50);
            ctx.lineTo(carX + carWidth, baseCarY + carHeight * 0.8);
            ctx.closePath();
            ctx.fill();
            
            ctx.fillStyle = '#ffeecc';
            ctx.beginPath();
            ctx.ellipse(carX + carWidth - 2, baseCarY + carHeight * 0.5, 4, 6, 0, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.beginPath();
            ctx.ellipse(carX + carWidth - 2, baseCarY + carHeight * 0.7, 4, 6, 0, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
        }
        
        ctx.fillStyle = '#ff3030';
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.ellipse(carX + 5, baseCarY + carHeight * 0.6, 3, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    },
    
    render(palette) {
        drawSky(palette);
        drawStars(palette);
        drawMoon(palette);
        drawSun(palette);
        drawClouds(palette);
        this.drawMountains(palette);
        this.drawWater(palette);
        this.drawBridge(palette);
        this.drawCar(palette);
    }
};

// ═══════════════════════════════════════════════════════════════════════════
// SCENE: CLIFF
// ═══════════════════════════════════════════════════════════════════════════
const CliffScene = {
    name: 'cliff',
    walkCycle: 0,
    seagulls: [],
    rocks: [],
    waves: [],
    
    init() {
        state.clouds = null;
        this.generateSeagulls();
        this.generateRocks();
        this.generateWaves();
    },
    
    generateSeagulls() {
        this.seagulls = [];
        for (let i = 0; i < 4; i++) {
            this.seagulls.push({
                x: random(0, state.width),
                y: random(state.height * 0.1, state.height * 0.3),
                speed: random(0.3, 0.8),
                wingPhase: random(0, Math.PI * 2),
                size: random(15, 25),
            });
        }
    },
    
    generateRocks() {
        this.rocks = [];
        for (let i = 0; i < 8; i++) {
            this.rocks.push({
                x: random(0, state.width * 1.5),
                size: random(20, 60),
                yOffset: random(-10, 10),
            });
        }
    },
    
    generateWaves() {
        this.waves = [];
        // Waves span most of the ocean area
        for (let i = 0; i < 12; i++) {
            this.waves.push({
                yPercent: 0.45 + i * 0.04, // From 45% to 89% of screen
                speed: 0.2 + i * 0.05,
                amplitude: 6 - i * 0.4,
                phase: random(0, Math.PI * 2),
            });
        }
    },
    
    drawDistantCliffs(palette) {
        const horizonY = state.height * 0.35;
        
        // Far distant cliffs (very faded)
        ctx.save();
        ctx.globalAlpha = 0.4;
        ctx.fillStyle = palette.mountains[2];
        
        ctx.beginPath();
        ctx.moveTo(-50, horizonY + 30);
        
        for (let x = -50; x < state.width + 100; x += 80) {
            const height = noise(x * 0.005, 1) * 50 + 20;
            ctx.lineTo(x, horizonY + 30 - height);
        }
        
        ctx.lineTo(state.width + 50, horizonY + 30);
        ctx.lineTo(state.width + 50, horizonY + 60);
        ctx.lineTo(-50, horizonY + 60);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    },
    
    drawOcean(palette) {
        const oceanStartY = state.height * 0.38;
        const cliffTopY = state.height * 0.88;
        
        // Ocean base gradient - fills from horizon to cliff
        const oceanGradient = ctx.createLinearGradient(0, oceanStartY, 0, cliffTopY);
        oceanGradient.addColorStop(0, palette.water[1]);
        oceanGradient.addColorStop(0.3, palette.water[0]);
        oceanGradient.addColorStop(1, palette.water[0]);
        
        ctx.fillStyle = oceanGradient;
        ctx.fillRect(0, oceanStartY, state.width, cliffTopY - oceanStartY);
        
        // Animated waves across the ocean
        ctx.save();
        
        this.waves.forEach((wave, i) => {
            const phase = state.time * wave.speed + wave.phase;
            const waveY = state.height * wave.yPercent;
            ctx.strokeStyle = palette.waterHighlight;
            ctx.lineWidth = Math.max(1, 2 - i * 0.15);
            ctx.globalAlpha = Math.max(0.1, 0.5 - i * 0.035);
            
            ctx.beginPath();
            for (let x = 0; x < state.width; x += 4) {
                const y = waveY + Math.sin(x * 0.012 + phase) * wave.amplitude;
                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        });
        
        // Foam lines near cliff base
        ctx.strokeStyle = state.dayPhase > 0.3 && state.dayPhase < 0.7 ? '#ffffff' : '#4a5a6a';
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.5;
        
        const foamY = cliffTopY - 5;
        const foamPhase = state.time * 0.8;
        
        ctx.beginPath();
        for (let x = 0; x < state.width; x += 4) {
            const y = foamY + Math.sin(x * 0.03 + foamPhase) * 3 + Math.sin(x * 0.01 + foamPhase * 0.5) * 2;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
        
        ctx.restore();
    },
    
    drawCliff(palette) {
        const cliffTopY = state.height * 0.88;
        const cliffBaseY = state.height; // Goes to bottom of screen
        
        // Main cliff face - a smooth, flat strip at the bottom
        ctx.save();
        
        // Cliff ground - smooth flat surface
        ctx.fillStyle = palette.ground;
        ctx.beginPath();
        ctx.moveTo(0, cliffTopY);
        ctx.lineTo(state.width, cliffTopY);
        ctx.lineTo(state.width, cliffBaseY);
        ctx.lineTo(0, cliffBaseY);
        ctx.closePath();
        ctx.fill();
        
        // Subtle ground texture lines (vertical, stable)
        ctx.strokeStyle = palette.groundAccent;
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.3;
        
        for (let i = 0; i < 10; i++) {
            const x = (i / 10) * state.width + 50;
            charcoalLine(x, cliffTopY + 2, x, cliffBaseY - 2, palette.groundAccent, 1);
        }
        
        ctx.restore();
    },
    
    drawSeagulls(palette) {
        ctx.save();
        
        this.seagulls.forEach(bird => {
            // Move bird
            bird.x += bird.speed * state.speed * 0.5;
            if (bird.x > state.width + 50) {
                bird.x = -50;
                bird.y = random(state.height * 0.1, state.height * 0.3);
            }
            
            bird.wingPhase += 0.15;
            
            const wingUp = Math.sin(bird.wingPhase) * 8;
            
            ctx.strokeStyle = state.dayPhase > 0.3 && state.dayPhase < 0.7 ? '#4a4a4a' : '#2a2a2a';
            ctx.lineWidth = 2;
            ctx.lineCap = 'round';
            
            // Bird body (simple V shape for seagull)
            ctx.beginPath();
            ctx.moveTo(bird.x - bird.size, bird.y + wingUp);
            ctx.quadraticCurveTo(bird.x, bird.y + 5, bird.x + bird.size, bird.y + wingUp);
            ctx.stroke();
        });
        
        ctx.restore();
    },
    
    drawPerson(palette) {
        const personX = state.width * 0.4 + state.steerAngle * 100;
        const groundY = state.height * 0.88;
        const personHeight = 50;
        const personY = groundY - personHeight;
        
        // Slow, melancholic walking animation
        this.walkCycle += state.speed * 0.03; // Much slower pace
        const walkPhase = Math.sin(this.walkCycle);
        const bobY = Math.abs(walkPhase) * 1.5; // Subtle bob
        
        // Slight body sway
        const sway = Math.sin(this.walkCycle * 0.5) * 1;
        
        ctx.save();
        
        // Shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
        ctx.beginPath();
        ctx.ellipse(personX, groundY - 2, 12, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Legs - smaller steps
        const legSpread = walkPhase * 4; // Smaller stride
        ctx.strokeStyle = palette.figure;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        
        // Back leg
        ctx.beginPath();
        ctx.moveTo(personX + sway, personY + personHeight * 0.55 - bobY);
        ctx.lineTo(personX - legSpread + sway, groundY - 3);
        ctx.stroke();
        
        // Front leg
        ctx.beginPath();
        ctx.moveTo(personX + sway, personY + personHeight * 0.55 - bobY);
        ctx.lineTo(personX + legSpread + sway, groundY - 3);
        ctx.stroke();
        
        // Body - slightly hunched forward
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(personX + sway, personY + personHeight * 0.55 - bobY);
        ctx.quadraticCurveTo(
            personX + sway + 3, personY + personHeight * 0.35 - bobY,
            personX + sway + 2, personY + personHeight * 0.18 - bobY
        );
        ctx.stroke();
        
        
        // Head - tilted down, looking at ground
        ctx.fillStyle = palette.figure;
        const headX = personX + sway + 4; // Slightly forward
        const headY = personY + personHeight * 0.12 - bobY;
        ctx.beginPath();
        ctx.ellipse(headX, headY, 8, 9, 0.2, 0, Math.PI * 2); // Slight oval, tilted
        ctx.fill();
        
        
        ctx.restore();
    },
    
    render(palette) {
        drawSky(palette);
        drawStars(palette);
        drawMoon(palette);
        drawSun(palette);
        drawClouds(palette, 6);
        this.drawDistantCliffs(palette);
        this.drawSeagulls(palette);
        this.drawOcean(palette);
        this.drawCliff(palette);
        this.drawPerson(palette);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// Scene Manager
// ─────────────────────────────────────────────────────────────────────────────
const scenes = {
    bridge: BridgeScene,
    cliff: CliffScene,
};

function switchScene(sceneName) {
    if (scenes[sceneName]) {
        state.currentScene = sceneName;
        state.offset = 0;
        scenes[sceneName].init();
        
        // Update UI
        document.getElementById('scene-select').value = sceneName;
        document.querySelectorAll('.scene-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.scene === sceneName);
        });
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Render Loop
// ─────────────────────────────────────────────────────────────────────────────
function render() {
    if (!state.started) {
        requestAnimationFrame(render);
        return;
    }
    
    const deltaTime = 1 / 60;
    state.time += deltaTime;
    
    state.dayPhase = (state.time / CONFIG.dayNightCycleDuration) % 1;
    
    if (input.up) state.targetSpeed = Math.min(CONFIG.maxSpeed, state.targetSpeed + 0.1);
    if (input.down) state.targetSpeed = Math.max(CONFIG.minSpeed, state.targetSpeed - 0.1);
    if (!input.up && !input.down) {
        state.targetSpeed = lerp(state.targetSpeed, CONFIG.baseSpeed, 0.02);
    }
    state.speed = lerp(state.speed, state.targetSpeed, 0.1);
    
    if (input.left) state.targetSteerAngle = -CONFIG.maxSteerAngle;
    else if (input.right) state.targetSteerAngle = CONFIG.maxSteerAngle;
    else state.targetSteerAngle = 0;
    state.steerAngle = lerp(state.steerAngle, state.targetSteerAngle, CONFIG.steeringSensitivity);
    
    state.offset += state.speed * 3;
    
    const palette = getBlendedPalette(state.dayPhase);
    
    ctx.clearRect(0, 0, state.width, state.height);
    
    scenes[state.currentScene].render(palette);
    
    addCharcoalTexture(0, 0, state.width, state.height, 0.02);
    
    requestAnimationFrame(render);
}

// ─────────────────────────────────────────────────────────────────────────────
// Resize Handler
// ─────────────────────────────────────────────────────────────────────────────
function resize() {
    const dpr = window.devicePixelRatio || 1;
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    
    canvas.width = state.width * dpr;
    canvas.height = state.height * dpr;
    canvas.style.width = state.width + 'px';
    canvas.style.height = state.height + 'px';
    
    ctx.scale(dpr, dpr);
    
    // Reinitialize current scene
    scenes[state.currentScene].init();
}

// ─────────────────────────────────────────────────────────────────────────────
// Input Handlers
// ─────────────────────────────────────────────────────────────────────────────
function handleKeyDown(e) {
    switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            input.up = true;
            e.preventDefault();
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            input.down = true;
            e.preventDefault();
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            input.left = true;
            e.preventDefault();
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            input.right = true;
            e.preventDefault();
            break;
    }
}

function handleKeyUp(e) {
    switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            input.up = false;
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            input.down = false;
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            input.left = false;
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            input.right = false;
            break;
    }
}

function handleTouchStart(e) {
    if (e.touches.length > 0) {
        input.touchStartX = e.touches[0].clientX;
        input.touchStartY = e.touches[0].clientY;
    }
}

function handleTouchMove(e) {
    if (e.touches.length > 0 && input.touchStartX !== null) {
        const touchX = e.touches[0].clientX;
        const touchY = e.touches[0].clientY;
        
        const deltaX = touchX - input.touchStartX;
        const deltaY = touchY - input.touchStartY;
        
        input.left = deltaX < -30;
        input.right = deltaX > 30;
        input.up = deltaY < -30;
        input.down = deltaY > 30;
        
        e.preventDefault();
    }
}

function handleTouchEnd() {
    input.touchStartX = null;
    input.touchStartY = null;
    input.left = false;
    input.right = false;
    input.up = false;
    input.down = false;
}

// ─────────────────────────────────────────────────────────────────────────────
// UI Controls
// ─────────────────────────────────────────────────────────────────────────────
function setupUI() {
    const startScreen = document.getElementById('start-screen');
    const startBtn = document.getElementById('start-btn');
    const settingsToggle = document.getElementById('settings-toggle');
    const settingsPanel = document.getElementById('settings-panel');
    const closeSettings = document.getElementById('close-settings');
    const cycleSpeed = document.getElementById('cycle-speed');
    const cycleValue = document.getElementById('cycle-value');
    const volume = document.getElementById('volume');
    const volumeValue = document.getElementById('volume-value');
    const sceneSelect = document.getElementById('scene-select');
    const audio = document.getElementById('bg-audio');
    const sceneBtns = document.querySelectorAll('.scene-btn');
    
    // Scene picker on start screen
    sceneBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            sceneBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.currentScene = btn.dataset.scene;
        });
    });
    
    startBtn.addEventListener('click', () => {
        state.started = true;
        switchScene(state.currentScene);
        startScreen.classList.add('hidden');
        
        audio.volume = 0.5;
        audio.play().catch(() => {
            console.log('Audio autoplay blocked');
        });
    });
    
    settingsToggle.addEventListener('click', () => {
        settingsPanel.classList.toggle('hidden');
    });
    
    closeSettings.addEventListener('click', () => {
        settingsPanel.classList.add('hidden');
    });
    
    cycleSpeed.addEventListener('input', (e) => {
        CONFIG.dayNightCycleDuration = parseInt(e.target.value);
        cycleValue.textContent = e.target.value + 's';
    });
    
    volume.addEventListener('input', (e) => {
        const vol = parseInt(e.target.value) / 100;
        audio.volume = vol;
        volumeValue.textContent = e.target.value + '%';
    });
    
    sceneSelect.addEventListener('change', (e) => {
        switchScene(e.target.value);
    });
}

// ─────────────────────────────────────────────────────────────────────────────
// Initialization
// ─────────────────────────────────────────────────────────────────────────────
function init() {
    resize();
    setupUI();
    
    // Initialize default scene
    scenes[state.currentScene].init();
    
    window.addEventListener('resize', resize);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    canvas.addEventListener('touchend', handleTouchEnd);
    
    requestAnimationFrame(render);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
