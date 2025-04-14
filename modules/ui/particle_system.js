// Manages the particle explosion effect.

const SPRITESHEET_URL = '/trolleyparts_spritesheet.png';
const SPRITE_SHEET_WIDTH_PX = 640;
const SPRITE_SHEET_HEIGHT_PX = 256;
const SPRITE_COLS = 5;
const SPRITE_ROWS = 2;
const SPRITE_WIDTH_PX = SPRITE_SHEET_WIDTH_PX / SPRITE_COLS;   // 128
const SPRITE_HEIGHT_PX = SPRITE_SHEET_HEIGHT_PX / SPRITE_ROWS; // 128
const PARTICLE_SIZE = 64; // Display size for sprite particles
const BG_SIZE_X = PARTICLE_SIZE * SPRITE_COLS; // e.g., 32 * 5 = 160px
const BG_SIZE_Y = PARTICLE_SIZE * SPRITE_ROWS; // e.g., 32 * 2 = 64px


let particleContainer = null;
let particles = [];
let animationFrameId = null;

const GRAVITY = 0.5; // Simulation units per frame^2
const PARTICLE_COUNT = 150; // Total particles per explosion
const SPRITE_PARTICLE_RATIO = 0.1; // 10% of particles will be sprites
const MAX_INITIAL_VELOCITY = 15; // Max initial speed (pixels/frame)
const MIN_INITIAL_VELOCITY = 5;
const MAX_LIFESPAN_MS = 2000; // Max particle life
const MIN_LIFESPAN_MS = 800;
const MAX_ROTATION_SPEED = 5; // Max degrees per frame for sprites


// --- Initialization ---

export function init() {
    particleContainer = document.getElementById('particle-container');
    if (!particleContainer) {
        console.error("ParticleSystem: Failed to find particle-container element!");
        return;
    }
    // Preload the spritesheet image (optional, but good practice)
    const img = new Image();
    img.src = SPRITESHEET_URL;
}

// --- Particle Creation ---

function createParticle(x, y) {
    const element = document.createElement('div');
    element.style.position = 'absolute';
    element.style.left = `${x}px`;
    element.style.top = `${y}px`;
    element.style.pointerEvents = 'none'; // Prevent interaction

    const angle = Math.random() * Math.PI * 2; // Random direction
    const velocity = Math.random() * (MAX_INITIAL_VELOCITY - MIN_INITIAL_VELOCITY) + MIN_INITIAL_VELOCITY;
    const lifespan = Math.random() * (MAX_LIFESPAN_MS - MIN_LIFESPAN_MS) + MIN_LIFESPAN_MS;
    const isSprite = Math.random() < SPRITE_PARTICLE_RATIO;

    const particle = {
        element,
        x,
        y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity - (velocity * 0.5), // Bias upwards initially
        lifespan,
        startTime: performance.now(),
        opacity: 1,
        isSprite,
    };

    if (isSprite) {
        const spriteCol = Math.floor(Math.random() * SPRITE_COLS);
        const spriteRow = Math.floor(Math.random() * SPRITE_ROWS);
        const bgPosX = -(spriteCol * PARTICLE_SIZE);
        const bgPosY = -(spriteRow * PARTICLE_SIZE);

        element.style.width = `${PARTICLE_SIZE}px`;
        element.style.height = `${PARTICLE_SIZE}px`;
        element.style.backgroundImage = `url(${SPRITESHEET_URL})`;
        element.style.backgroundSize = `${BG_SIZE_X}px ${BG_SIZE_Y}px`;
        element.style.backgroundPosition = `${bgPosX}px ${bgPosY}px`;
        element.style.backgroundRepeat = 'no-repeat';
        particle.rotation = 0;
        particle.rotationSpeed = (Math.random() * 2 - 1) * MAX_ROTATION_SPEED; // Random rotation speed and direction
    } else {
        // Traditional particle (simple circle)
        const size = Math.random() * 8 + 4; // 4px to 12px
        const colors = ['#ff0000', '#dc143c', '#ff4500', '#8b0000', '#ff6347', '#e03030'];
        element.style.width = `${size}px`;
        element.style.height = `${size}px`;
        element.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        element.style.borderRadius = '50%';
    }

    particleContainer.appendChild(element);
    return particle;
}

// --- Animation Loop ---

function updateParticles() {
    const now = performance.now();
    const particlesToRemove = [];

    for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const elapsedTime = now - p.startTime;

        if (elapsedTime >= p.lifespan) {
            particlesToRemove.push(i);
            continue;
        }

        // Update physics
        p.vy += GRAVITY;
        p.x += p.vx;
        p.y += p.vy;

        // Update opacity (fade out)
        p.opacity = 1 - (elapsedTime / p.lifespan);

        // Update DOM element
        let transform = `translate(${p.x}px, ${p.y}px)`;
        if (p.isSprite) {
            p.rotation += p.rotationSpeed;
            transform += ` rotate(${p.rotation}deg)`;
        }
        p.element.style.transform = transform;
        p.element.style.opacity = p.opacity;
    }

    // Remove dead particles (iterate backwards to avoid index issues)
    for (let i = particlesToRemove.length - 1; i >= 0; i--) {
        const index = particlesToRemove[i];
        particleContainer.removeChild(particles[index].element);
        particles.splice(index, 1);
    }

    // Continue animation if particles remain
    if (particles.length > 0) {
        animationFrameId = requestAnimationFrame(updateParticles);
    } else {
        animationFrameId = null; // Stop loop when no particles left
        console.log("Particle animation finished.");
    }
}

// --- Public API ---

/**
 * Creates an explosion effect centered within the particle container.
 */
export function triggerExplosion() {
    if (!particleContainer) {
        console.error("Cannot trigger explosion, container not initialized.");
        return;
    }

    // Clear existing particles from previous explosions (if any)
    // clearParticles();

    const centerX = particleContainer.offsetWidth / 2;
    const centerY = particleContainer.offsetHeight / 2;

    console.log(`Triggering particle explosion at (${centerX}, ${centerY})`);

    particles = []; // Reset particle array
    for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push(createParticle(centerX, centerY));
    }

    // Start animation loop if not already running
    if (!animationFrameId) {
        animationFrameId = requestAnimationFrame(updateParticles);
    }
}

/**
 * Removes all active particles and stops the animation loop.
 */
export function clearParticles() {
     if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }
    particles.forEach(p => {
        if (p.element.parentNode === particleContainer) {
            particleContainer.removeChild(p.element);
        }
    });
    particles = [];
    console.log("Particles cleared.");
}

/**
 * Resets the particle system state.
 */
export function reset() {
    clearParticles();
}