// Import necessary modules for initialization and top-level control
import * as GameManager from 'game_manager';
import * as ViewManager from 'view_manager'; 

// --- Global Variables (Keep only those directly related to splash/initial setup) ---
const splashScreen = document.getElementById('splash-screen');
const gameContainer = document.getElementById('game-container');
const startGameButton = document.getElementById('start-game-button');
const toggleImagesCheckbox = document.getElementById('toggle-images-checkbox');

let generateImages = true; 

// --- Functions ---

function startGame() {
    console.log("Conduct Yourself - Initializing Game...");
    splashScreen.classList.add('hidden');
    generateImages = toggleImagesCheckbox.checked;
    console.log(`Image Generation Enabled: ${generateImages}`);
    gameContainer.classList.remove('hidden');

    // Initialize and start the game via the GameManager
    GameManager.startGame(generateImages);
}

// --- Event Listeners ---

document.addEventListener('DOMContentLoaded', () => {
    if (startGameButton) {
        startGameButton.addEventListener('click', startGame);
    } else {
        console.error("Start game button not found!");
    }
    // Any other initial setup needed *before* the game starts can go here.
    // For example, ensuring the game container is hidden initially.
    if (gameContainer) {
        gameContainer.classList.add('hidden'); 
    }
    if (splashScreen) {
        splashScreen.classList.remove('hidden'); 
    }
});