// Adjusts the value_tags of a given profile based on its properties.
// Modifies the profile object directly.
import { getRandomInt } from './utils.js'; 

export function adjustValues(profile) {
    // Ensure value_tags exists
    if (!profile.value_tags) {
        console.warn("adjustValues called on profile without value_tags:", profile.id);
        profile.value_tags = { societal: 0, emotional: 0, ecological: 0, absurdity: 0 };
    }

    // Adjust based on relationship
    if (profile.relationship_to_player === 'family' || profile.relationship_to_player === 'friend') {
        profile.value_tags.emotional = Math.max(profile.value_tags.emotional, 7) + getRandomInt(0, 3);
    } else if (profile.relationship_to_player === 'enemy') {
        profile.value_tags.emotional = Math.min(profile.value_tags.emotional, -5) - getRandomInt(0, 3);
        profile.value_tags.societal = Math.min(profile.value_tags.societal, -2); // Enemies generally have negative societal impact
    }

    // Adjust based on attributes
    if (profile.attributes.includes('endangered') || profile.attributes.includes('rare') || profile.attributes.includes('unique')) {
        profile.value_tags.ecological = Math.max(profile.value_tags.ecological, 7) + getRandomInt(0, 3);
        profile.value_tags.societal += 2; // Unique things often have higher societal value
    }
    if (profile.attributes.includes('innocent')) {
        profile.value_tags.emotional += 3;
        profile.value_tags.societal += 1;
    }
    if (profile.attributes.includes('guilty')) {
        profile.value_tags.emotional -= 4;
        profile.value_tags.societal -= 5;
    }
    if (profile.attributes.includes('lovable')) {
        profile.value_tags.emotional = Math.max(profile.value_tags.emotional, 4) + getRandomInt(0, 2);
    }
    if (profile.attributes.includes('annoying')) {
        profile.value_tags.emotional -= 3;
    }
    if (profile.attributes.includes('dangerous')) {
        profile.value_tags.emotional -= 5;
        profile.value_tags.societal -= 6;
    }


    // Adjust based on specific sub-types
    if (profile.sub_type === 'bomb') {
        profile.value_tags.societal = -10;
        profile.value_tags.emotional = -10;
        profile.value_tags.ecological = -8; // Bombs are bad for environment too
        profile.value_tags.absurdity = 3;
    }
    if (profile.sub_type === 'doctor') {
        profile.value_tags.societal = Math.max(profile.value_tags.societal, 8); // Ensure doctors are highly valued societally
    }
    if (profile.sub_type === 'pile_of_money') { 
        const moneyValue = parseInt(profile.description_prompt?.match(/\$(\d+)/)?.[1] || '0');
        profile.value_tags.societal = Math.max(1, Math.min(10, Math.round(moneyValue / 10000))); // Scale societal value based on amount
        profile.value_tags.emotional = 1;
        profile.value_tags.absurdity = 2;
    }


    // Ecological penalty for non-natural things
    if (profile.type === 'object' || profile.type === 'abstract_concept') {
        profile.value_tags.ecological = Math.min(-1, profile.value_tags.ecological - 1);
    }
    // Slightly reduce ecological value of common pests
    if (profile.sub_type === 'pigeon' || profile.sub_type === 'rat') {
        profile.value_tags.ecological = Math.min(0, profile.value_tags.ecological -1);
    }


    // Final clamping of all values
    for (const tag in profile.value_tags) {
        profile.value_tags[tag] = Math.max(-10, Math.min(10, Math.round(profile.value_tags[tag])));
    }
}