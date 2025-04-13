// Manages player scores and potentially other persistent state

let scores = {
    utilitarianism: 0,
    deontology: 0,
    egoism: 0,
    nihilism: 0,
    deep_ecology: 0,
    stoicism: 0,
    absurdism: 0,
    // Add other philosophies as needed
};

// Potentially add player history array later
// let decisionHistory = [];

export function init() {
    // Load state from localStorage if exists? For now, just reset.
    scores = {
        utilitarianism: 0,
        deontology: 0,
        egoism: 0,
        nihilism: 0,
        deep_ecology: 0,
        stoicism: 0,
        absurdism: 0,
    };
    console.log("Player state initialized.");
}

export function getScores() {
    return { ...scores }; // Return a copy to prevent direct modification
}

export function updateScores(scoreChanges) {
    for (const key in scoreChanges) {
        if (scores.hasOwnProperty(key)) {
            scores[key] += scoreChanges[key];
            // Add clamping or normalization if needed
             scores[key] = Math.max(0, Math.min(100, scores[key])); // Example: Clamp 0-100
        }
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