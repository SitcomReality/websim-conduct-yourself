// Interface with websim.imageGen
import * as POVEnhancer from './prompt_engineering/pov_enhancer.js';
import * as SubjectEnhancer from './prompt_engineering/subject_enhancer.js';

/**
 * Generates an image based on a text prompt, using prompt engineering modules.
 * @param {string} originalPrompt - The original description of the victim group.
 * @returns {Promise<string|null>} - A promise that resolves with the URL of the generated image, or null on failure.
 */
export async function generate(originalPrompt) {
    console.log(`Original image prompt: "${originalPrompt}"`);

    // 1. Analyze and enhance the subject/concept description
    const { enhancedSubjectPrompt, isAbstract, styleHints } = SubjectEnhancer.enhanceSubject(originalPrompt);

    // 2. Add the Point-of-View perspective, incorporating style hints if abstract
    const finalPrompt = POVEnhancer.addPOV(enhancedSubjectPrompt, isAbstract, styleHints);

    console.log(`Requesting image generation with final prompt: "${finalPrompt}"`);

    // --- ACTUAL IMPLEMENTATION ---
    try {
        // Use a consistent aspect ratio suitable for the layout
        const result = await websim.imageGen({
            prompt: finalPrompt,
            // Adjust width/height to better match the .image-placeholder aspect ratio
            width: 512,
            height: 384,
        });
        console.log("Image generated:", result.url);
        if (result && result.url) {
            return result.url;
        } else {
             console.warn("Image generation returned success but no URL.");
            return null;
        }
    } catch (error) {
        console.error("Image generation failed:", error);
        return null; // Return null on failure
    }
}