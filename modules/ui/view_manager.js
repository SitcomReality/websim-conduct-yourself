// Manages updating the visual aspects of the game interface by coordinating other UI modules.

import { config } from 'config'; 
import * as Effects from './effects.js'; 
import * as TrolleyView from './trolley_view.js';
import * as WindowManager from './window_manager.js';
import * as NextStopSign from './next_stop_sign.js';
import * as TimerDisplay from './console/timer_display.js'; 


// --- Module State ---
let nextRoundButton = null;
let storedNextRoundCallback = null; 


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

    // TimerDisplay is initialized within Dashboard.init now, but ensure other UI modules are init'd
    TrolleyView.init();
    WindowManager.init();
    NextStopSign.init();
    Effects.init(); 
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
    Effects.resetWiper(); 
    TrolleyView.setVisualState(activeTrack); 
    WindowManager.updateViews(scenario, generateImages, true, scenario.id); 
    // Set initial zoom and perspective state (time = full duration)
    updateZoom(config.TIMER_DURATION, config.TIMER_DURATION, activeTrack); 
    // Reset timer display style to default for the new round
    TimerDisplay.resetStyle();
    TimerDisplay.update(config.TIMER_DURATION); 
}

/**
 * Updates the view when the player switches tracks mid-round.
 * @param {string} newActiveTrack - The track the player switched to.
 * @param {number} timeLeft - Current time left for zoom calculation.
 * @param {number} totalDuration - Total round duration.
 */
export function switchTrackView(newActiveTrack, timeLeft, totalDuration) {
    TrolleyView.setVisualState(newActiveTrack); 
    updateZoom(timeLeft, totalDuration, newActiveTrack); 
}