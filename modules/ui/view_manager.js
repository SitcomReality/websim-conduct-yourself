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
 * @param {Function} onCompleteCallback - Function to call after the wipe animation finishes.
 */
export function triggerEndRoundEffects(onCompleteCallback) {
    console.log("ViewManager: Triggering explosion effect.");
    // Trigger particle explosion instead of the old splat
    Effects.triggerExplosionEffect();
    // Delay the wipe slightly after the explosion starts
    console.log("ViewManager: Scheduling wipe effect.");
    setTimeout(() => {
        console.log("ViewManager: Triggering wipe effect.");
        // Define a wrapper callback to log before calling the original
        const wrappedCallback = () => {
            console.log("ViewManager: Received wipe complete callback from Effects.");
            onCompleteCallback();
        };
        Effects.triggerWipe(wrappedCallback); // Pass the wrapped callback to the wipe function
    }, 300); // Adjust delay as needed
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