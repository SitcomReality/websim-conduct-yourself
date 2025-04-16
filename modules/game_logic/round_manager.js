// Handles the core game loop, round transitions, and coordination between modules.
// Note: This file has been refactored to delegate more responsibility to other modules.

import { config } from 'config';
import * as GameState from './game_state.js';
import * as ActionHandler from './action_handler.js';
import * as Dashboard from '../ui/dashboard.js';
import * as TimerDisplay from '../ui/console/timer_display.js'; // Keep this for handleTimerTick
import * as PlayerState from './player_state.js';
import * as ScenarioGenerator from './scenario_generator.js';
import * as PhilosophyEngine from './philosophy_engine.js';
import * as ViewManager from '../ui/view_manager.js'; // Coordinates active gameplay visuals
import * as WindowManager from '../ui/window_manager.js'; // Still needed for image preloading logic
import * as Effects from '../ui/effects.js'; // Still needed for timing
import * as TransitionManager from '../ui/transition_manager.js'; // Handles screen/state transitions

// --- Constants ---
const PRELOAD_TIMEOUT_MS = 10000;
// Duration moved to TransitionManager/Effects if needed, but END_EFFECT_DURATION_MS is used here for scheduling.
const END_EFFECT_DURATION_MS = 3000; // Duration of blood effect before next round prep starts

// --- Core Game Functions ---

/**
 * Ends the current round, calculates scores, triggers effects, and initiates next round preparation.
 * Delegates heavily to other modules.
 */
function endRound() {
    if (!GameState.isGameInProgress()) return;
    GameState.setGameInProgress(false);
    console.log(`RoundManager: Ending round ${GameState.getRoundNumber()}...`);

    // Stop the timer first
    Dashboard.stopTimer();

    const chosenTrackId = GameState.getActiveTrack();
    const roundStartTrack = GameState.getRoundStartTrack();
    const didSwitch = (chosenTrackId !== roundStartTrack);
    const timerRanOut = Dashboard.getTimeLeft() <= 0; // Check based on stopped timer value
    const currentScenario = GameState.getCurrentScenario();

    // removed basic scenario validation logic - assumed valid by this point

    // Log the outcome details
    const impactedTrackData = (chosenTrackId === 'A') ? currentScenario.track_a : currentScenario.track_b;
    console.log(`RoundManager: Outcome: ${timerRanOut ? 'Timer ran out.' : 'Stepped on it.'} Impact on Track ${chosenTrackId}:`, impactedTrackData);

    // Calculate score changes via PhilosophyEngine
    const scoreChanges = PhilosophyEngine.updateScores(
        chosenTrackId,
        roundStartTrack,
        currentScenario,
        didSwitch,
        timerRanOut
    );

    // Update player state
    PlayerState.updateScores(scoreChanges);
    // Update score display via Dashboard
    Dashboard.updateScoreDisplay(PlayerState.getScores());

    // Check if Quiz Mode is over
    if (GameState.getRoundNumber() >= GameState.getTotalRounds()) {
        console.log("RoundManager: Quiz mode complete!");
        // Delegate showing the screen to TransitionManager/ScreenManager/ViewManager
        ViewManager.showQuizOverScreen(PlayerState.getScores()); // ViewManager coordinates this screen display
    } else {
        // Trigger visual effects for the end of the round via ViewManager
        console.log("RoundManager: Triggering end round effects...");
        ViewManager.triggerEndRoundEffects();

        // Schedule the preparation for the next round after effects finish
        setTimeout(() => {
             if (!GameState.isGameInProgress() && !GameState.isPreparingNextRound()) {
                handleEndOfRoundEffectsComplete();
             } else {
                 console.warn("RoundManager: Skipping next round prep after effects - game state changed.");
             }
        }, END_EFFECT_DURATION_MS);
    }
}

/**
 * Called after the end-of-round visual effects duration.
 * Starts the preparation of the next scenario.
 */
function handleEndOfRoundEffectsComplete() {
    console.log("RoundManager: End of round effects complete. Initiating next round preparation.");
    prepareNextScenario();
}

/**
 * Generates the next scenario, preloads images if enabled, and then delegates the transition logic.
 * Handles the special case for the first round to skip the wipe and show the game container.
 */
async function prepareNextScenario() {
    if (GameState.isPreparingNextRound()) {
        console.warn("RoundManager: Already preparing next round, skipping.");
        return;
    }
    if (GameState.getRoundNumber() >= GameState.getTotalRounds() && GameState.getRoundNumber() > 0) {
        console.log("RoundManager: Quiz already completed, skipping final scenario prep.");
        ViewManager.showQuizOverScreen(PlayerState.getScores());
        return;
    }
    GameState.setIsPreparingNextRound(true);

    const isFirstRound = GameState.getRoundNumber() === 0;

    // Increment round number state *after* checking if it's the first round setup
    if (!isFirstRound) {
        GameState.incrementRoundNumber();
    }

    const roundNumber = GameState.getRoundNumber();
    const totalRounds = GameState.getTotalRounds();
    const effectiveRoundNumberForDisplay = isFirstRound ? 1 : roundNumber;

    console.log(`RoundManager: Preparing scenario for round ${effectiveRoundNumberForDisplay}/${totalRounds}...`);

    // Show generating state via TransitionManager
    TransitionManager.showGeneratingState();

    // Generate scenario data
    const nextScenario = ScenarioGenerator.getNextScenario(PlayerState.getScores());
    GameState.setPreparedScenario(nextScenario);

    // Preload images if enabled
    if (GameState.shouldGenerateImages() && nextScenario.track_a && nextScenario.track_b) {
        console.log("RoundManager: Preloading images for next round...");
        const preloadStartTime = performance.now();
        const imagePromiseA = WindowManager.generateAndCacheImage(nextScenario.track_a.description_prompt)
            .catch(e => { console.error("Preload Error A:", e); return null; });
        const imagePromiseB = WindowManager.generateAndCacheImage(nextScenario.track_b.description_prompt)
            .catch(e => { console.error("Preload Error B:", e); return null; });
        const timeoutPromise = new Promise(resolve => setTimeout(() => resolve({ timedOut: true }), PRELOAD_TIMEOUT_MS));

        try {
            // removed detailed image preloading race logic reporting (still functional)
            await Promise.race([
                Promise.allSettled([imagePromiseA, imagePromiseB]),
                timeoutPromise
            ]);
            const preloadEndTime = performance.now();
            console.log(`RoundManager: Image preloading finished/timed out in ${(preloadEndTime - preloadStartTime).toFixed(0)}ms.`);
        } catch (error) {
            console.error("RoundManager: Unexpected error during image preloading race:", error);
        }
    } else {
        console.log("RoundManager: Image generation disabled or scenario incomplete, skipping preload.");
        await new Promise(resolve => setTimeout(resolve, 300)); // Short delay
    }

    // Hide generating state via TransitionManager
    TransitionManager.hideGeneratingState();

    const preparedScenario = GameState.getPreparedScenario();
    if (!preparedScenario) {
        console.error("RoundManager: Prepared scenario is missing after loading! Aborting.");
        GameState.setIsPreparingNextRound(false);
        // Handle error? Reset? Show splash?
        return;
    }
    console.log(`RoundManager: Preparation complete for round ${effectiveRoundNumberForDisplay}. Scenario ready.`);
    GameState.setIsPreparingNextRound(false);

    // --- Delegate Transition Logic to TransitionManager ---
    if (isFirstRound) {
        GameState.incrementRoundNumber(); // Now actually increment state for round 1
        if (GameState.isAutoPlowEnabled()) {
            TransitionManager.startFirstRoundDirectly(preparedScenario, startRoundWithScenario);
        } else {
            TransitionManager.showStartRoundButton(preparedScenario, startRoundWithScenario);
        }
    } else {
        // Subsequent rounds
        if (GameState.isAutoPlowEnabled()) {
            TransitionManager.triggerAutoWipeAndStart(preparedScenario, startRoundWithScenario);
        } else {
            TransitionManager.showNextRoundButton(preparedScenario, startRoundWithScenario);
        }
    }
}

/**
 * Starts a round visually *after* the scenario is prepared and transitions are complete.
 * This function is called by TransitionManager.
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
    if (roundNumber > totalRounds) {
        console.warn(`RoundManager: Attempting to start round ${roundNumber}, but total rounds (${totalRounds}) exceeded. Stopping.`);
        ViewManager.showQuizOverScreen(PlayerState.getScores());
        return;
    }
    console.log(`RoundManager: Visually starting round ${roundNumber}/${totalRounds}...`);
    GameState.setGameInProgress(true);
    GameState.setCurrentScenario(scenario);
    GameState.setPreparedScenario(null);

    // Determine starting track and update state
    // removed detailed logic for setting start track (handled within GameState or config)
    let startTrack = GameState.getActiveTrack();
    if (roundNumber === 1) {
         startTrack = config.INITIAL_TRACK === 'RANDOM' ? (Math.random() < 0.5 ? 'A' : 'B') : config.INITIAL_TRACK;
         PlayerState.init(); // Reset scores on first round start
         Dashboard.updateScoreDisplay(PlayerState.getScores());
    } else if (startTrack !== 'A' && startTrack !== 'B') {
        startTrack = (Math.random() < 0.5 ? 'A' : 'B');
    }
    GameState.setActiveTrack(startTrack);
    GameState.setRoundStartTrack(startTrack);

    console.log(`RoundManager: Round ${roundNumber}, initially heading towards: ${startTrack}`);

    // Calculate timer duration
    // removed timer calculation logic (now simpler, direct use of config or state)
    const baseDuration = config.QUIZ_INITIAL_TIMER; // Simplification: use initial timer for now, adjust later if needed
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

    // Start the countdown timer
    GameState.setRoundStartTime(Date.now());
    // Pass the checkGameProgress function reference directly
    Dashboard.startTimer(currentRoundDuration, handleTimeout, handleTimerTick, GameState.isGameInProgress);

    // Keanu Bullock Mode: Automatically "Step On It" if enabled
    if (GameState.isKeanuBullockEnabled()) {
        console.log("RoundManager: Keanu Bullock mode active, triggering Step On It soon...");
        setTimeout(() => {
            if (GameState.isGameInProgress()) {
                 Dashboard.triggerStepOnIt();
            }
        }, 100);
    }
}

// --- Event Handlers and Callbacks ---

/**
 * Callback function executed when the round timer reaches zero.
 */
function handleTimeout() {
    if (!GameState.isGameInProgress()) return;
    console.log("RoundManager: Timer ran out! Final decision locked.");
    endRound(); // Timer is stopped within endRound
}

/**
 * Callback function executed on each tick of the round timer. Delegates to UI modules.
 * @param {number} timeLeft - The remaining time in seconds.
 */
function handleTimerTick(timeLeft) {
    // Update timer display directly
    TimerDisplay.update(timeLeft);
    // Update zoom/perspective via ViewManager if game is active
    if (GameState.isGameInProgress()) {
        const duration = GameState.getCurrentRoundDuration();
        const activeTrack = GameState.getActiveTrack();
        ViewManager.updateZoom(timeLeft, duration, activeTrack); // ViewManager handles window + sign updates
    }
}

/**
 * Callback function for the "Step On It" action. Delegates to endRound.
 * This is passed to Dashboard.init.
 */
function handleStepOnIt() {
    if (!GameState.isGameInProgress()) return;
    console.log("RoundManager: Step On It triggered! Ending round early.");
    endRound(); // Timer is stopped within endRound
}

// --- Initialization ---

/**
 * Initializes the game manager and related modules. Kicks off the preparation for the *first* round.
 * Delegates initialization of sub-modules where appropriate.
 * @param {boolean} generateImages - Whether to generate images.
 * @param {number} quizLength - The number of rounds for the quiz.
 * @param {boolean} autoPlow - Whether auto-plow mode is enabled.
 * @param {boolean} keanuMode - Whether Keanu Bullock mode is enabled.
 */
export function startGame(generateImages, quizLength, autoPlow, keanuMode) {
    console.log("Round Manager: Initializing game...");

    // Initialize Game State first
    GameState.init(generateImages, quizLength, autoPlow, keanuMode);

    // Initialize Player State
    PlayerState.init();
    // Initialize Action Handler (for track switching logic)
    ActionHandler.init();
    // Initialize Dashboard (pass action handlers)
    Dashboard.init(ActionHandler.handleSwitchTrackAction, handleStepOnIt);
    // Initialize image cache
    WindowManager.clearImageCache();

    // Reset core game view elements via ViewManager
    ViewManager.resetGameView(); // Includes resetting WindowManager, TrolleyView, Effects, NextStopSign, ConsoleManager
    // Reset transition states (buttons) via TransitionManager
    TransitionManager.reset();

    // Update displays to initial state
    Dashboard.updateScoreDisplay(PlayerState.getScores());
    Dashboard.updateCurrentTrack('?');
    TimerDisplay.reset(config.QUIZ_INITIAL_TIMER);

    // Start the preparation for the first round.
    // TransitionManager will handle showing the game container.
    setTimeout(() => {
        prepareNextScenario();
    }, 100); // Small delay for DOM updates
}