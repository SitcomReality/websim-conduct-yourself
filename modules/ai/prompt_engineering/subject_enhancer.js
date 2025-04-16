// Analyzes the original prompt and enhances the subject description or adds stylistic twists for concepts.

import { getRandomElement } from '../../game_logic/victim_generation/utils.js';

// Phrases to randomly prepend to abstract concepts in prompts
const representationPhrases = [
    "a large statue representing",
    "a vibrant mural depicting",
    "a detailed cardboard cut-out illustrating",
    "a floating ethereal symbol for",
    "a monumental sculpture embodying",
    "a street art piece showing",
    "an interpretive dance captured mid-motion representing",
    "a neon sign brightly displaying the word",
    "a single, intricately carved block symbolizing",
    "a holographic projection of",
];

/**
 * Helper function to format names (replace underscores with spaces).
 * @param {string} str - The string to format.
 * @returns {string} - The formatted string.
 */
function formatName(str) {
    if (!str) return "";
    return str.replace(/_/g, ' ');
}

/**
 * Determines if a prompt likely describes an abstract concept.
 * Very basic check based on keywords.
 * @param {string} originalPrompt
 * @returns {boolean}
 */
function isAbstractConcept(originalPrompt) {
    const lowerPrompt = formatName(originalPrompt.toLowerCase()); // Format before checking
    const abstractKeywords = ['concept of', 'meaning of', 'idea of', 'hope', 'bureaucracy', 'love', 'justice', 'freedom', 'art', 'bomb', 'pile containing']; // Updated keywords based on formatted names
    return abstractKeywords.some(keyword => lowerPrompt.includes(keyword));
}

/**
 * Generates stylistic keywords based on an abstract concept.
 * @param {string} originalPrompt
 * @returns {string[]} An array of style hint keywords.
 */
function getStyleHintsForConcept(originalPrompt) {
    const lowerPrompt = formatName(originalPrompt.toLowerCase()); // Format before checking
    let hints = ['cinematic lighting', 'atmospheric'];

    if (lowerPrompt.includes('hope')) {
        hints.push('bright sunrise', 'glowing light', 'warm colors');
    } else if (lowerPrompt.includes('bureaucracy')) {
        hints.push('oppressive gray tones', 'endless stacks of paper drifting', 'brutalist architecture elements in the distance');
    } else if (lowerPrompt.includes('meaning of life')) {
        hints.push('starry night sky', 'cosmic nebula colors', 'thought-provoking symbols');
    } else if (lowerPrompt.includes('love') || lowerPrompt.includes('romance')) {
        hints.push('soft pink and red hues', 'glowing hearts subtly integrated', 'dreamlike atmosphere');
    } else if (lowerPrompt.includes('justice')) {
        hints.push('strong contrasts', 'balanced composition', 'classical elements');
    } else if (lowerPrompt.includes('art')) {
         hints.push('painterly textures', 'vibrant colors', 'abstract shapes');
    } else if (lowerPrompt.includes('bomb')) {
        hints.push('ominous red glow', 'ticking clock motif', 'sense of urgency', 'dark smoke');
    } else if (lowerPrompt.includes('money') || lowerPrompt.includes('pile containing')) { // Check for formatted money
        hints.push('metallic sheen', 'opulent detail', 'scattered coins');
    }
    // Add more concept mappings here
    else {
        hints.push('surreal', 'symbolic representation'); // Default for unmapped concepts
    }
    return hints;
}

/**
 * Cleans and enhances the prompt part describing the subject(s).
 * For abstract concepts, it adds a random representational phrase.
 * @param {string} originalPrompt - The initial description.
 * @param {boolean} isAbstract - Whether the prompt is for an abstract concept.
 * @returns {string} The enhanced subject description.
 */
function enhanceSubjectDescription(originalPrompt, isAbstract) {
    // Format the prompt FIRST (replace underscores)
    let basePrompt = formatName(originalPrompt);

    // Clean the base prompt
    basePrompt = basePrompt.replace(/ on a train| inside a trolley| on the train tracks/gi, '').trim();
    basePrompt = basePrompt.replace(/^(a|an|the) /i, '').trim(); // Remove initial articles

    if (!isAbstract) {
        // Add emphasis for tangible subjects
        // Check if quantity is mentioned (e.g., "5 philosophers")
        const quantityMatch = basePrompt.match(/^(\d+)\s+/);
        if (quantityMatch) {
            // If quantity exists, focus on the group
            basePrompt = `A group of ${basePrompt}, clearly visible, close-up focus.`;
        } else {
            // If single subject, emphasize it
            basePrompt = `Focus on: ${basePrompt}, clearly visible, close-up view.`;
        }
    } else {
        // For abstract concepts, clean specific prefixes and add a random representation.
        basePrompt = basePrompt.replace(/^(the concept of|the idea of|the meaning of) /i, '').trim();
        // Handle specific cases like "pile containing" or "ticking time bomb" to avoid nonsensical phrasing
        if (basePrompt.toLowerCase().includes('pile containing') || basePrompt.toLowerCase().includes('ticking time bomb')) {
             // Keep these specific phrases as they are descriptive enough
        } else {
             const representation = getRandomElement(representationPhrases);
             basePrompt = `${representation} '${basePrompt}'`; // Combine phrase and concept name
        }
    }

    // Apply visual cues based on attributes mentioned in the *original* prompt
    // (Need to import attribute definitions if we want to do this properly)
    // Example pseudo-code:
    // import { attributes } from '../game_logic/victim_generation/attribute_definitions.js';
    // for (const attrId in attributes) {
    //    if (originalPrompt.toLowerCase().includes(attrId.replace(/_/g, ' '))) { // Check original for underscore version
    //        const definition = attributes[attrId];
    //        if (definition.visual_cues && definition.visual_cues.length > 0) {
    //            basePrompt += `, ${getRandomElement(definition.visual_cues)}`;
    //        }
    //    }
    // }
    // --> This requires importing attribute_definitions.js which might add complexity.
    // --> Sticking to formatting only for now based on user request.


    return basePrompt.replace(/\s+/g, ' ').trim(); // Clean up extra spaces
}


/**
 * Analyzes the original prompt to enhance subject focus or add style for concepts.
 * @param {string} originalPrompt - The initial scenario description.
 * @returns {{enhancedSubjectPrompt: string, isAbstract: boolean, styleHints: string[]}}
 */
export function enhanceSubject(originalPrompt) {
    const isAbstract = isAbstractConcept(originalPrompt); // Pass the original prompt here
    const enhancedSubjectPrompt = enhanceSubjectDescription(originalPrompt, isAbstract); // Pass original here too
    const styleHints = isAbstract ? getStyleHintsForConcept(originalPrompt) : []; // Pass original here too

    return {
        enhancedSubjectPrompt,
        isAbstract,
        styleHints
    };
}