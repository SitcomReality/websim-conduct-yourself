// Utility functions for calculating values and checking properties related to scoring.

/**
 * Calculates a generic 'value' for a track based on victim tags.
 * Handles both single victim profile objects and arrays of profiles.
 * @param {Object|Array<Object>} victimData - A single victim profile or an array of profiles.
 * @param {Array<string>} valueKeys - An array of keys within value_tags to sum (e.g., ['societal', 'emotional']).
 * @returns {number} - The calculated value for this track/group based on the specified keys.
 */
export function calculateValueSum(victimData, valueKeys) {
    const groups = Array.isArray(victimData) ? victimData : [victimData]; // Ensure we work with an array
    let totalValue = 0;
    groups.forEach(group => {
        if (!group || !group.value_tags || !group.quantity) return;
        let groupValue = 0;
        valueKeys.forEach(key => {
            groupValue += (group.value_tags[key] || 0); // Sum specified keys, default to 0 if missing
        });
        totalValue += group.quantity * groupValue;
    });
    return totalValue;
}


/**
 * Calculates the total 'net value' (societal + emotional) for all victim groups on a track.
 * @param {Object|Array<Object>} trackData - Can be a single victim profile or an array.
 * @returns {number} - Total net value for the track.
 */
export function calculateNetValue(trackData) {
    return calculateValueSum(trackData, ['societal', 'emotional']);
}

/**
 * Calculates the total ecological value for a track.
 * @param {Object|Array<Object>} trackData - Can be a single victim profile or an array.
 * @returns {number} - Total ecological value.
 */
export function calculateEcologicalValue(trackData) {
    return calculateValueSum(trackData, ['ecological']);
}

/**
* Calculates the total absurdity value for a track.
* @param {Object|Array<Object>} trackData - Can be a single victim profile or an array.
* @returns {number} - Total absurdity value.
*/
export function calculateAbsurdityValue(trackData) {
    return calculateValueSum(trackData, ['absurdity']);
}

/**
 * Checks if any victim group on a track has a specific property or attribute.
 * Handles nested properties like 'value_tags.societal'.
 * @param {Object|Array<Object>} trackData - Victim data for the track (single or array).
 * @param {string} key - The property to check (e.g., 'type', 'sub_type', 'attributes', 'value_tags.societal').
 * @param {any|Array<any>} values - The value(s) to look for. If array, checks if any value matches. Can also be a comparison function (e.g., v => v > 5).
 * @returns {boolean} - True if a match is found according to the criteria.
 */
export function trackHasProperty(trackData, key, values) {
     const groups = Array.isArray(trackData) ? trackData : [trackData];
     const checkFunction = typeof values === 'function' ? values : null;
     const searchValues = !checkFunction && Array.isArray(values) ? values : [values]; // Ensure searchValues is always an array if not a function

     for (const group of groups) {
         if (!group) continue;

         let propertyValue;
         // Handle nested keys like 'value_tags.societal'
         if (key.includes('.')) {
            const keys = key.split('.');
            propertyValue = keys.reduce((obj, k) => (obj && obj[k] !== 'undefined') ? obj[k] : undefined, group);
         } else {
            propertyValue = group[key];
         }

         if (propertyValue === undefined) continue;

         // Perform the check
         if (checkFunction) {
             if (checkFunction(propertyValue)) return true;
         } else if (Array.isArray(propertyValue)) { // Check if any item in the property array matches any searchValue
             if (propertyValue.some(item => searchValues.includes(item))) {
                 return true;
             }
         } else { // Check if the single property value matches any searchValue
             if (searchValues.includes(propertyValue)) {
                 return true;
             }
         }
     }
     return false;
}