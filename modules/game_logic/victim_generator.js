// Orchestrates the generation of victim groups using modular components.

import * as ProfileGenerator from './victim_generation/profile_generator.js';
import * as QuantityDeterminer from './victim_generation/quantity_determiner.js';
import * as ValueAdjuster from './victim_generation/value_adjuster.js';
import * as DescriptionGenerator from './victim_generation/description_generator.js';

/**
 * Generates a complete "group" of victims, represented by a single profile object
 * with properties like quantity, value_tags, and description_prompt fully populated.
 * This function coordinates the calls to the specialized generation modules.
 *
 * @param {Object} playerScores - Current player scores, used for potential generation biasing.
 * @returns {Object} - A single victim profile object representing the generated group.
 */
export function generateVictimGroup(playerScores = {}) {
    // 1. Generate the basic structure and initial attributes using ProfileGenerator
    const profile = ProfileGenerator.generateBaseProfile(playerScores);

    // 2. Determine the quantity for this group using QuantityDeterminer
    profile.quantity = QuantityDeterminer.determineQuantity(profile);

    // 3. Adjust value_tags based on attributes, relationships, etc. using ValueAdjuster
    ValueAdjuster.adjustValues(profile); // Modifies the profile object directly

    // 4. Generate the final description prompt, including quantity using DescriptionGenerator
    profile.description_prompt = DescriptionGenerator.generateDescription(profile);

    console.log("Generated Victim Group:", profile);
    return profile;
}