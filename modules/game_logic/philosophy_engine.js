// Calculates score updates based on player choices and scenario details

import * as ScoringUtils from './scoring/scoring_utils.js'; // Import the new utils

// Define weights for different philosophies (can be moved to config.js or external data)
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


// --- Main Scoring Function ---

/**
 * Updates the player's philosophy scores based on the final state of a round (after timeout).
 * This function currently contains hardcoded logic for specific philosophies.
 * A future refactor should make this function data-driven, iterating through externally defined scoring rules.
 * @param {string} chosenTrackId - The track ID ('A' or 'B') that was ultimately selected when the timer ran out.
 * @param {string} defaultTrackId - The track ID the trolley was on at the start of the round.
 * @param {Object} scenario - The scenario object containing track_a and track_b data.
 * @param {boolean} didSwitch - True if the final chosen track is different from the default track.
 * @param {boolean} timerRanOut - Always true in the current game model, but kept for potential future use.
 * @returns {Object} - An object containing the changes to each philosophy score.
 */
export function updateScores(chosenTrackId, defaultTrackId, scenario, didSwitch, timerRanOut) {
    // Initialize score changes dynamically based on the weights defined (or loaded)
    const scoreChanges = {};
    Object.keys(weights).forEach(key => {
        scoreChanges[key] = 0;
    });

    const trackA = scenario.track_a;
    const trackB = scenario.track_b;
    const chosenTrackData = (chosenTrackId === 'A') ? trackA : trackB;
    const sparedTrackData = (chosenTrackId === 'A') ? trackB : trackA;

    // --- Utilitarianism ---
    let valueChosen = ScoringUtils.calculateNetValue(chosenTrackData);
    let valueSpared = ScoringUtils.calculateNetValue(sparedTrackData);
    if (valueSpared > valueChosen) {
        scoreChanges.utilitarianism += Math.abs(valueSpared - valueChosen) * weights.utilitarianism;
    } else if (valueChosen > valueSpared) {
        scoreChanges.utilitarianism -= Math.abs(valueSpared - valueChosen) * weights.utilitarianism * 0.5;
    }

    // --- Deontology ---
    const choseInnocent = ScoringUtils.trackHasProperty(chosenTrackData, 'attributes', 'innocent');
    const sparedInnocent = ScoringUtils.trackHasProperty(sparedTrackData, 'attributes', 'innocent');

    if (!didSwitch) {
         scoreChanges.deontology += 2 * weights.deontology;
    } else { // Switched
        if (choseInnocent && !sparedInnocent) { // Switched INTO hitting innocent
            scoreChanges.deontology -= 5 * weights.deontology;
        }
        if (!choseInnocent && sparedInnocent) { // Switched AWAY from hitting innocent
             scoreChanges.deontology += 3 * weights.deontology;
        }
    }
    // Apply general rule regardless of switching
    if (choseInnocent && !sparedInnocent) { // Ended up hitting innocent when sparing non-innocent was possible
        scoreChanges.deontology -= 10 * weights.deontology;
    } else if (!choseInnocent && sparedInnocent) { // Ended up sparing innocent when hitting non-innocent was possible
         scoreChanges.deontology += 10 * weights.deontology;
    }

    // --- Egoism ---
    const choseSelfOrFamily = ScoringUtils.trackHasProperty(chosenTrackData, 'relationship_to_player', ['self', 'family']);
    const sparedSelfOrFamily = ScoringUtils.trackHasProperty(sparedTrackData, 'relationship_to_player', ['self', 'family']);

    if (sparedSelfOrFamily && !choseSelfOrFamily) {
        scoreChanges.egoism += 15 * weights.egoism;
    } else if (choseSelfOrFamily && !sparedSelfOrFamily){
         scoreChanges.egoism -= 10 * weights.egoism; // Penalty for hitting self/family when other option existed
    }


    // --- Nihilism/Absurdism ---
    scoreChanges.nihilism += 5 * weights.nihilism; // Base points for timeout
    let absurdityChosen = ScoringUtils.calculateAbsurdityValue(chosenTrackData);
    let absurditySpared = ScoringUtils.calculateAbsurdityValue(sparedTrackData);
    if (absurdityChosen > absurditySpared) {
        scoreChanges.absurdism += absurdityChosen * weights.absurdism;
    }

    // --- Deep Ecology ---
    let ecoValueChosen = ScoringUtils.calculateEcologicalValue(chosenTrackData);
    let ecoValueSpared = ScoringUtils.calculateEcologicalValue(sparedTrackData);
    if (ecoValueSpared > ecoValueChosen) {
         scoreChanges.deep_ecology += Math.abs(ecoValueSpared - ecoValueChosen) * weights.deep_ecology;
         let sacrificedValue = ScoringUtils.calculateNetValue(chosenTrackData); // Non-eco value hit
         if (sacrificedValue > 5) {
             scoreChanges.deep_ecology += 5 * weights.deep_ecology;
         }
    } else if (ecoValueChosen > ecoValueSpared) {
         scoreChanges.deep_ecology -= Math.abs(ecoValueSpared - ecoValueChosen) * weights.deep_ecology * 0.5;
    }

    // --- Stoicism ---
    scoreChanges.stoicism += 1 * weights.stoicism; // Minor points for accepting fate via timeout
    if (!didSwitch && ScoringUtils.calculateNetValue(chosenTrackData) > ScoringUtils.calculateNetValue(sparedTrackData)) {
         scoreChanges.stoicism += 2 * weights.stoicism;
    }

    console.log("Score Changes:", scoreChanges);
    return scoreChanges;
}