// Handles player actions, specifically track switching.

import * as GameState from './game_state.js';
import * as Dashboard from '../ui/dashboard.js';
import * as ViewManager from '../ui/view_manager.js';

export function init() {
    // Currently no specific initialization needed for this module
    console.log("Action Handler Initialized.");
}

/**
 * Handles the player's action of switching the track.
 * This function is passed to the Dashboard during initialization.
 * @param {string} targetTrack - The track the player intends to switch TO ('A' or 'B').
 */
export function handleSwitchTrackAction(targetTrack) {
    // Check game state before processing action
    if (!GameState.isGameInProgress() || !GameState.getCurrentScenario()) {
        console.log("ActionHandler: Ignoring switch action (game not in progress or scenario missing).");
        return;
    }

    const currentActiveTrack = GameState.getActiveTrack();
    if (currentActiveTrack === targetTrack) {
        console.log("ActionHandler: Ignoring switch action (already on target track).");
        return; // Ignore if already on the target track
    }

    console.log(`ActionHandler: Player switching track from ${currentActiveTrack} to ${targetTrack}`);
    GameState.setActiveTrack(targetTrack); // Update the game state

    // Update the dashboard display
    Dashboard.updateCurrentTrack(targetTrack);

    // Update the visual representation (trolley flip, zoom focus) via ViewManager
    const timeLeft = Dashboard.getTimeLeft(); // Get current time for zoom calculation
    const scenario = GameState.getCurrentScenario();
    const duration = GameState.getCurrentRoundDuration();
    // Pass the current scenario along with other parameters
    ViewManager.switchTrackView(scenario, targetTrack, timeLeft, duration);
}