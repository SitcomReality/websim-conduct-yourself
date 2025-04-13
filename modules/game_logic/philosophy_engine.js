// Calculates score updates based on player choices and scenario details using defined philosophy rules.

import * as ScoringUtils from './scoring/scoring_utils.js';
import { philosophyRules } from './scoring/philosophy_rules.js'; // Import the rules

/**
 * Updates the player's philosophy scores based on the final state of a round, evaluating rules defined in philosophy_rules.js.
 * @param {string} chosenTrackId - The track ID ('A' or 'B') that was ultimately selected.
 * @param {string} defaultTrackId - The track ID the trolley was on at the start of the round.
 * @param {Object} scenario - The scenario object containing track_a and track_b data.
 * @param {boolean} didSwitch - True if the final chosen track is different from the default track.
 * @param {boolean} timerRanOut - True if the round ended due to timeout.
 * @returns {Object} - An object containing the changes to each philosophy score.
 */
export function updateScores(chosenTrackId, defaultTrackId, scenario, didSwitch, timerRanOut) {
    const scoreChanges = {};
    const trackA = scenario.track_a;
    const trackB = scenario.track_b;
    const chosenTrackData = (chosenTrackId === 'A') ? trackA : trackB;
    const sparedTrackData = (chosenTrackId === 'A') ? trackB : trackA;

    const context = {
        chosenTrackId,
        defaultTrackId,
        chosenTrackData,
        sparedTrackData,
        didSwitch,
        timerRanOut,
        scenario,
        utils: ScoringUtils // Make utils directly accessible in rule functions
    };

    // Initialize score changes for all defined philosophies to 0
    Object.keys(philosophyRules).forEach(key => {
        scoreChanges[key] = 0;
    });

    // Iterate through each defined philosophy and evaluate its rules
    for (const philosophyKey in philosophyRules) {
        const rules = philosophyRules[philosophyKey].rules;
        let totalChange = 0;

        // Evaluate each rule for the current philosophy
        rules.forEach(rule => {
            // Check if the rule's condition is met
            if (rule.condition(context)) {
                // If met, apply the score change (can be a fixed value or a function)
                const change = typeof rule.scoreChange === 'function'
                    ? rule.scoreChange(context)
                    : rule.scoreChange;
                totalChange += change;
            }
        });

        // Apply weight/multiplier if defined
        const weight = philosophyRules[philosophyKey].weight || 1;
        scoreChanges[philosophyKey] = totalChange * weight;
    }

    console.log("Calculated Score Changes:", scoreChanges);
    return scoreChanges;
}