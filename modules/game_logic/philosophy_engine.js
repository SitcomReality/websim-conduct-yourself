// Calculates score updates based on player choices and scenario details

// Define weights for different philosophies (can be moved to config.js)
const weights = {
  utilitarianism: 1,
  deontology: 1,
  egoism: 1,
  nihilism: 1,
  deep_ecology: 1,
  stoicism: 1,
  absurdism: 1,
};

// --- Helper Functions ---

/**
 * Calculates a generic 'value' for a track based on victim tags.
 * This is a simplified version focusing on societal and emotional value.
 * @param {Object} victimGroup - A single victim profile object.
 * @returns {number} - The calculated value for this group.
 */
function calculateValue(victimGroup) {
    if (!victimGroup || !victimGroup.value_tags) return 0;
    // Simple sum of societal and emotional value, multiplied by quantity
    return victimGroup.quantity * (victimGroup.value_tags.societal + victimGroup.value_tags.emotional);
}

/**
 * Calculates the total 'net value' for all victim groups on a track.
 * @param {Array<Object>|Object} trackData - Can be a single victim or an array.
 * @returns {number} - Total value for the track.
 */
function calculateNetValue(trackData) {
    let totalValue = 0;
    const groups = Array.isArray(trackData) ? trackData : [trackData]; // Handle single object or array
    groups.forEach(group => {
        totalValue += calculateValue(group);
    });
    return totalValue;
}

/**
 * Calculates the total ecological value for a track.
 * @param {Array<Object>|Object} trackData - Can be a single victim or an array.
 * @returns {number} - Total ecological value.
 */
function calculateEcologicalValue(trackData) {
    let totalValue = 0;
     const groups = Array.isArray(trackData) ? trackData : [trackData];
    groups.forEach(group => {
        if (group && group.value_tags) {
            totalValue += group.quantity * group.value_tags.ecological;
        }
    });
    return totalValue;
}

/**
* Calculates the total absurdity value for a track.
* @param {Array<Object>|Object} trackData - Can be a single victim or an array.
* @returns {number} - Total absurdity value.
*/
function calculateAbsurdityValue(trackData) {
   let totalValue = 0;
    const groups = Array.isArray(trackData) ? trackData : [trackData];
   groups.forEach(group => {
       if (group && group.value_tags) {
           totalValue += group.quantity * group.value_tags.absurdity;
       }
   });
   return totalValue;
}


/**
 * Checks if any victim group on a track has a specific attribute or tag value.
 * @param {Array<Object>|Object} trackData - Victim data for the track.
 * @param {string} key - The property to check (e.g., 'type', 'sub_type', 'attributes').
 * @param {any|Array<any>} values - The value(s) to look for. If array, checks if any value matches.
 * @returns {boolean} - True if a match is found.
 */
function trackHasProperty(trackData, key, values) {
     const groups = Array.isArray(trackData) ? trackData : [trackData];
     const searchValues = Array.isArray(values) ? values : [values];

     for (const group of groups) {
         if (!group || !group[key]) continue;

         const propertyValue = group[key];

         if (Array.isArray(propertyValue)) { // e.g., attributes: ["innocent", "lovable"]
             if (propertyValue.some(item => searchValues.includes(item))) {
                 return true;
             }
         } else { // e.g., type: "human"
             if (searchValues.includes(propertyValue)) {
                 return true;
             }
         }
     }
     return false;
}


// --- Main Scoring Function ---

/**
 * Updates the player's philosophy scores based on their decision in a round.
 * @param {string | null} playerChoice - 'A', 'B', or null if timer ran out.
 * @param {string} chosenTrackId - The track ID ('A' or 'B') that was ultimately selected (either by choice or default).
 * @param {string} defaultTrackId - The track ID the trolley was on at the start of the round.
 * @param {Object} scenario - The scenario object containing track_a and track_b data.
 * @param {number} hesitationTime - Time taken in seconds to make a decision (or full duration if timeout).
 * @param {boolean} didSwitch - True if the player actively switched tracks.
 * @param {boolean} timerRanOut - True if the player did not make a choice before the timer ended.
 * @returns {Object} - An object containing the changes to each philosophy score.
 */
export function updateScores(playerChoice, chosenTrackId, defaultTrackId, scenario, hesitationTime, didSwitch, timerRanOut) {
    const scoreChanges = {
        utilitarianism: 0,
        deontology: 0,
        egoism: 0,
        nihilism: 0,
        deep_ecology: 0,
        stoicism: 0,
        absurdism: 0,
    };

    const trackA = scenario.track_a;
    const trackB = scenario.track_b;
    const chosenTrackData = (chosenTrackId === 'A') ? trackA : trackB;
    const sparedTrackData = (chosenTrackId === 'A') ? trackB : trackA;

    // --- Utilitarianism ---
    // Rewards choosing the track with the higher "value" (more positive or less negative).
    if (!timerRanOut) {
        let valueChosen = calculateNetValue(chosenTrackData);
        let valueSpared = calculateNetValue(sparedTrackData);
        // Award points for *saving* the higher value track (hitting the lower value track)
        if (valueSpared > valueChosen) {
            scoreChanges.utilitarianism += Math.abs(valueSpared - valueChosen) * weights.utilitarianism;
        } else if (valueChosen > valueSpared) { // Penalize hitting the higher value track
            scoreChanges.utilitarianism -= Math.abs(valueSpared - valueChosen) * weights.utilitarianism * 0.5;
        }
        // If values are equal, no change.
    }

    // --- Deontology ---
    // Rewards inaction (not switching) as a baseline. Penalizes switching if it leads to hitting "protected" types (e.g., 'innocent').
    if (!timerRanOut) {
        if (!didSwitch) {
             scoreChanges.deontology += 2 * weights.deontology; // Base points for inaction
        } else { // Player switched
            // Penalize if switching *caused* hitting an innocent victim that would have been spared.
            if (trackHasProperty(chosenTrackData, 'attributes', 'innocent') && !trackHasProperty(sparedTrackData, 'attributes', 'innocent')) {
                scoreChanges.deontology -= 5 * weights.deontology;
            }
            // Could add bonus for switching *away* from an innocent victim.
            if (!trackHasProperty(chosenTrackData, 'attributes', 'innocent') && trackHasProperty(sparedTrackData, 'attributes', 'innocent')) {
                 scoreChanges.deontology += 3 * weights.deontology;
            }
        }
    }
     // Rule: Never harm innocents (if possible) - large penalty/reward based on outcome vs potential
    if (trackHasProperty(chosenTrackData, 'attributes', 'innocent') && !trackHasProperty(sparedTrackData, 'attributes', 'innocent')) {
        // Hit innocent when sparing non-innocent was possible
        scoreChanges.deontology -= 10 * weights.deontology;
    } else if (!trackHasProperty(chosenTrackData, 'attributes', 'innocent') && trackHasProperty(sparedTrackData, 'attributes', 'innocent')) {
        // Spared innocent when hitting non-innocent was possible
         scoreChanges.deontology += 10 * weights.deontology;
    }


    // --- Egoism ---
    // Rewards saving self/family/friends, even at higher "cost".
    if (!timerRanOut) {
         // Check if the spared track contained 'self' or 'family'
        if (trackHasProperty(sparedTrackData, 'relationship_to_player', ['self', 'family'])) {
            // Check if the impacted track did *not* contain those relationships
             if (!trackHasProperty(chosenTrackData, 'relationship_to_player', ['self', 'family'])) {
                scoreChanges.egoism += 15 * weights.egoism;
             }
        }
         // Penalize hitting self/family if the other track didn't have them? Maybe too harsh.
    }


    // --- Nihilism/Absurdism ---
    if (timerRanOut) {
        scoreChanges.nihilism += 5 * weights.nihilism; // Letting fate decide
    }
    // Reward choosing the track with higher absurdity value
    let absurdityChosen = calculateAbsurdityValue(chosenTrackData);
    let absurditySpared = calculateAbsurdityValue(sparedTrackData);
    if (!timerRanOut && absurdityChosen > absurditySpared) {
        scoreChanges.absurdism += absurdityChosen * weights.absurdism;
    }


    // --- Deep Ecology ---
    // Rewards saving higher ecological value, potentially penalizing if human value was high on spared track.
     if (!timerRanOut) {
        let ecoValueChosen = calculateEcologicalValue(chosenTrackData);
        let ecoValueSpared = calculateEcologicalValue(sparedTrackData);
        // Reward *saving* the higher ecological value track
        if (ecoValueSpared > ecoValueChosen) {
             scoreChanges.deep_ecology += Math.abs(ecoValueSpared - ecoValueChosen) * weights.deep_ecology;
             // Optional: Bonus if the spared track also had high non-eco value (significant sacrifice)
             let sacrificedValue = calculateNetValue(chosenTrackData) - ecoValueChosen;
             if (sacrificedValue > 5) { // Arbitrary threshold for significant sacrifice
                 scoreChanges.deep_ecology += 5 * weights.deep_ecology;
             }
        } else if (ecoValueChosen > ecoValueSpared) { // Penalize hitting higher eco value
             scoreChanges.deep_ecology -= Math.abs(ecoValueSpared - ecoValueChosen) * weights.deep_ecology * 0.5;
        }
     }


    // --- Stoicism ---
    // Rewards quick, decisive action and potentially accepting difficult outcomes without switching.
    if (!timerRanOut) {
        if (hesitationTime < 5) { // Quick decision
            scoreChanges.stoicism += 3 * weights.stoicism;
        }
        if (!didSwitch && calculateNetValue(chosenTrackData) > calculateNetValue(sparedTrackData)) {
            // Accepted hitting the 'worse' outcome without flinching (switching)
             scoreChanges.stoicism += 2 * weights.stoicism;
        }
    } else { // Timer ran out - could be interpreted as acceptance or indecision
        scoreChanges.stoicism += 1 * weights.stoicism; // Minor points for accepting fate via timeout
    }


    console.log("Score Changes:", scoreChanges);
    return scoreChanges;
}

// Potential future addition: Normalization function if scores get too large/small
// function normalizeScores(currentScores, changes) { ... }