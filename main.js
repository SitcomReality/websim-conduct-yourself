// Import necessary modules for initialization and top-level control
import * as GameManager from 'game_manager';
import * as ViewManager from 'view_manager';
import * as Dashboard from 'dashboard'; // Import dashboard to control timer

// --- Global Variables (Keep only those directly related to splash/initial setup) ---
const splashScreen = document.getElementById('splash-screen');
const gameContainer = document.getElementById('game-container');
const quizOverScreen = document.getElementById('quiz-over-screen'); // New Ref
const startGameButton = document.getElementById('start-game-button');
const toggleImagesCheckbox = document.getElementById('toggle-images-checkbox');
const toggleAutoPlowCheckbox = document.getElementById('toggle-auto-plow-checkbox'); // New Ref
const toggleKeanuCheckbox = document.getElementById('toggle-keanu-bullock-checkbox'); // New Ref
const pauseButton = document.getElementById('pause-button'); // Reference pause button
const nextRoundButton = document.getElementById('next-round-button'); // Reference next round button
const returnToMenuButton = document.getElementById('return-to-menu-button'); // New Ref

let generateImages = true;
let autoPlowEnabled = false; // New state
let keanuBullockEnabled = false; // New state
let isPaused = false; // Global pause state

// --- Functions ---

function hideAllScreens() {
     if(splashScreen) splashScreen.classList.add('hidden');
     if(gameContainer) gameContainer.classList.add('hidden');
     if(quizOverScreen) quizOverScreen.classList.add('hidden');
     if(pauseButton) pauseButton.classList.add('hidden');
}

function showSplashScreen() {
    hideAllScreens();
    if(splashScreen) splashScreen.classList.remove('hidden');
    // Reset checkboxes on return to menu
    if (toggleImagesCheckbox) toggleImagesCheckbox.checked = true;
    if (toggleAutoPlowCheckbox) toggleAutoPlowCheckbox.checked = false;
    if (toggleKeanuCheckbox) toggleKeanuCheckbox.checked = false;
}

function startGame() {
    console.log("Conduct Yourself - Initializing Game...");
    hideAllScreens();
    // Read settings
    generateImages = toggleImagesCheckbox.checked;
    autoPlowEnabled = toggleAutoPlowCheckbox.checked;
    keanuBullockEnabled = toggleKeanuCheckbox.checked;
    // Read selected game mode
    const selectedModeInput = document.querySelector('input[name="game-mode"]:checked');
    const gameMode = selectedModeInput ? selectedModeInput.value : 'infinite'; // Default to infinite

    console.log(`Image Generation Enabled: ${generateImages}`);
    console.log(`Auto-Plow Enabled: ${autoPlowEnabled}`);
    console.log(`Keanu Bullock Mode Enabled: ${keanuBullockEnabled}`);
    console.log(`Selected Game Mode: ${gameMode}`);

    gameContainer.classList.remove('hidden');
    pauseButton.classList.remove('hidden'); // Show pause button

    // Initialize and start the game via the GameManager, passing the mode and settings
    GameManager.startGame(generateImages, gameMode, autoPlowEnabled, keanuBullockEnabled);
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

// --- Event Listeners ---

document.addEventListener('DOMContentLoaded', () => {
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

    // Add listener for the return to menu button
    if (returnToMenuButton) {
        returnToMenuButton.addEventListener('click', showSplashScreen);
    } else {
        console.error("Return to Menu button not found!");
    }

    // Initial setup: show splash screen, hide others
    showSplashScreen();
});