// Manages the core state of the game.

import { config } from 'config';

let currentScenario = null;
let preparedScenario = null;
let activeTrack = '?';
let roundStartTrack = '?';
let gameInProgress = false;
let roundStartTime = 0;
let _shouldGenerateImages;
// Removed gameMode, it's always 'quiz'
let totalRounds = 10; // Default value, set on init
let roundNumber = 0;
let currentRoundDuration = config.QUIZ_INITIAL_TIMER; // Use initial quiz timer as default
let autoPlowEnabled = false;
let keanuBullockEnabled = false;
let _isPreparingNextRound = false;

/**
 * Initializes the game state.
 * @param {boolean} genImages - Whether to generate images.
 * @param {number} rounds - The total number of rounds for the quiz.
 * @param {boolean} autoPlow - Whether auto-plow is enabled.
 * @param {boolean} keanu - Whether Keanu Bullock mode is enabled.
 */
export function init(genImages, rounds, autoPlow, keanu) {
    _shouldGenerateImages = genImages;
    totalRounds = rounds; // Store the configured total rounds
    autoPlowEnabled = autoPlow;
    keanuBullockEnabled = keanu;
    activeTrack = '?';
    roundStartTrack = '?';
    gameInProgress = false;
    roundStartTime = 0;
    roundNumber = 0;
    currentScenario = null;
    preparedScenario = null;
    _isPreparingNextRound = false;
    currentRoundDuration = config.QUIZ_INITIAL_TIMER; // Reset to initial timer
    console.log("Game State Initialized:", { totalRounds, shouldGenerateImages: _shouldGenerateImages, autoPlowEnabled, keanuBullockEnabled });
}

// --- Getters ---
export function getCurrentScenario() { return currentScenario; }
export function getPreparedScenario() { return preparedScenario; }
export function getActiveTrack() { return activeTrack; }
export function getRoundStartTrack() { return roundStartTrack; }
export function isGameInProgress() { return gameInProgress; }
export function getRoundStartTime() { return roundStartTime; }
export function shouldGenerateImages() { return _shouldGenerateImages; }
export function getTotalRounds() { return totalRounds; } // Getter for total rounds
export function getRoundNumber() { return roundNumber; }
export function getCurrentRoundDuration() { return currentRoundDuration; }
export function isAutoPlowEnabled() { return autoPlowEnabled; }
export function isKeanuBullockEnabled() { return keanuBullockEnabled; }
export function isPreparingNextRound() { return _isPreparingNextRound; }

// --- Setters ---
export function setCurrentScenario(scenario) { currentScenario = scenario; }
export function setPreparedScenario(scenario) { preparedScenario = scenario; }
export function setActiveTrack(track) { activeTrack = track; }
export function setRoundStartTrack(track) { roundStartTrack = track; }
export function setGameInProgress(status) { gameInProgress = status; }
export function setRoundStartTime(time) { roundStartTime = time; }
export function setCurrentRoundDuration(duration) { currentRoundDuration = duration; }
export function setIsPreparingNextRound(status) { _isPreparingNextRound = status; }

// --- Modifiers ---
export function incrementRoundNumber() { roundNumber++; }