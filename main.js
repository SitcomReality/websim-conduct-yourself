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
const showTutorialButton = document.getElementById('show-tutorial-button'); 
const toggleImagesCheckbox = document.getElementById('toggle-images-checkbox');
const toggleAutoPlowCheckbox = document.getElementById('toggle-auto-plow-checkbox');
const toggleKeanuCheckbox = document.getElementById('toggle-keanu-bullock-checkbox');
const quizLengthInput = document.getElementById('quiz-length');
const pauseButton = document.getElementById('pause-button');
const nextRoundButton = document.getElementById('next-round-button');
const returnToMenuButton = document.getElementById('return-to-menu-button');
const tutorialOverlay = document.getElementById('tutorial-overlay'); 

let isPaused = false;
let isInitialLoading = false;

// --- Functions ---

function hideAllScreens() {
    if(splashScreen) splashScreen.classList.add('hidden');
    if(gameContainer) gameContainer.classList.add('hidden');
    QuizOverView.hide();
    if(tutorialOverlay) tutorialOverlay.classList.add('hidden');
    if(pauseButton) pauseButton.classList.add('hidden');
}

function showSplashScreen() {
    hideAllScreens(); 
    if(splashScreen) splashScreen.classList.remove('hidden');
    if(startGameButton) {
        startGameButton.textContent = "Begin";
        startGameButton.disabled = false;
    }
    if(showTutorialButton) {
        showTutorialButton.disabled = false;
    }
    isInitialLoading = false; 

    ViewManager.resetView();

    if (toggleImagesCheckbox) toggleImagesCheckbox.checked = true;
    if (toggleAutoPlowCheckbox) toggleAutoPlowCheckbox.checked = false;
    if (toggleKeanuCheckbox) toggleKeanuCheckbox.checked = false;
    if (quizLengthInput) quizLengthInput.value = 10;
}

function getCurrentGameSettings() {
    const generateImages = toggleImagesCheckbox?.checked ?? true;
    const autoPlowEnabled = toggleAutoPlowCheckbox?.checked ?? false;
    const keanuBullockEnabled = toggleKeanuCheckbox?.checked ?? false;
    const totalRounds = parseInt(quizLengthInput?.value) || 10;
    return { generateImages, totalRounds, autoPlowEnabled, keanuBullockEnabled };
}

function handleStartGameClick() {
    if (isInitialLoading) return;

    console.log("Conduct Yourself - Start Button Clicked.");

    const gameSettings = getCurrentGameSettings();

    if (startGameButton) {
        startGameButton.textContent = "Loading...";
        startGameButton.disabled = true;
    }
    if (showTutorialButton) { 
        showTutorialButton.disabled = true;
    }
    isInitialLoading = true;

    console.log(`Image Generation Enabled: ${gameSettings.generateImages}`);
    console.log(`Auto-Plow Enabled: ${gameSettings.autoPlowEnabled}`);
    console.log(`Keanu Bullock Mode Enabled: ${gameSettings.keanuBullockEnabled}`);
    console.log(`Selected Quiz Length: ${gameSettings.totalRounds}`);

    RoundManager.startGame(
        gameSettings.generateImages,
        gameSettings.totalRounds,
        gameSettings.autoPlowEnabled,
        gameSettings.keanuBullockEnabled
    );
}

function handleShowTutorialClick() {
    if (isInitialLoading) return; 

    console.log("Conduct Yourself - Show Tutorial Button Clicked.");

    const gameSettings = getCurrentGameSettings();

    console.log("Showing tutorial from splash screen with current settings:", gameSettings);
    hideAllScreens(); 
    Tutorial.show(gameSettings);
}

function togglePause() {
    if (Tutorial.isActive()) {
        console.log("Cannot pause during tutorial.");
        return;
    }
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

function handleKeyDown(event) {
    if (event.target.tagName === 'INPUT' || isInitialLoading) {
        return;
    }

    if (Tutorial.isActive()) {
        return;
    }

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

    if (isNextRoundButtonActive && (event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W' || event.key === 'Enter')) {
        event.preventDefault();
        nextRoundButton.click();
    }

    if (isSplashScreenVisible && event.key === 'Enter') {
        event.preventDefault();
        if (startGameButton && !startGameButton.disabled) startGameButton.click();
    }

    if (isQuizOverVisible && event.key === 'Enter') {
         event.preventDefault();
        if (returnToMenuButton) returnToMenuButton.click();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    Tutorial.init(); 
    ViewManager.initViewManager(); 

    if (startGameButton) {
        startGameButton.addEventListener('click', handleStartGameClick);
    } else {
        console.error("Start game button not found!");
    }

    if (showTutorialButton) { 
        showTutorialButton.addEventListener('click', handleShowTutorialClick);
    } else {
        console.error("Show Tutorial button not found!");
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