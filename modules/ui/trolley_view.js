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