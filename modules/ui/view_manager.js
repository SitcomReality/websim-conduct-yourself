// Manages updating the visual aspects of the game interface by coordinating other UI modules.

import { config } from 'config'; 
import * as Effects from './effects.js'; 
import * as TrolleyView from './trolley_view.js';
import * as WindowManager from './window_manager.js';
import * as NextStopSign from 'next_stop_sign'; 
import * as RoundManager from '../game_logic/round_manager.js'; // Import RoundManager to call startRoundWithScenario
import * as QuizOverView from './quiz_over_view.js'; 
import * as GameState from '../game_logic/game_state.js'; 
import * as Tutorial from './tutorial.js'; // Added Tutorial import

// --- Module State ---
let gameContainer = null;
let splashScreen = null;
let pauseButton = null;
let nextRoundButton = null;
let preparedScenarioForNextRound = null; // Stores the scenario object prepared before the button/wipe
let roundCounterDisplay = null; // Reference to the round counter display span
let roundNumberElement = null; // Reference to the round number element
let totalRoundsElement = null; // Reference to the total rounds element
let captionLeftTextElement = null; // Reference for left caption text span
let captionRightTextElement = null; // Reference for right caption text span

// --- Initialization ---

/**
 * Initializes the View Manager and its sub-modules. Called once by main.js on startup.
 */
export function initViewManager() {
    console.log("View Manager: Initializing...");
    gameContainer = document.getElementById('game-container');
    splashScreen = document.getElementById('splash-screen');
    pauseButton = document.getElementById('pause-button');
    nextRoundButton = document.getElementById('next-round-button');
    roundCounterDisplay = document.getElementById('round-counter-display');
    roundNumberElement = document.getElementById('round-number');
    totalRoundsElement = document.getElementById('total-rounds');
    captionLeftTextElement = document.querySelector('#caption-left .caption-text');
    captionRightTextElement = document.querySelector('#caption-right .caption-text');

    if (!gameContainer) console.error("ViewManager: Game container not found!");
    if (!splashScreen) console.error("ViewManager: Splash screen not found!");
    if (!pauseButton) console.error("ViewManager: Pause button not found!");
    if (!nextRoundButton) {
        console.error("ViewManager: Next Round button not found!");
    } else {
        // Ensure button is hidden and disabled initially
        nextRoundButton.classList.add('hidden');
        nextRoundButton.disabled = true;
    }
    if (!roundCounterDisplay || !roundNumberElement || !totalRoundsElement) {
        console.error("ViewManager: Round counter elements not found!");
    }
    if (!captionLeftTextElement || !captionRightTextElement) {
        console.error("ViewManager: Console caption text elements not found!");
    }

    TrolleyView.init();
    WindowManager.init();
    NextStopSign.init();
    Effects.init(); // Initialize effects (includes particle system init)
    QuizOverView.init(); // Initialize the Quiz Over module
    Tutorial.init(); // Initialize the Tutorial module
}

// --- View Update Functions (Restored and Integrated) ---

/**
 * Updates the zoom/perspective effect on the window images based on time remaining.
 * Delegates the actual DOM manipulation to WindowManager.
 * Also updates the perspective state of the Next Stop Signs and console captions.
 * @param {Object} scenario - The current scenario data.
 * @param {number} timeLeft - Time remaining in the current round.
 * @param {number} totalDuration - Total duration of the round timer.
 * @param {string} activeTrack - The track the trolley is heading towards ('A' or 'B').
 */
export function updateZoom(scenario, timeLeft, totalDuration, activeTrack) {
    WindowManager.updateZoom(timeLeft, totalDuration, activeTrack);
    // Also update sign perspective based on active track
    NextStopSign.updateSignPerspective(activeTrack);

    // Update console captions - Clear both first
    if (captionLeftTextElement) captionLeftTextElement.textContent = "";
    if (captionRightTextElement) captionRightTextElement.textContent = "";

    // Update captions based on scenario data
    // Check if scenario and track data exist before accessing properties
    if (scenario && scenario.track_a && captionLeftTextElement) {
        captionLeftTextElement.textContent = scenario.track_a.description_prompt || "Error: No Prompt";
    }
    if (scenario && scenario.track_b && captionRightTextElement) {
        captionRightTextElement.textContent = scenario.track_b.description_prompt || "Error: No Prompt";
    }
}

// --- Round Lifecycle Functions (Restored and Integrated) ---

/**
 * Prepares the *visual* elements for a new round using a pre-generated scenario.
 * This is called by RoundManager *after* the wipe transition or directly for the first round.
 * @param {Object} scenario - The scenario data for the new round.
 * @param {string} activeTrack - The initial track for the round.
 * @param {boolean} generateImages - Whether to generate images.
 * @param {number} roundNumber - The current round number.
 * @param {number} totalRounds - The total number of rounds for the quiz.
 */
export function prepareRoundVisuals(scenario, activeTrack, generateImages, roundNumber, totalRounds) {
    console.log("ViewManager: Preparing visuals for new round.");

    // Reset effects *before* showing new content (critical after a round ends)
    // This ensures particles/blood are cleared if transitioning normally.
    // If it's the first round, resetWiper does nothing harmful.
    Effects.resetWiper();

    TrolleyView.setVisualState(activeTrack); // Set initial trolley orientation/windshield
    WindowManager.updateViews(scenario, generateImages, true, scenario.id); // Update window content (pass game state)

    // Get the correct timer duration for the zoom calculation from GameState
    const roundDuration = GameState.getCurrentRoundDuration();

    // Set initial zoom and perspective state (time = full duration)
    updateZoom(scenario, roundDuration, roundDuration, activeTrack); // Pass scenario here

    // Update round counter display (always quiz mode now)
    if (roundCounterDisplay && roundNumberElement && totalRoundsElement) {
        roundNumberElement.textContent = roundNumber;
        totalRoundsElement.textContent = totalRounds;
        roundCounterDisplay.classList.remove('hidden');
    }

    // Hide the "Next Round" or "Start Round" button if it was somehow visible
    if (nextRoundButton) {
        nextRoundButton.classList.add('hidden');
        nextRoundButton.disabled = true;
    }
    // Show the pause button now that the game view is active
    if (pauseButton) {
        pauseButton.classList.remove('hidden');
    }
}

/**
 * Updates the view when the player switches tracks mid-round.
 * @param {Object} scenario - The current scenario data.
 * @param {string} newActiveTrack - The track the player switched to.
 * @param {number} timeLeft - Current time left for zoom calculation.
 * @param {number} totalDuration - Total round duration.
 */
export function switchTrackView(scenario, newActiveTrack, timeLeft, totalDuration) {
    TrolleyView.setVisualState(newActiveTrack); // Update trolley orientation/windshield
    updateZoom(scenario, timeLeft, totalDuration, newActiveTrack); // Update window zoom AND sign perspective
}

/**
 * Triggers the visual effects for the end of a round (explosion and blood).
 */
export function triggerEndRoundEffects() {
    console.log("ViewManager: Triggering end round effects (visual only).");
    if (nextRoundButton) {
        nextRoundButton.classList.add('hidden'); // Ensure button is hidden
        nextRoundButton.disabled = true;
    }
    // Trigger particle explosion AND blood drip
    Effects.triggerExplosionEffect();
    // The timeout to start next round prep is now handled in RoundManager.endRound
}

/**
 * Displays a "Generating..." state on the Next Round or Start Round button.
 * Called by RoundManager when image generation starts.
 */
export function showGeneratingState() {
    if (nextRoundButton) {
        nextRoundButton.textContent = "Generating...";
        nextRoundButton.disabled = true; // Ensure it's disabled
        // Keep it hidden visually for regular rounds, button only shown when ready or on first round
        nextRoundButton.classList.add('hidden');
    }
    // For first round, update splash screen button
    const startGameButton = document.getElementById('start-game-button');
    if (startGameButton && !splashScreen.classList.contains('hidden')) {
        startGameButton.textContent = "Loading...";
        startGameButton.disabled = true;
    }
}

/**
 * Resets the Next Round/Start Round button text and state after generation finishes.
 * Called by RoundManager before showing the button or starting the auto-wipe.
 */
export function hideGeneratingState() {
    // Reset next round button (even if hidden)
    if (nextRoundButton) {
        nextRoundButton.textContent = "Next Round";
        // Disabled state will be handled by showNextRoundButton or remain disabled if auto-wiping
    }
    // Reset splash screen button (if visible)
    const startGameButton = document.getElementById('start-game-button');
     if (startGameButton && !splashScreen.classList.contains('hidden')) {
        startGameButton.textContent = "Begin";
        // Keep disabled until the next step decides whether to show Start Round or auto-start
    }
}

/**
 * Shows the "Start Round" button for the first round.
 * Called by RoundManager after first round prep is complete (if auto-plow is off).
 * @param {Object} scenario - The prepared scenario object.
 */
export function showStartRoundButton(scenario) {
    if (!scenario) {
        console.error("ViewManager: showStartRoundButton called with no scenario!");
        return;
    }
    console.log("ViewManager: Showing Start Round button for first round.");
    preparedScenarioForNextRound = scenario; // Store the prepared scenario

    // Use the 'nextRoundButton' element, but change its text
    if (nextRoundButton) {
        nextRoundButton.textContent = "Start Round"; // <-- Change text
        nextRoundButton.classList.remove('hidden');
        nextRoundButton.disabled = false; // Enable the button
    } else {
        console.error("ViewManager: Next Round button element not found, cannot show Start Round!");
    }

    // Hide splash, show game container
    if (splashScreen) splashScreen.classList.add('hidden');
    if (gameContainer) gameContainer.classList.remove('hidden');
    // Don't show pause button yet, show it in prepareRoundVisuals
}

/**
 * Makes the "Next Round" button visible and stores the prepared scenario.
 * Called by RoundManager after scenario/image preparation is complete (for subsequent rounds, if auto-plow is off).
 * @param {Object} scenario - The prepared scenario object.
 */
export function showNextRoundButton(scenario) {
    if (!scenario) {
        console.error("ViewManager: showNextRoundButton called with no scenario!");
        return;
    }
    console.log("ViewManager: Showing Next Round button.");
    preparedScenarioForNextRound = scenario; // Store the prepared scenario

    if (nextRoundButton) {
        nextRoundButton.textContent = "Next Round"; // Ensure correct text
        nextRoundButton.classList.remove('hidden');
        nextRoundButton.disabled = false; // Enable the button
    } else {
        console.error("ViewManager: Next Round button not found, cannot show!");
    }
    // Game container should already be visible here
}

/**
 * Internal function passed as a callback to the wipe effect.
 * Calls RoundManager to start the next round visually using the stored scenario.
 */
function startNextRoundVisuals() {
    console.log("ViewManager: Wipe complete. Starting next round visuals.");
    if (!preparedScenarioForNextRound) {
        console.error("ViewManager: Wipe finished, but no prepared scenario found!");
        // Handle error state? Reset?
        return;
    }
    // Call RoundManager to handle the logic of actually starting the round
    RoundManager.startRoundWithScenario(preparedScenarioForNextRound);
    preparedScenarioForNextRound = null; // Clear the stored scenario after use
}

/**
 * Called when the "Next Round" or "Start Round" button is clicked.
 * Hides the button and triggers the appropriate transition (wipe or direct start).
 */
export function proceedToNextRound() {
    if (!preparedScenarioForNextRound) {
        console.error("ViewManager: Proceed called, but no scenario stored!");
        return;
    }

    // Hide button immediately
    if (nextRoundButton) {
        nextRoundButton.classList.add('hidden');
        nextRoundButton.disabled = true;
    }

    // Determine if it's the first round by checking the button text or game state
    const isFirstRoundStart = (nextRoundButton && nextRoundButton.textContent === "Start Round") || GameState.getRoundNumber() === 0;

    if (isFirstRoundStart) {
        console.log("ViewManager: 'Start Round' button clicked. Starting round directly.");
        // Directly start the first round's visuals without a wipe
        startNextRoundVisuals(); // This calls RoundManager.startRoundWithScenario
    } else {
        console.log("ViewManager: 'Next Round' button clicked. Triggering wipe...");
        // Reset effects *before* starting the wipe for subsequent rounds
        Effects.resetWiper();
        // Trigger the wipe, passing the function to start the next round visually as the callback
        Effects.triggerWipe(startNextRoundVisuals);
    }
}

/**
 * Starts the first round directly without a wipe.
 * Called by RoundManager after first round prep is complete (if auto-plow is on).
 * @param {Object} scenario - The prepared scenario object.
 */
export function startFirstRoundDirectly(scenario) {
    if (!scenario) {
        console.error("ViewManager: startFirstRoundDirectly called with no scenario!");
        return;
    }
    console.log("ViewManager: Starting first round directly (auto-plow).");
    preparedScenarioForNextRound = scenario; // Store the prepared scenario

    // Hide splash, show game container
    if (splashScreen) splashScreen.classList.add('hidden');
    if (gameContainer) gameContainer.classList.remove('hidden');
    // Don't show pause button yet, show it in prepareRoundVisuals

    // Directly call the function to start the round visuals
    startNextRoundVisuals();
}

/**
 * Triggers the wipe automatically and stores the scenario.
 * Called by RoundManager after scenario/image preparation is complete (for subsequent rounds, if auto-plow is on).
 * @param {Object} scenario - The prepared scenario object.
 */
export function triggerAutoWipeAndStart(scenario) {
     if (!scenario) {
        console.error("ViewManager: triggerAutoWipeAndStart called with no scenario!");
        return;
    }
    console.log("ViewManager: Triggering automatic wipe...");
    preparedScenarioForNextRound = scenario; // Store the prepared scenario

    // Ensure button state is reset even if not shown
    if (nextRoundButton) {
        nextRoundButton.textContent = "Next Round";
        nextRoundButton.disabled = true;
        nextRoundButton.classList.add('hidden');
    }

    // Reset effects *before* starting the wipe
    Effects.resetWiper();
    // Trigger the wipe, passing the function to start the next round visually as the callback
    Effects.triggerWipe(startNextRoundVisuals);
}

/**
 * Resets the view elements to a neutral state by coordinating sub-modules.
 */
export function resetView() {
    console.log("View Manager: Resetting view state.");
    // Hide and disable the next round button, reset text
    if (nextRoundButton) {
        nextRoundButton.classList.add('hidden');
        nextRoundButton.disabled = true;
        nextRoundButton.textContent = "Next Round"; // Reset text just in case
    }
    preparedScenarioForNextRound = null; // Clear any pending scenario

    WindowManager.reset(); // Reset windows (zoom, content) - DOES NOT clear cache
    TrolleyView.reset(); // Reset trolley/windshield visuals
    Effects.resetWiper(); // Reset effects (includes particle system reset AND explicit blood reset)
    NextStopSign.reset(); // Explicitly reset signs (text, animations, perspective)
    QuizOverView.hide(); // Use the new module to hide the quiz over screen
    Tutorial.hide(); // Ensure tutorial is hidden on reset
    if (roundCounterDisplay) roundCounterDisplay.classList.add('hidden');

    // Clear console captions
    if (captionLeftTextElement) captionLeftTextElement.textContent = "";
    if (captionRightTextElement) captionRightTextElement.textContent = "";

    // Hide pause button on reset
    if (pauseButton) pauseButton.classList.add('hidden');
    // Make sure game container is hidden on full reset (will be shown by start flow)
    if (gameContainer) gameContainer.classList.add('hidden');
}

/**
 * Displays the Quiz Over screen and populates it with final scores.
 * Delegates the work to the new QuizOverView module.
 * @param {Object} finalScores - The final scores object from PlayerState.
 */
export function showQuizOverScreen(finalScores) {
    console.log("ViewManager: Requesting Quiz Over screen display.");

    // Hide game elements *before* showing quiz over
    if (gameContainer) gameContainer.classList.add('hidden');
    if (pauseButton) pauseButton.classList.add('hidden');

    // Show quiz over screen
    QuizOverView.show(finalScores); // Call the show method of the new module
}