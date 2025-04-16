// Coordinates the visual aspects of ACTIVE GAMEPLAY by interacting with specialized UI modules.

import * as TrolleyView from './trolley_view.js';
import * as WindowManager from './window_manager.js';
import * as NextStopSign from './next_stop_sign.js';
import * as Effects from './effects.js';
import * as ConsoleManager from './console_manager.js'; // Added
import * as GameState from '../game_logic/game_state.js';
import * as QuizOverView from './quiz_over_view.js'; // Keep for init
import * as ScreenManager from './screen_manager.js'; // Keep for init
import * as TransitionManager from './transition_manager.js'; // Keep for init


// --- Initialization ---

/**
 * Initializes the View Manager and its core sub-modules needed for displaying game content.
 * Called once by main.js on startup.
 */
export function initViewManager() {
    console.log("View Manager: Initializing UI Modules...");

    // Initialize modules managed/coordinated by ViewManager
    TrolleyView.init();
    WindowManager.init();
    NextStopSign.init();
    Effects.init();
    ConsoleManager.init(); // Initialize console elements (captions, round counter)

    // Initialize modules that manage overall screen flow or specific screens
    QuizOverView.init();
    ScreenManager.init();
    TransitionManager.init();
}

// --- Active Gameplay View Updates ---

/**
 * Prepares the *visual* elements for a new round *during active gameplay*.
 * This is called by RoundManager *after* transitions are complete.
 * @param {Object} scenario - The scenario data for the new round.
 * @param {string} activeTrack - The initial track for the round.
 * @param {boolean} generateImages - Whether to generate images.
 * @param {number} roundNumber - The current round number.
 * @param {number} totalRounds - The total number of rounds for the quiz.
 */
export function prepareRoundVisuals(scenario, activeTrack, generateImages, roundNumber, totalRounds) {
    console.log("ViewManager: Preparing visuals for new round.");

    // Reset effects from previous round *before* showing new content.
    Effects.resetWiper();

    // Update core visuals
    TrolleyView.setVisualState(activeTrack); // Set initial trolley orientation/windshield
    WindowManager.updateViews(scenario, generateImages, true, scenario.id); // Update window content
    ConsoleManager.updateCaptions(scenario); // Update console captions
    ConsoleManager.updateRoundCounter(roundNumber, totalRounds); // Update round counter

    // Set initial zoom and perspective state (time = full duration)
    const roundDuration = GameState.getCurrentRoundDuration();
    updateZoom(roundDuration, roundDuration, activeTrack); // Update zoom + sign perspective

    // Ensure appropriate UI elements are visible/hidden
    ConsoleManager.showRoundCounter();
    ScreenManager.updatePauseButtonVisibility(true); // Show pause button
    // Next/Start round button visibility is handled by TransitionManager
}

/**
 * Updates the zoom/perspective effect on the window images based on time remaining.
 * Delegates the actual DOM manipulation to WindowManager and NextStopSign.
 * @param {number} timeLeft - Time remaining in the current round.
 * @param {number} totalDuration - Total duration of the round timer.
 * @param {string} activeTrack - The track the trolley is heading towards ('A' or 'B').
 */
export function updateZoom(timeLeft, totalDuration, activeTrack) {
    // Update window zoom/perspective
    WindowManager.updateZoom(timeLeft, totalDuration, activeTrack);
    // Update sign perspective based on active track
    NextStopSign.updateSignPerspective(activeTrack);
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

// --- End of Round ---

/**
 * Triggers the visual effects for the end of a round (explosion and blood).
 * Delegates to the Effects module.
 */
export function triggerEndRoundEffects() {
    console.log("ViewManager: Triggering end round effects (visual only).");
    Effects.triggerExplosionEffect();
}

// --- Reset ---

/**
 * Resets the core game view elements to a neutral state.
 * Called by RoundManager at the start of a new game session.
 */
export function resetGameView() {
    console.log("View Manager: Resetting core game view state.");
    WindowManager.reset();      // Reset windows (zoom, content)
    TrolleyView.reset();        // Reset trolley/windshield visuals
    Effects.resetWiper();       // Reset effects (particles, blood, wiper)
    NextStopSign.reset();       // Reset signs (text, animations, perspective)
    ConsoleManager.reset();     // Reset console (captions, round counter)
}