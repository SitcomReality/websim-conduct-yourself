// Import necessary modules for initialization and top-level control
import * as RoundManager from 'round_manager'; // Updated import from game_manager
import * as ViewManager from 'view_manager';
import * as Dashboard from 'dashboard'; // Keep dashboard import for pause/resume logic
import * as QuizOverView from 'quiz_over_view'; // Added import
import * as ActionHandler from 'action_handler'; // Added import for track switching
import * as GameState from 'game_state'; // Added import to check game state

// --- Global Variables ---
const splashScreen = document.getElementById('splash-screen');
const gameContainer = document.getElementById('game-container');
// const quizOverScreen = document.getElementById('quiz-over-screen'); // Managed by QuizOverView
const startGameButton = document.getElementById('start-game-button');
const toggleImagesCheckbox = document.getElementById('toggle-images-checkbox');
const toggleAutoPlowCheckbox = document.getElementById('toggle-auto-plow-checkbox');
const toggleKeanuCheckbox = document.getElementById('toggle-keanu-bullock-checkbox');
const quizLengthInput = document.getElementById('quiz-length'); // Get the new input
const pauseButton = document.getElementById('pause-button');
const nextRoundButton = document.getElementById('next-round-button');
const returnToMenuButton = document.getElementById('return-to-menu-button');

let isPaused = false; // Global pause state

// --- Functions ---

function hideAllScreens() {
     if(splashScreen) splashScreen.classList.add('hidden');
     if(gameContainer) gameContainer.classList.add('hidden');
     // Call the hide function of the QuizOverView module
     QuizOverView.hide();
     if(pauseButton) pauseButton.classList.add('hidden');
}

function showSplashScreen() {
    hideAllScreens(); // This now correctly hides the quiz over screen via QuizOverView.hide()
    if(splashScreen) splashScreen.classList.remove('hidden');
    // Reset checkboxes on return to menu
    if (toggleImagesCheckbox) toggleImagesCheckbox.checked = true;
    if (toggleAutoPlowCheckbox) toggleAutoPlowCheckbox.checked = false;
    if (toggleKeanuCheckbox) toggleKeanuCheckbox.checked = false;
    if (quizLengthInput) quizLengthInput.value = 10; // Reset quiz length to default
}

function startGame() {
    console.log("Conduct Yourself - Initializing Game...");
    hideAllScreens();
    // Read settings
    const generateImages = toggleImagesCheckbox.checked;
    const autoPlowEnabled = toggleAutoPlowCheckbox.checked;
    const keanuBullockEnabled = toggleKeanuCheckbox.checked;
    // Read selected game mode (always quiz now)
    const gameMode = 'quiz';
    // Read quiz length
    const totalRounds = parseInt(quizLengthInput.value) || 10; // Default to 10 if invalid

    console.log(`Image Generation Enabled: ${generateImages}`);
    console.log(`Auto-Plow Enabled: ${autoPlowEnabled}`);
    console.log(`Keanu Bullock Mode Enabled: ${keanuBullockEnabled}`);
    console.log(`Selected Game Mode: ${gameMode}`);
    console.log(`Selected Quiz Length: ${totalRounds}`);

    gameContainer.classList.remove('hidden');
    pauseButton.classList.remove('hidden'); // Show pause button

    // Initialize and start the game via the RoundManager, passing totalRounds instead of mode
    RoundManager.startGame(generateImages, totalRounds, autoPlowEnabled, keanuBullockEnabled);
}

function togglePause() {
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
    // Ignore inputs if focused on an input element (like quiz length)
    if (event.target.tagName === 'INPUT') return;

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

    // Next Round button available (works even if paused, similar to clicking)
    if (isNextRoundButtonActive && (event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W' || event.key === 'Enter')) {
        console.log("Key Press: Up/W/Enter (Next Round)");
        event.preventDefault(); // Prevent default Enter behavior
        ViewManager.proceedToNextRound();
    }

    // Start Game from Splash Screen
    if (isSplashScreenVisible && event.key === 'Enter') {
        console.log("Key Press: Enter (Start Game)");
        event.preventDefault();
        if (startGameButton) startGameButton.click();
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

    // Add listener for the next round button
    if (nextRoundButton) {
        nextRoundButton.addEventListener('click', () => {
            // Call ViewManager to handle the button click logic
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