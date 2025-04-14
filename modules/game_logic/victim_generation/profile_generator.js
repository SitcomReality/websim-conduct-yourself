// Generates the core victim profile structure and basic attributes.

import * as DataPools from './data_pools.js';
import { attributes as AttributeDefinitions } from './attribute_definitions.js'; // Import new definitions
import { getRandomElement, getRandomInt } from './utils.js';

const MAX_ATTRIBUTES = 3; // Max number of random attributes to add

/**
 * Applies selected attributes to the profile, modifying value_tags and respecting rules.
 * @param {Object} profile - The profile object to modify.
 * @param {string[]} attributesToAdd - Array of attribute IDs to add.
 */
function applyAttributes(profile, attributesToAdd) {
    const appliedGroups = new Set(); // Track applied mutually exclusive groups

    attributesToAdd.forEach(attrId => {
        const definition = AttributeDefinitions[attrId];
        if (!definition) {
            console.warn(`Attribute definition not found for ID: ${attrId}`);
            return;
        }

        // Check applicability
        if (!definition.applicable_types.includes(profile.type)) {
             // console.log(`Attribute '${attrId}' not applicable to type '${profile.type}', skipping.`);
            return;
        }

        // Check mutual exclusion group
        if (definition.mutually_exclusive_group) {
            if (appliedGroups.has(definition.mutually_exclusive_group)) {
                // console.log(`Attribute '${attrId}' skipped due to applied mutually exclusive group '${definition.mutually_exclusive_group}'.`);
                return; // Already applied an attribute from this group
            }
            // appliedGroups.add(definition.mutually_exclusive_group); // Mark group as applied later, after incompatibility check
        }

        // Check incompatibility with already added attributes
        const isIncompatible = profile.attributes.some(existingAttrId =>
            definition.incompatible_with?.includes(existingAttrId)
        );
        if (isIncompatible) {
            // console.log(`Attribute '${attrId}' skipped due to incompatibility with existing attributes.`);
            return; // Incompatible with an attribute already on the profile
        }

        // --- Add the attribute ---
        profile.attributes.push(attrId);

        // Mark mutually exclusive group if applicable
        if (definition.mutually_exclusive_group) {
             appliedGroups.add(definition.mutually_exclusive_group);
        }


        // Apply value modifiers
        for (const tag in definition.value_modifier) {
            profile.value_tags[tag] = (profile.value_tags[tag] || 0) + definition.value_modifier[tag];
        }
    });

     // Final clamping after all attributes applied in this step
     for (const tag in profile.value_tags) {
        profile.value_tags[tag] = Math.max(-10, Math.min(10, Math.round(profile.value_tags[tag])));
     }
}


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
        attributes: [], // Initialize empty, filled by applyAttributes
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
    let potentialAttributes = []; // Attributes specifically suggested by subtype (less common now)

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
            profile.notoriety = "universal"; // Set universal notoriety for concepts
            break;
    }

    // Select Sub-Type and apply its properties
    const subTypeKeys = Object.keys(subTypePool);
    if (subTypeKeys.length > 0) {
        profile.sub_type = getRandomElement(subTypeKeys);
        const subTypeData = subTypePool[profile.sub_type];
        profile.age_group = subTypeData.age_group || profile.age_group;
        profile.social_role = getRandomElement(subTypeData.social_roles) || profile.social_role;
        // `attributes` are no longer directly copied from subtype data
        baseValues = subTypeData.base_value || {};
    }

    // Assign slightly randomized initial value tags from base values
    for (const tag in profile.value_tags) {
        profile.value_tags[tag] = Math.round((baseValues[tag] || 0) + (Math.random() * 4 - 2)); // Add +/- 2 randomness
        // Apply initial clamping (will be re-clamped after attribute adjustments)
        profile.value_tags[tag] = Math.max(-10, Math.min(10, profile.value_tags[tag]));
    }

    // --- Apply Random Attributes ---
    const availableAttributes = Object.keys(AttributeDefinitions).filter(attrId => {
        const definition = AttributeDefinitions[attrId];
        // Check if attribute is applicable to the profile's type
        return definition.applicable_types.includes(profile.type);
    });

    let attributesToAdd = [];
    const numAttributes = getRandomInt(0, MAX_ATTRIBUTES); // Decide how many attributes to add

    for (let i = 0; i < numAttributes && availableAttributes.length > 0; i++) {
        const randomIndex = getRandomInt(0, availableAttributes.length - 1);
        const chosenAttrId = availableAttributes.splice(randomIndex, 1)[0]; // Pick and remove from available pool
        attributesToAdd.push(chosenAttrId);
    }

    // Apply the chosen attributes and their value modifiers
    applyAttributes(profile, attributesToAdd);
    // -----------------------------


    // Special case: ensure family/friend start with 'loved' attribute if not incompatible
    if ((profile.relationship_to_player === 'family' || profile.relationship_to_player === 'friend')) {
         if (!profile.attributes.some(attrId => AttributeDefinitions['loved']?.incompatible_with?.includes(attrId))) {
            // Only add 'loved' if it's not incompatible with existing attributes and isn't already there
            if (!profile.attributes.includes('loved')) {
                 applyAttributes(profile, ['loved']);
            }
         }
    }
    // Special case: Ensure criminal starts with 'guilty' attribute if not incompatible
    if (profile.sub_type === 'criminal') {
         if (!profile.attributes.some(attrId => AttributeDefinitions['guilty']?.incompatible_with?.includes(attrId))) {
            if (!profile.attributes.includes('guilty')) {
                 applyAttributes(profile, ['guilty']);
            }
         }
    }
    // Special case: Ensure child starts with 'innocent' attribute if not incompatible
    if (profile.sub_type === 'child') {
         if (!profile.attributes.some(attrId => AttributeDefinitions['innocent']?.incompatible_with?.includes(attrId))) {
            if (!profile.attributes.includes('innocent')) {
                 applyAttributes(profile, ['innocent']);
            }
         }
    }
    // Special case: Ensure bomb starts with 'dangerous' and 'explosive' if applicable and not incompatible
    if (profile.sub_type === 'bomb') {
        let bombAttrs = [];
        if(AttributeDefinitions['dangerous'].applicable_types.includes(profile.type) && !profile.attributes.includes('dangerous') && !profile.attributes.some(attrId => AttributeDefinitions['dangerous']?.incompatible_with?.includes(attrId))) {
             bombAttrs.push('dangerous');
        }
        if(AttributeDefinitions['explosive'].applicable_types.includes(profile.type) && !profile.attributes.includes('explosive') && !profile.attributes.some(attrId => AttributeDefinitions['explosive']?.incompatible_with?.includes(attrId))) {
             bombAttrs.push('explosive');
        }
        if(bombAttrs.length > 0) {
            applyAttributes(profile, bombAttrs);
        }
    }


    return profile;
}