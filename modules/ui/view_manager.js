// Manages updating the visual aspects of the game interface by coordinating other UI modules.

import { config } from 'config'; // Use import map key
import * as Effects from './effects.js'; // Use relative path
import * as TrolleyView from './trolley_view.js';
import * as WindowManager from './window_manager.js';
import * as NextStopSign from 'next_stop_sign'; // Use relative path
import * as RoundManager from '../game_logic/round_manager.js'; // Import RoundManager to call startRoundWithScenario
import * as QuizOverView from './quiz_over_view.js'; // Import the new Quiz Over module
import * as GameState from '../game_logic/game_state.js'; // Import GameState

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
}