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
    Effects.resetWiper(); // Ensure wiper is in the starting position and particles/blood are cleared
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

    // --- State flags for wipe trigger ---
    let imagesLoaded = !generateImages; // If images disabled, consider them "loaded" immediately
    let bloodAnimationComplete = false; // Flag for 3s blood drip timeout
    let minDelayComplete = false;       // Flag for additional pause (blood + 2s)

    // --- Image Preloading Logic ---
    if (generateImages && nextScenario) {
        console.log("ViewManager: Preloading images for next scenario");
        let loadedCount = 0;
        const totalToLoad = (nextScenario.track_a?.description_prompt ? 1 : 0) + (nextScenario.track_b?.description_prompt ? 1 : 0);

        function imageLoadCheck() {
             loadedCount++;
             if (loadedCount >= totalToLoad) {
                console.log("ViewManager: All required images preloaded.");
                imagesLoaded = true;
                checkTriggerWipe(); // Check if wipe can start now
             }
        }

        // Preload Track A image (check if prompt exists)
        if (nextScenario.track_a?.description_prompt) {
            WindowManager.preloadImage(nextScenario.track_a.description_prompt, () => {
                console.log("ViewManager: Track A image preloaded callback received.");
                imageLoadCheck();
            });
        }

        // Preload Track B image (check if prompt exists)
        if (nextScenario.track_b?.description_prompt) {
            WindowManager.preloadImage(nextScenario.track_b.description_prompt, () => {
                console.log("ViewManager: Track B image preloaded callback received.");
                imageLoadCheck();
            });
        }
         // Handle cases where no images need loading
         if (totalToLoad === 0) {
             console.log("ViewManager: No images need preloading.");
             imagesLoaded = true;
         }

    } else {
        // If image generation is disabled, set flag immediately
        console.log("ViewManager: Image generation disabled, skipping preload.");
        imagesLoaded = true;
    }

    // --- Timeout Logic ---
    // Timeout 1: Waits for the duration of the blood drip animation (3 seconds)
    setTimeout(() => {
        console.log("ViewManager: Blood animation duration complete (3s elapsed).");
        bloodAnimationComplete = true;
        checkTriggerWipe(); // Check if wipe can start now
    }, 3000); // 3 seconds

    // Timeout 2: Waits for the MINIMUM total delay before wiping (Blood duration + 2 seconds = 5 seconds)
    setTimeout(() => {
        console.log("ViewManager: Minimum end-of-round delay complete (5s elapsed).");
        minDelayComplete = true;
        checkTriggerWipe(); // Check if wipe can start now
    }, 5000); // 5 seconds total delay minimum

    // --- Check and Trigger Wipe ---
    // Function to check if all conditions are met to start the wipe animation
    function checkTriggerWipe() {
        console.log(`ViewManager: checkTriggerWipe called. Conditions: bloodAnim=${bloodAnimationComplete}, minDelay=${minDelayComplete}, imagesLoaded=${imagesLoaded}`);
        // Check all conditions: blood animation finished, minimum total delay passed, images ready
        if (bloodAnimationComplete && minDelayComplete && imagesLoaded) {
            console.log("ViewManager: All conditions met, triggering wipe effect.");
            // Pass the original GameManager callback to be executed *after* the wipe finishes
            Effects.triggerWipe(onCompleteCallback);
        } else {
            // Log why wipe isn't triggering yet (for debugging)
            // This log will appear multiple times as conditions are met incrementally
        }
    }

    // Call checkTriggerWipe immediately in case images load instantly and generation is off
    // (Although the timeouts will likely prevent the wipe anyway)
    checkTriggerWipe();
}


/**
 * Resets the view elements to a neutral state by coordinating sub-modules.
 */
export function resetView() {
    console.log("View Manager: Resetting view state.");
    WindowManager.reset(); // Reset windows (zoom, content, preloads)
    TrolleyView.reset(); // Reset trolley/windshield visuals
    Effects.resetWiper(); // Reset effects (includes particle system reset AND explicit blood reset)
    NextStopSign.reset(); // Explicitly reset signs (text, animations, perspective)
}