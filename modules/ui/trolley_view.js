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
        console.error("TrolleyView: Failed to find trolley-interior element")
    } else {
        console.log("TrolleyView: Found trolley-interior element.");
    }
    if (!windshield) {
        console.error("TrolleyView: Failed to find windshield element!");
    }
}

/**
 * Sets the visual state (flipping, windshield position) based on the active track.
 * @param {string} activeTrack - The track ID ('A' or 'B').
 */
export function setVisualState(activeTrack) {
     if (!trolleyInterior || !windshield) {
        console.warn("TrolleyView: Elements not initialized, cannot set visual state.");
        return;
    }

    console.log(`TrolleyView: Setting visual state for track -> ${activeTrack}`);

    // Flip interior based on track B
    if (activeTrack === 'B') {
        if (!trolleyInterior.classList.contains('flipped')) {
            trolleyInterior.classList.add('flipped');
            console.log("TrolleyView: Added 'flipped' class.");
        } else {
             console.log("TrolleyView: 'flipped' class already present.");
        }
    } else { // Track A or other
        if (trolleyInterior.classList.contains('flipped')) {
            trolleyInterior.classList.remove('flipped');
            console.log("TrolleyView: Removed 'flipped' class.");
        } else {
             console.log("TrolleyView: 'flipped' class already absent.");
        }
    }

    // Set windshield position based on active track
    windshield.classList.remove('windshield-state-a', 'windshield-state-b');
    if (activeTrack === 'A') {
        windshield.classList.add('windshield-state-a');
    } else if (activeTrack === 'B') {
        windshield.classList.add('windshield-state-b');
    }
    // If track is neither A nor B (e.g., during reset), no class is added, using default styles
}

/**
 * Resets the TrolleyView visual state (removes flip, default windshield).
 */
export function reset() {
    console.log("TrolleyView: Resetting visual state.");
    if (trolleyInterior) {
        trolleyInterior.classList.remove('flipped');
    }
    if (windshield) {
        // Remove specific state classes, relying on default or ViewManager to set later
        windshield.classList.remove('windshield-state-a', 'windshield-state-b');
    }
}