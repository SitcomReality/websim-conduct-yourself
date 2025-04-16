// Manages UI elements within the central console area (captions, round counter).

let roundCounterDisplay = null;
let roundNumberElement = null;
let totalRoundsElement = null;
let captionLeftTextElement = null;
let captionRightTextElement = null;

/**
 * Initializes references to console elements.
 */
export function init() {
    roundCounterDisplay = document.getElementById('round-counter-display');
    roundNumberElement = document.getElementById('round-number');
    totalRoundsElement = document.getElementById('total-rounds');
    captionLeftTextElement = document.querySelector('#caption-left .caption-text');
    captionRightTextElement = document.querySelector('#caption-right .caption-text');

    if (!roundCounterDisplay || !roundNumberElement || !totalRoundsElement) {
        console.error("ConsoleManager: Round counter elements not found!");
    }
    if (!captionLeftTextElement || !captionRightTextElement) {
        console.error("ConsoleManager: Console caption text elements not found!");
    }
    reset(); // Initial reset
}

/**
 * Updates the text content of the left and right captions.
 * @param {Object} scenario - The current scenario object.
 */
export function updateCaptions(scenario) {
    // Clear both first
    if (captionLeftTextElement) captionLeftTextElement.textContent = "";
    if (captionRightTextElement) captionRightTextElement.textContent = "";

    // Update captions based on scenario data
    if (scenario && scenario.track_a && captionLeftTextElement) {
        captionLeftTextElement.textContent = scenario.track_a.description_prompt || "Error: No Prompt";
    } else if (captionLeftTextElement) {
         captionLeftTextElement.textContent = "Error: Missing Track A data";
    }

    if (scenario && scenario.track_b && captionRightTextElement) {
        captionRightTextElement.textContent = scenario.track_b.description_prompt || "Error: No Prompt";
    } else if (captionRightTextElement) {
        captionRightTextElement.textContent = "Error: Missing Track B data";
    }
}

/**
 * Updates the round counter display.
 * @param {number} roundNumber - The current round number.
 * @param {number} totalRounds - The total number of rounds.
 */
export function updateRoundCounter(roundNumber, totalRounds) {
    if (roundNumberElement) roundNumberElement.textContent = roundNumber;
    if (totalRoundsElement) totalRoundsElement.textContent = totalRounds;
}

/**
 * Shows the round counter display.
 */
export function showRoundCounter() {
    if (roundCounterDisplay) roundCounterDisplay.classList.remove('hidden');
}

/**
 * Hides the round counter display.
 */
export function hideRoundCounter() {
    if (roundCounterDisplay) roundCounterDisplay.classList.add('hidden');
}

/**
 * Resets the console elements to their default state (hidden counter, empty captions).
 */
export function reset() {
    hideRoundCounter();
    if (captionLeftTextElement) captionLeftTextElement.textContent = "";
    if (captionRightTextElement) captionRightTextElement.textContent = "";
    // Reset round numbers to defaults? Or handled by updateRoundCounter? Let's clear them.
    if (roundNumberElement) roundNumberElement.textContent = "1";
    if (totalRoundsElement) totalRoundsElement.textContent = "10";

}