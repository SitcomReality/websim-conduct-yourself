// Manages updating the visual aspects of the game interface by coordinating other UI modules.

import { config } from 'config'; // Use import map key
import * as Effects from './effects.js'; // Use relative path
import * as TrolleyView from './trolley_view.js';
import * as WindowManager from './window_manager.js';
import * as NextStopSign from './next_stop_sign.js'; // Use relative path


// --- Module State ---
let nextRoundButton = null;
let storedNextRoundCallback = null; // Stores the function to start the next round

// --- Initialization ---

/**
 * Initializes the View Manager and its sub-modules. Called once by GameManager on startup.
 */
export function initViewManager() {
    console.log("View Manager: Initializing...");
    nextRoundButton = document.getElementById('next-round-button');
    if (!nextRoundButton) {
        console.error("ViewManager: Next Round button not found!");
    } else {
        // Ensure button is hidden and disabled initially
        nextRoundButton.classList.add('hidden');
        nextRoundButton.disabled = true;
    }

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
 * Triggers the visual effects for the end of a round (explosion and blood).
 * Waits for effects and image preloading before showing the 'Next Round' button.
 * @param {Object} nextScenario - The next scenario to prepare images for
 * @param {boolean} generateImages - Whether to generate images
 * @param {Function} onProceedCallback - Function to call when the 'Next Round' button is clicked and the wipe finishes.
 */
export function triggerEndRoundEffects(nextScenario, generateImages, onProceedCallback) {
    console.log("ViewManager: Triggering end round effects.");
    if (nextRoundButton) {
        nextRoundButton.classList.add('hidden'); // Ensure hidden at start
        nextRoundButton.disabled = true;
    }
    storedNextRoundCallback = onProceedCallback; // Store the callback for later

    // Trigger particle explosion AND blood drip
    Effects.triggerExplosionEffect();

    // --- State flags for button enable ---
    let imagesLoaded = !generateImages; // If images disabled, consider them "loaded" immediately
    let bloodAnimationComplete = false; // Flag for 3s blood drip timeout
    // We no longer need the minDelayComplete flag, the button appearance replaces that fixed delay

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
                checkEnableNextRoundButton(); // Check if button can be enabled now
             }
        }

        // Preload Track A image
        if (nextScenario.track_a?.description_prompt) {
            WindowManager.preloadImage(nextScenario.track_a.description_prompt, () => {
                console.log("ViewManager: Track A image preloaded callback received.");
                imageLoadCheck();
            });
        } else {
             // If no prompt, don't wait for it
             if (totalToLoad === 1 && nextScenario.track_b?.description_prompt) {} // Only decrement total if B exists
             else if (totalToLoad === 0) { imageLoadCheck(); } // If neither exists, trigger check
        }

        // Preload Track B image
        if (nextScenario.track_b?.description_prompt) {
            WindowManager.preloadImage(nextScenario.track_b.description_prompt, () => {
                console.log("ViewManager: Track B image preloaded callback received.");
                imageLoadCheck();
            });
        } else {
             // If no prompt, don't wait for it
             if (totalToLoad === 1 && nextScenario.track_a?.description_prompt) {} // Only decrement total if A exists
             else if (totalToLoad === 0) { imageLoadCheck(); } // If neither exists, trigger check
        }

         // Handle cases where no images need loading (totalToLoad starts at 0)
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
    // Timeout: Waits for the duration of the blood drip animation (3 seconds)
    setTimeout(() => {
        console.log("ViewManager: Blood animation duration complete (3s elapsed).");
        bloodAnimationComplete = true;
        checkEnableNextRoundButton(); // Check if button can be enabled now
    }, 3000); // 3 seconds for blood drip

    // --- Check and Enable Next Round Button ---
    // Function to check if all conditions are met to show/enable the button
    function checkEnableNextRoundButton() {
        console.log(`ViewManager: checkEnableNextRoundButton called. Conditions: bloodAnim=${bloodAnimationComplete}, imagesLoaded=${imagesLoaded}`);
        // Check all conditions: blood animation finished, images ready
        if (bloodAnimationComplete && imagesLoaded && nextRoundButton) {
            console.log("ViewManager: All conditions met, enabling Next Round button.");
            nextRoundButton.classList.remove('hidden');
            nextRoundButton.disabled = false;
            // DO NOT trigger wipe here. Wait for button click.
        } else {
             // Log why button isn't enabling yet (for debugging)
             if(!nextRoundButton) console.warn("Next Round button not found in checkEnableNextRoundButton");
        }
    }

    // Call checkEnableNextRoundButton immediately in case blood is fast and images are off/fast
    checkEnableNextRoundButton();
}

/**
 * Called when the "Next Round" button is clicked.
 * Hides the button and triggers the wipe effect.
 */
export function proceedToNextRound() {
    if (!storedNextRoundCallback) {
        console.error("ViewManager: Proceed to next round called, but no callback stored!");
        return;
    }
    if (nextRoundButton) {
        nextRoundButton.classList.add('hidden');
        nextRoundButton.disabled = true;
    }

    console.log("ViewManager: Proceeding to next round, triggering wipe...");
    // Trigger the wipe, passing the original callback that starts the next round logic
    Effects.triggerWipe(storedNextRoundCallback);
    storedNextRoundCallback = null; // Clear the stored callback after use
}

/**
 * Resets the view elements to a neutral state by coordinating sub-modules.
 */
export function resetView() {
    console.log("View Manager: Resetting view state.");
    // Hide and disable the next round button
    if (nextRoundButton) {
        nextRoundButton.classList.add('hidden');
        nextRoundButton.disabled = true;
    }
    storedNextRoundCallback = null; // Clear any pending callback

    WindowManager.reset(); // Reset windows (zoom, content, preloads)
    TrolleyView.reset(); // Reset trolley/windshield visuals
    Effects.resetWiper(); // Reset effects (includes particle system reset AND explicit blood reset)
    NextStopSign.reset(); // Explicitly reset signs (text, animations, perspective)
}