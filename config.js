// Game Configuration

export const config = {
    INITIAL_TRACK: 'A', // Which track the trolley starts on (can be 'A' or 'B', or 'RANDOM')

    // Quiz Mode Settings (Only mode now)
    QUIZ_INITIAL_TIMER: 30, // Starting timer duration for quiz mode round 1
    // Round timer reduction is calculated dynamically based on total rounds and initial timer in RoundManager

    // Points constants might be moved to rule definitions if specific rules need them
    // Philosophy weights are now defined in philosophy_rules.js
};