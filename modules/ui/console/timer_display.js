// Manages the visual display and state of the countdown timer element.

let timerElement = null;

/**
 * Initializes the timer display module.
 * Finds the timer DOM element.
 */
export function init() {
    timerElement = document.getElementById('timer');
    if (!timerElement) {
        console.error("TimerDisplay: Timer DOM element (#timer) not found!");
    }
}

/**
 * Updates the text content and visual style of the timer display.
 * @param {number} value - The time value to display.
 */
export function update(value) {
    if (!timerElement) return;

    // Ensure displayed value doesn't go below 0
    const displayValue = Math.max(0, value);
    timerElement.textContent = displayValue;

    // Add/remove visual urgency class
    if (value <= 5) {
        timerElement.classList.add('low-time');
    } else {
        timerElement.classList.remove('low-time');
    }

    // Remove paused class if explicitly updating (assumes update means running)
    timerElement.classList.remove('paused');
}

/**
 * Adds a visual style to indicate the timer is paused.
 */
export function setPausedStyle() {
    if (timerElement) {
        timerElement.classList.add('paused');
    }
}

/**
 * Removes the visual style indicating the timer is paused.
 */
export function removePausedStyle() {
     if (timerElement) {
        timerElement.classList.remove('paused');
    }
}

/**
 * Resets the timer display to its default appearance (no low-time, no paused).
 * Typically called when the timer stops or resets.
 */
export function resetStyle() {
     if (timerElement) {
        timerElement.classList.remove('low-time');
        timerElement.classList.remove('paused');
    }
}