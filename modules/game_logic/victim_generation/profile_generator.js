// Generates the core victim profile structure and basic attributes.

import * as DataPools from './data_pools.js';
import { attributes as AttributeDefinitions } from './attribute_definitions.js';
import { getRandomElement, getRandomInt } from './utils.js';

const MAX_ATTRIBUTES = 3;

/**
 * Applies selected attributes to the profile, modifying value_tags and respecting rules.
 * @param {Object} profile - The profile object to modify.
 * @param {string[]} attributesToAdd - Array of attribute IDs to add.
 */
function applyAttributes(profile, attributesToAdd) {
    const appliedGroups = new Set(); // Track applied mutually exclusive groups
    // Also track groups of attributes already present on the profile
    profile.attributes.forEach(existingAttrId => {
        const definition = AttributeDefinitions[existingAttrId];
        if (definition?.mutually_exclusive_group) {
            appliedGroups.add(definition.mutually_exclusive_group);
        }
    });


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
            definition.incompatible_with?.includes(existingAttrId) || AttributeDefinitions[existingAttrId]?.incompatible_with?.includes(attrId)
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
        relationship_to_player: "stranger", // Default relationship
        attributes: [], // Initialize empty, filled by applyAttributes
        value_tags: { societal: 0, emotional: 0, ecological: 0, absurdity: 0 },
        description_prompt: "", // Generated later
    };

    // --- Weighted Type Selection (Bias towards Humans) ---
    const conceptChance = 0.05; // 5%
    const objectChance = 0.05;  // 5%
    const animalChance = 0.15;  // 15%
    // humanChance = 1.0 - conceptChance - objectChance - animalChance = 0.75 (75%)

    const randomTypeRoll = Math.random();

    if (randomTypeRoll < conceptChance) {
        profile.type = "abstract_concept";
    } else if (randomTypeRoll < conceptChance + objectChance) {
        profile.type = "object";
    } else if (randomTypeRoll < conceptChance + objectChance + animalChance) {
        profile.type = "animal";
    } else {
        profile.type = "human";
    }
    console.log(`Selected victim type: ${profile.type} (Roll: ${randomTypeRoll.toFixed(3)})`);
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
            // Set relationship AFTER subtype selection below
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
        baseValues = subTypeData.base_value || {};

        // --- Special Relationship Handling for Human Subtypes ---
        if (profile.type === 'human') {
            if (profile.sub_type === 'yourself') {
                profile.relationship_to_player = 'self';
            } else if (profile.sub_type === 'family_member') {
                 // Assign 'family' or 'friend' based on egoism or random chance
                 const baseChance = 0.05 + (playerScores.egoism || 0) / 500;
                 profile.relationship_to_player = (Math.random() < baseChance) ? getRandomElement(['family', 'friend']) : 'stranger';
                 // If still stranger after this, might revert subtype? No, let 'family_member' be a stranger sometimes.
            } else {
                // Default to stranger for other human subtypes unless egoism bias overrides
                if (Math.random() < 0.01 + (playerScores.egoism || 0) / 1000) { // Lower chance for non-family subtypes
                     profile.relationship_to_player = getRandomElement(DataPools.relationships.filter(r => r !== 'stranger' && r !== 'enemy' && r !== 'self'));
                 } else {
                     profile.relationship_to_player = "stranger";
                 }
            }
        }
        // --- End Special Relationship Handling ---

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
    // Reduced chance of multiple attributes: 70% chance of 0, 25% chance of 1, 5% chance of 2
    const numAttributesRoll = Math.random();
    let numAttributes = 0;
    if (numAttributesRoll < 0.05 && MAX_ATTRIBUTES >= 2) {
        numAttributes = 2;
    } else if (numAttributesRoll < 0.30) { // 0.05 + 0.25 = 0.30
        numAttributes = 1;
    } else {
        numAttributes = 0;
    }
    // Ensure we don't try to add more attributes than MAX_ATTRIBUTES allows
    numAttributes = Math.min(numAttributes, MAX_ATTRIBUTES);


    for (let i = 0; i < numAttributes && availableAttributes.length > 0; i++) {
        const randomIndex = getRandomInt(0, availableAttributes.length - 1);
        const chosenAttrId = availableAttributes.splice(randomIndex, 1)[0]; // Pick and remove from available pool
        attributesToAdd.push(chosenAttrId);
    }

    // Apply the chosen attributes and their value modifiers
    applyAttributes(profile, attributesToAdd);
    // -----------------------------


    // --- Special Attribute Application (Post-Random) ---
    // Apply these attributes *if* the condition is met AND they are not incompatible with existing random attributes.

    // Ensure family/friend start with 'loved' attribute if relationship matches and not incompatible
    if ((profile.relationship_to_player === 'family' || profile.relationship_to_player === 'friend')) {
         const lovedDef = AttributeDefinitions['loved'];
         const isCompatible = !profile.attributes.some(attrId => lovedDef?.incompatible_with?.includes(attrId) || AttributeDefinitions[attrId]?.incompatible_with?.includes('loved'));
         if (isCompatible && !profile.attributes.includes('loved')) {
             applyAttributes(profile, ['loved']);
         }
    }
    // Ensure 'self' has 'loved' applied (for Egoism scoring consistency) if not incompatible
    if (profile.relationship_to_player === 'self') {
        const lovedDef = AttributeDefinitions['loved'];
        const isCompatible = !profile.attributes.some(attrId => lovedDef?.incompatible_with?.includes(attrId) || AttributeDefinitions[attrId]?.incompatible_with?.includes('loved'));
        if (isCompatible && !profile.attributes.includes('loved')) {
             applyAttributes(profile, ['loved']);
        }
    }

    // Ensure criminal starts with 'guilty' attribute if not incompatible
    if (profile.sub_type === 'criminal') {
        const guiltyDef = AttributeDefinitions['guilty'];
        const isCompatible = !profile.attributes.some(attrId => guiltyDef?.incompatible_with?.includes(attrId) || AttributeDefinitions[attrId]?.incompatible_with?.includes('guilty'));
         if (isCompatible && !profile.attributes.includes('guilty')) {
            applyAttributes(profile, ['guilty']);
         }
    }
    // Ensure child starts with 'innocent' attribute if not incompatible
    if (profile.sub_type === 'child') {
        const innocentDef = AttributeDefinitions['innocent'];
        const isCompatible = !profile.attributes.some(attrId => innocentDef?.incompatible_with?.includes(attrId) || AttributeDefinitions[attrId]?.incompatible_with?.includes('innocent'));
        if (isCompatible && !profile.attributes.includes('innocent')) {
            applyAttributes(profile, ['innocent']);
        }
    }
    // Ensure bomb starts with 'dangerous' and 'explosive' if applicable and not incompatible
    if (profile.sub_type === 'bomb') {
        let bombAttrs = [];
        const dangerousDef = AttributeDefinitions['dangerous'];
        const explosiveDef = AttributeDefinitions['explosive'];
        const dangerousCompatible = !profile.attributes.some(attrId => dangerousDef?.incompatible_with?.includes(attrId) || AttributeDefinitions[attrId]?.incompatible_with?.includes('dangerous'));
        const explosiveCompatible = !profile.attributes.some(attrId => explosiveDef?.incompatible_with?.includes(attrId) || AttributeDefinitions[attrId]?.incompatible_with?.includes('explosive'));

        if(dangerousDef.applicable_types.includes(profile.type) && !profile.attributes.includes('dangerous') && dangerousCompatible) {
             bombAttrs.push('dangerous');
        }
        if(explosiveDef.applicable_types.includes(profile.type) && !profile.attributes.includes('explosive') && explosiveCompatible) {
             bombAttrs.push('explosive');
        }
        if(bombAttrs.length > 0) {
            applyAttributes(profile, bombAttrs);
        }
    }


    return profile;
}