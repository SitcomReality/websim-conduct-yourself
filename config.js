// Game Configuration

export const config = {
    TIMER_DURATION: 30, // seconds per round
    INITIAL_TRACK: 'A', // Which track the trolley starts on (can be 'A' or 'B', or 'RANDOM')
    POINTS_UTILITARIAN_CORRECT: 10,
    POINTS_DEONTOLOGY_INACTION: 5,
    POINTS_EGOISM_SELF_PRESERVATION: 15,
    POINTS_NIHILISM_TIMEOUT: 3,
    // Add more configuration values as needed
};

// Define weights for different philosophies
// Keeping this here temporarily, but ideally, rules/weights would be loaded dynamically.
const weights = {
  utilitarianism: 1,
  deontology: 1,
  egoism: 1,
  nihilism: 1,
  deep_ecology: 1,
  stoicism: 1,
  absurdism: 1,
};

