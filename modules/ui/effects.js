import * as ParticleSystem from './particle_system.js';

const wiperArm = document.getElementById('wiper-arm');
const bloodDripOverlay = document.getElementById('blood-drip-overlay');
const WIPE_ANIMATION_DURATION_MS = 1500; // Match CSS animation duration
const BLOOD_DRIP_ANIMATION_DURATION_MS = 3000; // Match CSS animation duration

let wipeTimeoutId = null; // To store the setTimeout ID
let wipeCompleteListener = null; // To store the event listener function reference
let wipeCallbackCalled = false; // Flag to prevent double execution

export function init() {
    ParticleSystem.init();
    if (!wiperArm) {
        console.error("Effects: Wiper arm element not found!");
    }
    if (!bloodDripOverlay) {
        console.error("Effects: Blood drip overlay element not found!");
    } else {
        // Ensure initial state matches CSS base style
        bloodDripOverlay.style.height = '0%';
        bloodDripOverlay.style.opacity = '0';
    }
    resetWiper(); // Ensure clean state on init
}

function triggerBloodDrip() {
    if (!bloodDripOverlay) return;

    console.log("Triggering blood drip effect.");
    // Remove class first to ensure animation restarts if triggered again quickly
    bloodDripOverlay.classList.remove('dripping');
    // Reset inline styles that might interfere
    bloodDripOverlay.style.height = '0%'; // Explicitly reset height
    bloodDripOverlay.style.opacity = '0'; // Explicitly reset opacity

    // Force reflow to ensure the reset takes effect before re-adding the class
    void bloodDripOverlay.offsetWidth;

    // Add the class to start the animation.
    // The animation's 0% keyframe now sets the starting opacity (0.8).
    bloodDripOverlay.classList.add('dripping');

    // Optional: Log element state after adding class for debugging
    requestAnimationFrame(() => {
        const styles = window.getComputedStyle(bloodDripOverlay);
        console.log(`Blood drip style after adding class: animation=[${styles.animation}], opacity=${styles.opacity}, height=${styles.height}`);
    });
}

/**
 * Cleans up wiper state and calls the completion callback if not already done.
 * @param {Function} onComplete - The callback function to execute.
 */
function finalizeWipe(onComplete) {
    if (wipeCallbackCalled) {
        // console.log("Effects: finalizeWipe called but callback already executed.");
        return; // Prevent double execution
    }
    wipeCallbackCalled = true; // Set the flag

    console.log("Effects: Finalizing wipe animation state.");

    // Clear timeout if it exists
    if (wipeTimeoutId) {
        clearTimeout(wipeTimeoutId);
        wipeTimeoutId = null;
    }

    // Remove event listener if it exists
    if (wiperArm && wipeCompleteListener) {
        wiperArm.removeEventListener('animationend', wipeCompleteListener);
        // console.log("Effects: Removed animationend listener.");
    }
    wipeCompleteListener = null;

    // Reset visual state AFTER the wipe animation is fully complete
    if (bloodDripOverlay) {
        console.log("Effects: Resetting blood overlay after wipe.");
        // Explicitly reset animation and styles after wipe completion
        bloodDripOverlay.classList.remove('dripping');
        // Resetting inline styles ensures it's visually hidden if animation didn't finish properly
        bloodDripOverlay.style.height = '0%';
        bloodDripOverlay.style.opacity = '0';
        void bloodDripOverlay.offsetWidth; // Reflow
    }
    if (wiperArm) {
         wiperArm.classList.remove('wiping'); // Ensure class is removed
         resetWiperStateTransform(); // Reset transform specifically back to origin
    }

    // Execute the callback
    if (onComplete) {
        console.log("Effects: Calling onComplete callback.");
        onComplete();
    } else {
        console.warn("Effects: Wipe finalized but no onComplete callback provided.");
    }
}

export function triggerWipe(onComplete) {
    if (!wiperArm) {
         if (onComplete) onComplete(); // If no wiper, just call complete immediately
        return;
    }

    console.log("Effects: Triggering wipe animation.");
    resetWiperState(); // Clean up previous state before starting

    wipeCallbackCalled = false; // Reset flag for this wipe instance

    // Apply the class to start the CSS animation
    wiperArm.classList.add('wiping');
    // Log to verify class is added
    // console.log("Wiper arm classes after adding .wiping:", wiperArm.classList);


    // Define the event listener function
    wipeCompleteListener = (event) => {
        // Ensure the event is for the wiper arm itself and the animation name matches
        if (event.target === wiperArm && event.animationName === 'wipe') {
            console.log("Effects: Wiper 'animationend' event fired for 'wipe'.");
            finalizeWipe(onComplete);
        } else if (event.target === wiperArm) {
            // console.log(`Effects: Ignoring animationend event for ${event.animationName} on wiper arm.`);
        }
    };

    // Attach the listener
    wiperArm.addEventListener('animationend', wipeCompleteListener);
    // console.log("Effects: Added animationend listener for wipe.");

    // Set a timeout as a fallback mechanism
    wipeTimeoutId = setTimeout(() => {
        console.warn("Effects: Wipe animation fallback timeout triggered.");
        finalizeWipe(onComplete);
    }, WIPE_ANIMATION_DURATION_MS + 200); // Increased buffer
}

/** Helper to reset just the wiper arm's transform to the initial state */
function resetWiperStateTransform() {
    if (wiperArm) {
        // Reset transform to the initial state defined in CSS (translateX(0%))
        wiperArm.style.transform = 'translateX(0%)';
        // Also ensure left is reset if it was ever manipulated by JS (it shouldn't be now)
        // wiperArm.style.left = '0'; // Keep commented unless debugging issues persist
        void wiperArm.offsetWidth; // Reflow
        // console.log("Wiper transform reset to:", wiperArm.style.transform);
    }
}

/**
 * Helper to clean up ongoing wipe state (listeners, timeouts, classes) without resetting particles.
 * Importantly, this NO LONGER resets the blood overlay, allowing it to persist until finalizeWipe.
 */
function resetWiperState() {
    if (wipeTimeoutId) {
        clearTimeout(wipeTimeoutId);
        wipeTimeoutId = null;
    }
    if (wiperArm && wipeCompleteListener) {
        wiperArm.removeEventListener('animationend', wipeCompleteListener);
    }
    wipeCompleteListener = null;
    if (wiperArm) {
        wiperArm.classList.remove('wiping');
        wiperArm.style.animation = ''; // Remove inline animation override if any
        resetWiperStateTransform(); // Reset transform to initial state
        // console.log("Wiper state reset. Classes:", wiperArm.classList);
    }
    // --- DO NOT RESET BLOOD OVERLAY HERE ---
    wipeCallbackCalled = false; // Ensure flag is reset
}

export function resetWiper() {
    console.log("Effects: resetWiper called.");
    resetWiperState(); // Reset wiper specific state (listeners, classes, transform)
    // Reset blood overlay state explicitly here during a full reset
    if (bloodDripOverlay) {
        bloodDripOverlay.classList.remove('dripping');
        bloodDripOverlay.style.height = '0%';
        bloodDripOverlay.style.opacity = '0';
        void bloodDripOverlay.offsetWidth;
    }
    ParticleSystem.reset(); // Also reset particles
}

export function triggerExplosionEffect() {
    console.log("Effects: Triggering explosion effect (blood + particles).");
    triggerBloodDrip();
    ParticleSystem.triggerExplosion();
}