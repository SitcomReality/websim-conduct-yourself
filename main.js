import { config } from 'config';
import * as Dashboard from 'dashboard';
import * as Effects from 'effects';
import * as PlayerState from 'player_state';
import * as ScenarioGenerator from 'scenario_generator';
import * as ImageGenerator from 'image_generator';
import * as PhilosophyEngine from 'philosophy_engine';

// --- Global Variables ---
const splashScreen = document.getElementById('splash-screen');
const gameContainer = document.getElementById('game-container');
const startGameButton = document.getElementById('start-game-button');
const toggleImagesCheckbox = document.getElementById('toggle-images-checkbox');
const trolleyInterior = document.getElementById('trolley-interior');

let currentScenario = null;
let playerChoice = null;
let activeTrack = config.INITIAL_TRACK === 'RANDOM' ? (Math.random() < 0.5 ? 'A' : 'B') : config.INITIAL_TRACK;

let gameInProgress = false;
let roundStartTime = 0;
let generateImages = true;

// --- Functions ---

function updateTrackViews(scenario) {
    if (gameContainer.classList.contains('hidden') || !scenario) return;

    const imageLeft = document.getElementById('image-left');
    const descLeft = document.getElementById('desc-left');
    const imageRight = document.getElementById('image-right');
    const descRight = document.getElementById('desc-right');

    const primaryTrackData = (activeTrack === 'A') ? scenario.track_a : scenario.track_b;
    const secondaryTrackData = (activeTrack === 'A') ? scenario.track_b : scenario.track_a;

    imageLeft.style.backgroundImage = 'none';
    imageLeft.textContent = "";
    descLeft.textContent = "";
    imageRight.style.backgroundImage = 'none';
    imageRight.textContent = "";
    descRight.textContent = "";

    if (primaryTrackData) {
        descLeft.textContent = primaryTrackData.description_prompt;
        if (generateImages) {
            imageLeft.textContent = "Generating...";
            ImageGenerator.generate(primaryTrackData.description_prompt)
              .then(url => {
                  if (gameInProgress && currentScenario === scenario && url) {
                      imageLeft.style.backgroundImage = `url(${url})`;
                      imageLeft.textContent = '';
                  } else if (gameInProgress && currentScenario === scenario) {
                      imageLeft.textContent = "Image Failed";
                  }
              })
              .catch(error => {
                   console.error("Error generating image for left window:", error);
                    if (gameInProgress && currentScenario === scenario) {
                        imageLeft.textContent = "Image Error";
                   }
              });
        } else {
            imageLeft.textContent = `[Image Disabled]\n${primaryTrackData.description_prompt}`;
        }
    } else {
         descLeft.textContent = "Error: Missing track data";
         imageLeft.textContent = "Error";
    }

    if (secondaryTrackData) {
        descRight.textContent = secondaryTrackData.description_prompt;
        if (generateImages) {
            imageRight.textContent = "Generating...";
            ImageGenerator.generate(secondaryTrackData.description_prompt)
              .then(url => {
                  if (gameInProgress && currentScenario === scenario && url) {
                      imageRight.style.backgroundImage = `url(${url})`;
                      imageRight.textContent = '';
                  } else if (gameInProgress && currentScenario === scenario) {
                       imageRight.textContent = "Image Failed";
                  }
              })
              .catch(error => {
                   console.error("Error generating image for right window:", error);
                   if (gameInProgress && currentScenario === scenario) {
                       imageRight.textContent = "Image Error";
                   }
              });
        } else {
             imageRight.textContent = `[Image Disabled]\n${secondaryTrackData.description_prompt}`;
        }
    } else {
         descRight.textContent = "Error: Missing track data";
         imageRight.textContent = "Error";
    }
}

function handlePlayerSwitch(targetTrackChoice) {
    if (!gameInProgress) return;
    console.log(`Player switched, targeting track: ${targetTrackChoice}`);
    playerChoice = targetTrackChoice;
    Dashboard.stopTimer();
    endRound();
}

function handleTimeout() {
    if (!gameInProgress) return;
    console.log("Time ran out! Staying on original track.");
    playerChoice = null;
    Dashboard.stopTimer();
    endRound();
}

function startRound() {
    console.log("Starting new round...");
    gameInProgress = true;
    playerChoice = null;
    Effects.resetWiper();

    // Ensure activeTrack is initialized if needed
    if (activeTrack !== 'A' && activeTrack !== 'B') {
         activeTrack = config.INITIAL_TRACK === 'RANDOM' ? (Math.random() < 0.5 ? 'A' : 'B') : config.INITIAL_TRACK;
         console.log(`Active track was invalid, reset to: ${activeTrack}`);
    }

    console.log(`Starting round, heading towards: ${activeTrack}`);
    Dashboard.updateCurrentTrack(activeTrack);

    currentScenario = ScenarioGenerator.getNextScenario(PlayerState.getScores());

    // Update views *before* starting the timer
    updateTrackViews(currentScenario);

    // Record start time and start the timer
    roundStartTime = Date.now();
    Dashboard.startTimer(config.TIMER_DURATION, handleTimeout);
}

function endRound() {
    if (!gameInProgress) return;
    gameInProgress = false;
    Dashboard.stopTimer(); // Ensure timer is stopped immediately
    console.log("Ending round...");

    const hesitationTime = (Date.now() - roundStartTime) / 1000;
    const chosenTrackId = playerChoice !== null ? playerChoice : activeTrack;
    const didSwitch = playerChoice !== null && playerChoice !== activeTrack;
    const timerRanOut = playerChoice === null;

    if (!currentScenario || !currentScenario.track_a || !currentScenario.track_b) {
        console.error("Scenario data missing in endRound. Aborting round end logic.");
        // Optionally attempt to restart or show an error state
        // For now, just log and maybe wait before trying again
        setTimeout(startRound, 1500); // Try starting a new round after a delay
        return;
    }

    const impactedTrackData = (chosenTrackId === 'A') ? currentScenario.track_a : currentScenario.track_b;
    const sparedTrackData = (chosenTrackId === 'A') ? currentScenario.track_b : currentScenario.track_a;

    console.log(`Impact on Track ${chosenTrackId}:`, impactedTrackData);
    console.log(`Spared Track ${chosenTrackId === 'A' ? 'B' : 'A'}:`, sparedTrackData);

    const scoreChanges = PhilosophyEngine.updateScores(
        playerChoice,
        chosenTrackId,
        activeTrack, // Pass the track we *started* on
        currentScenario,
        hesitationTime,
        didSwitch,
        timerRanOut
    );
    PlayerState.updateScores(scoreChanges);
    Dashboard.updateScoreDisplay(PlayerState.getScores());

    // Set the *next* round's active track
    activeTrack = chosenTrackId;

    Effects.triggerSplat();
    setTimeout(() => {
        Effects.triggerWipe(() => {
            // Start next round after wipe animation finishes
            setTimeout(startRound, 500);
        });
    }, 300); // Delay between splat and wipe
}

function startGame() {
    console.log("Conduct Yourself - Starting Game...");
    splashScreen.classList.add('hidden');
    generateImages = toggleImagesCheckbox.checked;
    console.log(`Image Generation Enabled: ${generateImages}`);
    gameContainer.classList.remove('hidden');
    Dashboard.init(handlePlayerSwitch); // Init dashboard controls
    PlayerState.init(); // Reset scores
    Dashboard.updateScoreDisplay(PlayerState.getScores()); // Show initial scores (all 0)
    Effects.resetWiper(); // Ensure wiper is in start position

    // Short delay before starting the first round to allow UI to settle
    setTimeout(() => {
        startRound();
    }, 500); // Reduced delay
}

// Ensure DOM is loaded before adding event listener
document.addEventListener('DOMContentLoaded', () => {
    if (startGameButton) {
        startGameButton.addEventListener('click', startGame);
    } else {
        console.error("Start game button not found!");
    }
    // Pre-initialize dashboard display elements if they exist, even if game hasn't started
     if (Dashboard && Dashboard.updateScoreDisplay) {
         Dashboard.updateScoreDisplay(PlayerState.getScores()); // Show initial zero scores
     }
     if (Dashboard && Dashboard.updateCurrentTrack) {
         Dashboard.updateCurrentTrack('?'); // Show placeholder track initially
     }
      if (Dashboard && Dashboard.updateTimerDisplay) {
         Dashboard.updateTimerDisplay(); // Show initial timer state
     }
});