// Manages updating the visual aspects of the game interface by coordinating other UI modules.

import { config } from 'config'; // Use import map key
import * as Effects from './effects.js'; // Use relative path
import * as TrolleyView from './trolley_view.js';
import * as WindowManager from './window_manager.js';
import * as NextStopSign from 'next_stop_sign'; // Use relative path
import * as RoundManager from '../game_logic/round_manager.js'; // Import RoundManager to call startRoundWithScenario
import * as QuizOverView from './quiz_over_view.js'; // Import the new Quiz Over module

// --- Module State ---
let nextRoundButton = null;
let preparedScenarioForNextRound = null; // Stores the scenario object prepared before the button/wipe
// References removed, managed by QuizOverView now
// let quizOverScreen = null;
// let finalScoresContainer = null;
let roundCounterDisplay = null; // Reference to the round counter display span
let roundNumberElement = null; // Reference to the round number element
let totalRoundsElement = null; // Reference to the total rounds element
let captionLeftTextElement = null; // Reference for left caption text span
let captionRightTextElement = null; // Reference for right caption text span

// --- Initialization ---

/**
 * Initializes the View Manager and its sub-modules. Called once by RoundManager on startup.
 */
export function initViewManager() {
    console.log("View Manager: Initializing...");
    nextRoundButton = document.getElementById('next-round-button');
    // QuizOverScreen references removed, initialized in QuizOverView.init()
    roundCounterDisplay = document.getElementById('round-counter-display');
    roundNumberElement = document.getElementById('round-number');
    totalRoundsElement = document.getElementById('total-rounds');
    // Get the inner text span elements for updating
    captionLeftTextElement = document.querySelector('#caption-left .caption-text');
    captionRightTextElement = document.querySelector('#caption-right .caption-text');

    if (!nextRoundButton) {
        console.error("ViewManager: Next Round button not found!");
    } else {
        // Ensure button is hidden and disabled initially
        nextRoundButton.classList.add('hidden');
        nextRoundButton.disabled = true;
    }
    // Removed QuizOverScreen checks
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
}

// --- View Update Functions ---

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

// --- Round Lifecycle Functions ---

/**
 * Prepares the *visual* elements for a new round using a pre-generated scenario.
 * This is called by RoundManager *after* the wipe transition.
 * @param {Object} scenario - The scenario data for the new round.
 * @param {string} activeTrack - The initial track for the round.
 * @param {boolean} generateImages - Whether to generate images.
 * @param {string} gameMode - The current game mode ('infinite' or 'quiz').
 * @param {number} roundNumber - The current round number.
 * @param {number} totalRounds - The total number of rounds (for quiz mode).
 */
export function prepareRoundVisuals(scenario, activeTrack, generateImages, gameMode, roundNumber, totalRounds) {
    console.log("ViewManager: Preparing visuals for new round.");
    // NOTE: Wiper/effect reset should happen before the wipe starts, ideally in `proceedToNextRound` or `triggerAutoWipeAndStart`.
    // Effects.resetWiper(); // Now handled before wipe

    TrolleyView.setVisualState(activeTrack); // Set initial trolley orientation/windshield
    WindowManager.updateViews(scenario, generateImages, true, scenario.id); // Update window content (pass game state)

    // Determine the correct timer duration for the zoom calculation based on game mode
    let roundDuration = config.INFINITE_TIMER_DURATION;
    if (gameMode === 'quiz') {
        roundDuration = Math.max(1, config.QUIZ_INITIAL_TIMER - (roundNumber - 1));
    }

    // Set initial zoom and perspective state (time = full duration)
    updateZoom(scenario, roundDuration, roundDuration, activeTrack); // Pass scenario here

    // Update round counter display based on game mode
    if (gameMode === 'quiz' && roundCounterDisplay && roundNumberElement && totalRoundsElement) {
        roundNumberElement.textContent = roundNumber;
        totalRoundsElement.textContent = totalRounds;
        roundCounterDisplay.classList.remove('hidden');
    } else if (roundCounterDisplay) {
        roundCounterDisplay.classList.add('hidden');
    }

    // Hide the "Next Round" button if it was somehow visible
    if (nextRoundButton) {
        nextRoundButton.classList.add('hidden');
        nextRoundButton.disabled = true;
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
 * Displays a "Generating..." state on the Next Round button.
 * Called by RoundManager when image generation starts.
 */
export function showGeneratingState() {
    if (nextRoundButton) {
        nextRoundButton.textContent = "Generating...";
        nextRoundButton.disabled = true; // Ensure it's disabled
        // Keep it hidden visually, the text change is just an indicator
        // nextRoundButton.classList.remove('hidden'); // No - keep hidden
    }
}

/**
 * Resets the Next Round button text and state after generation finishes.
 * Called by RoundManager before showing the button or starting the auto-wipe.
 */
export function hideGeneratingState() {
    if (nextRoundButton) {
        nextRoundButton.textContent = "Next Round";
        // Disabled state will be handled by showNextRoundButton or remain disabled if auto-wiping
    }
}

/**
 * Makes the "Next Round" button visible and stores the prepared scenario.
 * Called by RoundManager after scenario/image preparation is complete (if auto-plow is off).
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
 * Called when the "Next Round" button is clicked.
 * Hides the button and triggers the wipe effect, which will then call startNextRoundVisuals on completion.
 */
export function proceedToNextRound() {
    if (!preparedScenarioForNextRound) {
        console.error("ViewManager: Proceed to next round called, but no scenario stored!");
        return;
    }
    if (nextRoundButton) {
        nextRoundButton.classList.add('hidden');
        nextRoundButton.disabled = true;
    }

    console.log("ViewManager: Proceeding to next round, triggering wipe...");
    // Reset effects *before* starting the wipe
    Effects.resetWiper();
    // Trigger the wipe, passing the function to start the next round visually as the callback
    Effects.triggerWipe(startNextRoundVisuals);
}

/**
 * Triggers the wipe automatically and stores the scenario.
 * Called by RoundManager after scenario/image preparation is complete (if auto-plow is on).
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
        nextRoundButton.textContent = "Next Round";
    }
    preparedScenarioForNextRound = null; // Clear any pending scenario

    WindowManager.reset(); // Reset windows (zoom, content) - DOES NOT clear cache
    TrolleyView.reset(); // Reset trolley/windshield visuals
    Effects.resetWiper(); // Reset effects (includes particle system reset AND explicit blood reset)
    NextStopSign.reset(); // Explicitly reset signs (text, animations, perspective)
    QuizOverView.hide(); // Use the new module to hide the quiz over screen
    // Hide the quiz over screen and round counter (Moved QuizOverView call above)
    // if (quizOverScreen) quizOverScreen.classList.add('hidden');
    if (roundCounterDisplay) roundCounterDisplay.classList.add('hidden');

    // Clear console captions
    if (captionLeftTextElement) captionLeftTextElement.textContent = "";
    if (captionRightTextElement) captionRightTextElement.textContent = "";
}

/**
 * Displays the Quiz Over screen and populates it with final scores.
 * Delegates the work to the new QuizOverView module.
 * @param {Object} finalScores - The final scores object from PlayerState.
 */
export function showQuizOverScreen(finalScores) {
    console.log("ViewManager: Requesting Quiz Over screen display.");
    QuizOverView.show(finalScores); // Call the show method of the new module

    // Hide game elements
    const gameContainer = document.getElementById('game-container');
    const pauseButton = document.getElementById('pause-button');
    if (gameContainer) gameContainer.classList.add('hidden');
    if (pauseButton) pauseButton.classList.add('hidden');
    // The quiz over screen is made visible by QuizOverView.show()
}