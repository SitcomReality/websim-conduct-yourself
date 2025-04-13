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
const windshield = document.getElementById('windshield'); 
const imageLeft = document.getElementById('image-left');
const imageRight = document.getElementById('image-right');
const descLeft = document.getElementById('desc-left');
const descRight = document.getElementById('desc-right');

let currentScenario = null;
let activeTrack = '?'; 
let roundStartTrack = '?'; 
let gameInProgress = false;
let roundStartTime = 0;
let generateImages = true;

// --- Functions ---

function setTrolleyVisualState() {
    if (!trolleyInterior || !windshield) return;

    if (activeTrack === 'B') {
        trolleyInterior.classList.add('flipped');
    } else {
        trolleyInterior.classList.remove('flipped');
    }

    windshield.classList.remove('windshield-state-a', 'windshield-state-b');
    if (activeTrack === 'A') {
        windshield.classList.add('windshield-state-a');
        console.log("Applying windshield state A");
    } else if (activeTrack === 'B') {
        windshield.classList.add('windshield-state-b');
        console.log("Applying windshield state B");
    } else {
        console.log("Applying NO windshield state (track unknown)");
    }
}

// --- Zoom/Perspective Logic ---
function updateWindowZoom(timeLeft, totalDuration) {
    if (!gameInProgress || !imageLeft || !imageRight) return;

    const progress = Math.max(0, Math.min(1, 1 - (timeLeft / totalDuration))); 

    const clampedTimeLeft = Math.max(0, timeLeft);
    const actualProgress = 1 - (clampedTimeLeft / totalDuration);

    const baseScale = 1 + actualProgress * 19;

    const activeScale = 1 + actualProgress * 19; 
    const sideScale = 1 + actualProgress * 10; 
    const sideStretchX = 1 + actualProgress * 9; 

    const activeTransform = `scale(${activeScale})`;
    const sideTransform = `scaleX(${sideStretchX * sideScale}) scaleY(${sideScale})`;

    if (activeTrack === 'A') {
        imageLeft.style.transform = activeTransform;
        imageRight.style.transform = sideTransform;
    } else if (activeTrack === 'B') {
        imageRight.style.transform = activeTransform;
        imageLeft.style.transform = sideTransform;
    } else {
        imageLeft.style.transform = 'scale(1)';
        imageRight.style.transform = 'scale(1)';
    }
}

function handleTimerTick(timeLeft) {
    Dashboard.updateTimerDisplay(timeLeft);
    updateWindowZoom(timeLeft, config.TIMER_DURATION);
}

function updateTrackViews(scenario) {
    if (gameContainer.classList.contains('hidden') || !scenario) return;

    updateWindowZoom(config.TIMER_DURATION, config.TIMER_DURATION);

    const trackAData = scenario.track_a;
    const trackBData = scenario.track_b;

    imageLeft.style.backgroundImage = 'none';
    imageLeft.textContent = "";
    descLeft.textContent = "";
    imageRight.style.backgroundImage = 'none';
    imageRight.textContent = "";
    descRight.textContent = "";

    if (trackAData) {
        descLeft.textContent = `Track A: ${trackAData.description_prompt}`;
        if (generateImages) {
            imageLeft.textContent = "Generating...";
            ImageGenerator.generate(trackAData.description_prompt)
                .then(url => {
                    if (gameInProgress && currentScenario && currentScenario.id === scenario.id && url) {
                        imageLeft.style.backgroundImage = `url(${url})`;
                        imageLeft.textContent = '';
                    } else if (gameInProgress && currentScenario && currentScenario.id === scenario.id) {
                        imageLeft.textContent = "Image Failed";
                    }
                })
                .catch(error => {
                    console.error("Error generating image for left window (Track A):", error);
                    if (gameInProgress && currentScenario && currentScenario.id === scenario.id) {
                        imageLeft.textContent = "Image Error";
                    }
                });
        } else {
            imageLeft.textContent = `[Image Disabled]\nTrack A: ${trackAData.description_prompt}`;
        }
    } else {
        descLeft.textContent = "Error: Missing Track A data";
        imageLeft.textContent = "Error";
    }

    if (trackBData) {
        descRight.textContent = `Track B: ${trackBData.description_prompt}`;
        if (generateImages) {
            imageRight.textContent = "Generating...";
            ImageGenerator.generate(trackBData.description_prompt)
                .then(url => {
                    if (gameInProgress && currentScenario && currentScenario.id === scenario.id && url) {
                        imageRight.style.backgroundImage = `url(${url})`;
                        imageRight.textContent = '';
                    } else if (gameInProgress && currentScenario && currentScenario.id === scenario.id) {
                        imageRight.textContent = "Image Failed";
                    }
                })
                .catch(error => {
                    console.error("Error generating image for right window (Track B):", error);
                    if (gameInProgress && currentScenario && currentScenario.id === scenario.id) {
                        imageRight.textContent = "Image Error";
                    }
                });
        } else {
            imageRight.textContent = `[Image Disabled]\nTrack B: ${trackBData.description_prompt}`;
        }
    } else {
        descRight.textContent = "Error: Missing Track B data";
        imageRight.textContent = "Error";
    }
}

function switchActiveTrack(targetTrack) {
    if (!gameInProgress) return;
    if (activeTrack === targetTrack) return; 

    console.log(`Player switching track from ${activeTrack} to ${targetTrack}`);
    activeTrack = targetTrack;
    Dashboard.updateCurrentTrack(activeTrack);
    setTrolleyVisualState(); 
    const timeLeft = Dashboard.getTimeLeft(); 
    updateWindowZoom(timeLeft, config.TIMER_DURATION);
}

function handleTimeout() {
    if (!gameInProgress) return;
    console.log("Time ran out! Final decision locked.");
    Dashboard.stopTimer(); 
    endRound(roundStartTrack); 
}

function startRound() {
    console.log("Starting new round...");
    gameInProgress = true;
    Effects.resetWiper();

    if (activeTrack !== 'A' && activeTrack !== 'B') {
        activeTrack = config.INITIAL_TRACK === 'RANDOM' ? (Math.random() < 0.5 ? 'A' : 'B') : config.INITIAL_TRACK;
    }
    roundStartTrack = activeTrack; 

    console.log(`Starting round, initially heading towards: ${roundStartTrack}`);
    Dashboard.updateCurrentTrack(roundStartTrack);
    setTrolleyVisualState(); 

    currentScenario = ScenarioGenerator.getNextScenario(PlayerState.getScores());

    updateTrackViews(currentScenario); 

    roundStartTime = Date.now();
    Dashboard.startTimer(config.TIMER_DURATION, handleTimeout, handleTimerTick);
}

function endRound(initialTrackId) {
    if (!gameInProgress) return; 
    gameInProgress = false; 

    console.log("Ending round...");

    const chosenTrackId = activeTrack; 
    const didSwitch = (chosenTrackId !== initialTrackId);
    const timerRanOut = true; 

    if (!currentScenario || !currentScenario.track_a || !currentScenario.track_b) {
        console.error("Scenario data missing in endRound. Aborting round end logic.");
        updateWindowZoom(config.TIMER_DURATION, config.TIMER_DURATION);
        setTimeout(startRound, 1500);
        return;
    }

    const impactedTrackData = (chosenTrackId === 'A') ? currentScenario.track_a : currentScenario.track_b;
    const sparedTrackData = (chosenTrackId === 'A') ? currentScenario.track_b : currentScenario.track_a;

    console.log(`Timer ended. Impact on Track ${chosenTrackId}:`, impactedTrackData);
    console.log(`Spared Track ${chosenTrackId === 'A' ? 'B' : 'A'}:`, sparedTrackData);

    const scoreChanges = PhilosophyEngine.updateScores(
        chosenTrackId,
        initialTrackId, 
        currentScenario,
        didSwitch,
        timerRanOut 
    );
    PlayerState.updateScores(scoreChanges);
    Dashboard.updateScoreDisplay(PlayerState.getScores());

    Effects.triggerSplat();
    setTimeout(() => {
        Effects.triggerWipe(() => {
            updateWindowZoom(config.TIMER_DURATION, config.TIMER_DURATION);
            setTimeout(startRound, 500);
        });
    }, 300); 
}

function startGame() {
    console.log("Conduct Yourself - Starting Game...");
    splashScreen.classList.add('hidden');
    generateImages = toggleImagesCheckbox.checked;
    console.log(`Image Generation Enabled: ${generateImages}`);
    gameContainer.classList.remove('hidden');
    Dashboard.init(switchActiveTrack);
    PlayerState.init(); 
    Dashboard.updateScoreDisplay(PlayerState.getScores()); 
    Effects.resetWiper(); 
    activeTrack = '?'; 

    updateWindowZoom(config.TIMER_DURATION, config.TIMER_DURATION);
    setTrolleyVisualState(); 

    setTimeout(() => {
        startRound();
    }, 500);
}

document.addEventListener('DOMContentLoaded', () => {
    if (startGameButton) {
        startGameButton.addEventListener('click', startGame);
    } else {
        console.error("Start game button not found!");
    }
    if (Dashboard && Dashboard.updateScoreDisplay) {
        Dashboard.updateScoreDisplay(PlayerState.getScores()); 
    }
    if (Dashboard && Dashboard.updateCurrentTrack) {
        Dashboard.updateCurrentTrack('?'); 
    }
    if (Dashboard && Dashboard.updateTimerDisplay) {
        Dashboard.updateTimerDisplay(config.TIMER_DURATION);
    }
    if (imageLeft && imageRight) {
        imageLeft.style.transform = 'scale(1)';
        imageRight.style.transform = 'scale(1)';
    }
    setTrolleyVisualState();
});