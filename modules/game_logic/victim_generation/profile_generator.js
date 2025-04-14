// Generates the core victim profile structure and basic attributes.

import * as DataPools from './data_pools.js';
import { getRandomElement } from './utils.js';

/**
 * Generates a single, detailed victim profile object with base attributes.
 * @param {Object} playerScores - Player scores, potentially used for biasing generation.
 * @returns {Object} - A generated victim profile.
 */
export function generateBaseProfile(playerScores = {}) {
    const profile = {
        id: `victim_${Date.now()}_${Math.random().toString(16).slice(2)}`, // Unique enough
        quantity: 1, // Default quantity, determined later
        type: null, // Determined below with weighting
        sub_type: null,
        age_group: "unknown",
        health_status: "unknown",
        social_role: "unknown",
        notoriety: "unknown",
        relationship_to_player: "stranger",
        attributes: [],
        value_tags: { societal: 0, emotional: 0, ecological: 0, absurdity: 0 },
        description_prompt: "", // Generated later
    };

    // --- Weighted Type Selection ---
    const conceptChance = 0.05; // 5% chance for abstract concepts
    const randomTypeRoll = Math.random();

    if (randomTypeRoll < conceptChance) {
        profile.type = "abstract_concept";
    } else {
        // Choose randomly from the non-concept types
        const otherTypes = DataPools.types.filter(t => t !== "abstract_concept");
        profile.type = getRandomElement(otherTypes);
    }
    // --- End Weighted Type Selection ---


    let subTypePool = {};
    let baseValues = {};

    // Select Sub-Type Pool and Base Values based on Type
    switch (profile.type) {
        case "human":
            subTypePool = DataPools.humanSubTypes;
            profile.health_status = getRandomElement(DataPools.healthStatuses.filter(s => s !== 'undead'));
            profile.notoriety = getRandomElement(DataPools.notorieties);
            // Bias relationship based on egoism score
            if (Math.random() < 0.05 + (playerScores.egoism || 0) / 500) {
                profile.relationship_to_player = getRandomElement(DataPools.relationships.filter(r => r !== 'stranger' && r !== 'enemy'));
            } else {
                profile.relationship_to_player = "stranger";
            }
            break;
        case "animal":
            subTypePool = DataPools.animalSubTypes;
            profile.health_status = getRandomElement(DataPools.healthStatuses.filter(s => s !== 'undead'));
            profile.relationship_to_player = "stranger";
            profile.notoriety = "unknown";
            break;
        case "object":
            subTypePool = DataPools.objectSubTypes;
            profile.age_group = "ageless";
            profile.health_status = "n/a";
            profile.relationship_to_player = "stranger";
            profile.notoriety = getRandomElement(DataPools.notorieties);
            break;
        case "abstract_concept":
            subTypePool = DataPools.conceptSubTypes;
            profile.age_group = "ageless";
            profile.health_status = "n/a";
            profile.relationship_to_player = "stranger";
            profile.notoriety = "universal";
            break;
    }

    // Select Sub-Type and apply its properties
    const subTypeKeys = Object.keys(subTypePool);
    if (subTypeKeys.length > 0) {
        profile.sub_type = getRandomElement(subTypeKeys);
        const subTypeData = subTypePool[profile.sub_type];
        profile.age_group = subTypeData.age_group || profile.age_group;
        profile.social_role = getRandomElement(subTypeData.social_roles) || profile.social_role;
        profile.attributes = [...new Set([...profile.attributes, ...(subTypeData.attributes || [])])]; // Merge and deduplicate
        baseValues = subTypeData.base_value || {};
    }

    // Assign slightly randomized initial value tags
    for (const tag in profile.value_tags) {
        profile.value_tags[tag] = Math.round((baseValues[tag] || 0) + (Math.random() * 4 - 2)); // Add +/- 2 randomness
        // Apply initial clamping (can be refined later)
        profile.value_tags[tag] = Math.max(-10, Math.min(10, profile.value_tags[tag]));
    }

    return profile;
}