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
    if (toggleTutorialCheckbox) toggleTutorialCheckbox.checked = !Tutorial.isCompleted();
}

/**
 * Handles the logic after the "Begin" button is clicked.
 * Reads settings, then either shows the tutorial or starts the game directly.
 */
function handleStartGameClick() {
    if (isInitialLoading) return;

    console.log("Conduct Yourself - Start Button Clicked.");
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
    const showTutorial = toggleTutorialCheckbox.checked;

    console.log(`Image Generation Enabled: ${generateImages}`);
    console.log(`Auto-Plow Enabled: ${autoPlowEnabled}`);
    console.log(`Keanu Bullock Mode Enabled: ${keanuBullockEnabled}`);
    console.log(`Selected Quiz Length: ${totalRounds}`);
    console.log(`Show Tutorial: ${showTutorial}`);

    const gameSettings = { generateImages, totalRounds, autoPlowEnabled, keanuBullockEnabled };

    // Decide whether to show tutorial or start game
    if (showTutorial && !Tutorial.isCompleted()) {
        console.log("Showing tutorial first...");
        hideAllScreens(); 
        Tutorial.show(gameSettings); 
    } else {
        if (showTutorial && Tutorial.isCompleted()) {
            console.log("Tutorial checkbox checked, but already completed. Starting game directly.");
        } else {
            console.log("Tutorial skipped or disabled. Starting game directly.");
        }
        RoundManager.startGame(generateImages, totalRounds, autoPlowEnabled, keanuBullockEnabled);
    }

    // Loading state handled within RoundManager/ViewManager now for first round prep
    // isInitialLoading will be reset when splash screen is shown again.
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
    // Ignore inputs if focused on an input element or during initial load
    // Allow keyboard interaction with tutorial overlay if active
    if (event.target.tagName === 'INPUT' || isInitialLoading || Tutorial.isActive()) {
        if (!Tutorial.isActive() || event.key !== 'Enter') {
             return;
        }
    }

    const isGameActive = GameState.isGameInProgress() && !isPaused && !Tutorial.isActive();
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
            case ' ': 
                event.preventDefault();
                Dashboard.triggerStepOnIt();
                break;
            case 'p':
            case 'P':
            case 'Escape':
                 event.preventDefault();
                 togglePause();
                 break;
        }
    }

    // Next Round/Start Round button available (and tutorial not active)
    if (isNextRoundButtonActive && !Tutorial.isActive() && (event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W' || event.key === 'Enter')) {
        event.preventDefault();
        nextRoundButton.click();
    }

    // Start Game from Splash Screen (and tutorial not active)
    if (isSplashScreenVisible && !Tutorial.isActive() && event.key === 'Enter') {
        event.preventDefault();
        if (startGameButton && !startGameButton.disabled) startGameButton.click();
    }

    // Return to Menu from Quiz Over (and tutorial not active)
    if (isQuizOverVisible && !Tutorial.isActive() && event.key === 'Enter') {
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

    document.addEventListener('keydown', handleKeyDown);

    showSplashScreen();
});