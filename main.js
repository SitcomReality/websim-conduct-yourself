// Import necessary modules for initialization and top-level control
import * as RoundManager from 'round_manager';
import * as ViewManager from 'view_manager'; // Main coordinator for active view updates
import * as Dashboard from 'dashboard';
// import * as QuizOverView from 'quiz_over_view'; // Initialized by ViewManager
import * as ActionHandler from 'action_handler';
import * as GameState from 'game_state';
import * as ScreenManager from 'screen_manager'; // Added for screen control
import * as TransitionManager from 'transition_manager'; // Added for transitions

// --- Global Variables ---
// Removed direct screen element references (managed by ScreenManager/QuizOverView)
const startGameButton = document.getElementById('start-game-button');
const toggleImagesCheckbox = document.getElementById('toggle-images-checkbox');
const toggleAutoPlowCheckbox = document.getElementById('toggle-auto-plow-checkbox');
const toggleKeanuCheckbox = document.getElementById('toggle-keanu-bullock-checkbox');
const quizLengthInput = document.getElementById('quiz-length');
const pauseButton = document.getElementById('pause-button');
// Removed nextRoundButton reference (managed by TransitionManager)
const returnToMenuButton = document.getElementById('return-to-menu-button');

let isPaused = false; // Global pause state
let isInitialLoading = false; // Flag for initial load state

// --- Functions ---

// Removed hideAllScreens and showSplashScreen - handled by ScreenManager

function startGame() {
    if (isInitialLoading) return; // Prevent multiple clicks while loading

    console.log("Conduct Yourself - Initializing Game...");

    // Update button state for loading - TransitionManager now handles this
    isInitialLoading = true;
    TransitionManager.showGeneratingState(); // Indicate loading on the splash button

    // Read settings
    const generateImages = toggleImagesCheckbox.checked;
    const autoPlowEnabled = toggleAutoPlowCheckbox.checked;
    const keanuBullockEnabled = toggleKeanuCheckbox.checked;
    const totalRounds = parseInt(quizLengthInput.value) || 10;

    console.log(`Settings: Images=${generateImages}, AutoPlow=${autoPlowEnabled}, Keanu=${keanuBullockEnabled}, Rounds=${totalRounds}`);

    // Initialize and start the game logic via RoundManager.
    // RoundManager will coordinate with TransitionManager and ScreenManager
    // to handle the transition from Splash to Game view.
    RoundManager.startGame(generateImages, totalRounds, autoPlowEnabled, keanuBullockEnabled);

    // We no longer directly control screen visibility here.
    // Set loading flag false after starting the process
    // isInitialLoading = false; // Let RoundManager/TransitionManager handle this flow
}

function togglePause() {
    // Only allow pause if game is actually running and not loading
    const gameContainer = document.getElementById('game-container'); // Need temporary ref
    if (!GameState.isGameInProgress() || isInitialLoading || !gameContainer || gameContainer.classList.contains('hidden')) {
        return;
    }

    isPaused = !isPaused;
    if (isPaused) {
        Dashboard.pauseTimer();
        if (pauseButton) pauseButton.textContent = 'Resume Game';
        console.log("Game Paused.");
    } else {
        Dashboard.resumeTimer();
        if (pauseButton) pauseButton.textContent = 'Pause Game';
        console.log("Game Resumed.");
    }
}

// --- Keyboard Controls ---
function handleKeyDown(event) {
    // Ignore inputs if focused on an input element (like quiz length) or during initial load
    if (event.target.tagName === 'INPUT' || isInitialLoading) return;

    const isGameActive = GameState.isGameInProgress() && !isPaused;
    const isSplashScreenVisible = document.getElementById('splash-screen') && !document.getElementById('splash-screen').classList.contains('hidden');
    const isQuizOverVisible = document.getElementById('quiz-over-screen') && !document.getElementById('quiz-over-screen').classList.contains('hidden');

    if (isGameActive) {
        switch (event.key) {
            case 'ArrowLeft':
            case 'a':
            case 'A':
                console.log("Key Press: Left (A)");
                ActionHandler.handleSwitchTrackAction('A');
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                console.log("Key Press: Right (D)");
                ActionHandler.handleSwitchTrackAction('B');
                break;
            case ' ': // Spacebar
                console.log("Key Press: Space (Step On It)");
                event.preventDefault(); // Prevent default spacebar scroll
                Dashboard.triggerStepOnIt();
                break;
        }
    }

    // Start Game from Splash Screen
    if (isSplashScreenVisible && event.key === 'Enter') {
        console.log("Key Press: Enter (Start Game)");
        event.preventDefault();
        if (startGameButton && !startGameButton.disabled) startGameButton.click();
    }

    // Return to Menu from Quiz Over
    if (isQuizOverVisible && event.key === 'Enter') {
        console.log("Key Press: Enter (Return to Menu)");
        event.preventDefault();
        if (returnToMenuButton) returnToMenuButton.click();
    }
}

// --- Event Listeners ---

document.addEventListener('DOMContentLoaded', () => {
    // Initialize modules that need DOM references early
    ViewManager.initViewManager(); // Initializes sub-modules including QuizOverView

    if (startGameButton) {
        startGameButton.addEventListener('click', startGame);
    } else {
        console.error("Start game button not found!");
    }

    if (pauseButton) {
        pauseButton.addEventListener('click', togglePause);
    } else {
        console.error("Pause button not found!");
    }

    if (returnToMenuButton) {
        returnToMenuButton.addEventListener('click', () => {
            // Call ScreenManager to handle the return to menu logic
            ScreenManager.showSplashScreen();
        });
    } else {
        console.error("Return to Menu button not found!");
    }

    // Add global keyboard listener
    document.addEventListener('keydown', handleKeyDown);

    // Initial setup: show splash screen, hide others
    ScreenManager.showSplashScreen();
});