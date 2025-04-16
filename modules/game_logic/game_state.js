// Manages the core state of the game.

import { config } from 'config';

let currentScenario = null;
let preparedScenario = null;
let activeTrack = '?';
let roundStartTrack = '?';
let gameInProgress = false;
let roundStartTime = 0;
let shouldGenerateImages = true;
let gameMode = 'infinite';
let roundNumber = 0;
let currentRoundDuration = config.INFINITE_TIMER_DURATION;
let autoPlowEnabled = false;
let keanuBullockEnabled = false;
let isPreparingNextRound = false;

export function init(genImages, mode, autoPlow, keanu) {
    shouldGenerateImages = genImages;
    gameMode = mode;
    autoPlowEnabled = autoPlow;
    keanuBullockEnabled = keanu;
    activeTrack = '?';
    roundStartTrack = '?';
    gameInProgress = false;
    roundStartTime = 0;
    roundNumber = 0;
    currentScenario = null;
    preparedScenario = null;
    isPreparingNextRound = false;
    currentRoundDuration = config.INFINITE_TIMER_DURATION;
    console.log("Game State Initialized:", { gameMode, shouldGenerateImages, autoPlowEnabled, keanuBullockEnabled });
}

// --- Getters ---
export function getCurrentScenario() { return currentScenario; }
export function getPreparedScenario() { return preparedScenario; }
export function getActiveTrack() { return activeTrack; }
export function getRoundStartTrack() { return roundStartTrack; }
export function isGameInProgress() { return gameInProgress; }
export function getRoundStartTime() { return roundStartTime; }
export function shouldGenerateImages() { return shouldGenerateImages; }
export function getGameMode() { return gameMode; }
export function getRoundNumber() { return roundNumber; }
export function getCurrentRoundDuration() { return currentRoundDuration; }
export function isAutoPlowEnabled() { return autoPlowEnabled; }
export function isKeanuBullockEnabled() { return keanuBullockEnabled; }
export function isPreparingNextRound() { return isPreparingNextRound; }

// --- Setters ---
export function setCurrentScenario(scenario) { currentScenario = scenario; }
export function setPreparedScenario(scenario) { preparedScenario = scenario; }
export function setActiveTrack(track) { activeTrack = track; }
export function setRoundStartTrack(track) { roundStartTrack = track; }
export function setGameInProgress(status) { gameInProgress = status; }
export function setRoundStartTime(time) { roundStartTime = time; }
// Settings are usually set at init, but setters could be added if needed
// export function setShouldGenerateImages(status) { shouldGenerateImages = status; }
// export function setGameMode(mode) { gameMode = mode; }
export function setCurrentRoundDuration(duration) { currentRoundDuration = duration; }
// export function setAutoPlowEnabled(status) { autoPlowEnabled = status; }
// export function setKeanuBullockEnabled(status) { keanuBullockEnabled = status; }
export function setIsPreparingNextRound(status) { isPreparingNextRound = status; }

// --- Modifiers ---
export function incrementRoundNumber() { roundNumber++; }