import { config } from 'config';
import * as Dashboard from 'dashboard';
import * as Effects from 'effects';
import * as PlayerState from 'player_state';
import * as ScenarioGenerator from 'scenario_generator';
import * as ImageGenerator from 'image_generator';
import * as PhilosophyEngine from './modules/game_logic/philosophy_engine.js';

// --- Global Variables ---
const splashScreen = document.getElementById('splash-screen');
const gameContainer = document.getElementById('game-container');
const startGameButton = document.getElementById('start-game-button');
const toggleImagesCheckbox = document.getElementById('toggle-images-checkbox');

let currentScenario = null;
let playerChoice = null;
let initialTrackSetting = config.INITIAL_TRACK;
let activeTrack = initialTrackSetting === 'RANDOM' ? (Math.random() < 0.5 ? 'A' : 'B') : initialTrackSetting;

let gameInProgress = false;
let roundStartTime = 0;
let generateImages = true;

// --- Functions ---

function updateTrackImages(scenario) {
    // Only proceed if game container is visible (game has started)
    if (gameContainer.classList.contains('hidden')) return;

    const imageA = document.getElementById('image-a');
    const imageB = document.getElementById('image-b');
    const descA = document.getElementById('desc-a');
    const descB = document.getElementById('desc-b');

    // Clear previous content and set descriptions
    imageA.style.backgroundImage = 'none';
    imageA.textContent = "";
    imageB.style.backgroundImage = 'none';
    imageB.textContent = "";
    descA.textContent = scenario.track_a.description_prompt;
    descB.textContent = scenario.track_b.description_prompt;

    if (generateImages) {
        // Set placeholder text while generating
        imageA.textContent = "Generating...";
        imageB.textContent = "Generating...";

        // Request image generation for Track A
        ImageGenerator.generate(scenario.track_a.description_prompt)
          .then(url => {
              // Check if the game is still running and the scenario is the current one
              if (gameInProgress && currentScenario === scenario && url) {
                  imageA.style.backgroundImage = `url(${url})`;
                  imageA.textContent = '';
              } else if (gameInProgress && currentScenario === scenario) {
                  imageA.textContent = "Image Failed";
              }
          })
          .catch(error => {
               console.error("Error generating image A:", error);
                if (gameInProgress && currentScenario === scenario) {
                    imageA.textContent = "Image Error";
               }
          });

        // Request image generation for Track B
        ImageGenerator.generate(scenario.track_b.description_prompt)
          .then(url => {
              // Check if the game is still running and the scenario is the current one
              if (gameInProgress && currentScenario === scenario && url) {
                  imageB.style.backgroundImage = `url(${url})`;
                  imageB.textContent = '';
              } else if (gameInProgress && currentScenario === scenario) {
                   imageB.textContent = "Image Failed";
              }
          })
          .catch(error => {
               console.error("Error generating image B:", error);
               if (gameInProgress && currentScenario === scenario) {
                   imageB.textContent = "Image Error";
               }
          });
    } else {
        // If not generating images, show the description prompt in the image placeholder
        imageA.textContent = `[Image Disabled]\n${scenario.track_a.description_prompt}`;
        imageB.textContent = `[Image Disabled]\n${scenario.track_b.description_prompt}`;
    }
}

function handlePlayerChoice(chosenTrackId) {
    if (!gameInProgress) return;
    console.log(`Player chose track: ${chosenTrackId}`);
    playerChoice = chosenTrackId;
    Dashboard.stopTimer();
    endRound();
}

function handleTimeout() {
    if (!gameInProgress) return;
    console.log("Time ran out!");
    playerChoice = null;
    Dashboard.stopTimer();
    endRound();
}

function startRound() {
    console.log("Starting new round...");
    gameInProgress = true;
    playerChoice = null;
    Effects.resetWiper();
    // Reset active track randomly only if configured and it's the *very first* round
    if (config.INITIAL_TRACK === 'RANDOM' && PlayerState.getScores().utilitarianism === 0) { // Check if it's the first round based on scores
        activeTrack = (Math.random() < 0.5 ? 'A' : 'B');
    }
    // Otherwise, activeTrack persists from the previous round's choice

    currentScenario = ScenarioGenerator.getNextScenario(PlayerState.getScores());

    console.log(`Starting on track: ${activeTrack}`);
    Dashboard.updateCurrentTrack(activeTrack);

    updateTrackImages(currentScenario);

    roundStartTime = Date.now();
    Dashboard.startTimer(config.TIMER_DURATION, handleTimeout);
}

function endRound() {
    if (!gameInProgress) return;
    gameInProgress = false;
    console.log("Ending round...");

    const hesitationTime = (Date.now() - roundStartTime) / 1000;
    const chosenTrackId = playerChoice !== null ? playerChoice : activeTrack;
    const didSwitch = playerChoice !== null && playerChoice !== activeTrack;
    const timerRanOut = playerChoice === null;

    // Ensure scenario data is valid before proceeding
    if (!currentScenario || !currentScenario.track_a || !currentScenario.track_b) {
        console.error("Scenario data missing in endRound. Aborting round end logic.");
        // Potentially try to start a new round or show an error state
        setTimeout(startRound, 1000); // Try starting a new round after a delay
        return;
    }

    const impactedTrackData = (chosenTrackId === 'A') ? currentScenario.track_a : currentScenario.track_b;
    const sparedTrackData = (chosenTrackId === 'A') ? currentScenario.track_b : currentScenario.track_a;

    console.log(`Impact on Track ${chosenTrackId}:`, impactedTrackData);
    console.log(`Spared Track ${chosenTrackId === 'A' ? 'B' : 'A'}:`, sparedTrackData);

    const scoreChanges = PhilosophyEngine.updateScores(
        playerChoice,
        chosenTrackId,
        activeTrack,
        currentScenario,
        hesitationTime,
        didSwitch,
        timerRanOut
    );
    PlayerState.updateScores(scoreChanges);
    Dashboard.updateScoreDisplay(PlayerState.getScores());

    activeTrack = chosenTrackId; // Set the next round's starting track

    Effects.triggerSplat();
    setTimeout(() => {
        Effects.triggerWipe(() => {
            // Start the next round after the wipe animation completes
            setTimeout(startRound, 500); // Short delay before the next round starts
        });
    }, 300); // Delay before starting the wipe
}

function startGame() {
    console.log("Conduct Yourself - Starting Game...");

    // Read settings from splash screen *before* hiding it
    generateImages = toggleImagesCheckbox.checked;
    console.log(`Image Generation Enabled: ${generateImages}`);

    splashScreen.classList.add('hidden');
    gameContainer.classList.remove('hidden');

    // Initialize modules only when the game starts
    Dashboard.init(handlePlayerChoice);
    PlayerState.init();
    Dashboard.updateScoreDisplay(PlayerState.getScores());

    // Start the first round
    startRound();
}

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    if (startGameButton) {
        startGameButton.addEventListener('click', startGame);
    } else {
        console.error("Start game button not found!");
        // Fallback or error message display
    }
     // Don't initialize or start the game loop here anymore
});