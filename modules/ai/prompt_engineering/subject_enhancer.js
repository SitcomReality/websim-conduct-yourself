// Analyzes the original prompt and enhances the subject description or adds stylistic twists for concepts.

/**
 * Determines if a prompt likely describes an abstract concept.
 * Very basic check based on keywords.
 * @param {string} originalPrompt
 * @returns {boolean}
 */
function isAbstractConcept(originalPrompt) {
    const lowerPrompt = originalPrompt.toLowerCase();
    const abstractKeywords = ['concept of', 'meaning of', 'idea of', 'hope', 'bureaucracy', 'love', 'justice', 'freedom'];
    return abstractKeywords.some(keyword => lowerPrompt.includes(keyword));
}

/**
 * Generates stylistic keywords based on an abstract concept.
 * @param {string} originalPrompt
 * @returns {string[]} An array of style hint keywords.
 */
function getStyleHintsForConcept(originalPrompt) {
    const lowerPrompt = originalPrompt.toLowerCase();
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
    }
    // Add more concept mappings here
    else {
        hints.push('surreal', 'symbolic representation'); // Default for unmapped concepts
    }
    return hints;
}

/**
 * Cleans and enhances the prompt part describing the subject(s).
 * @param {string} originalPrompt - The initial description.
 * @param {boolean} isAbstract - Whether the prompt is for an abstract concept.
 * @returns {string} The enhanced subject description.
 */
function enhanceSubjectDescription(originalPrompt, isAbstract) {
    // Remove generic prefixes only if not abstract (concepts might need "The")
    let basePrompt = isAbstract ? originalPrompt : originalPrompt.replace(/^(a|an|the) /i, '').trim();

    // Remove potentially problematic phrases like "on a train" or "inside the trolley" if they appear
    basePrompt = basePrompt.replace(/ on a train| inside a trolley| on the train tracks/gi, '').trim();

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
        // For abstract concepts, just return the cleaned base prompt - the styling is handled separately.
        // Remove "concept of" etc. as it's redundant with the POV framing.
        basePrompt = basePrompt.replace(/^(the concept of|the idea of|the meaning of) /i, '').trim();
    }

    return basePrompt.replace(/\s+/g, ' ').trim(); // Clean up extra spaces
}


/**
 * Analyzes the original prompt to enhance subject focus or add style for concepts.
 * @param {string} originalPrompt - The initial scenario description.
 * @returns {{enhancedSubjectPrompt: string, isAbstract: boolean, styleHints: string[]}}
 */
export function enhanceSubject(originalPrompt) {
    const isAbstract = isAbstractConcept(originalPrompt);
    const enhancedSubjectPrompt = enhanceSubjectDescription(originalPrompt, isAbstract);
    const styleHints = isAbstract ? getStyleHintsForConcept(originalPrompt) : [];

    return {
        enhancedSubjectPrompt,
        isAbstract,
        styleHints
    };
}
