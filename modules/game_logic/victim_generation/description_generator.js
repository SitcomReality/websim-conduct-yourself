// Generates the description_prompt based on profile details and quantity.

import { getRandomElement, getRandomInt } from './utils.js';

/**
 * Creates the description_prompt string for a victim profile.
 * @param {Object} profile - The victim profile object (must have quantity).
 * @returns {string} - The generated description prompt.
 */
export function generateDescription(profile) {
    let baseDesc = "";
    let relationshipDesc = profile.relationship_to_player !== 'stranger' ? `your ${profile.relationship_to_player}` : "";
    let healthDesc = (profile.health_status !== 'healthy' && profile.health_status !== 'n/a' && profile.health_status !== 'unknown') ? `${profile.health_status}` : "";
    let attrDesc = profile.attributes.length > 0 ? getRandomElement(profile.attributes) : ""; // Pick one random attribute

    // Construct base description without quantity
    let parts = [relationshipDesc, healthDesc, attrDesc, profile.sub_type || profile.type].filter(p => p && p.trim() !== ""); // Filter empty parts
    baseDesc = parts.join(" ");

    // --- Handle Specific Sub-Type Overrides ---
    if (profile.sub_type === 'bomb') {
        baseDesc = "a ticking time bomb";
    } else if (profile.sub_type === 'pile_of_money') {
        baseDesc = `a pile containing $${getRandomInt(1000, 100000)}`;
    } else if (profile.relationship_to_player === 'family' || profile.relationship_to_player === 'friend') {
        // More specific relationship description
        baseDesc = `your ${profile.attributes.includes('loved') ? 'beloved' : ''} ${profile.relationship_to_player} (${profile.sub_type || profile.type})`;
    }


    // --- Add Quantity and Pluralization/Prefix ---
    if (profile.quantity > 1) {
        // Basic pluralization: find the last word (likely the type/subtype) and add 's'
        // Needs improvement for irregular plurals (child -> children, etc.)
        let words = baseDesc.split(' ');
        let lastWordIndex = words.length - 1;
        // Avoid pluralizing specific nouns or already plural words
        const dontPluralize = ['money', 'life', 'hope', 'bureaucracy', 'art', 's'];
        if (words[lastWordIndex] && !dontPluralize.some(suffix => words[lastWordIndex].endsWith(suffix))) {
            words[lastWordIndex] += 's';
        }
        return `${profile.quantity} ${words.join(' ')}`;
    } else {
        // Handle single quantity (prefix 'A', 'An', 'The', or nothing if relationship present)
        let prefix = "";
        if (relationshipDesc) {
            prefix = ""; // Already has "your..."
        } else if (profile.type === 'abstract_concept' || profile.sub_type === 'bomb' || profile.sub_type === 'pile_of_money') {
             prefix = ""; // Concepts/specific objects often don't need A/An
             if(profile.type === 'abstract_concept') prefix = "The"; // "The concept of..."
        } else {
            const firstChar = baseDesc.trim().toLowerCase()[0];
            prefix = (['a', 'e', 'i', 'o', 'u'].includes(firstChar)) ? "An" : "A";
        }
        return prefix ? `${prefix} ${baseDesc}` : baseDesc;
    }
}