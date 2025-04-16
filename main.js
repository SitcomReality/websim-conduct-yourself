// Import necessary modules for initialization and top-level control
import * as RoundManager from 'round_manager';
import * as ViewManager from 'view_manager';
import * as Dashboard from 'dashboard';
import * as QuizOverView from 'quiz_over_view';
import * as ActionHandler from 'action_handler';
import * as GameState from 'game_state';
import * as Tutorial from 'tutorial';

// --- Global Variables ---
const splashScreen = document.getElementById('splash-screen');
const gameContainer = document.getElementById('game-container');
const startGameButton = document.getElementById('start-game-button');
const toggleImagesCheckbox = document.getElementById('toggle-images-checkbox');
const toggleAutoPlowCheckbox = document.getElementById('toggle-auto-plow-checkbox');
const toggleKeanuCheckbox = document.getElementById('toggle-keanu-bullock-checkbox');
const toggleTutorialCheckbox = document.getElementById('toggle-tutorial-checkbox');
const quizLengthInput = document.getElementById('quiz-length');
const pauseButton = document.getElementById('pause-button');
const nextRoundButton = document.getElementById('next-round-button');
const returnToMenuButton = document.getElementById('return-to-menu-button');
const tutorialOverlay = document.getElementById('tutorial-overlay'); // Get reference to tutorial overlay

let isPaused = false;
let isInitialLoading = false;

// --- Functions ---

function hideAllScreens() {
    if(splashScreen) splashScreen.classList.add('hidden');
    if(gameContainer) gameContainer.classList.add('hidden');
    QuizOverView.hide();
    // Explicitly hide tutorial overlay instead of calling Tutorial.hide()
    if(tutorialOverlay) tutorialOverlay.classList.add('hidden');
    if(pauseButton) pauseButton.classList.add('hidden');
}

function showSplashScreen() {
    hideAllScreens(); // Hide other screens first
    if(splashScreen) splashScreen.classList.remove('hidden');
    if(startGameButton) {
        startGameButton.textContent = "Begin";
        startGameButton.disabled = false;
    }
    isInitialLoading = false; // Reset loading flag

    // Reset game view state fully when returning to menu
    ViewManager.resetView();

    // Reset checkboxes and input on return to menu
    if (toggleImagesCheckbox) toggleImagesCheckbox.checked = true;
    if (toggleAutoPlowCheckbox) toggleAutoPlowCheckbox.checked = false;
    if (toggleKeanuCheckbox) toggleKeanuCheckbox.checked = false;
    if (quizLengthInput) quizLengthInput.value = 10;
    // Set tutorial checkbox based on completion status
    if (toggleTutorialCheckbox) {
        toggleTutorialCheckbox.checked = !Tutorial.isCompleted();
    }
}

/**
 * Handles the logic after the "Begin" button is clicked.
 * Reads settings, then either shows the tutorial or starts the game directly.
 */
function handleStartGameClick() {
    if (isInitialLoading) return;

    console.log("Conduct Yourself - Start Button Clicked.");

    // Read settings *before* disabling button, in case of quick clicks
    const generateImages = toggleImagesCheckbox.checked;
    const autoPlowEnabled = toggleAutoPlowCheckbox.checked;
    const keanuBullockEnabled = toggleKeanuCheckbox.checked;
    const totalRounds = parseInt(quizLengthInput.value) || 10;
    const showTutorialChecked = toggleTutorialCheckbox.checked;

    // Update button state for loading
    if (startGameButton) {
        startGameButton.textContent = "Loading...";
        startGameButton.disabled = true;
    }
    isInitialLoading = true;

    console.log(`Image Generation Enabled: ${generateImages}`);
    console.log(`Auto-Plow Enabled: ${autoPlowEnabled}`);
    console.log(`Keanu Bullock Mode Enabled: ${keanuBullockEnabled}`);
    console.log(`Selected Quiz Length: ${totalRounds}`);
    console.log(`Show Tutorial Checkbox State: ${showTutorialChecked}`);

    const gameSettings = { generateImages, totalRounds, autoPlowEnabled, keanuBullockEnabled };

    // Decide whether to show tutorial or start game
    // Show tutorial if the checkbox is checked AND it hasn't been completed yet.
    if (showTutorialChecked && !Tutorial.isCompleted()) {
        console.log("Showing tutorial first...");
        hideAllScreens(); // Ensure only tutorial is visible
        Tutorial.show(gameSettings);
        // Game start will be triggered by Tutorial.hide() when skipped/finished
        isInitialLoading = false; // Reset loading flag as tutorial is now the active state
        if (startGameButton) startGameButton.textContent = "Begin"; // Reset button text in case user backs out
    } else {
        if (showTutorialChecked && Tutorial.isCompleted()) {
            console.log("Tutorial checkbox checked, but already completed. Starting game directly.");
        } else {
            console.log("Tutorial skipped or disabled. Starting game directly.");
        }
        // Directly start the game preparation via RoundManager
        // ViewManager will handle showing the game container later.
        RoundManager.startGame(generateImages, totalRounds, autoPlowEnabled, keanuBullockEnabled);
        // isInitialLoading will be reset when splash screen is shown again or game starts
    }
}

function togglePause() {
    // Do not allow pause if tutorial is active
    if (Tutorial.isActive()) {
        console.log("Cannot pause during tutorial.");
        return;
    }
    // Only allow pause if game is truly in progress (not just container visible)
    if (!GameState.isGameInProgress() || isInitialLoading || !gameContainer || gameContainer.classList.contains('hidden')) {
        console.log("Cannot pause: Game not in progress or loading.");
        return;
    }

    isPaused = !isPaused;
    if (isPaused) {
        Dashboard.pauseTimer();
        pauseButton.textContent = 'Resume Game';
        console.log("Game Paused.");
    } else {
        Dashboard.resumeTimer();
        pauseButton.textContent = 'Pause Game';
        console.log("Game Resumed.");
    }
}

// --- Keyboard Controls ---
function handleKeyDown(event) {
    // Ignore inputs if focused on an input element or during initial load
    if (event.target.tagName === 'INPUT' || isInitialLoading) {
        return;
    }

    // Handle tutorial navigation separately
    if (Tutorial.isActive()) {
        // Let the tutorial module handle Enter/Escape directly via its own listener
        // We don't need to interfere here unless adding other keys specific to the tutorial overlay
        return;
    }

    // Check other states only if tutorial is NOT active
    const isGameActive = GameState.isGameInProgress() && !isPaused;
    const isNextRoundButtonActive = nextRoundButton && !nextRoundButton.classList.contains('hidden') && !nextRoundButton.disabled;
    const isSplashScreenVisible = splashScreen && !splashScreen.classList.contains('hidden');
    const isQuizOverVisible = document.getElementById('quiz-over-screen') && !document.getElementById('quiz-over-screen').classList.contains('hidden');

    if (isGameActive) {
        switch (event.key) {
            case 'ArrowLeft':
            case 'a':
            case 'A':
                ActionHandler.handleSwitchTrackAction('A');
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                ActionHandler.handleSwitchTrackAction('B');
                break;
            case ' ': // Spacebar
                event.preventDefault(); // Prevent page scroll
                Dashboard.triggerStepOnIt();
                break;
            case 'p':
            case 'P':
            case 'Escape': // Allow Escape to pause too
                 event.preventDefault(); // Prevent potential browser default actions for Escape
                 togglePause();
                 break;
        }
    }

    // Next Round/Start Round button available
    if (isNextRoundButtonActive && (event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W' || event.key === 'Enter')) {
        event.preventDefault();
        nextRoundButton.click();
    }

    // Start Game from Splash Screen
    if (isSplashScreenVisible && event.key === 'Enter') {
        event.preventDefault();
        if (startGameButton && !startGameButton.disabled) startGameButton.click();
    }

    // Return to Menu from Quiz Over
    if (isQuizOverVisible && event.key === 'Enter') {
         event.preventDefault();
        if (returnToMenuButton) returnToMenuButton.click();
    }
}

// --- Event Listeners ---

document.addEventListener('DOMContentLoaded', () => {
    // Initialize modules that need DOM references early
    Tutorial.init(); // Init tutorial first to check completion status
    ViewManager.initViewManager(); // Then init view manager

    if (startGameButton) {
        startGameButton.addEventListener('click', handleStartGameClick);
    } else {
        console.error("Start game button not found!");
    }

    if (pauseButton) {
        pauseButton.addEventListener('click', togglePause);
    } else {
        console.error("Pause button not found!");
    }

    if (nextRoundButton) {
        nextRoundButton.addEventListener('click', () => {
            // Check tutorial status *before* proceeding
             if (Tutorial.isActive()) {
                console.log("Next/Start button clicked, but tutorial is active.");
                return; // Prevent proceeding if tutorial is showing
            }
            ViewManager.proceedToNextRound();
        });
    } else {
        console.error("Next Round button not found!");
    }

    if (returnToMenuButton) {
        returnToMenuButton.addEventListener('click', showSplashScreen);
    } else {
        console.error("Return to Menu button not found!");
    }

    document.addEventListener('keydown', handleKeyDown);

    // Show initial screen
    showSplashScreen(); // This will correctly set the tutorial checkbox state now
});