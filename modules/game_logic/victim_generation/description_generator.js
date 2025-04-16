// Generates the description_prompt based on profile details and quantity.

import { getRandomElement, getRandomInt } from './utils.js';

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
            detail = profile.health_status;
        } else if (profile.attributes.length > 0) {
            // Otherwise, show one relevant attribute (avoiding potentially redundant ones like 'loved' if relationship is 'self')
            const suitableAttributes = profile.attributes.filter(attr => attr !== 'loved'); // Exclude 'loved' as it's implied
            if (suitableAttributes.length > 0) {
                 detail = getRandomElement(suitableAttributes);
            } else if (profile.attributes.includes('loved')) {
                // Fallback to loved if it's the *only* attribute
                detail = 'loved';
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
         relationshipDesc = `your ${profile.relationship_to_player}`;
    }

    let healthDesc = (profile.health_status !== 'healthy' && profile.health_status !== 'n/a' && profile.health_status !== 'unknown') ? `${profile.health_status}` : "";
    let attrDesc = profile.attributes.length > 0 ? getRandomElement(profile.attributes) : ""; // Pick one random attribute

    // Construct base description without quantity
    let parts = [relationshipDesc, healthDesc, attrDesc, profile.sub_type || profile.type].filter(p => p && p.trim() !== ""); // Filter empty parts
    baseDesc = parts.join(" ");

    // --- Handle Specific Sub-Type Overrides (keep these) ---
    if (profile.sub_type === 'bomb') {
        baseDesc = "a ticking time bomb";
    } else if (profile.sub_type === 'pile_of_money') {
        baseDesc = `a pile containing $${getRandomInt(1000, 100000)}`;
    } else if (profile.relationship_to_player === 'family' || profile.relationship_to_player === 'friend') {
        // Refined relationship description for family/friend
        const lovedAdj = profile.attributes.includes('loved') ? 'beloved ' : '';
        const mainDesc = profile.sub_type ? `${profile.sub_type} (${profile.relationship_to_player})` : profile.relationship_to_player;
         baseDesc = `your ${lovedAdj}${mainDesc}`;
         // If there are other attributes, add one randomly
         const otherAttributes = profile.attributes.filter(a => a !== 'loved');
         if (otherAttributes.length > 0) {
            baseDesc += ` who is ${getRandomElement(otherAttributes)}`;
         }
    }


    // --- Add Quantity and Pluralization/Prefix ---
    if (profile.quantity > 1) {
        // Basic pluralization: find the last word (likely the type/subtype) and add 's'
        // Needs improvement for irregular plurals (child -> children, etc.)
        let words = baseDesc.split(' ');
        let lastWordIndex = words.length - 1;
        // Avoid pluralizing specific nouns or already plural words
        const dontPluralize = ['money', 'life', 'hope', 'bureaucracy', 'art', 's', 'people', 'children']; // Added common irregulars
        if (words[lastWordIndex] && !dontPluralize.some(suffix => words[lastWordIndex].endsWith(suffix))) {
            // Handle specific irregulars
            if (words[lastWordIndex] === 'child') words[lastWordIndex] = 'children';
            else if (words[lastWordIndex] === 'person') words[lastWordIndex] = 'people';
            else words[lastWordIndex] += 's';
        }
        return `${profile.quantity} ${words.join(' ')}`;
    } else {
        // Handle single quantity (prefix 'A', 'An', 'The', or nothing if relationship/special present)
        let prefix = "";
        // Check if description already starts with 'your', 'The', 'a ', 'an ' or is a special subtype
         const startsWithDeterminer = /^(your |the |a |an )/i.test(baseDesc.trim());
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