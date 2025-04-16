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
    // --- Enhanced Debugging ---
    const trackType = typeof track;
    console.log(`[TrolleyView] setVisualState received: value=${JSON.stringify(track)}, type=${trackType}`);
    // --- End Enhanced Debugging ---

    if (!trolleyInterior || !windshield) {
        console.warn("[TrolleyView] Missing trolleyInterior or windshield element.");
        return;
    }

    // Ensure track is treated as a string for comparison
    const trackString = String(track);
    const shouldBeFlipped = (trackString === 'B');

    console.log(`[TrolleyView] Comparing trackString: '${trackString}'. Should be flipped: ${shouldBeFlipped}`);

    // --- Original Logic with added checks ---
    if (trolleyInterior) {
        console.log(`[TrolleyView] BEFORE change - classList: ${trolleyInterior.classList}`);
        try {
            if (shouldBeFlipped) {
                trolleyInterior.classList.add('flipped');
                console.log(`[TrolleyView] Attempted to ADD .flipped`);
            } else {
                trolleyInterior.classList.remove('flipped');
                console.log(`[TrolleyView] Attempted to REMOVE .flipped`);
            }
            // Log the classList again *immediately* after the operation
             console.log(`[TrolleyView] AFTER change - classList: ${trolleyInterior.classList}`);
        } catch (e) {
             console.error("[TrolleyView] Error modifying trolleyInterior classList:", e);
        }

    } else {
        console.warn("[TrolleyView] trolleyInterior element not available for class manipulation.");
    }
    // --- End Original Logic ---


    // Set windshield class based on trackString
    windshield.classList.remove('windshield-state-a', 'windshield-state-b');
    if (trackString === 'A') {
        windshield.classList.add('windshield-state-a');
    } else if (trackString === 'B') {
        windshield.classList.add('windshield-state-b');
    } else {
        // Default to state A if track is invalid or resetting
        console.warn(`[TrolleyView] Invalid trackString '${trackString}' for windshield state, defaulting to A.`);
        windshield.classList.add('windshield-state-a');
    }
}

/**
 * Resets the trolley and windshield visuals to a default state (typically facing Track A).
 */
export function reset() {
    setVisualState('A'); // Reset to default state (Track A view)
}