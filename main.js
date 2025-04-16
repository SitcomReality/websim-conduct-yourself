// Import necessary modules for initialization and top-level control
import * as RoundManager from 'round_manager'; // Updated import from game_manager
import * as ViewManager from 'view_manager';
import * as Dashboard from 'dashboard'; // Keep dashboard import for pause/resume logic
import * as QuizOverView from 'quiz_over_view'; // Added import
import * as ActionHandler from 'action_handler'; // Added import for track switching
import * as GameState from 'game_state'; // Added import to check game state
import * as Tutorial from 'tutorial'; // Added import

// --- Global Variables ---
const splashScreen = document.getElementById('splash-screen');
const gameContainer = document.getElementById('game-container');
// const quizOverScreen = document.getElementById('quiz-over-screen'); // Managed by QuizOverView
const startGameButton = document.getElementById('start-game-button');
const toggleImagesCheckbox = document.getElementById('toggle-images-checkbox');
const toggleAutoPlowCheckbox = document.getElementById('toggle-auto-plow-checkbox');
const toggleKeanuCheckbox = document.getElementById('toggle-keanu-bullock-checkbox');
const toggleTutorialCheckbox = document.getElementById('toggle-tutorial-checkbox'); // Get the new checkbox
const quizLengthInput = document.getElementById('quiz-length'); // Get the new input
const pauseButton = document.getElementById('pause-button');
const nextRoundButton = document.getElementById('next-round-button');
const returnToMenuButton = document.getElementById('return-to-menu-button');
const tutorialOverlay = document.getElementById('tutorial-overlay'); // Get tutorial overlay

let isPaused = false; // Global pause state
let isInitialLoading = false; // Flag for initial load state

// --- Functions ---

function hideAllScreens() {
     if(splashScreen) splashScreen.classList.add('hidden');
     if(gameContainer) gameContainer.classList.add('hidden');
     // Call the hide function of the QuizOverView module
     QuizOverView.hide();
     Tutorial.hide(); // Hide tutorial overlay as well
     if(pauseButton) pauseButton.classList.add('hidden');
}

function showSplashScreen() {
    hideAllScreens(); // This now correctly hides the quiz over screen via QuizOverView.hide()
    if(splashScreen) splashScreen.classList.remove('hidden');
    if(startGameButton) {
        startGameButton.textContent = "Begin"; // Reset button text
        startGameButton.disabled = false;
    }
    isInitialLoading = false; // Reset loading flag

    // Reset checkboxes on return to menu
    if (toggleTutorialCheckbox) toggleTutorialCheckbox.checked = true; // Default tutorial ON
    if (toggleImagesCheckbox) toggleImagesCheckbox.checked = true;
    if (toggleAutoPlowCheckbox) toggleAutoPlowCheckbox.checked = false;
    if (toggleKeanuCheckbox) toggleKeanuCheckbox.checked = false;
    if (quizLengthInput) quizLengthInput.value = 10; // Reset quiz length to default
}

function startGame() {
    if (isInitialLoading) return; // Prevent multiple clicks while loading

    console.log("Conduct Yourself - Initializing Game...");
    // Don't hide splash screen yet
    // Don't show game container yet

    // Update button state for loading
    if (startGameButton) {
        startGameButton.textContent = "Loading...";
        startGameButton.disabled = true;
    }
    isInitialLoading = true;

    // Read settings
    const showTutorial = toggleTutorialCheckbox.checked; // Read tutorial setting
    const generateImages = toggleImagesCheckbox.checked;
    const autoPlowEnabled = toggleAutoPlowCheckbox.checked;
    const keanuBullockEnabled = toggleKeanuCheckbox.checked;
    const totalRounds = parseInt(quizLengthInput.value) || 10; // Default to 10 if invalid

    console.log(`Show Tutorial Enabled: ${showTutorial}`); // Log tutorial setting
    console.log(`Image Generation Enabled: ${generateImages}`);
    console.log(`Auto-Plow Enabled: ${autoPlowEnabled}`);
    console.log(`Keanu Bullock Mode Enabled: ${keanuBullockEnabled}`);
    console.log(`Selected Quiz Length: ${totalRounds}`);

    // Initialize and start the game logic via RoundManager.
    // RoundManager will handle when to hide splash and show game container
    // after the first round is prepared.
    RoundManager.startGame(showTutorial, generateImages, totalRounds, autoPlowEnabled, keanuBullockEnabled);
}

function togglePause() {
    // Only allow pause if game is actually running and not in initial load
    if (!GameState.isGameInProgress() || isInitialLoading || !gameContainer || gameContainer.classList.contains('hidden')) {
        return;
    }

    isPaused = !isPaused;
    if (isPaused) {
        Dashboard.pauseTimer(); // Pause the timer in dashboard
        pauseButton.textContent = 'Resume Game';
        console.log("Game Paused.");
        // Add any other pause logic here (e.g., pausing animations if needed)
    } else {
        Dashboard.resumeTimer(); // Resume the timer in dashboard
        pauseButton.textContent = 'Pause Game';
        console.log("Game Resumed.");
        // Add any other resume logic here
    }
}

// --- Keyboard Controls ---
function handleKeyDown(event) {
    // Ignore inputs if focused on an input element, during initial load, or tutorial is active
    if (event.target.tagName === 'INPUT' || isInitialLoading || (tutorialOverlay && !tutorialOverlay.classList.contains('hidden'))) {
        return;
    }

    const isGameActive = GameState.isGameInProgress() && !isPaused;
    const isNextRoundButtonActive = nextRoundButton && !nextRoundButton.classList.contains('hidden') && !nextRoundButton.disabled;
    const isSplashScreenVisible = splashScreen && !splashScreen.classList.contains('hidden');
    const isQuizOverVisible = document.getElementById('quiz-over-screen') && !document.getElementById('quiz-over-screen').classList.contains('hidden'); // Direct check needed here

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
            // Next Round trigger is handled below, only when button is active
        }
    }

    // Next Round/Start Round button available (works even if paused, similar to clicking)
    if (isNextRoundButtonActive && (event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W' || event.key === 'Enter')) {
        console.log("Key Press: Up/W/Enter (Next/Start Round)");
        event.preventDefault(); // Prevent default Enter behavior
        // Trigger the button click handler which now calls ViewManager.proceedToNextRound()
        nextRoundButton.click();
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
    ViewManager.initViewManager(); // Initializes sub-modules including QuizOverView and Tutorial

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

    // Add listener for the next round button (which also serves as "Start Round" for round 1)
    if (nextRoundButton) {
        nextRoundButton.addEventListener('click', () => {
            // Call ViewManager to handle the button click logic (determines if wipe needed)
            ViewManager.proceedToNextRound();
        });
    } else {
        console.error("Next Round button not found!");
    }

    // Add listener for the return to menu button (remains the same, showSplashScreen handles hiding)
    if (returnToMenuButton) {
        returnToMenuButton.addEventListener('click', showSplashScreen);
    } else {
        console.error("Return to Menu button not found!");
    }

    // Add global keyboard listener
    document.addEventListener('keydown', handleKeyDown);

    // Initial setup: show splash screen, hide others
    showSplashScreen();
});