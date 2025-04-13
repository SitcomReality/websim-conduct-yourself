// Generates the ethical dilemmas for each round by combining victim groups.

import * as VictimGenerator from './victim_generator.js'; // Path remains the same

let scenarioCounter = 0; // Simple counter for now

/**
 * Checks if two victim groups are functionally identical for scenario generation purposes.
 * @param {Object} groupA - First victim group profile.
 * @param {Object} groupB - Second victim group profile.
 * @returns {boolean} - True if the groups are considered identical.
 */
function areGroupsIdentical(groupA, groupB) {
    if (!groupA || !groupB) return false;
    // Simple check based on description prompt for now, could be more sophisticated
    // Consider checking core properties like type/subtype/quantity if needed
    return groupA.description_prompt === groupB.description_prompt;
}


/**
 * Generates the next ethical dilemma scenario.
 * @param {Object} playerScores - Current philosophy scores of the player (for potential tailoring).
 * @returns {Object} - The generated scenario object.
 */
export function getNextScenario(playerScores) {
    scenarioCounter++;
    console.log(`Generating scenario ${scenarioCounter}...`);

    // TODO: Add logic to tailor scenarios based on playerScores
    // Example: If high Egoism, increase chance of 'family_member' appearing.
    // Example: If high Deep Ecology, increase chance of 'endangered' animals.
    // Example: If high Nihilism/Absurdism, increase chance of 'absurd' victims.
    // (Some biasing is now handled within the victim generation modules)

    let trackAData, trackBData;

    // Generate victim groups until Track A and Track B are different
    do {
        // Pass player scores to potentially influence victim generation.
        trackAData = VictimGenerator.generateVictimGroup(playerScores);
        trackBData = VictimGenerator.generateVictimGroup(playerScores);

        // Basic check to avoid identical choices
    } while (areGroupsIdentical(trackAData, trackBData));


    // Structure the scenario - ensure track_a and track_b contain the generated group(s)
    return {
        id: `scenario_${scenarioCounter}`,
        track_a: trackAData, // Store the single generated group object
        track_b: trackBData, // Store the single generated group object
    };
}