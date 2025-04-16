// Generates the description_prompt based on profile details and quantity.

import { getRandomElement, getRandomInt } from './utils.js';

/**
 * Helper function to format names (replace underscores, capitalize).
 * @param {string} str - The string to format.
 * @returns {string} - The formatted string.
 */
function formatName(str) {
    if (!str) return "";
    // Replace underscores with spaces
    let formatted = str.replace(/_/g, ' ');
    // Basic capitalization (optional, might depend on context)
    // formatted = formatted.replace(/\b\w/g, l => l.toUpperCase()); // Example: capitalize each word
    return formatted;
}


/**
 * Creates the description_prompt string for a victim profile.
 * @param {Object} profile - The victim profile object (must have quantity).
 * @returns {string} - The generated description prompt.
 */
export function generateDescription(profile) {
    // --- Handle "Yourself" as a special case ---
    if (profile.sub_type === 'yourself') {
        let desc = "Yourself";
        let detail = "";
        // Prioritize showing health status if it's noteworthy
        if (profile.health_status && !['healthy', 'n/a', 'unknown'].includes(profile.health_status)) {
            detail = formatName(profile.health_status); // Format health status
        } else if (profile.attributes.length > 0) {
            // Otherwise, show one relevant attribute (avoiding potentially redundant ones like 'loved' if relationship is 'self')
            const suitableAttributes = profile.attributes.filter(attr => attr !== 'loved'); // Exclude 'loved' as it's implied
            if (suitableAttributes.length > 0) {
                 detail = formatName(getRandomElement(suitableAttributes)); // Format attribute
            } else if (profile.attributes.includes('loved')) {
                // Fallback to loved if it's the *only* attribute
                detail = formatName('loved');
            }
        }

        if (detail) {
            desc += ` (${detail})`;
        }
        // Quantity is always 1 for 'yourself'
        return desc;
    }
    // --- End Special Case ---


    let baseDesc = "";
    // Correctly handle relationship when subtype is NOT yourself
    let relationshipDesc = "";
    if (profile.relationship_to_player && profile.relationship_to_player !== 'stranger' && profile.relationship_to_player !== 'self') {
         relationshipDesc = `your ${formatName(profile.relationship_to_player)}`; // Format relationship
    }

    let healthDesc = (profile.health_status !== 'healthy' && profile.health_status !== 'n/a' && profile.health_status !== 'unknown') ? `${formatName(profile.health_status)}` : ""; // Format health
    let attrDesc = profile.attributes.length > 0 ? formatName(getRandomElement(profile.attributes)) : ""; // Format attribute

    // Construct base description without quantity
    // Format the core type/subtype
    // --- MODIFIED: Special handling for 'elderly' ---
    let mainTypeDesc = "";
    if (profile.sub_type === 'elderly') {
        mainTypeDesc = "elderly person"; // Use "elderly person" instead of just "elderly"
    } else {
        mainTypeDesc = formatName(profile.sub_type || profile.type); // Use existing formatting otherwise
    }
    // --- END MODIFICATION ---

    let parts = [relationshipDesc, healthDesc, attrDesc, mainTypeDesc].filter(p => p && p.trim() !== ""); // Filter empty parts
    baseDesc = parts.join(" ");

    // --- Handle Specific Sub-Type Overrides (keep these) ---
    if (profile.sub_type === 'bomb') {
        // Don't apply formatting to the specific phrase
        baseDesc = "a ticking time bomb";
    } else if (profile.sub_type === 'pile_of_money') {
         // Don't apply formatting to the specific phrase
        baseDesc = `a pile containing $${getRandomInt(1000, 100000)}`;
    } else if (profile.relationship_to_player === 'family' || profile.relationship_to_player === 'friend') {
        // Refined relationship description for family/friend
        const lovedAdj = profile.attributes.includes('loved') ? formatName('beloved') + ' ' : ''; // Format 'beloved'
        const formattedRel = formatName(profile.relationship_to_player);
        // --- MODIFIED: Ensure mainDesc uses the possibly updated mainTypeDesc for elderly ---
        const mainDesc = profile.sub_type ? `${mainTypeDesc} (${formattedRel})` : formattedRel; // Use mainTypeDesc here
         baseDesc = `your ${lovedAdj}${mainDesc}`;
         // If there are other attributes, add one randomly
         const otherAttributes = profile.attributes.filter(a => a !== 'loved');
         if (otherAttributes.length > 0) {
            baseDesc += ` who is ${formatName(getRandomElement(otherAttributes))}`; // Format attribute
         }
    }


    // --- Add Quantity and Pluralization/Prefix ---
    if (profile.quantity > 1) {
        // Basic pluralization: find the last word (likely the type/subtype) and add 's'
        // Needs improvement for irregular plurals (child -> children, etc.)
        let words = baseDesc.split(' ');
        let lastWordIndex = words.length - 1;
        // Avoid pluralizing specific nouns or already plural words
        const dontPluralize = ['money', 'life', 'hope', 'bureaucracy', 'art', 's', 'people', 'children', 'yourself', 'species']; // Added common irregulars and yourself
        if (words[lastWordIndex] && !dontPluralize.some(suffix => words[lastWordIndex].endsWith(suffix))) {
            // Handle specific irregulars based on the *formatted* word
            if (words[lastWordIndex].toLowerCase() === 'child') words[lastWordIndex] = 'children';
            // --- MODIFIED: Correct pluralization for 'person' to 'people' ---
            else if (words[lastWordIndex].toLowerCase() === 'person') words[lastWordIndex] = 'people';
            else if (words[lastWordIndex].toLowerCase() === 'yourself') words[lastWordIndex] = 'yourselves'; // Just in case
            else if (words[lastWordIndex].toLowerCase() === 'species') {} // Do nothing for species
            else words[lastWordIndex] += 's';
        }
        return `${profile.quantity} ${words.join(' ')}`;
    } else {
        // Handle single quantity (prefix 'A', 'An', 'The', or nothing if relationship/special present)
        let prefix = "";
        // Check if description already starts with 'your', 'The', 'a ', 'an ' or is a special subtype or 'Yourself'
         const startsWithDeterminer = /^(your |the |a |an |Yourself)/i.test(baseDesc.trim());
         const isSpecialSingle = profile.sub_type === 'bomb' || profile.sub_type === 'pile_of_money' || profile.type === 'abstract_concept';

        if (startsWithDeterminer || isSpecialSingle) {
            prefix = "";
        } else {
            const firstWord = baseDesc.trim().split(' ')[0].toLowerCase();
            prefix = (['a', 'e', 'i', 'o', 'u'].includes(firstWord[0])) ? "An" : "A";
        }
        return prefix ? `${prefix} ${baseDesc}` : baseDesc;
    }
}