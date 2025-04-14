// Adds the First-Person Point-of-View elements to the prompt.

/**
 * Constructs the final prompt by adding the first-person POV framing.
 * @param {string} subjectPrompt - The prompt describing the subject(s) or concept representation.
 * @param {boolean} isAbstract - Flag indicating if the subject is abstract.
 * @param {string[]} styleHints - Array of stylistic keywords (used if abstract).
 * @returns {string} The complete prompt ready for image generation.
 */
export function addPOV(subjectPrompt, isAbstract, styleHints = []) {
    // Base POV framing - avoid mentioning "trolley" or "train" explicitly
    const povFraming = "First-person perspective, looking ahead down empty parallel metal tracks stretching into the distance.";

    // Style keywords to suggest realism or illustration
    const baseStyle = "Photorealistic style."; // or "Detailed illustration."

    let finalPrompt = "";

    if (isAbstract) {
        // For abstract concepts, describe the POV and place the representation *at* the vanishing point.
        const styleString = styleHints.join(", ");
        // Modify placement description:
        finalPrompt = `${povFraming} Placed directly on the tracks at the distant vanishing point in the exact center: ${subjectPrompt}. The scene is infused with the concept. ${styleString}. ${baseStyle}`;
    } else {
        // For tangible subjects, place them clearly on the tracks within the POV.
        finalPrompt = `${povFraming} Ahead on the tracks: ${subjectPrompt}. ${baseStyle}`;
    }

    // Add general quality/detail enhancers
    finalPrompt += " High detail, clear focus.";

    return finalPrompt.replace(/\s+/g, ' ').trim(); // Clean up extra spaces
}