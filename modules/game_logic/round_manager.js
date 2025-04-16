// Handles the core game loop, round transitions, and coordination between modules.

import { config } from 'config';
import * as GameState from './game_state.js';
import * as ActionHandler from './action_handler.js';
import * as Dashboard from '../ui/dashboard.js';
import * as TimerDisplay from '../ui/console/timer_display.js';
import * as PlayerState from './player_state.js';
import * as ScenarioGenerator from './scenario_generator.js';
import * as PhilosophyEngine from './philosophy_engine.js';
import * as ViewManager from '../ui/view_manager.js';
import * as WindowManager from '../ui/window_manager.js';
import * as Effects from '../ui/effects.js';
import * as ImageGenerator from '../ai/image_generator.js';
import * as TransitionManager from '../ui/transition_manager.js';

// --- Constants --- 
const PRELOAD_TIMEOUT_MS = 10000; 
const END_EFFECT_DURATION_MS = 3000;

// --- Core Game Functions ---

/**
 * Ends the current round, calculates scores, triggers effects, and initiates next round preparation.
 */
function endRound() {
    if (!GameState.isGameInProgress()) return; 
    GameState.setGameInProgress(false);
    console.log(`RoundManager: Ending round ${GameState.getRoundNumber()}...`);

    // Stop the timer first
    Dashboard.stopTimer(); // Ensure timer is fully stopped

    const chosenTrackId = GameState.getActiveTrack();
    const roundStartTrack = GameState.getRoundStartTrack();
    const didSwitch = (chosenTrackId !== roundStartTrack);
    // Check if timer actually ran out vs Step On It
    // NOTE: We only call endRound from handleTimeout() or handleStepOnIt() now
    // We need a reliable way to know which path was taken. Let's assume Dashboard.stopTimer()
    // was called right before endRound by the initiating function (handleTimeout or handleStepOnIt).
    // If timeLeft is 0 after stopTimer, it implies timeout.
    const timerRanOut = Dashboard.getTimeLeft() <= 0;

    const currentScenario = GameState.getCurrentScenario();

    // Validate scenario data before proceeding
    if (!currentScenario || !currentScenario.track_a || !currentScenario.track_b) {
        console.error("RoundManager: Scenario data missing in endRound. Aborting scoring.");
        // Attempt to reset view to avoid getting stuck
        ViewManager.resetGameView(); // Use the correct reset function name
        // Possibly force back to splash screen? For now, just log and stop.
        return;
    }

    // Log the outcome
    const impactedTrackData = (chosenTrackId === 'A') ? currentScenario.track_a : currentScenario.track_b;
    const sparedTrackData = (chosenTrackId === 'A') ? currentScenario.track_b : currentScenario.track_a;
    console.log(`RoundManager: Outcome: ${timerRanOut ? 'Timer ran out.' : 'Stepped on it.'} Impact on Track ${chosenTrackId}:`, impactedTrackData);
    console.log(`RoundManager: Spared Track ${chosenTrackId === 'A' ? 'B' : 'A'}:`, sparedTrackData);

    // Calculate score changes based on the outcome
    const scoreChanges = PhilosophyEngine.updateScores(
        chosenTrackId,
        roundStartTrack,
        currentScenario,
        didSwitch,
        timerRanOut
    );

    // Update player state and dashboard score display
    PlayerState.updateScores(scoreChanges);
    Dashboard.updateScoreDisplay(PlayerState.getScores());

    // Check if Quiz Mode is over
    if (GameState.getRoundNumber() >= GameState.getTotalRounds()) {
        console.log("RoundManager: Quiz mode complete!");
        // Delegate showing the screen to ViewManager or potentially ScreenManager
        ViewManager.showQuizOverScreen(PlayerState.getScores());
    } else {
        // Trigger visual effects for the end of the round
        console.log("RoundManager: Triggering end round effects...");
        ViewManager.triggerEndRoundEffects();

        // Wait for the blood effect duration, then start preparing the next round.
        setTimeout(() => {
             // Check again before preparing: ensure we didn't somehow restart or are already preparing
             if (!GameState.isGameInProgress() && !GameState.isPreparingNextRound()) {
                handleEndOfRoundEffectsComplete();
             } else {
                 console.warn("RoundManager: Skipping next round prep after effects - game state changed.");
             }
        }, END_EFFECT_DURATION_MS);
    }
}

/**
 * Called after the end-of-round visual effects (blood drip) have finished.
 * Starts the preparation of the next scenario.
 */
function handleEndOfRoundEffectsComplete() {
    console.log("RoundManager: End of round effects complete. Initiating next round preparation.");
    prepareNextScenario();
}

/**
 * Generates the next scenario, preloads images if enabled, and then transitions to the round start.
 * Handles the special case for the first round to skip the wipe and show the game container.
 */
async function prepareNextScenario() {
    if (GameState.isPreparingNextRound()) {
        console.warn("RoundManager: Already preparing next round, skipping.");
        return;
    }
     // Check if we've already finished the quiz (edge case if effects timeout overlaps with quiz end)
    if (GameState.getRoundNumber() >= GameState.getTotalRounds() && GameState.getRoundNumber() > 0) { // Ensure round > 0 check for first load
        console.log("RoundManager: Quiz already completed, skipping final scenario prep.");
        // Make sure quiz over screen is shown if we end up here somehow
        ViewManager.showQuizOverScreen(PlayerState.getScores());
        return;
    }
    GameState.setIsPreparingNextRound(true);

    const isFirstRound = GameState.getRoundNumber() === 0; // Check *before* incrementing

    // Increment round number state here, *after* checking if it's the first round setup
    // Only increment if it's *not* the initial preparation phase
    if (!isFirstRound) {
        GameState.incrementRoundNumber();
    }

    const roundNumber = GameState.getRoundNumber();
    const totalRounds = GameState.getTotalRounds();

    // If this is the initial preparation (before round 1), set round number to 1 for display/logic
    const effectiveRoundNumberForDisplay = isFirstRound ? 1 : roundNumber;

    console.log(`RoundManager: Preparing scenario for round ${effectiveRoundNumberForDisplay}/${totalRounds}...`);

    // Show generating state (handled by TransitionManager now)
    TransitionManager.showGeneratingState();

    const nextScenario = ScenarioGenerator.getNextScenario(PlayerState.getScores());
    GameState.setPreparedScenario(nextScenario);

    if (GameState.shouldGenerateImages() && nextScenario.track_a && nextScenario.track_b) {
        console.log("RoundManager: Preloading images for next round...");
        const preloadStartTime = performance.now();

        // Use WindowManager's cache mechanism implicitly via generate calls
        // Generate calls now handle caching directly within WindowManager
        const imagePromiseA = WindowManager.generateAndCacheImage(nextScenario.track_a.description_prompt)
            .catch(e => { console.error("Preload Error A:", e); return null; });
        const imagePromiseB = WindowManager.generateAndCacheImage(nextScenario.track_b.description_prompt)
            .catch(e => { console.error("Preload Error B:", e); return null; });

        const timeoutPromise = new Promise(resolve => setTimeout(() => resolve({ timedOut: true }), PRELOAD_TIMEOUT_MS));

        try {
            const raceResult = await Promise.race([
                Promise.allSettled([imagePromiseA, imagePromiseB]), // Wait for both to settle (finish or fail)
                timeoutPromise
            ]);

            const preloadEndTime = performance.now();
            const preloadDuration = (preloadEndTime - preloadStartTime).toFixed(0);

            if (raceResult.timedOut) {
                console.warn(`RoundManager: Image preloading timed out after ${preloadDuration}ms.`);
            } else {
                console.log(`RoundManager: Image preloading finished in ${preloadDuration}ms.`);
                // Results are implicitly stored in WindowManager cache
                // raceResult.forEach((result, index) => { ... }); // logging if needed
            }
        } catch (error) {
            console.error("RoundManager: Unexpected error during image preloading race:", error);
        }

    } else {
        console.log("RoundManager: Image generation disabled or scenario incomplete, skipping preload.");
        await new Promise(resolve => setTimeout(resolve, 300)); // Short delay for perceived loading
    }

    // Hide generating state (TransitionManager handles splash button vs. next round button)
    TransitionManager.hideGeneratingState();

    const preparedScenario = GameState.getPreparedScenario();
    if (!preparedScenario) {
        console.error("RoundManager: Prepared scenario is missing after loading! Aborting.");
        GameState.setIsPreparingNextRound(false);
        // Handle error - maybe reset?
        return;
    }
    console.log(`RoundManager: Preparation complete for round ${effectiveRoundNumberForDisplay}. Scenario ready.`);
    GameState.setIsPreparingNextRound(false);

    // --- Transition Logic ---
    if (isFirstRound) {
        // Now actually increment the state's round number for the real round 1
        GameState.incrementRoundNumber();
        if (GameState.isAutoPlowEnabled()) {
            console.log("RoundManager: First round & Auto-Plow enabled. Starting directly.");
            // Delegate the screen transition and start logic to TransitionManager
            TransitionManager.startFirstRoundDirectly(preparedScenario, startRoundWithScenario);
        } else {
            console.log("RoundManager: First round & Auto-Plow disabled. Showing Start Round button.");
            // Delegate showing the button and screen transition to TransitionManager
            TransitionManager.showStartRoundButton(preparedScenario, startRoundWithScenario);
        }
    } else {
        // Subsequent rounds
        if (GameState.isAutoPlowEnabled()) {
            console.log("RoundManager: Auto-Plow enabled. Triggering automatic wipe and start.");
             // Delegate the wipe and start logic to TransitionManager
            TransitionManager.triggerAutoWipeAndStart(preparedScenario, startRoundWithScenario);
        } else {
            console.log("RoundManager: Auto-Plow disabled. Showing Next Round button.");
             // Delegate showing the button to TransitionManager
            TransitionManager.showNextRoundButton(preparedScenario, startRoundWithScenario);
        }
    }
}

/**
 * Starts a round visually *after* the scenario is prepared and any necessary transitions (wipe or direct) are complete.
 * This function is called by TransitionManager (after wipe or button click).
 * @param {Object} scenario - The scenario to use for this round.
 */
export function startRoundWithScenario(scenario) {
    if (!scenario) {
        console.error("RoundManager: startRoundWithScenario called with no scenario!");
        return;
    }
     if (GameState.isGameInProgress()) {
        console.warn("RoundManager: Trying to start a round while another is in progress. Aborting.");
        return;
    }

    const roundNumber = GameState.getRoundNumber();
    const totalRounds = GameState.getTotalRounds();
     // Safety check: ensure we haven't exceeded total rounds
     if (roundNumber > totalRounds) {
        console.warn(`RoundManager: Attempting to start round ${roundNumber}, but total rounds (${totalRounds}) exceeded. Stopping.`);
        ViewManager.showQuizOverScreen(PlayerState.getScores()); // Show end screen if somehow missed
        return;
    }
    console.log(`RoundManager: Visually starting round ${roundNumber}/${totalRounds}...`);
    GameState.setGameInProgress(true);
    GameState.setCurrentScenario(scenario);
    GameState.setPreparedScenario(null);

    // Determine starting track for this round
    let startTrack = GameState.getActiveTrack();
    // If it's the very first round, force 'A' or randomize. Otherwise, use the track from the *previous* round's end.
    if (roundNumber === 1) {
         startTrack = config.INITIAL_TRACK === 'RANDOM' ? (Math.random() < 0.5 ? 'A' : 'B') : config.INITIAL_TRACK;
         // Reset scores on first round start
         PlayerState.init();
         Dashboard.updateScoreDisplay(PlayerState.getScores()); // Clear score display
    } else if (startTrack !== 'A' && startTrack !== 'B') {
        // Fallback if state is somehow invalid after round 1
        console.warn(`RoundManager: Invalid start track state (${startTrack}) for round ${roundNumber}. Randomizing.`);
        startTrack = (Math.random() < 0.5 ? 'A' : 'B');
    }
    GameState.setActiveTrack(startTrack);
    GameState.setRoundStartTrack(startTrack);

    console.log(`RoundManager: Round ${roundNumber}, initially heading towards: ${startTrack}`);

    // Calculate timer duration for this round
    const baseDuration = config.QUIZ_INITIAL_TIMER;
    const reductionPerRound = totalRounds > 1 ? (baseDuration - 1) / (totalRounds - 1) : 0;
    const currentRoundDuration = Math.max(1, Math.min(baseDuration, Math.round(baseDuration - (roundNumber - 1) * reductionPerRound)));

    GameState.setCurrentRoundDuration(currentRoundDuration);
    console.log(`RoundManager: Round ${roundNumber} Timer Duration: ${currentRoundDuration}s`);

    // Prepare the visual elements for the new round using ViewManager
    ViewManager.prepareRoundVisuals(
        scenario,
        startTrack,
        GameState.shouldGenerateImages(),
        roundNumber,
        totalRounds
    );

    // Update the dashboard display
    Dashboard.updateCurrentTrack(startTrack);

    // Start the countdown timer with the calculated duration
    GameState.setRoundStartTime(Date.now());
    Dashboard.startTimer(currentRoundDuration, handleTimeout, handleTimerTick, GameState.isGameInProgress);

    // Keanu Bullock Mode: Automatically "Step On It" if enabled
    if (GameState.isKeanuBullockEnabled()) {
        console.log("RoundManager: Keanu Bullock mode active, triggering Step On It soon...");
        setTimeout(() => {
            if (GameState.isGameInProgress()) { // Check if still in progress before triggering
                 Dashboard.triggerStepOnIt();
            }
        }, 100); // Short delay after round starts visually
    }
}

// --- Event Handlers and Callbacks ---

/**
 * Callback function executed when the round timer reaches zero.
 */
function handleTimeout() {
    if (!GameState.isGameInProgress()) return; // Check if still in progress
    console.log("RoundManager: Timer ran out! Final decision locked.");
    // Dashboard.stopTimer(); // Stop timer is handled within endRound now
    endRound();
}

/**
 * Callback function executed on each tick of the round timer.
 * @param {number} timeLeft - The remaining time in seconds.
 */
function handleTimerTick(timeLeft) {
    TimerDisplay.update(timeLeft);
    if (GameState.isGameInProgress()) {
        const duration = GameState.getCurrentRoundDuration();
        const activeTrack = GameState.getActiveTrack();
        // No need to get scenario here, updateZoom only needs time/track
        ViewManager.updateZoom(timeLeft, duration, activeTrack);
    }
}

// --- New: Handler for "Step On It" Action ---
/**
 * Called by Dashboard when the "Step On It" button is clicked or triggered.
 * Ends the round prematurely.
 */
function handleStepOnIt() {
    if (!GameState.isGameInProgress()) return; // Check if still in progress
    console.log("RoundManager: Step On It triggered! Ending round early.");
    // Dashboard.stopTimer(); // Stop timer is handled within endRound now
    endRound(); // End round, timerRanOut will be false
}

// --- Initialization ---

/**
 * Initializes the game manager and related modules. Called once when the game starts.
 * Kicks off the preparation for the *first* round.
 * @param {boolean} generateImages - Whether to generate images, based on user setting.
 * @param {number} quizLength - The number of rounds for the quiz.
 * @param {boolean} autoPlow - Whether auto-plow mode is enabled.
 * @param {boolean} keanuMode - Whether Keanu Bullock mode is enabled.
 */
export function startGame(generateImages, quizLength, autoPlow, keanuMode) {
    console.log("Round Manager: Initializing game...");

    // Initialize Game State first
    GameState.init(generateImages, quizLength, autoPlow, keanuMode);

    // Initialize other modules that depend on state or need setup
    PlayerState.init();
    ActionHandler.init(); 
    // Pass both switch handler AND step on it handler to dashboard init
    Dashboard.init(ActionHandler.handleSwitchTrackAction, handleStepOnIt);
    WindowManager.clearImageCache(); // Clear image cache for new game

    // Reset core game view elements via ViewManager
    ViewManager.resetGameView();
    // Reset transition states (buttons) via TransitionManager
    TransitionManager.reset();

    // Update displays to initial state (buttons disabled, timer reset)
    Dashboard.updateScoreDisplay(PlayerState.getScores());
    Dashboard.updateCurrentTrack('?');
    TimerDisplay.reset(config.QUIZ_INITIAL_TIMER);

    // Start the preparation for the first round.
    // TransitionManager will handle showing the game container when prep is done.
    // Use a minimal timeout to ensure DOM updates from resets are processed.
    setTimeout(() => {
        prepareNextScenario();
    }, 100);
}