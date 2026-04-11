// Manages the particle explosion effect.

const SPRITESHEET_URL = '../../trolleyparts_spritesheet.png';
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
const MAX_INITIAL_VELOCITY = 25; // Max initial speed (pixels/frame)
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

// --- Gaussian Random Function (Box-Muller transform) ---
// Returns a normally distributed random number with mean 0 and standard deviation 1.
function gaussianRandom() {
    let u = 0, v = 0;
    while(u === 0) u = Math.random(); //Converting [0,1) to (0,1)
    while(v === 0) v = Math.random();
    let num = Math.sqrt( -2.0 * Math.log( u ) ) * Math.cos( 2.0 * Math.PI * v );
    // Clamp to roughly -2 to 2 std devs to prevent extreme outliers near edges
    return Math.max(-2, Math.min(2, num));
}

// --- Particle Creation ---

function createParticle() {
    if (!particleContainer) return null; // Guard against missing container

    const containerWidth = particleContainer.offsetWidth;
    const containerHeight = particleContainer.offsetHeight;

    // Initial Position: Random horizontal along the bottom, biased towards center
    const meanX = containerWidth / 2;
    const stdDevX = containerWidth / 4; // Spread particles mostly within middle half
    const initialX = meanX + gaussianRandom() * stdDevX;
    const initialY = containerHeight - (PARTICLE_SIZE / 2); // Start at the bottom edge

    const element = document.createElement('div');
    element.style.position = 'absolute';
    // Set initial position using transform to avoid layout reflows later
    // element.style.left = `${initialX}px`;
    // element.style.top = `${initialY}px`;
    element.style.pointerEvents = 'none'; // Prevent interaction

    // Initial Velocity: Primarily upwards, with some horizontal variation
    const baseAngle = -Math.PI / 2; // Straight up
    const angleVariation = Math.PI / 4; // Allow +/- 45 degrees from vertical
    const angle = baseAngle + (Math.random() * angleVariation - angleVariation / 2);
    const velocity = Math.random() * (MAX_INITIAL_VELOCITY - MIN_INITIAL_VELOCITY) + MIN_INITIAL_VELOCITY;
    const initialVy = Math.sin(angle) * velocity; // Should be negative (upwards)
    const initialVx = Math.cos(angle) * velocity; // Horizontal component

    const lifespan = Math.random() * (MAX_LIFESPAN_MS - MIN_LIFESPAN_MS) + MIN_LIFESPAN_MS;
    const isSprite = Math.random() < SPRITE_PARTICLE_RATIO;

    const particle = {
        element,
        x: initialX,
        y: initialY,
        vx: initialVx,
        vy: initialVy,
        lifespan,
        startTime: performance.now(),
        opacity: 1,
        isSprite,
    };

    // Apply common initial transform
    element.style.transform = `translate(${particle.x}px, ${particle.y}px)`;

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
        // Check if element still exists and has a parent before removing
        if (particles[index].element && particles[index].element.parentNode === particleContainer) {
            particleContainer.removeChild(particles[index].element);
        }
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
 * Creates an explosion effect originating from the bottom center of the particle container.
 */
export function triggerExplosion() {
    if (!particleContainer) {
        console.error("Cannot trigger explosion, container not initialized.");
        return;
    }

    // Clear existing particles from previous explosions (if any) - Uncomment if you want strict replacement
    // clearParticles();

    console.log(`Triggering particle explosion from bottom center.`);

    // If particles array isn't empty, we're adding to an existing effect
    // If it is empty, we create a new array
    if (particles.length === 0) {
        particles = []; // Ensure clean start if needed
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) {
        const newParticle = createParticle();
        if (newParticle) { // createParticle might return null if container not ready
           particles.push(newParticle);
        }
    }

    // Start animation loop if not already running
    if (!animationFrameId && particles.length > 0) {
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
        // Check if element exists and is still in the DOM before removing
        if (p.element && p.element.parentNode === particleContainer) {
            particleContainer.removeChild(p.element);
        }
    });
    particles = []; // Clear the array
    console.log("Particles cleared.");
}

/**
 * Resets the particle system state.
 */
export function reset() {
    clearParticles();
}
