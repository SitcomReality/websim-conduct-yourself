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
    } else {
        console.log("TrolleyView: Found trolley-interior element.");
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
        console.error(`TrolleyView: setVisualState called but elements missing. Trolley: ${!!trolleyInterior}, Windshield: ${!!windshield}`);
        return;
    }

    console.log(`TrolleyView: Setting visual state for track -> ${track}`); // Log track input

    // Flip trolley interior based on track
    if (track === 'B') {
        if (!trolleyInterior.classList.contains('flipped')) {
            console.log("TrolleyView: Adding 'flipped' class."); // Log action
            trolleyInterior.classList.add('flipped');
        } else {
            console.log("TrolleyView: 'flipped' class already present."); // Log state
        }
    } else { // Assume 'A' or any other value resets to default
        if (trolleyInterior.classList.contains('flipped')) {
            console.log("TrolleyView: Removing 'flipped' class."); // Log action
            trolleyInterior.classList.remove('flipped');
        } else {
            console.log("TrolleyView: 'flipped' class already absent."); // Log state
        }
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
    console.log("TrolleyView: Resetting visual state to 'A'."); // Log reset
    setVisualState('A'); // Reset to default state (Track A view)
}