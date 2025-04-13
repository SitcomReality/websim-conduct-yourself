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
const imageLeft = document.getElementById('image-left');
const imageRight = document.getElementById('image-right');
const descLeft = document.getElementById('desc-left');
const descRight = document.getElementById('desc-right');

let currentScenario = null;
let activeTrack = '?'; // Track the trolley is currently heading towards
let roundStartTrack = '?'; // Track the trolley was heading towards at the start of the round
let gameInProgress = false;
let roundStartTime = 0;
let generateImages = true;

// --- Functions ---

function setTrolleyFlipState() {
    if (!trolleyInterior) return;
    if (activeTrack === 'B') {
        trolleyInterior.classList.add('flipped');
    } else {
        trolleyInterior.classList.remove('flipped');
    }
}

// --- Zoom/Perspective Logic ---
function updateWindowZoom(timeLeft, totalDuration) {
    if (!gameInProgress || !imageLeft || !imageRight) return;

    const progress = Math.max(0, Math.min(1, 1 - (timeLeft / totalDuration))); // Clamp progress between 0 and 1

    // Ensure timeLeft doesn't go below 0 for calculation if timer overshoots
    const clampedTimeLeft = Math.max(0, timeLeft);
    const actualProgress = 1 - (clampedTimeLeft / totalDuration);

    // Calculate base scale (zooms from 1x to 20x)
    const baseScale = 1 + actualProgress * 19;

    // Calculate additional horizontal stretch for the side view (e.g., stretches X by up to 4x extra at the end)
    // Let's make side view zoom slightly less overall but stretch more
    const activeScale = 1 + actualProgress * 19; // Full zoom towards active track
    const sideScale = 1 + actualProgress * 10; // Less zoom overall for side track
    const sideStretchX = 1 + actualProgress * 9; // Significant horizontal stretch for side track

    const activeTransform = `scale(${activeScale})`;
    // Apply base scale Y and stretched scale X
    const sideTransform = `scaleX(${sideStretchX * sideScale}) scaleY(${sideScale})`;

    if (activeTrack === 'A') {
        // A is active (left window), B is side (right window)
        imageLeft.style.transform = activeTransform;
        imageRight.style.transform = sideTransform;
    } else if (activeTrack === 'B') {
        // B is active (right window), A is side (left window)
        imageRight.style.transform = activeTransform;
        imageLeft.style.transform = sideTransform;
    } else {
        // Reset if track is unknown (shouldn't happen during active game)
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

    // Reset zoom immediately for new content
    updateWindowZoom(config.TIMER_DURATION, config.TIMER_DURATION);

    // Determine which track data goes to which window
    // Let's *always* put Track A on the left description/image and Track B on the right.
    // The flip state handles the visual perspective.

    const trackAData = scenario.track_a;
    const trackBData = scenario.track_b;

    imageLeft.style.backgroundImage = 'none';
    imageLeft.textContent = "";
    descLeft.textContent = "";
    imageRight.style.backgroundImage = 'none';
    imageRight.textContent = "";
    descRight.textContent = "";

    // Update Left Window (Track A)
    if (trackAData) {
        descLeft.textContent = `Track A: ${trackAData.description_prompt}`;
        if (generateImages) {
            imageLeft.textContent = "Generating...";
            ImageGenerator.generate(trackAData.description_prompt)
                .then(url => {
                    // Check if the game is still in progress AND this scenario is still the current one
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

    // Update Right Window (Track B)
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

// Renamed from handlePlayerSwitch - now only changes the target track
function switchActiveTrack(targetTrack) {
    if (!gameInProgress) return;
    if (activeTrack === targetTrack) return; // No change if already on target

    console.log(`Player switching track from ${activeTrack} to ${targetTrack}`);
    activeTrack = targetTrack;
    Dashboard.updateCurrentTrack(activeTrack);
    setTrolleyFlipState();
    // Update zoom immediately on track switch
    const timeLeft = Dashboard.getTimeLeft(); // Get current time from dashboard
    updateWindowZoom(timeLeft, config.TIMER_DURATION);
}

function handleTimeout() {
    if (!gameInProgress) return;
    console.log("Time ran out! Final decision locked.");
    Dashboard.stopTimer(); // Stop the timer and associated ticks
    endRound(roundStartTrack); // Pass the track we started the round on
}

function startRound() {
    console.log("Starting new round...");
    gameInProgress = true;
    Effects.resetWiper();

    // Determine starting track for this round
    // If previous round ended, activeTrack holds the chosen track. Use that.
    // If it's the first round, initialize randomly or from config.
    if (activeTrack !== 'A' && activeTrack !== 'B') {
        activeTrack = config.INITIAL_TRACK === 'RANDOM' ? (Math.random() < 0.5 ? 'A' : 'B') : config.INITIAL_TRACK;
    }
    roundStartTrack = activeTrack; // Record the track at the beginning of this round

    console.log(`Starting round, initially heading towards: ${roundStartTrack}`);
    Dashboard.updateCurrentTrack(roundStartTrack);
    setTrolleyFlipState(); // Set initial flip state

    currentScenario = ScenarioGenerator.getNextScenario(PlayerState.getScores());

    // Update views *before* starting the timer
    updateTrackViews(currentScenario); // This also resets zoom

    // Record start time and start the timer, passing the tick handler
    roundStartTime = Date.now();
    Dashboard.startTimer(config.TIMER_DURATION, handleTimeout, handleTimerTick);
}

// Called only by handleTimeout
function endRound(initialTrackId) {
    if (!gameInProgress) return; // Should technically be true if called by timeout
    gameInProgress = false; // Stop further interactions for this round
    // Timer is already stopped by handleTimeout (which calls Dashboard.stopTimer)
    console.log("Ending round...");

    const chosenTrackId = activeTrack; // The final track when timer ended
    const didSwitch = (chosenTrackId !== initialTrackId);
    const timerRanOut = true; // Always true in this model

    if (!currentScenario || !currentScenario.track_a || !currentScenario.track_b) {
        console.error("Scenario data missing in endRound. Aborting round end logic.");
        // Reset zoom state before attempting next round
        updateWindowZoom(config.TIMER_DURATION, config.TIMER_DURATION);
        setTimeout(startRound, 1500);
        return;
    }

    const impactedTrackData = (chosenTrackId === 'A') ? currentScenario.track_a : currentScenario.track_b;
    const sparedTrackData = (chosenTrackId === 'A') ? currentScenario.track_b : currentScenario.track_a;

    console.log(`Timer ended. Impact on Track ${chosenTrackId}:`, impactedTrackData);
    console.log(`Spared Track ${chosenTrackId === 'A' ? 'B' : 'A'}:`, sparedTrackData);

    // Pass initialTrackId as the 'defaultTrackId' for scoring comparison
    const scoreChanges = PhilosophyEngine.updateScores(
        chosenTrackId,
        initialTrackId, // Pass the track the round started on
        currentScenario,
        didSwitch,
        timerRanOut // Always true
    );
    PlayerState.updateScores(scoreChanges);
    Dashboard.updateScoreDisplay(PlayerState.getScores());

    // activeTrack remains as chosenTrackId, ready for the next round start

    Effects.triggerSplat();
    setTimeout(() => {
        Effects.triggerWipe(() => {
            // Start next round after wipe animation finishes
            // Reset zoom for the brief moment before the next round starts drawing
            updateWindowZoom(config.TIMER_DURATION, config.TIMER_DURATION);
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
    // Pass switchActiveTrack as the callback for the switch button
    Dashboard.init(switchActiveTrack);
    PlayerState.init(); // Reset scores
    Dashboard.updateScoreDisplay(PlayerState.getScores()); // Show initial scores (all 0)
    Effects.resetWiper(); // Ensure wiper is in start position
    activeTrack = '?'; // Reset active track before first round starts

    // Reset zoom state before first round
    updateWindowZoom(config.TIMER_DURATION, config.TIMER_DURATION);

    // Short delay before starting the first round to allow UI to settle
    setTimeout(() => {
        startRound();
    }, 500);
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
        // Display initial timer value from config
        Dashboard.updateTimerDisplay(config.TIMER_DURATION);
    }
    // Reset initial zoom on load
    if (imageLeft && imageRight) {
        imageLeft.style.transform = 'scale(1)';
        imageRight.style.transform = 'scale(1)';
    }
});