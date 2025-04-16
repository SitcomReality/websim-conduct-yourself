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
const quizLengthInput = document.getElementById('quiz-length');
const pauseButton = document.getElementById('pause-button');
const nextRoundButton = document.getElementById('next-round-button');
const returnToMenuButton = document.getElementById('return-to-menu-button');

let isPaused = false;
let isInitialLoading = false;

// --- Functions ---

function hideAllScreens() {
    if(splashScreen) splashScreen.classList.add('hidden');
    if(gameContainer) gameContainer.classList.add('hidden');
    QuizOverView.hide();
    Tutorial.hide();
    if(pauseButton) pauseButton.classList.add('hidden');
}

function showSplashScreen() {
    hideAllScreens();
    if(splashScreen) splashScreen.classList.remove('hidden');
    if(startGameButton) {
        startGameButton.textContent = "Begin";
        startGameButton.disabled = false;
    }
    isInitialLoading = false;

    // Reset checkboxes and input on return to menu
    if (toggleImagesCheckbox) toggleImagesCheckbox.checked = true;
    if (toggleAutoPlowCheckbox) toggleAutoPlowCheckbox.checked = false;
    if (toggleKeanuCheckbox) toggleKeanuCheckbox.checked = false;
    if (quizLengthInput) quizLengthInput.value = 10;
}

function startGame() {
    if (isInitialLoading) return;

    console.log("Conduct Yourself - Initializing Game...");
    // Update button state for loading
    if (startGameButton) {
        startGameButton.textContent = "Loading...";
        startGameButton.disabled = true;
    }
    isInitialLoading = true;

    // Read settings
    const generateImages = toggleImagesCheckbox.checked;
    const autoPlowEnabled = toggleAutoPlowCheckbox.checked;
    const keanuBullockEnabled = toggleKeanuCheckbox.checked;
    const totalRounds = parseInt(quizLengthInput.value) || 10;

    console.log(`Image Generation Enabled: ${generateImages}`);
    console.log(`Auto-Plow Enabled: ${autoPlowEnabled}`);
    console.log(`Keanu Bullock Mode Enabled: ${keanuBullockEnabled}`);
    console.log(`Selected Quiz Length: ${totalRounds}`);

    RoundManager.startGame(generateImages, totalRounds, autoPlowEnabled, keanuBullockEnabled);
}

function togglePause() {
    // Do not allow pause if tutorial is active
    if (Tutorial.isActive()) {
        console.log("Cannot pause during tutorial.");
        return;
    }
    if (!GameState.isGameInProgress() || isInitialLoading || !gameContainer || gameContainer.classList.contains('hidden')) {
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
    // Ignore inputs if focused on an input element, during initial load, or tutorial is active
    if (event.target.tagName === 'INPUT' || isInitialLoading || Tutorial.isActive()) return;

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
                event.preventDefault();
                Dashboard.triggerStepOnIt();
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
    Tutorial.init();
    ViewManager.initViewManager();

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

    if (nextRoundButton) {
        nextRoundButton.addEventListener('click', () => {
             // Do not proceed if tutorial is active
            if (Tutorial.isActive()) {
                console.log("Next/Start button clicked, but tutorial is active.");
                return;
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

    // Add global keyboard listener
    document.addEventListener('keydown', handleKeyDown);

    // Initial setup: show splash screen, hide others
    showSplashScreen();
});