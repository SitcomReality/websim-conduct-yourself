// Generates a sardonic personality assessment based on final philosophy scores using an LLM.

/**
 * Generates a prompt for the LLM based on the player's final scores.
 * @param {Object} scores - The final philosophy scores object.
 * @returns {string} A prompt for the LLM to generate a sardonic personality assessment.
 */
export function generatePrompt(scores) {
    // Create a list of philosophies and their scores
    const philosophies = Object.keys(scores);

    // Initialize an empty prompt
    let prompt = "Generate a sardonic personality assessment based on the following philosophy scores: ";

    // Add each philosophy and its score to the prompt
    philosophies.forEach(philosophy => {
        prompt += `${philosophy}: ${scores[philosophy]}, `;
    });

    // Remove the trailing comma and space
    prompt = prompt.slice(0, -2);

    // Add a final message to the prompt
    prompt += ". Please respond with a humorous and sarcastic assessment of the player's personality.";

    return prompt;
}