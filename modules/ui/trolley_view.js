// Manages the visual state of the trolley interior and windshield.

let trolleyInterior = null;
let windshield = null;

/**
 * Initializes references to the trolley interior and windshield elements.
 */
export function init() {
    trolleyInterior = document.getElementById('trolley-interior');
    windshield = document.getElementById('windshield');
    if (!trolleyInterior) {
        console.error("TrolleyView: Failed to find trolley-interior element!");
    }
    if (!windshield) {
        console.error("TrolleyView: Failed to find windshield element!");
    }
    reset(); // Set initial state
}

/**
 * Sets the visual state of the trolley interior (flipped/normal) and windshield position.
 * @param {string} track - The currently active track ('A' or 'B').
 */
export function setVisualState(track) {
    if (!trolleyInterior || !windshield) {
        console.error("TrolleyView setVisualState: Missing elements!");
        return;
    }
    // console.log(`TrolleyView: Setting visual state for track: ${track}`); // Debug Log Added

    // Flip trolley interior based on track
    if (track === 'B') {
        // console.log("TrolleyView: Adding 'flipped' class."); // Debug Log Added
        trolleyInterior.classList.add('flipped');
    } else {
        // console.log("TrolleyView: Removing 'flipped' class."); // Debug Log Added
        trolleyInterior.classList.remove('flipped');
    }

    // Set windshield class based on track
    windshield.classList.remove('windshield-state-a', 'windshield-state-b');
    if (track === 'A') {
        windshield.classList.add('windshield-state-a');
    } else if (track === 'B') {
        windshield.classList.add('windshield-state-b');
    } else {
        // Default to state A if track is invalid or resetting
        windshield.classList.add('windshield-state-a');
    }
}

/**
 * Resets the trolley and windshield visuals to a default state (typically facing Track A).
 */
export function reset() {
    setVisualState('A'); // Reset to default state (Track A view)
}