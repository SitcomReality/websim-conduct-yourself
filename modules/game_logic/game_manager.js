// Handles the core game loop, state transitions, and coordination between modules.

import { config } from 'config';
import * as Dashboard from '../ui/dashboard.js';
import * as TimerDisplay from '../ui/console/timer_display.js'; // Corrected path
import * as PlayerState from './player_state.js';
import * as ScenarioGenerator from './scenario_generator.js';
import * as PhilosophyEngine from './philosophy_engine.js';
import * as ViewManager from '../ui/view_manager.js';
import * as WindowManager from '../ui/window_manager.js';
import * as Effects from '../ui/effects.js';
import * as ImageGenerator from '../ai/image_generator.js'; // Import ImageGenerator

// --- Game State Variables ---
let currentScenario = null;
let activeTrack = '?';      // The track the player is currently choosing ('A' or 'B')
let roundStartTrack = '?';  // The track the trolley was on when the round began
let gameInProgress = false; // Flag indicating if a round is active
let roundStartTime = 0;     // Timestamp when the round started (not currently used but could be)
let shouldGenerateImages = true; // Flag from initial settings
let gameMode = 'infinite'; // Current game mode ('infinite' or 'quiz')
let roundNumber = 0; // Counter for current round number
let currentRoundDuration = config.INFINITE_TIMER_DURATION; // Duration for the *current* round
let autoPlowEnabled = false; // Added setting
let keanuBullockEnabled = false; // Added setting
let isPreparingNextRound = false; // Flag to prevent multiple preparations

// --- Constants ---
const PRELOAD_TIMEOUT_MS = 10000; // 10 seconds timeout for image preloading

// --- Core Game Functions ---

/**
 * Ends the current round, calculates scores, triggers effects, and prepares for the next round or ends the quiz.
 */
function endRound() {
    if (!gameInProgress) return; // Prevent multiple ends
    gameInProgress = false;
    console.log(`GameManager: Ending round ${roundNumber}...`);

    const chosenTrackId = activeTrack; // This is the final track when the timer ends
    const didSwitch = (chosenTrackId !== roundStartTrack); // Compare final track to the start track
    const timerRanOut = true; // In this game model, the timer always runs out

    // Validate scenario data before proceeding
    if (!currentScenario || !currentScenario.track_a || !currentScenario.track_b) {
        console.error("GameManager: Scenario data missing in endRound. Aborting scoring.");
        ViewManager.resetView(); // Reset zoom etc.
        // Don't automatically start next round here anymore
        return;
    }

    // Log the outcome
    const impactedTrackData = (chosenTrackId === 'A') ? currentScenario.track_a : currentScenario.track_b;
    const sparedTrackData = (chosenTrackId === 'A') ? currentScenario.track_b : currentScenario.track_a;
    console.log(`GameManager: Timer ended. Impact on Track ${chosenTrackId}:`, impactedTrackData);
    console.log(`GameManager: Spared Track ${chosenTrackId === 'A' ? 'B' : 'A'}:`, sparedTrackData);

    // Calculate score changes based on the outcome
    const scoreChanges = PhilosophyEngine.updateScores(
        chosenTrackId,
        roundStartTrack, // Pass the track ID from the *start* of the round
        currentScenario,
        didSwitch,
        timerRanOut
    );

    // Update player state and dashboard score display
    PlayerState.updateScores(scoreChanges);
    Dashboard.updateScoreDisplay(PlayerState.getScores());

    // Check if Quiz Mode is over
    if (gameMode === 'quiz' && roundNumber >= config.QUIZ_ROUNDS) {
        console.log("GameManager: Quiz mode complete!");
        // Show the quiz over screen via ViewManager
        ViewManager.showQuizOverScreen(PlayerState.getScores());
    } else {
        // Trigger visual effects for the end of the round (Infinite mode or Quiz mode not finished)
        console.log("GameManager: Triggering end round effects...");

        // Define the callback for when the wipe completes or button is pressed
        // This callback will start the preparation for the *next* round.
        const prepareNextRoundCallback = () => {
            console.log("GameManager: End round effects/wipe complete callback received.");
            prepareAndStartNextRound(); // Generate next scenario and preload images
        };

        if (autoPlowEnabled) {
            // If auto-plow is on, trigger the explosion and then immediately trigger the wipe with the callback
            console.log("GameManager: Auto-Plow enabled, triggering wipe automatically after explosion.");
            ViewManager.triggerEndRoundEffects(null); // Trigger explosion/blood only (callback not needed for button)
            // Wait for the blood effect duration before triggering the wipe
            setTimeout(() => {
                 if (!gameInProgress && !isPreparingNextRound) { // Check if game ended or already preparing
                    Effects.triggerWipe(prepareNextRoundCallback); // Pass the prep callback to the wipe
                 }
            }, 3000); // Wait for blood animation
        } else {
            // If auto-plow is off, trigger explosion and pass the prep callback to ViewManager
            // The 'Next Round' button will eventually call `proceedToNextRound`, which triggers the wipe with the prep callback.
            ViewManager.triggerEndRoundEffects(prepareNextRoundCallback);
        }
    }
}

/**
 * Generates the next scenario, preloads images if enabled, and then starts the round visually.
 */
async function prepareAndStartNextRound() {
    if (isPreparingNextRound) {
        console.warn("GameManager: Already preparing next round, skipping.");
        return;
    }
    isPreparingNextRound = true;
    roundNumber++; // Increment round counter *before* generating/starting
    console.log(`GameManager: Preparing scenario for round ${roundNumber}...`);
    // TODO: Add loading indicator activation here

    const nextScenario = ScenarioGenerator.getNextScenario(PlayerState.getScores());

    if (shouldGenerateImages && nextScenario.track_a && nextScenario.track_b) {
        console.log("GameManager: Preloading images for next round...");
        const preloadStartTime = performance.now();

        const imagePromiseA = ImageGenerator.generate(nextScenario.track_a.description_prompt)
            .catch(e => { console.error("Preload Error A:", e); return null; }); // Catch errors to allow Promise.allSettled/race to work
        const imagePromiseB = ImageGenerator.generate(nextScenario.track_b.description_prompt)
            .catch(e => { console.error("Preload Error B:", e); return null; }); // Catch errors

        const timeoutPromise = new Promise(resolve => setTimeout(() => resolve({ timedOut: true }), PRELOAD_TIMEOUT_MS));

        try {
            // Wait for either both images to settle OR the timeout
            const raceResult = await Promise.race([
                Promise.allSettled([imagePromiseA, imagePromiseB]),
                timeoutPromise
            ]);

            const preloadEndTime = performance.now();
            const preloadDuration = (preloadEndTime - preloadStartTime).toFixed(0);

            if (raceResult.timedOut) {
                console.warn(`GameManager: Image preloading timed out after ${preloadDuration}ms.`);
            } else {
                console.log(`GameManager: Image preloading finished in ${preloadDuration}ms.`);
                // Log status of individual promises
                raceResult.forEach((result, index) => {
                    const track = index === 0 ? 'A' : 'B';
                    if (result.status === 'fulfilled') {
                        console.log(` -> Track ${track} Image: ${result.value ? 'OK' : 'Failed (No URL)'}`);
                    } else {
                        console.error(` -> Track ${track} Image Generation Rejected:`, result.reason);
                    }
                });
            }
        } catch (error) {
             // Should not happen with Promise.race and caught promises, but just in case
            console.error("GameManager: Unexpected error during image preloading race:", error);
        }

    } else {
        console.log("GameManager: Image generation disabled or scenario incomplete, skipping preload.");
    }

    // TODO: Add loading indicator deactivation here
    console.log(`GameManager: Preload complete/skipped. Starting round ${roundNumber} visually.`);
    isPreparingNextRound = false; // Allow next preparation
    startRoundWithScenario(nextScenario);
}

/**
 * Starts a round visually with a pre-generated scenario
 * @param {Object} scenario - The scenario to use for this round
 */
function startRoundWithScenario(scenario) {
    console.log(`GameManager: Visually starting round ${roundNumber} (Mode: ${gameMode})...`);
    gameInProgress = true;

    // Determine starting track: Use previous round's end track, or initial config/random for the first round.
    if (activeTrack !== 'A' && activeTrack !== 'B') {
        activeTrack = config.INITIAL_TRACK === 'RANDOM' ? (Math.random() < 0.5 ? 'A' : 'B') : config.INITIAL_TRACK;
    }
    roundStartTrack = activeTrack; // Record the track at the very start of the decision phase

    console.log(`GameManager: Round ${roundNumber}, initially heading towards: ${roundStartTrack}`);

    // Calculate timer duration for this round
    if (gameMode === 'quiz') {
        // Timer decreases each round: Initial - (RoundNum - 1)
        // Example: R1 -> 30 - 0 = 30, R2 -> 30 - 1 = 29, ..., R30 -> 30 - 29 = 1
        currentRoundDuration = Math.max(1, config.QUIZ_INITIAL_TIMER - (roundNumber - 1));
    } else {
        currentRoundDuration = config.INFINITE_TIMER_DURATION;
    }
    console.log(`GameManager: Round ${roundNumber} Timer Duration: ${currentRoundDuration}s`);

    // Use the pre-generated scenario
    currentScenario = scenario;

    // Prepare the visual elements for the new round using ViewManager
    // This now handles resetting the view before updating
    ViewManager.prepareRound(currentScenario, roundStartTrack, shouldGenerateImages, gameMode, roundNumber, config.QUIZ_ROUNDS); // Pass mode info

    // Update the dashboard display
    Dashboard.updateCurrentTrack(roundStartTrack);

    // Start the countdown timer with the calculated duration
    roundStartTime = Date.now();
    // **Pass the function to check game progress state**
    Dashboard.startTimer(currentRoundDuration, handleTimeout, handleTimerTick, () => gameInProgress);

    // Keanu Bullock Mode: Automatically "Step On It" if enabled
    if (keanuBullockEnabled) {
        // Use a small delay to ensure the timer has actually started
        // and visual elements are ready before triggering the speed-up.
        console.log("GameManager: Keanu Bullock mode active, triggering Step On It soon...");
        setTimeout(() => {
            if (gameInProgress) { // Check if still in the round
                 Dashboard.triggerStepOnIt();
            }
        }, 100); // 100ms delay
    }
}

// --- Event Handlers and Callbacks ---

/**
 * Callback function executed when the round timer reaches zero.
 */
function handleTimeout() {
    if (!gameInProgress) return;
    console.log("Time ran out! Final decision locked.");
    Dashboard.stopTimer(); // Ensure timer is visually stopped
    endRound(); // Proceed to end the round
}

/**
 * Callback function executed on each tick of the round timer.
 * @param {number} timeLeft - The remaining time in seconds.
 */
function handleTimerTick(timeLeft) {
    // Update the timer display via the TimerDisplay module
    TimerDisplay.update(timeLeft);
    // Update the visual zoom/perspective effect via ViewManager
    // Pass the correct total duration for THIS round
    ViewManager.updateZoom(timeLeft, currentRoundDuration, activeTrack);
}

/**
 * Handles the player's action of switching the track.
 * This function is passed to the Dashboard during initialization.
 * @param {string} targetTrack - The track the player intends to switch TO ('A' or 'B').
 */
function switchActiveTrack(targetTrack) {
    if (!gameInProgress) return; // Ignore clicks if round isn't active
    if (activeTrack === targetTrack) return; // Ignore if already on the target track

    console.log(`Player switching track from ${activeTrack} to ${targetTrack}`);
    activeTrack = targetTrack; // Update the game state's active track

    // Update the dashboard display
    Dashboard.updateCurrentTrack(activeTrack);

    // Update the visual representation (trolley flip, zoom focus) via ViewManager
    const timeLeft = Dashboard.getTimeLeft(); // Get current time for zoom calculation
    ViewManager.switchTrackView(activeTrack, timeLeft, currentRoundDuration);
}

// --- Initialization ---

/**
 * Initializes the game manager and related modules. Called once when the game starts.
 * @param {boolean} generateImages - Whether to generate images, based on user setting.
 * @param {string} mode - The game mode ('infinite' or 'quiz').
 * @param {boolean} autoPlow - Whether auto-plow mode is enabled.
 * @param {boolean} keanuMode - Whether Keanu Bullock mode is enabled.
 */
export function startGame(generateImages, mode, autoPlow, keanuMode) {
    console.log("Game Manager: Initializing game...");
    shouldGenerateImages = generateImages; // Store the image generation preference
    gameMode = mode; // Store the game mode preference
    autoPlowEnabled = autoPlow; // Store auto-plow preference
    keanuBullockEnabled = keanuMode; // Store Keanu preference
    activeTrack = '?'; // Reset track state
    gameInProgress = false; // Ensure game isn't marked as in progress yet
    isPreparingNextRound = false; // Reset preparation flag
    roundNumber = 0; // Reset round counter

    // Initialize other modules
    PlayerState.init();
    Dashboard.init(switchActiveTrack); // Pass the track switching handler to the dashboard (this also calls TimerDisplay.init)
    ViewManager.initViewManager(); // Initialize view elements
    WindowManager.clearImageCache(); // Clear image cache for the new game session

    // Update displays to initial state
    Dashboard.updateScoreDisplay(PlayerState.getScores());
    Dashboard.updateCurrentTrack('?'); // Show placeholder initially
    TimerDisplay.reset(config.INFINITE_TIMER_DURATION); // Reset timer display to full time initially
    ViewManager.resetView(); // Set initial visual state (no zoom, default orientation)

    // Prepare and start the first round after a brief delay
    setTimeout(() => {
        prepareAndStartNextRound(); // Use the new function to handle prep+start
    }, 500); // Delay ensures elements are rendered before starting animation/logic
}