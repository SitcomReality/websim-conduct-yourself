// Manages updating the visual aspects of the game interface by coordinating other UI modules.

import { config } from 'config'; // Use import map key
import * as Effects from './effects.js'; // Use relative path
import * as TrolleyView from './trolley_view.js';
import * as WindowManager from './window_manager.js';
import * as NextStopSign from './next_stop_sign.js'; // Use relative path


// --- Module State ---
let nextRoundButton = null;
let storedPrepareNextRoundCallback = null; // Stores the function to prepare the next round
let quizOverScreen = null; // Reference to the quiz over screen
let finalScoresContainer = null; // Reference to the final scores container
let roundCounterDisplay = null; // Reference to the round counter display span
let roundNumberElement = null; // Reference to the round number element
let totalRoundsElement = null; // Reference to the total rounds element

// --- Initialization ---

/**
 * Initializes the View Manager and its sub-modules. Called once by GameManager on startup.
 */
export function initViewManager() {
    console.log("View Manager: Initializing...");
    nextRoundButton = document.getElementById('next-round-button');
    quizOverScreen = document.getElementById('quiz-over-screen');
    finalScoresContainer = document.getElementById('final-scores-container');
    roundCounterDisplay = document.getElementById('round-counter-display');
    roundNumberElement = document.getElementById('round-number');
    totalRoundsElement = document.getElementById('total-rounds');


    if (!nextRoundButton) {
        console.error("ViewManager: Next Round button not found!");
    } else {
        // Ensure button is hidden and disabled initially
        nextRoundButton.classList.add('hidden');
        nextRoundButton.disabled = true;
    }
    if (!quizOverScreen) {
        console.error("ViewManager: Quiz Over screen not found!");
    }
    if (!finalScoresContainer) {
        console.error("ViewManager: Final Scores container not found!");
    }
     if (!roundCounterDisplay || !roundNumberElement || !totalRoundsElement) {
        console.error("ViewManager: Round counter elements not found!");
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
 * @param {string} gameMode - The current game mode ('infinite' or 'quiz').
 * @param {number} roundNumber - The current round number.
 * @param {number} totalRounds - The total number of rounds (for quiz mode).
 */
export function prepareRound(scenario, activeTrack, generateImages, gameMode, roundNumber, totalRounds) {
    Effects.resetWiper(); // Ensure wiper is in the starting position and particles/blood are cleared
    TrolleyView.setVisualState(activeTrack); // Set initial trolley orientation/windshield
    WindowManager.updateViews(scenario, generateImages, true, scenario.id); // Update window content (pass game state)

    // Determine the correct timer duration for the zoom calculation based on game mode
    let roundDuration = config.INFINITE_TIMER_DURATION;
    if (gameMode === 'quiz') {
        roundDuration = Math.max(1, config.QUIZ_INITIAL_TIMER - (roundNumber - 1));
    }

    // Set initial zoom and perspective state (time = full duration)
    updateZoom(roundDuration, roundDuration, activeTrack); // Use updateZoom to handle both zoom and sign perspective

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
 * Waits for blood animation before showing the 'Next Round' button.
 * Stores the callback function to be executed when the effects are done OR the button is pressed.
 * @param {Function | null} onPrepareNextRoundCallback - Function to call to start preparing the next round (includes generation/preloading). Can be null if auto-plowing.
 */
export function triggerEndRoundEffects(onPrepareNextRoundCallback) {
    console.log("ViewManager: Triggering end round effects.");
    if (nextRoundButton) {
        nextRoundButton.classList.add('hidden'); // Ensure hidden at start
        nextRoundButton.disabled = true;
    }
    storedPrepareNextRoundCallback = onPrepareNextRoundCallback; // Store the callback for later (used by button press)

    // Trigger particle explosion AND blood drip
    Effects.triggerExplosionEffect();

    // --- State flag for button enable ---
    let bloodAnimationComplete = false; // Flag for 3s blood drip timeout

    // --- Timeout Logic ---
    // Timeout: Waits for the duration of the blood drip animation (3 seconds)
    const bloodTimeoutId = setTimeout(() => {
        console.log("ViewManager: Blood animation duration complete (3s elapsed).");
        bloodAnimationComplete = true;
        // If auto-plow is NOT enabled, check if we can show the button now
        // Check checkbox directly here in case settings change mid-game (unlikely but possible)
        const autoPlow = document.getElementById('toggle-auto-plow-checkbox')?.checked;
        if (!autoPlow) {
            checkEnableNextRoundButton(); // Check if button can be enabled now
        }
    }, 3000); // 3 seconds for blood drip

    // --- Check and Enable Next Round Button ---
    // Function to check if all conditions are met to show/enable the button
    function checkEnableNextRoundButton() {
        console.log(`ViewManager: checkEnableNextRoundButton called. Condition: bloodAnim=${bloodAnimationComplete}`);
        // Check condition: blood animation finished AND button exists
        if (bloodAnimationComplete && nextRoundButton) {
            console.log("ViewManager: Enabling Next Round button.");
            nextRoundButton.classList.remove('hidden');
            nextRoundButton.disabled = false;
        } else {
             // Log why button isn't enabling yet (for debugging)
             if (!bloodAnimationComplete) console.log("ViewManager: Next Round button not enabled yet (blood effect ongoing).");
             if (!nextRoundButton) console.warn("Next Round button not found in checkEnableNextRoundButton");
        }
    }

    // Call checkEnableNextRoundButton immediately ONLY IF auto-plow is OFF
    // If auto-plow is on, the button never gets enabled.
     const autoPlow = document.getElementById('toggle-auto-plow-checkbox')?.checked;
    if (!autoPlow) {
        checkEnableNextRoundButton();
    } else {
        // Ensure the timeout is cleared if auto-plow IS enabled, as the button enable check won't be needed
        // Note: The wipe/callback logic in GameManager handles proceeding automatically.
         // clearTimeout(bloodTimeoutId); // No, keep timeout, it just doesn't enable button
    }
}

/**
 * Called when the "Next Round" button is clicked.
 * Hides the button and triggers the wipe effect, passing the stored callback to start next round prep.
 */
export function proceedToNextRound() {
    if (!storedPrepareNextRoundCallback) {
        console.error("ViewManager: Proceed to next round called, but no callback stored!");
        return;
    }
    if (nextRoundButton) {
        nextRoundButton.classList.add('hidden');
        nextRoundButton.disabled = true;
    }

    console.log("ViewManager: Proceeding to next round preparation, triggering wipe...");
    // Trigger the wipe, passing the callback that starts the next round preparation
    Effects.triggerWipe(storedPrepareNextRoundCallback);
    storedPrepareNextRoundCallback = null; // Clear the stored callback after use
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
    storedPrepareNextRoundCallback = null; // Clear any pending callback

    WindowManager.reset(); // Reset windows (zoom, content) - DOES NOT clear cache
    TrolleyView.reset(); // Reset trolley/windshield visuals
    Effects.resetWiper(); // Reset effects (includes particle system reset AND explicit blood reset)
    NextStopSign.reset(); // Explicitly reset signs (text, animations, perspective)

    // Hide the quiz over screen and round counter
    if (quizOverScreen) quizOverScreen.classList.add('hidden');
    if (roundCounterDisplay) roundCounterDisplay.classList.add('hidden');
}

/**
 * Displays the Quiz Over screen and populates it with final scores.
 * @param {Object} finalScores - The final scores object from PlayerState.
 */
export function showQuizOverScreen(finalScores) {
    if (!quizOverScreen || !finalScoresContainer) {
        console.error("Cannot show Quiz Over screen, elements missing.");
        return;
    }

    console.log("ViewManager: Showing Quiz Over screen.");

    // Clear previous scores
    finalScoresContainer.innerHTML = '';

    // Populate final scores
    for (const philosophy in finalScores) {
        // Use philosophyRules to get the displayName if available
        const displayName = philosophy.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()); // Basic formatting as fallback
        const scoreValue = finalScores[philosophy];
        const elementId = `final-score-${philosophy.toLowerCase().replace(/ /g, '_')}`; // Unique ID

        const scoreItemDiv = document.createElement('div');
        scoreItemDiv.classList.add('score-item');

        scoreItemDiv.textContent = `${displayName}: `;

        const scoreElement = document.createElement('span');
        scoreElement.id = elementId;
        scoreElement.textContent = scoreValue.toFixed(0); // Display rounded score

        scoreItemDiv.appendChild(scoreElement);
        finalScoresContainer.appendChild(scoreItemDiv);
    }

    // Hide game elements and show the quiz over screen
    const gameContainer = document.getElementById('game-container');
    const pauseButton = document.getElementById('pause-button');
    if (gameContainer) gameContainer.classList.add('hidden');
    if (pauseButton) pauseButton.classList.add('hidden');
    quizOverScreen.classList.remove('hidden');
}