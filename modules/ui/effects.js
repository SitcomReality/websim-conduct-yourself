import * as ParticleSystem from './particle_system.js';

const wiperArm = document.getElementById('wiper-arm');
const bloodDripOverlay = document.getElementById('blood-drip-overlay');
const bloodDripOverlay2 = document.getElementById('blood-drip-overlay-2');
const WIPE_ANIMATION_DURATION_MS = 1500;
const BLOOD_DRIP_DURATION_MS = 3000;
const BLOOD_DRIP_DELAY_MS = BLOOD_DRIP_DURATION_MS * 0.3;
const WIPE_HALF_DURATION_S = (WIPE_ANIMATION_DURATION_MS / 2) / 1000; // Duration for shrinking animations in seconds

let wipeTimeoutId = null;
let dripTimeoutId = null;
let wipeCompleteListener = null; // For animationend
let wipeIterationListener = null; // For animationiteration
let wipeCallbackCalled = false;
let onWipeCompleteCallback = null;

export function init() {
    ParticleSystem.init();
    if (!wiperArm) console.error("Effects: Wiper arm element not found!");
    if (!bloodDripOverlay) console.error("Effects: Blood drip overlay 1 element not found!");
    if (!bloodDripOverlay2) console.error("Effects: Blood drip overlay 2 element not found!");

    resetWiper();
}

function triggerBloodDrip() {
    if (!bloodDripOverlay || !bloodDripOverlay2) return;
    if (dripTimeoutId) clearTimeout(dripTimeoutId);

    console.log("Triggering blood drip effect (2 layers).");

    // Reset both layers before starting drip
    [bloodDripOverlay, bloodDripOverlay2].forEach(overlay => {
        if (!overlay) return;
        overlay.classList.remove('dripping', 'shrinking-right', 'shrinking-left');
        overlay.style.animation = 'none'; // Clear any inline animation styles
        overlay.style.width = '100%'; // Ensure full width
        overlay.style.height = '0%';
        overlay.style.opacity = '0';
    });

    // Force reflow to apply reset styles before adding new animation class
    void bloodDripOverlay.offsetWidth;

    // Start first layer drip
    if (bloodDripOverlay) {
        bloodDripOverlay.style.animation = ''; // Clear just in case
        bloodDripOverlay.classList.add('dripping');
        // We set opacity inline during drip to ensure it's set for the shrink later
        bloodDripOverlay.style.opacity = '0.5';
    }

    // Start second layer drip after delay
    dripTimeoutId = setTimeout(() => {
        if (bloodDripOverlay2) {
            bloodDripOverlay2.style.animation = ''; // Clear just in case
            bloodDripOverlay2.classList.add('dripping');
            // We set opacity inline during drip to ensure it's set for the shrink later
             bloodDripOverlay2.style.opacity = '0.5';
        }
        dripTimeoutId = null;
    }, BLOOD_DRIP_DELAY_MS);
}

function cleanUpWipeListeners() {
    if (wiperArm) {
        if (wipeCompleteListener) {
            wiperArm.removeEventListener('animationend', wipeCompleteListener);
        }
        if (wipeIterationListener) {
            wiperArm.removeEventListener('animationiteration', wipeIterationListener);
        }
    }
    wipeCompleteListener = null;
    wipeIterationListener = null;
}

function finalizeWipe() {
    // This function is called ONLY when the wipe sequence *completes* (or times out)
    if (wipeCallbackCalled) return;
    wipeCallbackCalled = true;

    console.log("Effects: Finalizing wipe animation state.");

    if (wipeTimeoutId) clearTimeout(wipeTimeoutId);
    if (dripTimeoutId) clearTimeout(dripTimeoutId);
    wipeTimeoutId = null;
    dripTimeoutId = null;

    cleanUpWipeListeners();

    // Clean up blood overlay states explicitly
    [bloodDripOverlay, bloodDripOverlay2].forEach(overlay => {
        if (!overlay) return;
        overlay.classList.remove('dripping', 'shrinking-right', 'shrinking-left');
        overlay.style.animation = ''; // Remove animations
        // Reset to full width, but keep hidden until next drip
        overlay.style.width = '100%';
        overlay.style.height = '0%';
        overlay.style.opacity = '0';
    });

    if (wiperArm) {
        wiperArm.classList.remove('wiping');
        wiperArm.style.animation = ''; // Remove animation
        resetWiperStateTransform(); // Ensure it's visually at the start
    }

    // Call the original completion callback
    if (onWipeCompleteCallback) {
        console.log("Effects: Calling onComplete callback.");
        onWipeCompleteCallback();
    } else {
        console.warn("Effects: Wipe finalized but no onComplete callback provided.");
    }
    onWipeCompleteCallback = null; // Clear callback after use
}

export function triggerWipe(onComplete) {
    if (!wiperArm || !bloodDripOverlay || !bloodDripOverlay2) {
        console.warn("Effects: Cannot trigger wipe, essential elements missing.");
        if (onComplete) onComplete();
        return;
    }

    console.log("Effects: Triggering wipe animation with blood shrinking.");
    resetWiperState(); // Clean up previous state and listeners
    onWipeCompleteCallback = onComplete; // Store the callback

    // --- Add Listeners ---
    wipeCompleteListener = (event) => {
        // Only finalize if the wipe animation on the arm itself finishes
        if (event.target === wiperArm && event.animationName === 'wipe') {
            console.log("Effects: Wiper 'animationend' event fired. Finalizing.");
            finalizeWipe();
        }
    };

    wiperArm.addEventListener('animationend', wipeCompleteListener);

    // --- Start Animations ---
    wipeCallbackCalled = false;

    // 1. Start wiper animation
    wiperArm.style.animation = ''; // Clear previous just in case
    void wiperArm.offsetWidth; // Reflow
    wiperArm.classList.add('wiping');

    // 2. Start shrinking first blood layer (left-to-right)
    bloodDripOverlay.classList.remove('dripping', 'shrinking-left'); // Remove conflicting classes/animations
    bloodDripOverlay.style.animation = ''; // Clear previous inline animation styles
    // Set starting state for shrinking: Full height, correct opacity
    bloodDripOverlay.style.height = '100%';
    bloodDripOverlay.style.opacity = '0.5'; // Ensure opacity is set (might have been reset)
    void bloodDripOverlay.offsetWidth; // Reflow
    bloodDripOverlay.style.animationDuration = `${WIPE_HALF_DURATION_S}s`;
    bloodDripOverlay.classList.add('shrinking-right');
    console.log(`Effects: Started shrinking layer 1 (right) for ${WIPE_HALF_DURATION_S}s`);

    // 3. Set timeout to start shrinking second blood layer at midpoint
    const shrinkLayer2Delay = (WIPE_ANIMATION_DURATION_MS / 2) - 50; // Start slightly before midpoint
    wipeTimeoutId = setTimeout(() => {
        console.log("Effects: Midpoint timeout. Starting shrink layer 2 (left).");
        bloodDripOverlay2.classList.remove('dripping', 'shrinking-right'); // Remove conflicting classes/animations
        bloodDripOverlay2.style.animation = ''; // Clear previous inline animation styles
        // Set starting state for shrinking: Full height, correct opacity
        bloodDripOverlay2.style.height = '100%';
        bloodDripOverlay2.style.opacity = '0.5'; // Ensure opacity is set
        void bloodDripOverlay2.offsetWidth; // Reflow
        bloodDripOverlay2.style.animationDuration = `${WIPE_HALF_DURATION_S}s`;
        bloodDripOverlay2.classList.add('shrinking-left');
        console.log(`Effects: Started shrinking layer 2 (left) for ${WIPE_HALF_DURATION_S}s`);
        wipeTimeoutId = null; // Clear this specific timeout ID

        // Set the main fallback timeout now that the second phase has started
        // This timeout ensures finalization even if animationend doesn't fire
        wipeTimeoutId = setTimeout(() => {
            console.warn("Effects: Wipe animation fallback timeout triggered. Finalizing.");
            finalizeWipe();
        }, WIPE_ANIMATION_DURATION_MS / 2 + 200); // Timeout after the second half + buffer

    }, shrinkLayer2Delay);

}

function resetWiperStateTransform() {
    if (wiperArm) {
        // Ensure the wiper is visually back at the start position
        wiperArm.style.transform = 'translateX(0%)';
        // Force reflow to apply style immediately
        void wiperArm.offsetWidth;
    }
}

function resetWiperState() {
    // Clears timeouts, listeners, classes, and resets visual state BEFORE starting a new wipe
    if (wipeTimeoutId) clearTimeout(wipeTimeoutId);
    wipeTimeoutId = null;

    cleanUpWipeListeners(); // Remove listeners

    if (wiperArm) {
        wiperArm.classList.remove('wiping');
        wiperArm.style.animation = ''; // Remove animation properties
        resetWiperStateTransform(); // Ensure it's visually at the start
    }

    // Reset blood layers completely - remove animations and reset styles
    [bloodDripOverlay, bloodDripOverlay2].forEach(overlay => {
        if (!overlay) return;
        overlay.classList.remove('dripping', 'shrinking-right', 'shrinking-left');
        overlay.style.animation = '';
        overlay.style.width = '100%'; // Reset width
        overlay.style.height = '0%'; // Keep hidden until drip
        overlay.style.opacity = '0'; // Keep hidden until drip
        overlay.style.transformOrigin = ''; // Reset transform origin
    });

    wipeCallbackCalled = false; // Reset flag for next wipe
    onWipeCompleteCallback = null; // Clear any pending callback
}

export function resetWiper() {
    // Public reset function, called between rounds or on init
    console.log("Effects: resetWiper called (public).");
    resetWiperState(); // Perform all state clearing and visual resets
    ParticleSystem.reset(); // Reset particles
}

export function triggerExplosionEffect() {
    console.log("Effects: Triggering explosion effect (blood + particles).");
    triggerBloodDrip();
    ParticleSystem.triggerExplosion();
}