// Generates a sardonic personality assessment based on final philosophy scores using an LLM.

/**
 * Generates a prompt for the LLM based on the player's final scores.
 * @param {Object} scores - The final philosophy scores object.
 * @returns {string} A prompt for the LLM to generate a sardonic personality assessment.
 */
export function generatePrompt(scores) {
    // Create a list of philosophies and their scores, sorted from highest to lowest
    const sortedPhilosophies = Object.entries(scores)
        .sort(([, scoreA], [, scoreB]) => scoreB - scoreA);

    // Identify the top 1-3 dominant philosophies
    const dominantPhilosophies = sortedPhilosophies.slice(0, 3).map(([name, score]) => `${name}: ${score.toFixed(0)}`).join(', ');
    // Identify the lowest 1-2 philosophies
    const lowestPhilosophies = sortedPhilosophies.slice(-2).map(([name, score]) => `${name}: ${score.toFixed(0)}`).join(', ');

    // Create a summary string
    const scoreSummary = `Dominant inclinations: ${dominantPhilosophies}. Least influential: ${lowestPhilosophies}.`;

    // Construct the prompt
    const prompt = `
You are a brutally honest, slightly unhinged, and darkly humorous AI analyzing a player's performance in a trolley problem simulator called "Conduct Yourself".
The player has just completed a series of ethical dilemmas involving running over various entities with a trolley.
Their final philosophical alignment scores are summarized as: ${scoreSummary}.

Based *only* on this summary, generate a short, sardonic, and memorable "Philosophical Diagnosis" for the player.
Address the player directly using "you".
Keep it concise (2-4 sentences).
Focus on the implications of their dominant and lowest scores in the context of the game's morbid premise.
Maintain a darkly humorous and slightly judgmental tone. Do not offer platitudes or generic positive feedback.
Examples of tone: "Well, look what the trolley dragged in...", "Your choices suggest a certain... efficiency.", "Let's unpack that body count, shall we?".
Do not repeat the scores in your response.
Respond directly with the diagnosis text, and no other conversational text or preamble.
`.trim();

    return prompt;
}


/**
 * Generates the actual personality assessment text using the LLM.
 * @param {Object} scores - The final philosophy scores object.
 * @returns {Promise<string|null>} A promise that resolves with the assessment text or null on error.
 */
export async function generateAssessment(scores) {
    const prompt = generatePrompt(scores);
    console.log("Personality Assessment Prompt:", prompt);

    try {
        const completion = await websim.chat.completions.create({
            messages: [
                // System message is included within the user prompt logic now for better control
                {
                    role: "user",
                    content: prompt,
                },
            ],
             // Optional: Adjust temperature for more/less creative responses
             // temperature: 0.8,
        });

        console.log("Personality Assessment Raw Response:", completion);
        const assessmentText = completion.content?.trim() || null;

        if (!assessmentText) {
             console.warn("Personality assessment returned empty content.");
             return "Diagnosis inconclusive. The void stares back... blankly.";
        }

        return assessmentText;

    } catch (error) {
        console.error("LLM call failed for personality assessment:", error);
        // Provide a fallback message in case of API error
        return "Error during diagnosis. Our sophisticated ethical calculator appears to have short-circuited. How fitting.";
    }
}