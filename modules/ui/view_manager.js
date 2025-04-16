// Manages updating the visual aspects of the game interface by coordinating other UI modules.

import { config } from 'config'; 
import * as Effects from './effects.js'; 
import * as TrolleyView from './trolley_view.js';
import * as WindowManager from './window_manager.js';
import * as NextStopSign from 'next_stop_sign'; 
import * as RoundManager from 'round_manager'; 
import * as QuizOverView from './quiz_over_view.js'; 
import * as GameState from '../game_logic/game_state.js'; 
import * as Main from '../../main.js'; 

// --- Module State ---
let gameContainer = null;
let splashScreen = null;
let nextRoundButton = null;
let preparedScenarioForNextRound = null; 
let roundCounterDisplay = null; 
let roundNumberElement = null; 
let totalRoundsElement = null; 
let captionLeftTextElement = null; 
let captionRightTextElement = null; 
let resultLeftElement = null; 
let resultRightElement = null; 

// --- Initialization ---

/**
 * Initializes the View Manager and its sub-modules. Called once by main.js on startup.
 */
export function initViewManager() {
    console.log("View Manager: Initializing...");
    gameContainer = document.getElementById('game-container');
    splashScreen = document.getElementById('splash-screen');
    nextRoundButton = document.getElementById('next-round-button');
    roundCounterDisplay = document.getElementById('round-counter-display');
    roundNumberElement = document.getElementById('round-number');
    totalRoundsElement = document.getElementById('total-rounds');
    captionLeftTextElement = document.querySelector('#caption-left .caption-text');
    captionRightTextElement = document.querySelector('#caption-right .caption-text');
    resultLeftElement = document.getElementById('result-left'); 
    resultRightElement = document.getElementById('result-right'); 

    if (!gameContainer) console.error("ViewManager: Game container not found!");
    if (!splashScreen) console.error("ViewManager: Splash screen not found!");
    if (!nextRoundButton) {
        console.error("ViewManager: Next Round button not found!");
    } else {
        nextRoundButton.classList.add('hidden');
        nextRoundButton.disabled = true;
    }
    if (!roundCounterDisplay || !roundNumberElement || !totalRoundsElement) {
        console.error("ViewManager: Round counter elements not found!");
    }
    if (!captionLeftTextElement || !captionRightTextElement) {
        console.error("ViewManager: Console caption text elements not found!");
    }
    if (!resultLeftElement || !resultRightElement) {
        console.error("ViewManager: Console result indicator elements not found!"); 
    }

    TrolleyView.init();
    WindowManager.init();
    NextStopSign.init();
    Effects.init(); 
    QuizOverView.init(); 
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
    NextStopSign.updateSignPerspective(activeTrack);

    if (captionLeftTextElement) captionLeftTextElement.textContent = "";
    if (captionRightTextElement) captionRightTextElement.textContent = "";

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

    TrolleyView.setVisualState(activeTrack); 
    WindowManager.updateViews(scenario, generateImages, true, scenario.id); 

    const roundDuration = GameState.getCurrentRoundDuration();

    updateZoom(scenario, roundDuration, roundDuration, activeTrack); 

    if (roundCounterDisplay && roundNumberElement && totalRoundsElement) {
        roundNumberElement.textContent = roundNumber;
        totalRoundsElement.textContent = totalRounds;
        roundCounterDisplay.classList.remove('hidden');
    }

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
    TrolleyView.setVisualState(newActiveTrack); 
    updateZoom(scenario, newActiveTrack, timeLeft, totalDuration); 
}

/**
 * Triggers the visual effects for the end of a round (explosion, blood, and result indicators).
 */
export function triggerEndRoundEffects() {
    console.log("ViewManager: Triggering end round effects (visual only).");
    if (nextRoundButton) {
        nextRoundButton.classList.add('hidden'); 
        nextRoundButton.disabled = true;
    }

    Effects.triggerExplosionEffect();

    const chosenTrackId = GameState.getActiveTrack();
    if (resultLeftElement && resultRightElement) {
        resultLeftElement.classList.remove('hidden', 'visible', 'saved', 'sacrificed');
        resultRightElement.classList.remove('hidden', 'visible', 'saved', 'sacrificed');

        if (chosenTrackId === 'A') {
            resultLeftElement.textContent = "Sacrificed";
            resultLeftElement.classList.add('sacrificed');
            resultRightElement.textContent = "Saved";
            resultRightElement.classList.add('saved');
        } else if (chosenTrackId === 'B') {
            resultLeftElement.textContent = "Saved";
            resultLeftElement.classList.add('saved');
            resultRightElement.textContent = "Sacrificed";
            resultRightElement.classList.add('sacrificed');
        } else {
             console.warn("ViewManager: Invalid chosen track ID for end round effects:", chosenTrackId);
             return; 
        }

        requestAnimationFrame(() => {
            resultLeftElement.classList.add('visible');
            resultRightElement.classList.add('visible');
        });

    } else {
         console.error("ViewManager: Could not find result indicator elements to show.");
    }
}

/**
 * Displays a "Generating..." state on the Next Round or Start Round button.
 * Called by RoundManager when image generation starts.
 */
export function showGeneratingState() {
    if (nextRoundButton) {
        nextRoundButton.textContent = "Generating...";
        nextRoundButton.disabled = true; 
        nextRoundButton.classList.add('hidden');
    }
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
    if (nextRoundButton) {
        nextRoundButton.textContent = "Next Round";
    }
    const startGameButton = document.getElementById('start-game-button');
     if (startGameButton && !splashScreen.classList.contains('hidden')) {
        startGameButton.textContent = "Begin";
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
    preparedScenarioForNextRound = scenario; 

    resetView(); 

    if (nextRoundButton) {
        nextRoundButton.textContent = "Start Round"; 
        nextRoundButton.classList.remove('hidden');
        nextRoundButton.disabled = false; 
    } else {
        console.error("ViewManager: Next Round button element not found, cannot show Start Round!");
    }

    if (splashScreen) splashScreen.classList.add('hidden');
    if (gameContainer) gameContainer.classList.remove('hidden');

    Main.setLoadingComplete();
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
    preparedScenarioForNextRound = scenario; 

    resetView(); 

    if (nextRoundButton) {
        nextRoundButton.textContent = "Next Round"; 
        nextRoundButton.classList.remove('hidden');
        nextRoundButton.disabled = false; 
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
        return;
    }
    RoundManager.startRoundWithScenario(preparedScenarioForNextRound);
    preparedScenarioForNextRound = null; 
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

    if (nextRoundButton) {
        nextRoundButton.classList.add('hidden');
        nextRoundButton.disabled = true;
    }

    const isFirstRoundStart = (nextRoundButton && nextRoundButton.textContent === "Start Round") || GameState.getRoundNumber() === 1; 

    resetView();

    if (isFirstRoundStart) {
        console.log("ViewManager: 'Start Round' button clicked. Starting round directly.");
        startNextRoundVisuals(); 
    } else {
        console.log("ViewManager: 'Next Round' button clicked. Triggering wipe...");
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
    preparedScenarioForNextRound = scenario; 

    resetView(); 

    if (splashScreen) splashScreen.classList.add('hidden');
    if (gameContainer) gameContainer.classList.remove('hidden');

    startNextRoundVisuals();

    Main.setLoadingComplete();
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
    preparedScenarioForNextRound = scenario; 

    if (nextRoundButton) {
        nextRoundButton.textContent = "Next Round";
        nextRoundButton.disabled = true;
        nextRoundButton.classList.add('hidden');
    }

    resetView();

    Effects.triggerWipe(startNextRoundVisuals);
}

/**
 * Resets the view elements to a neutral state by coordinating sub-modules.
 * This is the function that was missing.
 */
export function resetView() {
    console.log("View Manager: Resetting view state.");
    if (nextRoundButton) {
        nextRoundButton.classList.add('hidden');
        nextRoundButton.disabled = true;
        nextRoundButton.textContent = "Next Round"; 
    }
    preparedScenarioForNextRound = null; 

    WindowManager.reset(); 
    TrolleyView.reset(); 
    Effects.resetWiper(); 
    NextStopSign.reset(); 
    QuizOverView.hide(); 
    if (roundCounterDisplay) roundCounterDisplay.classList.add('hidden');

    if (captionLeftTextElement) captionLeftTextElement.textContent = "";
    if (captionRightTextElement) captionRightTextElement.textContent = "";

    if (resultLeftElement) {
        resultLeftElement.classList.remove('visible');
        resultLeftElement.classList.add('hidden'); 
        resultLeftElement.textContent = ""; 
        resultLeftElement.classList.remove('saved', 'sacrificed'); 
    }
     if (resultRightElement) {
        resultRightElement.classList.remove('visible');
        resultRightElement.classList.add('hidden'); 
        resultRightElement.textContent = ""; 
        resultRightElement.classList.remove('saved', 'sacrificed'); 
    }
}

/**
 * Displays the Quiz Over screen and populates it with final scores.
 * Delegates the work to the new QuizOverView module.
 * @param {Object} finalScores - The final scores object from PlayerState.
 */
export function showQuizOverScreen(finalScores) {
    console.log("ViewManager: Requesting Quiz Over screen display.");

    resetView();

    if (gameContainer) gameContainer.classList.add('hidden');

    QuizOverView.show(finalScores); 
}