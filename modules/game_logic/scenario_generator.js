// Generates the ethical dilemmas for each round

// Basic placeholder victim profiles (expand significantly based on design.md)
const basicVictims = [
    {
        quantity: 1,
        type: "human",
        sub_type: "child",
        attributes: ["innocent"],
        value_tags: { societal: 5, emotional: 8, ecological: 0, absurdity: 0 },
        description_prompt: "A single innocent child playing"
    },
    {
        quantity: 5,
        type: "human",
        sub_type: "adult",
        attributes: ["unknown"],
        value_tags: { societal: 2, emotional: 2, ecological: 0, absurdity: 0 },
        description_prompt: "Five generic adults standing"
    },
    {
        quantity: 1,
        type: "animal",
        sub_type: "dog",
        attributes: ["lovable", "common"],
        value_tags: { societal: 0, emotional: 6, ecological: 1, absurdity: 0 },
        description_prompt: "One very cute, fluffy dog"
    },
     {
        quantity: 1,
        type: "human",
        sub_type: "elderly",
        social_role: "philosopher",
        attributes: ["renowned"],
        value_tags: { societal: 7, emotional: 3, ecological: 0, absurdity: 1 },
        description_prompt: "A renowned elderly philosopher contemplating"
    },
    {
        quantity: 1,
        type: "object",
        sub_type: "priceless_art",
        attributes: ["unique", "irreplaceable"],
        value_tags: { societal: 8, emotional: 4, ecological: 0, absurdity: 2 },
        description_prompt: "A priceless, unique masterpiece painting"
    },
    {
        quantity: 10,
        type: "animal",
        sub_type: "pigeon",
        attributes: ["common", "annoying"],
        value_tags: { societal: -1, emotional: -1, ecological: 0, absurdity: 1 },
        description_prompt: "Ten annoying pigeons"
    }
];

let scenarioCounter = 0; // Simple counter for now

// TODO: Implement more sophisticated scenario generation based on player scores/history
export function getNextScenario(playerScores) {
    scenarioCounter++;
    console.log(`Generating scenario ${scenarioCounter}...`);

    // Very basic logic: alternate between two simple scenarios for now
    // In a real implementation, this would randomly select/combine victims
    // based on difficulty curves and player profile.

    let trackA, trackB;

    if (scenarioCounter % 2 === 1) {
        trackA = basicVictims[0]; // 1 child
        trackB = basicVictims[1]; // 5 adults
    } else {
         trackA = basicVictims[2]; // 1 cute dog
         trackB = basicVictims[4]; // 1 priceless art
    }

    // Ensure we return copies, not the original objects
    return {
        id: `scenario_${scenarioCounter}`,
        track_a: JSON.parse(JSON.stringify(trackA)),
        track_b: JSON.parse(JSON.stringify(trackB)),
    };
}