// Manages the visual representation of the countdown timer.

const timerElement = document.getElementById('timer');

let isInitialized = false;

/**
 * Initializes the timer display module.
 */
export function init() {
    if (!timerElement) {
        console.error("TimerDisplay: Failed to find timer element!");
        return;
    }
    isInitialized = true;
    console.log("TimerDisplay initialized.");
    reset(0); // Initialize with 0 or default state
}

/**
 * Updates the timer display with the remaining time.
 * Applies visual styles based on time remaining.
 * @param {number} timeLeft - The remaining time in seconds.
 */
export function update(timeLeft) {
    if (!isInitialized || !timerElement) return;

    timerElement.textContent = timeLeft;

    // Apply low-time styling
    if (timeLeft <= 5 && timeLeft > 0) {
        timerElement.classList.add('low-time');
    } else {
        timerElement.classList.remove('low-time');
    }

    // Ensure paused style is removed if timer is actively updating
    timerElement.classList.remove('paused');
}

/**
 * Sets the visual state of the timer to paused.
 * @param {boolean} paused - Whether the timer is paused.
 */
export function setPaused(paused) {
    if (!isInitialized || !timerElement) return;
    if (paused) {
        timerElement.classList.add('paused');
        timerElement.classList.remove('low-time'); // Remove low-time style when paused
    } else {
        timerElement.classList.remove('paused');
    }
}

/**
 * Resets the timer display to a default state.
 * @param {number} initialTime - The initial time value to display upon reset.
 */
export function reset(initialTime) {
    if (!isInitialized || !timerElement) return;
    timerElement.textContent = initialTime;
    timerElement.classList.remove('low-time', 'paused');
}

// Ensure init is called if this module is loaded, though typically init is called by a manager (like Dashboard).
// If there's no central manager calling init, you might call it here, but it's better practice to have it called externally.
// init(); // Avoid calling init automatically within the module itself if possible.