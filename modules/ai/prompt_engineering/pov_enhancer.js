// Adds the First-Person Point-of-View elements to the prompt.

/**
 * Constructs the final prompt by adding the first-person POV framing.
 * @param {string} subjectPrompt - The prompt describing the subject(s) or concept.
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
        // For abstract concepts, focus on the POV framing and add style hints.
        // The subject prompt itself might be less literal here.
        const styleString = styleHints.join(", ");
        finalPrompt = `${povFraming} The scene is infused with the concept of ${subjectPrompt}. ${styleString}. ${baseStyle}`;
    } else {
        // For tangible subjects, place them clearly on the tracks within the POV.
        finalPrompt = `${povFraming} Ahead on the tracks: ${subjectPrompt}. ${baseStyle}`;
    }

    // Add general quality/detail enhancers
    finalPrompt += " High detail, clear focus.";

    return finalPrompt.replace(/\s+/g, ' ').trim(); // Clean up extra spaces
}