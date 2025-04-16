// Manages UI state transitions between rounds (loading indicators, buttons, wipes).

import * as Effects from './effects.js';
import * as ScreenManager from './screen_manager.js';
import * as GameState from '../game_logic/game_state.js'; // Needed to check if first round

// --- Module State ---
let nextRoundButton = null;
let startGameButton = null; // Reference to the splash screen button
let preparedScenarioForNextRound = null;
let startNextRoundCallback = null; // Function to call after transition (e.g., RoundManager.startRoundWithScenario)

/**
 * Initializes references to transition-related buttons.
 */
export function init() {
    console.log("Transition Manager: Initializing...");
    nextRoundButton = document.getElementById('next-round-button');
    startGameButton = document.getElementById('start-game-button'); // Get splash button reference

    if (!nextRoundButton) {
        console.error("TransitionManager: Next Round button element not found!");
    } else {
        // Initial state: hidden and disabled
        nextRoundButton.classList.add('hidden');
        nextRoundButton.disabled = true;
        nextRoundButton.addEventListener('click', proceedToNextRound); // Add listener here
    }
    if (!startGameButton) {
         console.error("TransitionManager: Start Game button element not found!");
    }
}

/**
 * Displays a "Generating..." or "Loading..." state on the relevant button.
 * Called by RoundManager when scenario/image preparation starts.
 */
export function showGeneratingState() {
    const isFirstRoundPrep = GameState.getRoundNumber() === 0;

    if (isFirstRoundPrep && startGameButton) {
        // Update splash screen button if it's the initial load
        startGameButton.textContent = "Loading...";
        startGameButton.disabled = true;
    } else if (!isFirstRoundPrep && nextRoundButton) {
        // Update next round button for subsequent rounds (even if hidden)
        nextRoundButton.textContent = "Generating...";
        nextRoundButton.disabled = true;
        nextRoundButton.classList.add('hidden'); // Ensure hidden
    }
}

/**
 * Resets the button text and state after generation finishes.
 * Called by RoundManager before initiating the next step (showing button or auto-wiping).
 */
export function hideGeneratingState() {
     const isFirstRoundPrep = GameState.getRoundNumber() === 0;

    if (isFirstRoundPrep && startGameButton) {
        // Reset splash screen button text, keep disabled until next step
        startGameButton.textContent = "Begin";
        startGameButton.disabled = true; // Remains disabled until showStartRoundButton or startFirstRoundDirectly
    } else if (!isFirstRoundPrep && nextRoundButton) {
        // Reset next round button text
        nextRoundButton.textContent = "Next Round";
        // Disabled state will be managed by showNextRoundButton or remain disabled if auto-wiping
    }
}

/**
 * Internal function called after a transition (wipe or direct start) is complete.
 * Executes the stored callback (typically RoundManager.startRoundWithScenario).
 */
function onTransitionComplete() {
    console.log("TransitionManager: Transition complete.");
    if (startNextRoundCallback && preparedScenarioForNextRound) {
        console.log("TransitionManager: Executing startNextRoundCallback.");
        startNextRoundCallback(preparedScenarioForNextRound);
    } else {
        console.error("TransitionManager: Transition complete, but no callback or scenario stored!");
        // Handle error state? Reset?
    }
    // Clear stored data after use
    preparedScenarioForNextRound = null;
    startNextRoundCallback = null;
}

/**
 * Shows the "Start Round" button for the first round.
 * Called by RoundManager after first round prep is complete (if auto-plow is off).
 * @param {Object} scenario - The prepared scenario object.
 * @param {Function} onStartCallback - Function to call when the round should start visually.
 */
export function showStartRoundButton(scenario, onStartCallback) {
    if (!scenario || !onStartCallback) {
        console.error("TransitionManager: showStartRoundButton missing scenario or callback!");
        return;
    }
    console.log("TransitionManager: Showing Start Round button.");
    preparedScenarioForNextRound = scenario;
    startNextRoundCallback = onStartCallback;

    if (nextRoundButton) {
        nextRoundButton.textContent = "Start Round";
        nextRoundButton.classList.remove('hidden');
        nextRoundButton.disabled = false; // Enable the button
    } else {
        console.error("TransitionManager: Cannot show Start Round, button element missing!");
    }

    // Trigger screen change via ScreenManager
    ScreenManager.showGameScreen();
    ScreenManager.updatePauseButtonVisibility(false); // Hide pause button until round starts
}

/**
 * Shows the "Next Round" button for subsequent rounds.
 * Called by RoundManager after scenario/image preparation is complete (if auto-plow is off).
 * @param {Object} scenario - The prepared scenario object.
 * @param {Function} onStartCallback - Function to call when the round should start visually.
 */
export function showNextRoundButton(scenario, onStartCallback) {
     if (!scenario || !onStartCallback) {
        console.error("TransitionManager: showNextRoundButton missing scenario or callback!");
        return;
    }
    console.log("TransitionManager: Showing Next Round button.");
    preparedScenarioForNextRound = scenario;
    startNextRoundCallback = onStartCallback;

    if (nextRoundButton) {
        nextRoundButton.textContent = "Next Round";
        nextRoundButton.classList.remove('hidden');
        nextRoundButton.disabled = false; // Enable the button
    } else {
        console.error("TransitionManager: Cannot show Next Round, button element missing!");
    }
    // Game container should already be visible
    ScreenManager.updatePauseButtonVisibility(true); // Keep pause button visible
}

/**
 * Handles the click event for the Next/Start Round button.
 * Hides the button and triggers the appropriate transition.
 */
function proceedToNextRound() {
    if (!preparedScenarioForNextRound || !startNextRoundCallback) {
        console.error("TransitionManager: Proceed button clicked, but no scenario/callback stored!");
        return;
    }

    // Hide button immediately
    if (nextRoundButton) {
        nextRoundButton.classList.add('hidden');
        nextRoundButton.disabled = true;
    }

    const isFirstRoundStart = GameState.getRoundNumber() <= 1; // Check if it's the setup for round 1

    if (isFirstRoundStart) {
        console.log("TransitionManager: 'Start Round' proceeded. Starting visuals directly.");
        // Directly start the first round's visuals without a wipe
        onTransitionComplete(); // Executes the stored startNextRoundCallback
    } else {
        console.log("TransitionManager: 'Next Round' proceeded. Triggering wipe...");
        // Reset effects *before* starting the wipe for subsequent rounds
        Effects.resetWiper();
        // Trigger the wipe, passing the internal completion handler as the callback
        Effects.triggerWipe(onTransitionComplete);
    }
}

/**
 * Starts the first round directly without showing a button or performing a wipe.
 * Called by RoundManager after first round prep is complete (if auto-plow is on).
 * @param {Object} scenario - The prepared scenario object.
 * @param {Function} onStartCallback - Function to call when the round should start visually.
 */
export function startFirstRoundDirectly(scenario, onStartCallback) {
    if (!scenario || !onStartCallback) {
        console.error("TransitionManager: startFirstRoundDirectly missing scenario or callback!");
        return;
    }
    console.log("TransitionManager: Starting first round directly (auto-plow).");
    preparedScenarioForNextRound = scenario;
    startNextRoundCallback = onStartCallback;

    // Trigger screen change via ScreenManager
    ScreenManager.showGameScreen();
    ScreenManager.updatePauseButtonVisibility(false); // Hide pause button until round starts

    // Directly execute the completion logic (which calls the start callback)
    onTransitionComplete();
}

/**
 * Triggers the wipe automatically for subsequent rounds when auto-plow is enabled.
 * Called by RoundManager after scenario/image preparation is complete.
 * @param {Object} scenario - The prepared scenario object.
 * @param {Function} onStartCallback - Function to call when the round should start visually.
 */
export function triggerAutoWipeAndStart(scenario, onStartCallback) {
     if (!scenario || !onStartCallback) {
        console.error("TransitionManager: triggerAutoWipeAndStart missing scenario or callback!");
        return;
    }
    console.log("TransitionManager: Triggering automatic wipe (auto-plow)...");
    preparedScenarioForNextRound = scenario;
    startNextRoundCallback = onStartCallback;

    // Ensure button state is reset even if not shown
    if (nextRoundButton) {
        nextRoundButton.textContent = "Next Round";
        nextRoundButton.disabled = true;
        nextRoundButton.classList.add('hidden');
    }

    // Game container should already be visible
    ScreenManager.updatePauseButtonVisibility(true); // Keep pause button visible

    // Reset effects *before* starting the wipe
    Effects.resetWiper();
    // Trigger the wipe, passing the internal completion handler as the callback
    Effects.triggerWipe(onTransitionComplete);
}

/**
 * Resets the transition manager state (clears stored scenario/callback).
 */
export function reset() {
    console.log("Transition Manager: Resetting state.");
    preparedScenarioForNextRound = null;
    startNextRoundCallback = null;
    if (nextRoundButton) {
        nextRoundButton.classList.add('hidden');
        nextRoundButton.disabled = true;
        nextRoundButton.textContent = "Next Round"; // Reset text
    }
    // Don't reset splash button here, ScreenManager handles its reset
}
