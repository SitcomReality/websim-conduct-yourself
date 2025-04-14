// Interface with websim.imageGen

/**
 * Enhances a prompt to suggest a first-person view from a train.
 * @param {string} originalPrompt - The original scenario description.
 * @returns {string} - The enhanced prompt.
 */
function enhancePromptForPOV(originalPrompt) {
    // Remove potentially conflicting prefixes like "A" or "An"
    let basePrompt = originalPrompt.replace(/^(a|an|the) /i, '').trim();

    // Construct the enhanced prompt
    // Adding details like "on train tracks", "first-person view", "looking down tracks"
    // Using photorealistic or illustration style to guide the AI
    const enhancedPrompt = `First-person perspective view from inside a speeding trolley, looking down the train tracks ahead. On the tracks: ${basePrompt}. Photorealistic style.`;
    // Alternate style: const enhancedPrompt = `Illustration, first-person view from a trolley, looking ahead down the tracks. Visible on the tracks ahead: ${basePrompt}.`;

    return enhancedPrompt;
}


/**
 * Generates an image based on a text prompt, enhancing it for POV.
 * @param {string} prompt - The original description of the image to generate.
 * @returns {Promise<string|null>} - A promise that resolves with the URL of the generated image, or null on failure.
 */
export async function generate(prompt) {
    console.log(`Original image prompt: "${prompt}"`);

    // Enhance the prompt for the desired perspective
    const refinedPrompt = enhancePromptForPOV(prompt);
    console.log(`Requesting image generation with enhanced prompt: "${refinedPrompt}"`);


    // --- ACTUAL IMPLEMENTATION ---
    try {
        // Use a consistent aspect ratio suitable for the layout
        const result = await websim.imageGen({
            prompt: refinedPrompt,
            // Adjust width/height to better match the .image-placeholder aspect ratio
            // Assuming placeholder is roughly 4:3 or similar based on height: 80%
            width: 512,
            height: 384,
            // aspect_ratio: "4:3", // Alternative way to specify aspect ratio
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
        // Optionally, return a specific placeholder URL on error
        // return 'path/to/error_image.png';
        return null; // Return null on failure
    }

   // --- PLACEHOLDER (Remove or comment out when using actual implementation) ---
   /*
   return new Promise(resolve => {
       setTimeout(() => {
           console.warn("Image generation simulated, returning null.");
           // Example placeholder: resolve('https://via.placeholder.com/400x300.png?text=' + encodeURIComponent(prompt.substring(0, 20)));
            resolve(null); // Simulate failure for testing error handling
       }, 500); // Simulate 500ms delay
   });
   */
}