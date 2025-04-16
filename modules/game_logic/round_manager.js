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
import * as Tutorial from '../ui/tutorial.js';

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

    const chosenTrackId = GameState.getActiveTrack();
    const roundStartTrack = GameState.getRoundStartTrack();
    const didSwitch = (chosenTrackId !== roundStartTrack);
    const timerRanOut = true; 

    const currentScenario = GameState.getCurrentScenario();

    // Validate scenario data before proceeding
    if (!currentScenario || !currentScenario.track_a || !currentScenario.track_b) {
        console.error("RoundManager: Scenario data missing in endRound. Aborting scoring.");
        ViewManager.resetView();
        return;
    }

    // Log the outcome
    const impactedTrackData = (chosenTrackId === 'A') ? currentScenario.track_a : currentScenario.track_b;
    const sparedTrackData = (chosenTrackId === 'A') ? currentScenario.track_b : currentScenario.track_a;
    console.log(`RoundManager: Timer ended. Impact on Track ${chosenTrackId}:`, impactedTrackData);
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
        ViewManager.showQuizOverScreen(PlayerState.getScores());
    } else {
        // Trigger visual effects for the end of the round
        console.log("RoundManager: Triggering end round effects...");
        ViewManager.triggerEndRoundEffects(); 

        // Wait for the blood effect duration, then start preparing the next round.
        setTimeout(() => {
             if (!GameState.isGameInProgress() && !GameState.isPreparingNextRound()) {
                handleEndOfRoundEffectsComplete();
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
    GameState.setIsPreparingNextRound(true);

    const isFirstRound = GameState.getRoundNumber() === 0; // Check *before* incrementing

    // Increment round number here, *after* checking if it's the first round setup
    if (!isFirstRound) {
        GameState.incrementRoundNumber();
    }

    const roundNumber = GameState.getRoundNumber();
    const totalRounds = GameState.getTotalRounds();

    // If this is the initial preparation (before round 1), set round number to 1 for display/logic
    const effectiveRoundNumber = isFirstRound ? 1 : roundNumber;

    console.log(`RoundManager: Preparing scenario for round ${effectiveRoundNumber}/${totalRounds}...`);

    // Show generating state (handled differently for first round potentially)
    if (!isFirstRound) {
        ViewManager.showGeneratingState(); // Show on Next Round button
    } // For first round, loading is shown on splash screen button

    const nextScenario = ScenarioGenerator.getNextScenario(PlayerState.getScores());
    GameState.setPreparedScenario(nextScenario);

    if (GameState.shouldGenerateImages() && nextScenario.track_a && nextScenario.track_b) {
        console.log("RoundManager: Preloading images for next round...");
        const preloadStartTime = performance.now();

        const imagePromiseA = ImageGenerator.generate(nextScenario.track_a.description_prompt)
            .catch(e => { console.error("Preload Error A:", e); return null; });
        const imagePromiseB = ImageGenerator.generate(nextScenario.track_b.description_prompt)
            .catch(e => { console.error("Preload Error B:", e); return null; });

        const timeoutPromise = new Promise(resolve => setTimeout(() => resolve({ timedOut: true }), PRELOAD_TIMEOUT_MS));

        try {
            const raceResult = await Promise.race([
                Promise.allSettled([imagePromiseA, imagePromiseB]),
                timeoutPromise
            ]);

            const preloadEndTime = performance.now();
            const preloadDuration = (preloadEndTime - preloadStartTime).toFixed(0);

            if (raceResult.timedOut) {
                console.warn(`RoundManager: Image preloading timed out after ${preloadDuration}ms.`);
            } else {
                console.log(`RoundManager: Image preloading finished in ${preloadDuration}ms.`);
                // Optional: Log detailed results if needed
                // raceResult.forEach((result, index) => { ... });
            }
        } catch (error) {
            console.error("RoundManager: Unexpected error during image preloading race:", error);
        }

    } else {
        console.log("RoundManager: Image generation disabled or scenario incomplete, skipping preload.");
        await new Promise(resolve => setTimeout(resolve, 300));
    }

    // Hide generating state
    if (!isFirstRound) {
        ViewManager.hideGeneratingState();
    } // For first round, the splash screen button will be reset by ViewManager

    const preparedScenario = GameState.getPreparedScenario();
    console.log(`RoundManager: Preparation complete for round ${effectiveRoundNumber}. Scenario ready.`);
    GameState.setIsPreparingNextRound(false);

    // --- Transition Logic ---
    if (isFirstRound) {
        // Now increment the round number state for the actual first round
        GameState.incrementRoundNumber();
        if (GameState.isAutoPlowEnabled()) {
            console.log("RoundManager: First round & Auto-Plow enabled. Starting directly.");
            ViewManager.startFirstRoundDirectly(preparedScenario);
        } else {
            console.log("RoundManager: First round & Auto-Plow disabled. Showing Start Round button.");
            ViewManager.showStartRoundButton(preparedScenario);
        }
    } else {
        // Subsequent rounds
        if (GameState.isAutoPlowEnabled()) {
            console.log("RoundManager: Auto-Plow enabled. Triggering automatic wipe and start.");
            ViewManager.triggerAutoWipeAndStart(preparedScenario); // Regular wipe transition
        } else {
            console.log("RoundManager: Auto-Plow disabled. Showing Next Round button.");
            ViewManager.showNextRoundButton(preparedScenario); // Regular button display
        }
    }
}


/**
 * Starts a round visually *after* the scenario is prepared and any necessary transitions (wipe or direct) are complete.
 * This function is called by ViewManager (after wipe) or directly for the first round.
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
    console.log(`RoundManager: Visually starting round ${roundNumber}/${totalRounds}...`);
    GameState.setGameInProgress(true);
    GameState.setCurrentScenario(scenario);
    GameState.setPreparedScenario(null);

    // Determine starting track for this round
    let startTrack = GameState.getActiveTrack();
    // If it's the very first round, force 'A' or randomize. Otherwise, use the track from the *previous* round's end.
    if (roundNumber === 1) {
         startTrack = config.INITIAL_TRACK === 'RANDOM' ? (Math.random() < 0.5 ? 'A' : 'B') : config.INITIAL_TRACK;
    } else if (startTrack !== 'A' && startTrack !== 'B') {
        // Fallback if state is somehow invalid after round 1
        startTrack = (Math.random() < 0.5 ? 'A' : 'B');
    }
    GameState.setActiveTrack(startTrack);
    GameState.setRoundStartTrack(startTrack);

    console.log(`RoundManager: Round ${roundNumber}, initially heading towards: ${startTrack}`);

    // Calculate timer duration for this round
    const baseDuration = config.QUIZ_INITIAL_TIMER;
    // Ensure reductionPerRound calculation avoids division by zero if totalRounds is 1
    const reductionPerRound = totalRounds > 1 ? (baseDuration - 1) / (totalRounds - 1) : 0;
    // Clamp timer duration between 1 and baseDuration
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
            if (GameState.isGameInProgress()) {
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
    if (!GameState.isGameInProgress()) return;
    console.log("Time ran out! Final decision locked.");
    Dashboard.stopTimer();
    endRound();
}

/**
 * Callback function executed on each tick of the round timer.
 * @param {number} timeLeft - The remaining time in seconds.
 */
function handleTimerTick(timeLeft) {
    TimerDisplay.update(timeLeft);
    if (GameState.isGameInProgress()) {
        const scenario = GameState.getCurrentScenario();
        const duration = GameState.getCurrentRoundDuration();
        const activeTrack = GameState.getActiveTrack();
        if (scenario) {
            ViewManager.updateZoom(scenario, timeLeft, duration, activeTrack);
        }
    }
}


// --- Initialization ---

/**
 * Initializes the game manager and related modules. Called once when the game starts.
 * Kicks off the preparation for the *first* round, potentially showing tutorial first.
 * @param {boolean} showTutorial - Whether the tutorial should be shown.
 * @param {boolean} generateImages - Whether to generate images, based on user setting.
 * @param {number} quizLength - The number of rounds for the quiz.
 * @param {boolean} autoPlow - Whether auto-plow mode is enabled.
 * @param {boolean} keanuMode - Whether Keanu Bullock mode is enabled.
 */
export function startGame(showTutorial, generateImages, quizLength, autoPlow, keanuMode) {
    console.log("Round Manager: Initializing game...");

    // Initialize Game State first, including the tutorial flag
    GameState.init(showTutorial, generateImages, quizLength, autoPlow, keanuMode);

    // Initialize other modules that depend on state or need setup
    PlayerState.init();
    ActionHandler.init(); 
    Dashboard.init(ActionHandler.handleSwitchTrackAction);
    WindowManager.clearImageCache();

    // Update displays to initial state (buttons disabled, timer reset)
    Dashboard.updateScoreDisplay(PlayerState.getScores());
    Dashboard.updateCurrentTrack('?');
    TimerDisplay.reset(config.QUIZ_INITIAL_TIMER);
    ViewManager.resetView(); // Resets game container elements, keeps it hidden

    // --- Tutorial Handling ---
    // Define the action to take after the tutorial (or if skipped)
    const startFirstRoundPrep = () => {
        console.log("Round Manager: Proceeding to first round preparation.");
        // Use a minimal timeout to ensure DOM updates from tutorial/reset are processed.
        setTimeout(() => {
            prepareNextScenario(); // Now prepare the actual first round
        }, 100);
    };

    // Check if the tutorial should be shown
    if (GameState.shouldShowTutorial()) {
        console.log("Round Manager: Showing tutorial first.");
        // Show the tutorial and pass the preparation function as the callback
        Tutorial.show(startFirstRoundPrep);
    } else {
        console.log("Round Manager: Skipping tutorial, preparing first round directly.");
        // If no tutorial, directly call the preparation function
        startFirstRoundPrep();
    }
}