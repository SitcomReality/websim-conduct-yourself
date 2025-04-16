// Manages the visibility of top-level screens (Splash, Game, Quiz Over) and the Pause button.

import * as QuizOverView from './quiz_over_view.js';

// --- Module State ---
let splashScreen = null;
let gameContainer = null;
// quizOverScreen is managed internally by QuizOverView
let pauseButton = null;

/**
 * Initializes references to the main screen elements and the pause button.
 */
export function init() {
    console.log("Screen Manager: Initializing...");
    splashScreen = document.getElementById('splash-screen');
    gameContainer = document.getElementById('game-container');
    pauseButton = document.getElementById('pause-button');

    if (!splashScreen) console.error("ScreenManager: Splash screen element not found!");
    if (!gameContainer) console.error("ScreenManager: Game container element not found!");
    if (!pauseButton) console.error("ScreenManager: Pause button element not found!");

    // Ensure initial state is correct (splash visible, others hidden)
    hideAllScreens();
    if (splashScreen) splashScreen.classList.remove('hidden');
}

/**
 * Hides all primary screen containers and the pause button.
 */
function hideAllScreens() {
    if (splashScreen) splashScreen.classList.add('hidden');
    if (gameContainer) gameContainer.classList.add('hidden');
    QuizOverView.hide(); // Delegate to QuizOverView module
    if (pauseButton) pauseButton.classList.add('hidden');
}

/**
 * Shows the Splash Screen and hides other screens.
 * @param {boolean} resetStartButton - Whether to reset the start button's text and state.
 */
export function showSplashScreen(resetStartButton = true) {
    console.log("Screen Manager: Showing Splash Screen.");
    hideAllScreens();
    if (splashScreen) splashScreen.classList.remove('hidden');

    // Optionally reset the start button (e.g., when returning from quiz over)
    if (resetStartButton) {
        const startGameButton = document.getElementById('start-game-button');
        if (startGameButton) {
            startGameButton.textContent = "Begin";
            startGameButton.disabled = false;
        }
         // Also reset settings checkboxes/inputs on return to menu
         const toggleImagesCheckbox = document.getElementById('toggle-images-checkbox');
         const toggleAutoPlowCheckbox = document.getElementById('toggle-auto-plow-checkbox');
         const toggleKeanuCheckbox = document.getElementById('toggle-keanu-bullock-checkbox');
         const quizLengthInput = document.getElementById('quiz-length');
         if (toggleImagesCheckbox) toggleImagesCheckbox.checked = true;
         if (toggleAutoPlowCheckbox) toggleAutoPlowCheckbox.checked = false;
         if (toggleKeanuCheckbox) toggleKeanuCheckbox.checked = false;
         if (quizLengthInput) quizLengthInput.value = 10;
    }
}

/**
 * Shows the main Game Container and hides other screens.
 */
export function showGameScreen() {
    console.log("Screen Manager: Showing Game Screen.");
    hideAllScreens();
    if (gameContainer) gameContainer.classList.remove('hidden');
    // Pause button visibility is handled separately by updatePauseButtonVisibility
}

/**
 * Shows the Quiz Over Screen and hides other screens.
 * @param {Object} finalScores - The final scores to display.
 */
export function showQuizOverScreen(finalScores) {
    console.log("Screen Manager: Showing Quiz Over Screen.");
    hideAllScreens();
    QuizOverView.show(finalScores); // Delegate to QuizOverView module
}

/**
 * Controls the visibility of the Pause button.
 * @param {boolean} show - True to show the button, false to hide it.
 */
export function updatePauseButtonVisibility(show) {
    if (!pauseButton) return;
    if (show) {
        pauseButton.classList.remove('hidden');
    } else {
        pauseButton.classList.add('hidden');
    }
}