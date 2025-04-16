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
    if (GameState.getGameMode() === 'quiz' && GameState.getRoundNumber() >= config.QUIZ_ROUNDS) {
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
 * Generates the next scenario, preloads images if enabled, and then triggers the UI transition (wipe or button).
 */
async function prepareNextScenario() {
    if (GameState.isPreparingNextRound()) {
        console.warn("RoundManager: Already preparing next round, skipping.");
        return;
    }
    GameState.setIsPreparingNextRound(true);
    GameState.incrementRoundNumber();
    const roundNumber = GameState.getRoundNumber();
    console.log(`RoundManager: Preparing scenario for round ${roundNumber}...`);

    ViewManager.showGeneratingState();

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
            console.error("RoundManager: Unexpected error during image preloading race:", error);
        }

    } else {
        console.log("RoundManager: Image generation disabled or scenario incomplete, skipping preload.");
        await new Promise(resolve => setTimeout(resolve, 300));
    }

    ViewManager.hideGeneratingState();
    const preparedScenario = GameState.getPreparedScenario(); 
    console.log(`RoundManager: Preparation complete for round ${roundNumber}. Scenario ready.`);
    GameState.setIsPreparingNextRound(false); 

    if (GameState.isAutoPlowEnabled()) {
        console.log("RoundManager: Auto-Plow enabled. Triggering automatic wipe and start.");
        ViewManager.triggerAutoWipeAndStart(preparedScenario);
    } else {
        console.log("RoundManager: Auto-Plow disabled. Showing Next Round button.");
        ViewManager.showNextRoundButton(preparedScenario);
    }
}

/**
 * Starts a round visually *after* the scenario is prepared and the wipe transition is complete.
 * This function is now typically called by ViewManager.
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
    const gameMode = GameState.getGameMode();
    console.log(`RoundManager: Visually starting round ${roundNumber} (Mode: ${gameMode})...`);
    GameState.setGameInProgress(true);
    GameState.setCurrentScenario(scenario); 
    GameState.setPreparedScenario(null); 

    // Determine starting track
    let startTrack = GameState.getActiveTrack();
    if (startTrack !== 'A' && startTrack !== 'B') {
        startTrack = config.INITIAL_TRACK === 'RANDOM' ? (Math.random() < 0.5 ? 'A' : 'B') : config.INITIAL_TRACK;
    }
    GameState.setActiveTrack(startTrack); 
    GameState.setRoundStartTrack(startTrack); 

    console.log(`RoundManager: Round ${roundNumber}, initially heading towards: ${startTrack}`);

    // Calculate timer duration for this round
    let currentRoundDuration;
    if (gameMode === 'quiz') {
        currentRoundDuration = Math.max(1, config.QUIZ_INITIAL_TIMER - (roundNumber - 1));
    } else {
        currentRoundDuration = config.INFINITE_TIMER_DURATION;
    }
    GameState.setCurrentRoundDuration(currentRoundDuration); 
    console.log(`RoundManager: Round ${roundNumber} Timer Duration: ${currentRoundDuration}s`);

    // Prepare the visual elements for the new round using ViewManager
    ViewManager.prepareRoundVisuals(
        scenario,
        startTrack,
        GameState.shouldGenerateImages(),
        gameMode,
        roundNumber,
        config.QUIZ_ROUNDS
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
        }, 100);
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
 * @param {boolean} generateImages - Whether to generate images, based on user setting.
 * @param {string} mode - The game mode ('infinite' or 'quiz').
 * @param {boolean} autoPlow - Whether auto-plow mode is enabled.
 * @param {boolean} keanuMode - Whether Keanu Bullock mode is enabled.
 */
export function startGame(generateImages, mode, autoPlow, keanuMode) {
    console.log("Round Manager: Initializing game...");

    // Initialize Game State first
    GameState.init(generateImages, mode, autoPlow, keanuMode);

    // Initialize other modules that depend on state or need setup
    PlayerState.init();
    ActionHandler.init(); 
    Dashboard.init(ActionHandler.handleSwitchTrackAction);
    ViewManager.initViewManager();
    WindowManager.clearImageCache();

    // Update displays to initial state
    Dashboard.updateScoreDisplay(PlayerState.getScores());
    Dashboard.updateCurrentTrack('?');
    TimerDisplay.reset(config.INFINITE_TIMER_DURATION);
    ViewManager.resetView();

    // Start the first round preparation after a brief delay
    setTimeout(() => {
        prepareNextScenario();
    }, 500);
}