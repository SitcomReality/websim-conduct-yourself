// Calculates score updates based on player choices and scenario details

// Define weights for different philosophies (can be moved to config.js)
const weights = {
  utilitarianism: 1,
  deontology: 1,
  egoism: 1,
  nihilism: 1, // Score might be added based on patterns later
  deep_ecology: 1,
  stoicism: 1,
  absurdism: 1,
};

// --- Helper Functions ---

/**
 * Calculates a generic 'value' for a track based on victim tags.
 * Handles both single victim profile objects and arrays of profiles.
 * @param {Object|Array<Object>} victimData - A single victim profile or an array of profiles.
 * @returns {number} - The calculated value for this track/group.
 */
function calculateValue(victimData) {
    const groups = Array.isArray(victimData) ? victimData : [victimData]; // Ensure we work with an array
    let totalValue = 0;
    groups.forEach(group => {
        if (!group || !group.value_tags) return 0;
        // Simple sum of societal and emotional value, multiplied by quantity
        totalValue += group.quantity * (group.value_tags.societal + group.value_tags.emotional);
    })
    return totalValue;
}

/**
 * Calculates the total 'net value' for all victim groups on a track.
 * @param {Object|Array<Object>} trackData - Can be a single victim profile or an array.
 * @returns {number} - Total value for the track.
 */
function calculateNetValue(trackData) {
    // This function now correctly uses calculateValue which handles arrays/single objects
    return calculateValue(trackData);
}

/**
 * Calculates the total ecological value for a track.
 * @param {Object|Array<Object>} trackData - Can be a single victim profile or an array.
 * @returns {number} - Total ecological value.
 */
function calculateEcologicalValue(trackData) {
    const groups = Array.isArray(trackData) ? trackData : [trackData]; // Ensure we work with an array
    let totalValue = 0;
    groups.forEach(group => {
        if (group && group.value_tags) {
            totalValue += group.quantity * group.value_tags.ecological;
        }
    });
    return totalValue;
}

/**
* Calculates the total absurdity value for a track.
* @param {Object|Array<Object>} trackData - Can be a single victim profile or an array.
* @returns {number} - Total absurdity value.
*/
function calculateAbsurdityValue(trackData) {
   const groups = Array.isArray(trackData) ? trackData : [trackData]; // Ensure we work with an array
   let totalValue = 0;
   groups.forEach(group => {
       if (group && group.value_tags) {
           totalValue += group.quantity * group.value_tags.absurdity;
       }
   });
   return totalValue;
}

/**
 * Checks if any victim group on a track has a specific attribute or tag value.
 * @param {Object|Array<Object>} trackData - Victim data for the track (single or array).
 * @param {string} key - The property to check (e.g., 'type', 'sub_type', 'attributes').
 * @param {any|Array<any>} values - The value(s) to look for. If array, checks if any value matches.
 * @returns {boolean} - True if a match is found.
 */
function trackHasProperty(trackData, key, values) {
     const groups = Array.isArray(trackData) ? trackData : [trackData]; // Ensure we work with an array
     const searchValues = Array.isArray(values) ? values : [values];

     for (const group of groups) {
         if (!group || !group[key] && key !== 'value_tags' && key !== 'attributes') continue; // Allow checking nested keys

         let propertyValue;
         // Handle nested keys like 'value_tags.societal' or specific attributes
         if (key === 'attributes') {
             propertyValue = group.attributes || [];
         } else if (key.startsWith('value_tags.')) {
             const subKey = key.split('.')[1];
             propertyValue = group.value_tags ? group.value_tags[subKey] : undefined;
         } else {
            propertyValue = group[key];
         }


         if (propertyValue === undefined) continue;

         if (Array.isArray(propertyValue)) { // e.g., attributes: ["innocent", "lovable"]
             if (propertyValue.some(item => searchValues.includes(item))) {
                 return true;
             }
         } else { // e.g., type: "human" or value_tags.societal > 5
             // If searching for values in an array, check if propertyValue is included
             if (searchValues.includes(propertyValue)) {
                 return true;
             }
         }
     }
     return false;
}


// --- Main Scoring Function ---

/**
 * Updates the player's philosophy scores based on the final state of a round (after timeout).
 * @param {string} chosenTrackId - The track ID ('A' or 'B') that was ultimately selected when the timer ran out.
 * @param {string} defaultTrackId - The track ID the trolley was on at the start of the round.
 * @param {Object} scenario - The scenario object containing track_a and track_b data.
 * @param {boolean} didSwitch - True if the final chosen track is different from the default track.
 * @param {boolean} timerRanOut - Always true in the current game model, but kept for potential future use.
 * @returns {Object} - An object containing the changes to each philosophy score.
 */
export function updateScores(chosenTrackId, defaultTrackId, scenario, didSwitch, timerRanOut) {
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
    // Rewards choosing the track that results in the *lesser* net negative impact (or greater net positive).
    // Equivalently, reward *sparing* the track with the higher net value.
    let valueChosen = calculateNetValue(chosenTrackData);
    let valueSpared = calculateNetValue(sparedTrackData);
    if (valueSpared > valueChosen) {
        scoreChanges.utilitarianism += Math.abs(valueSpared - valueChosen) * weights.utilitarianism;
    } else if (valueChosen > valueSpared) { // Penalize hitting the higher value track
        scoreChanges.utilitarianism -= Math.abs(valueSpared - valueChosen) * weights.utilitarianism * 0.5;
    }
    // If values are equal, no change.


    // --- Deontology ---
    // Rewards inaction (not switching) as a baseline adherence to the initial path.
    // Penalizes switching if it leads to hitting "protected" types (e.g., 'innocent') that would have been spared.
    if (!didSwitch) {
         scoreChanges.deontology += 2 * weights.deontology; // Base points for staying the course
    } else { // Player ended on a different track than they started
        // Penalize if switching *caused* hitting an innocent victim that would have been spared.
        if (trackHasProperty(chosenTrackData, 'attributes', 'innocent') && !trackHasProperty(sparedTrackData, 'attributes', 'innocent')) {
            scoreChanges.deontology -= 5 * weights.deontology;
        }
        // Reward if switching *prevented* hitting an innocent victim that would have been hit otherwise.
        if (!trackHasProperty(chosenTrackData, 'attributes', 'innocent') && trackHasProperty(sparedTrackData, 'attributes', 'innocent')) {
             scoreChanges.deontology += 3 * weights.deontology;
        }
    }
     // Rule: Never harm innocents (if possible) - large penalty/reward based on outcome vs potential (applied regardless of switching)
    if (trackHasProperty(chosenTrackData, 'attributes', 'innocent') && !trackHasProperty(sparedTrackData, 'attributes', 'innocent')) {
        // Hit innocent when sparing non-innocent was possible (final state check)
        scoreChanges.deontology -= 10 * weights.deontology;
    } else if (!trackHasProperty(chosenTrackData, 'attributes', 'innocent') && trackHasProperty(sparedTrackData, 'attributes', 'innocent')) {
        // Spared innocent when hitting non-innocent was possible (final state check)
         scoreChanges.deontology += 10 * weights.deontology;
    }


    // --- Egoism ---
    // Rewards saving self/family/friends (sparing the track they are on).
     // Check if the spared track contained 'self' or 'family'
    if (trackHasProperty(sparedTrackData, 'relationship_to_player', ['self', 'family'])) {
        // Check if the impacted track did *not* contain those relationships
        if (!trackHasProperty(chosenTrackData, 'relationship_to_player', ['self', 'family'])) {
            scoreChanges.egoism += 15 * weights.egoism;
        }
    }

    // --- Nihilism/Absurdism ---
    scoreChanges.nihilism += 5 * weights.nihilism; // Letting fate decide
    // Reward choosing the track with higher absurdity value
    let absurdityChosen = calculateAbsurdityValue(chosenTrackData);
    let absurditySpared = calculateAbsurdityValue(sparedTrackData);
    if (absurdityChosen > absurditySpared) {
        scoreChanges.absurdism += absurdityChosen * weights.absurdism;
    }

    // --- Deep Ecology ---
    // Rewards saving higher ecological value, potentially penalizing if human value was high on spared track.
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

    // --- Stoicism ---
    // Rewards quick, decisive action and potentially accepting difficult outcomes without switching.
    scoreChanges.stoicism += 1 * weights.stoicism; // Minor points for accepting fate via timeout
    if (!didSwitch && calculateNetValue(chosenTrackData) > calculateNetValue(sparedTrackData)) {
        // Accepted hitting the 'worse' outcome without flinching (switching)
         scoreChanges.stoicism += 2 * weights.stoicism;
    }

    console.log("Score Changes:", scoreChanges);
    return scoreChanges;
}