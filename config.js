// Game Configuration

export const config = {
    INFINITE_TIMER_DURATION: 30, // seconds per round in infinite mode
    INITIAL_TRACK: 'A', // Which track the trolley starts on (can be 'A' or 'B', or 'RANDOM')

    // Quiz Mode Settings
    QUIZ_ROUNDS: 30, // Total number of rounds in quiz mode
    QUIZ_INITIAL_TIMER: 30, // Starting timer duration for quiz mode round 1

    // Points constants might be moved to rule definitions if specific rules need them
    // Philosophy weights are now defined in philosophy_rules.js
};