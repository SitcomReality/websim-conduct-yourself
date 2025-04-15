// Manages the visual display of the countdown timer.

let timerElement = null;
let initialDuration = 0;

/**
 * Initializes the timer display module.
 * @param {HTMLElement} element - The DOM element for the timer.
 * @param {number} duration - The initial duration to display.
 */
export function init(element, duration) {
    timerElement = element || document.getElementById('timer'); // Allow passing element or find by ID
    initialDuration = duration;

    if (!timerElement) {
        console.error("TimerDisplay: Timer element not found!");
        return;
    }
    reset(initialDuration);
    console.log("TimerDisplay initialized.");
}

/**
 * Updates the timer display with the remaining time.
 * @param {number} timeLeft - The time left in seconds.
 */
export function update(timeLeft) {
    if (!timerElement) return;

    timerElement.textContent = timeLeft;

    // Add visual cues for low time
    if (timeLeft <= 5) {
        timerElement.classList.add('low-time');
    } else {
        timerElement.classList.remove('low-time');
    }
}

/**
 * Resets the timer display to its initial state or a specific time.
 * @param {number} timeToShow - The time to display (e.g., initial duration or 0).
 */
export function reset(timeToShow = initialDuration) {
    if (!timerElement) return;
    timerElement.textContent = timeToShow;
    timerElement.classList.remove('low-time');
    timerElement.classList.remove('paused'); // Ensure paused style is removed
}

/**
 * Sets the visual paused state of the timer.
 * @param {boolean} isPaused - Whether the timer is paused.
 */
export function setPaused(isPaused) {
    if (!timerElement) return;
    if (isPaused) {
        timerElement.classList.add('paused');
    } else {
        timerElement.classList.remove('paused');
    }
}