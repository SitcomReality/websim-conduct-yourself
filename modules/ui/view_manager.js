// Manages updating the visual aspects of the game interface by coordinating other UI modules.

import { config } from 'config'; // Use import map key
import * as Effects from './effects.js'; // Use relative path
import * as TrolleyView from './trolley_view.js';
import * as WindowManager from './window_manager.js';
import * as NextStopSign from './next_stop_sign.js'; // Use relative path


// --- Initialization ---

/**
 * Initializes the View Manager and its sub-modules. Called once by GameManager on startup.
 */
export function initViewManager() {
    console.log("View Manager: Initializing...");
    TrolleyView.init();
    WindowManager.init();
    NextStopSign.init();
    Effects.init(); // Initialize effects (includes particle system init)
}

// --- View Update Functions ---

/**
 * Updates the zoom/perspective effect on the window images based on time remaining.
 * Delegates the actual DOM manipulation to WindowManager.
 * Also updates the perspective state of the Next Stop Signs.
 * @param {number} timeLeft - Time remaining in the current round.
 * @param {number} totalDuration - Total duration of the round timer.
 * @param {string} activeTrack - The track the trolley is heading towards ('A' or 'B').
 */
export function updateZoom(timeLeft, totalDuration, activeTrack) {
    WindowManager.updateZoom(timeLeft, totalDuration, activeTrack);
    // Also update sign perspective based on active track
    NextStopSign.updateSignPerspective(activeTrack);
}


// --- Round Lifecycle Functions ---

/**
 * Prepares the view for a new round by coordinating sub-modules.
 * @param {Object} scenario - The scenario data for the new round.
 * @param {string} activeTrack - The initial track for the round.
 * @param {boolean} generateImages - Whether to generate images.
 */
export function prepareRound(scenario, activeTrack, generateImages) {
    Effects.resetWiper(); // Ensure wiper is in the starting position and particles are cleared
    TrolleyView.setVisualState(activeTrack); // Set initial trolley orientation/windshield
    WindowManager.updateViews(scenario, generateImages, true, scenario.id); // Update window content (pass game state)
    // Set initial zoom and perspective state (time = full duration)
    updateZoom(config.TIMER_DURATION, config.TIMER_DURATION, activeTrack); // Use updateZoom to handle both zoom and sign perspective
    // Note: WindowManager.updateViews now calls NextStopSign.updateSign, so no need to call it separately here.
}

/**
 * Updates the view when the player switches tracks mid-round.
 * @param {string} newActiveTrack - The track the player switched to.
 * @param {number} timeLeft - Current time left for zoom calculation.
 * @param {number} totalDuration - Total round duration.
 */
export function switchTrackView(newActiveTrack, timeLeft, totalDuration) {
    TrolleyView.setVisualState(newActiveTrack); // Update trolley orientation/windshield
    updateZoom(timeLeft, totalDuration, newActiveTrack); // Update window zoom AND sign perspective
}

/**
 * Triggers the visual effects for the end of a round (explosion and wipe).
 * @param {Object} nextScenario - The next scenario to prepare images for
 * @param {boolean} generateImages - Whether to generate images
 * @param {Function} onCompleteCallback - Function to call after the wipe animation finishes.
 */
export function triggerEndRoundEffects(nextScenario, generateImages, onCompleteCallback) {
    console.log("ViewManager: Triggering explosion effect.");
    // Trigger particle explosion AND blood drip
    Effects.triggerExplosionEffect();

    // Start preloading images for next scenario if images are enabled
    let imagesLoaded = !generateImages; // If images disabled, consider them "loaded"
    let bloodAnimationComplete = false;
    let minDelayComplete = false;

    // Start preloading images for the next round if enabled
    if (generateImages && nextScenario) {
        console.log("ViewManager: Preloading images for next scenario");
        let loadedCount = 0;
        const totalToLoad = (nextScenario.track_a ? 1 : 0) + (nextScenario.track_b ? 1 : 0);

        function imageLoadCheck() {
             loadedCount++;
             if (loadedCount >= totalToLoad) {
                console.log("ViewManager: All required images preloaded.");
                imagesLoaded = true;
                checkTriggerWipe();
             }
        }

        // Preload Track A image
        if (nextScenario.track_a) {
            WindowManager.preloadImage(nextScenario.track_a.description_prompt, () => {
                console.log("ViewManager: Track A image preloaded");
                imageLoadCheck();
            });
        }

        // Preload Track B image
        if (nextScenario.track_b) {
            WindowManager.preloadImage(nextScenario.track_b.description_prompt, () => {
                console.log("ViewManager: Track B image preloaded");
                imageLoadCheck();
            });
        }
         // Handle cases where one or both tracks might be missing (though unlikely with current generator)
         if (totalToLoad === 0) {
            imagesLoaded = true;
         }

    } else {
        // If no images needed, set flag immediately
        imagesLoaded = true;
    }

    // Set a timeout based on the blood animation duration
    setTimeout(() => {
        console.log("ViewManager: Blood animation duration complete");
        bloodAnimationComplete = true;
        checkTriggerWipe();
    }, 3000); // Blood animation is now 3s

    // Set absolute minimum delay before wiping (Blood duration + 2 seconds)
    setTimeout(() => {
        console.log("ViewManager: Minimum delay complete");
        minDelayComplete = true;
        checkTriggerWipe();
    }, 3000 + 2000); // Wait for blood (3s) + additional 2s

    // Function to check if we should trigger the wipe
    function checkTriggerWipe() {
        // Check all conditions: blood animation finished, minimum total delay passed, images ready
        if (bloodAnimationComplete && minDelayComplete && imagesLoaded) {
            console.log("ViewManager: All conditions met, triggering wipe effect");
            Effects.triggerWipe(onCompleteCallback);
        } else {
            console.log(`ViewManager: Wipe check failed. Conditions: bloodAnim=${bloodAnimationComplete}, minDelay=${minDelayComplete}, imagesLoaded=${imagesLoaded}`);
        }
    }
}

/**
 * Resets the view elements to a neutral state by coordinating sub-modules.
 */
export function resetView() {
    console.log("View Manager: Resetting view state.");
    WindowManager.reset(); // Reset windows (zoom, content)
    TrolleyView.reset(); // Reset trolley/windshield visuals
    Effects.resetWiper(); // Reset effects (includes particle system reset)
    NextStopSign.reset(); // Explicitly reset signs (text, animations, perspective)
    // Particle container is cleared within Effects.resetWiper -> ParticleSystem.reset
}