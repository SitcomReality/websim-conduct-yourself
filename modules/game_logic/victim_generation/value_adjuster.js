// Adjusts the value_tags of a given profile based on its properties THAT ARE NOT COVERED BY ATTRIBUTES.
// Attributes themselves now modify values when applied in profile_generator.js.
// Modifies the profile object directly.
import { getRandomInt } from './utils.js';

export function adjustValues(profile) {
    // Ensure value_tags exists
    if (!profile.value_tags) {
        console.warn("adjustValues called on profile without value_tags:", profile.id);
        profile.value_tags = { societal: 0, emotional: 0, ecological: 0, absurdity: 0 };
    }

    // --- Adjustments based on Relationship (if not already handled by 'loved'/'enemy' attributes) ---
    // These might provide a small base adjustment even if the attribute wasn't added.
    if (profile.relationship_to_player === 'family' || profile.relationship_to_player === 'friend') {
        // Small base emotional boost for relationship, independent of 'loved' attribute
        profile.value_tags.emotional += 1;
    } else if (profile.relationship_to_player === 'enemy') {
         // Small base negative adjustment for enemy relationship
        profile.value_tags.emotional -= 1;
        profile.value_tags.societal -= 1;
    }

    // --- Adjustments based on specific sub-types (for effects not captured by attributes) ---
    if (profile.sub_type === 'bomb') {
        // Bombs are inherently highly negative beyond just 'dangerous' or 'explosive' attributes.
        // Ensure minimum negativity. Attributes might push this further negative.
        profile.value_tags.societal = Math.min(profile.value_tags.societal, -8);
        profile.value_tags.emotional = Math.min(profile.value_tags.emotional, -8);
        profile.value_tags.ecological = Math.min(profile.value_tags.ecological, -6);
    }
    if (profile.sub_type === 'doctor') {
        // Doctors have inherent high societal value. Ensure a minimum baseline.
        profile.value_tags.societal = Math.max(profile.value_tags.societal, 7);
    }
    if (profile.sub_type === 'pile_of_money') {
        // Value determined by amount, overriding most attribute effects.
        // This logic remains as it's highly specific.
        const moneyValue = parseInt(profile.description_prompt?.match(/\$(\d+)/)?.[1] || '0');
        profile.value_tags.societal = Math.max(1, Math.min(10, Math.round(moneyValue / 10000))); // Scale societal value based on amount
        profile.value_tags.emotional = 1;
        profile.value_tags.absurdity = 2;
    }

    // Final clamping of all values
    for (const tag in profile.value_tags) {
        profile.value_tags[tag] = Math.max(-10, Math.min(10, Math.round(profile.value_tags[tag])));
    }
}