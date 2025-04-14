// Handles the core game loop, state transitions, and coordination between modules.

import { config } from 'config';
import * as Dashboard from '../ui/dashboard.js';
import * as TimerDisplay from '../ui/console/timer_display.js'; // Import TimerDisplay
import * as PlayerState from './player_state.js';
import * as ScenarioGenerator from './scenario_generator.js';
import * as PhilosophyEngine from './philosophy_engine.js';
import * as ViewManager from '../ui/view_manager.js';
import * as WindowManager from '../ui/window_manager.js';


// --- Game State Variables ---
let currentScenario = null;
let activeTrack = '?';      // The track the player is currently choosing ('A' or 'B')
let roundStartTrack = '?';  // The track the trolley was on when the round began
let gameInProgress = false; // Flag indicating if a round is active
let roundStartTime = 0;     // Timestamp when the round started (not currently used but could be)
let shouldGenerateImages = true; // Flag from initial settings

// --- Core Game Functions ---

/**
 * Ends the current round, calculates scores, triggers effects, and prepares for the next round.
 * The actual start of the next round is now initiated by the player via the "Next Round" button.
 */
function endRound() {
    if (!gameInProgress) return; // Prevent multiple ends
    gameInProgress = false;
    console.log("GameManager: Ending round...");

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

    // Trigger visual effects via ViewManager.
    // The callback now defines what happens AFTER the wipe animation finishes,
    // which is initiated by the player clicking "Next Round".
    console.log("GameManager: Triggering end round effects (will wait for player action)...");
    ViewManager.triggerEndRoundEffects(() => {
        // This callback runs *after* the wipe animation (triggered by proceedToNextRound) completes
        console.log("GameManager: End round effects complete callback received (after wipe).");
        console.log("GameManager: Starting next round generation and setup...");
        // ViewManager.resetView(); // Reset is now part of prepareRound in startRound
        startRound(); // Generate and start the next round
    });
}

/**
 * Starts a round with a pre-generated scenario
 * @param {Object} scenario - The scenario to use for this round
 */
function startRoundWithScenario(scenario) {
    console.log("GameManager: Starting round with provided scenario...");
    gameInProgress = true;

    // Determine starting track: Use previous round's end track, or initial config/random for the first round.
    if (activeTrack !== 'A' && activeTrack !== 'B') {
        activeTrack = config.INITIAL_TRACK === 'RANDOM' ? (Math.random() < 0.5 ? 'A' : 'B') : config.INITIAL_TRACK;
    }
    roundStartTrack = activeTrack; // Record the track at the very start of the decision phase

    console.log(`GameManager: Round ${scenario.id}, initially heading towards: ${roundStartTrack}`);

    // Use the pre-generated scenario
    currentScenario = scenario;

    // Prepare the visual elements for the new round using ViewManager
    // This now handles resetting the view before updating
    ViewManager.prepareRound(currentScenario, roundStartTrack, shouldGenerateImages);

    // Update the dashboard display
    Dashboard.updateCurrentTrack(roundStartTrack);

    // Start the countdown timer
    roundStartTime = Date.now();
    Dashboard.startTimer(config.TIMER_DURATION, handleTimeout, handleTimerTick);
}

/**
 * Generates and starts a new round of the game.
 */
function startRound() {
    console.log("GameManager: Generating next scenario...");
    const nextScenario = ScenarioGenerator.getNextScenario(PlayerState.getScores());
    startRoundWithScenario(nextScenario);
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
    ViewManager.updateZoom(timeLeft, config.TIMER_DURATION, activeTrack);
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
    ViewManager.switchTrackView(activeTrack, timeLeft, config.TIMER_DURATION);
}

// --- Initialization ---

/**
 * Initializes the game manager and related modules. Called once when the game starts.
 * @param {boolean} generateImages - Whether to generate images, based on user setting.
 */
export function startGame(generateImages) {
    console.log("Game Manager: Initializing game...");
    shouldGenerateImages = generateImages; // Store the image generation preference
    activeTrack = '?'; // Reset track state
    gameInProgress = false; // Ensure game isn't marked as in progress yet

    // Initialize other modules
    PlayerState.init();
    Dashboard.init(switchActiveTrack); // Pass the track switching handler to the dashboard (this also calls TimerDisplay.init)
    ViewManager.initViewManager(); // Initialize view elements
    WindowManager.clearImageCache(); // Clear image cache for the new game session

    // Update displays to initial state
    Dashboard.updateScoreDisplay(PlayerState.getScores());
    Dashboard.updateCurrentTrack('?'); // Show placeholder initially
    TimerDisplay.reset(config.TIMER_DURATION); // Reset timer display to full time initially
    ViewManager.resetView(); // Set initial visual state (no zoom, default orientation)

    // Start the first round after a brief delay
    setTimeout(() => {
        startRound();
    }, 500); // Delay ensures elements are rendered before starting animation/logic
}