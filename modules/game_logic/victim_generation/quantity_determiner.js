// Determines the quantity for a victim group based on its profile.

import { getRandomInt } from './utils.js';

/**
 * Determines the quantity for a victim group based on its profile.
 * @param {Object} profile - The victim profile object.
 * @returns {number} - The calculated quantity.
 */
export function determineQuantity(profile) {
    let quantity = 1;

    // Default group sizes for common types
    if (profile.type === 'human' && (profile.sub_type === 'adult' || profile.sub_type === 'criminal')) {
        quantity = getRandomInt(1, 5);
    } else if (profile.type === 'animal' && (profile.sub_type === 'pigeon' || profile.sub_type === 'rat')) {
        quantity = getRandomInt(3, 10);
    } else if (profile.type === 'object' && profile.sub_type === 'sentient_toaster') {
        quantity = getRandomInt(2, 5);
    }

    // Override quantity to 1 for unique/specific items
    if (
        profile.attributes.includes('unique') ||
        profile.attributes.includes('rare') ||
        profile.type === 'abstract_concept' ||
        profile.relationship_to_player !== 'stranger' ||
        profile.sub_type === 'bomb' || // Only one bomb
        profile.sub_type === 'priceless_art' || // Only one art piece
        profile.sub_type === 'pile_of_money'    // The pile is a single entity
    ) {
        quantity = 1;
    }

    return quantity;
}