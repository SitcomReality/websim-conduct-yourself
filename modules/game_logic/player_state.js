// Manages player scores and potentially other persistent state

let scores = {}; // Start with an empty object to allow dynamic addition

// Potentially add player history array later
// let decisionHistory = [];

export function init() {
    // Load state from localStorage if exists? For now, just reset.
    scores = {}; // Reset to empty object
    console.log("Player state initialized.");
}

export function getScores() {
    return { ...scores }; // Return a copy to prevent direct modification
}

/**
 * Ensures a score category exists, initializing it to 0 if not.
 * @param {string} category - The name of the score category (e.g., 'utilitarianism').
 */
function ensureScoreCategory(category) {
    if (!scores.hasOwnProperty(category)) {
        scores[category] = 0;
        console.log(`Added new score category: ${category}`);
    }
}

/**
 * Updates scores based on the provided changes object.
 * Adds new categories if they don't exist.
 * @param {Object} scoreChanges - An object where keys are score categories and values are the changes.
 */
export function updateScores(scoreChanges) {
    for (const key in scoreChanges) {
        // Ensure the category exists before trying to update it
        ensureScoreCategory(key);
        scores[key] += scoreChanges[key];
        // Add clamping or normalization if needed
        scores[key] = Math.max(0, Math.min(100, scores[key])); // Example: Clamp 0-100
    }
    console.log("Scores updated:", scores);
    // Potentially save state to localStorage here
}

// export function recordDecision(decisionData) {
//     decisionHistory.push(decisionData);
//     // Limit history size if necessary
// }

// export function getDecisionHistory() {
//     return [...decisionHistory];
// }