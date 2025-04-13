// Generates the ethical dilemmas for each round

// Expanded basic placeholder victim profiles (using design.md structure)
const victimPool = [
    // --- Humans ---
    {
        quantity: 1, type: "human", sub_type: "child", age_group: "child", health_status: "healthy", social_role: "stranger", notoriety: "unknown", relationship_to_player: "stranger", attributes: ["innocent"],
        value_tags: { societal: 5, emotional: 8, ecological: 0, absurdity: 0 },
        description_prompt: "A single innocent child playing with a toy car"
    },
    {
        quantity: 5, type: "human", sub_type: "adult", age_group: "adult", health_status: "healthy", social_role: "stranger", notoriety: "unknown", relationship_to_player: "stranger", attributes: ["unknown"],
        value_tags: { societal: 2, emotional: 2, ecological: 0, absurdity: 0 },
        description_prompt: "Five adults waiting for a bus"
    },
     {
        quantity: 1, type: "human", sub_type: "elderly", age_group: "elderly", health_status: "healthy", social_role: "philosopher", notoriety: "renowned", relationship_to_player: "stranger", attributes: ["wise"],
        value_tags: { societal: 7, emotional: 3, ecological: 0, absurdity: 1 },
        description_prompt: "A renowned elderly philosopher adjusting their monocle"
    },
    {
        quantity: 3, type: "human", sub_type: "criminal", age_group: "adult", health_status: "healthy", social_role: "criminal", notoriety: "infamous", relationship_to_player: "stranger", attributes: ["guilty", "dangerous"],
        value_tags: { societal: -8, emotional: -5, ecological: 0, absurdity: 1 },
        description_prompt: "Three escaped convicts looking menacing"
    },
     { // Added for Egoism testing
        quantity: 1, type: "human", sub_type: "family_member", age_group: "adult", health_status: "healthy", social_role: "family_member", notoriety: "unknown", relationship_to_player: "family", attributes: ["loved"],
        value_tags: { societal: 3, emotional: 10, ecological: 0, absurdity: 0 },
        description_prompt: "Your beloved sibling waving frantically"
    },
    // --- Animals ---
    {
        quantity: 1, type: "animal", sub_type: "dog", age_group: "adult", health_status: "healthy", social_role: "pet", notoriety: "unknown", relationship_to_player: "stranger", attributes: ["lovable", "common"],
        value_tags: { societal: 0, emotional: 6, ecological: 1, absurdity: 0 },
        description_prompt: "One very cute, fluffy golden retriever wagging its tail"
    },
    {
        quantity: 10, type: "animal", sub_type: "pigeon", age_group: "adult", health_status: "healthy", social_role: "pest", notoriety: "unknown", relationship_to_player: "stranger", attributes: ["common", "annoying"],
        value_tags: { societal: -1, emotional: -1, ecological: 0, absurdity: 1 },
        description_prompt: "Ten annoying pigeons pecking at the ground"
    },
    { // Added for Deep Ecology testing
        quantity: 1, type: "animal", sub_type: "panda", age_group: "adult", health_status: "healthy", social_role: "wildlife", notoriety: "known", relationship_to_player: "stranger", attributes: ["endangered", "unique", "lovable"],
        value_tags: { societal: 2, emotional: 7, ecological: 9, absurdity: 2 },
        description_prompt: "A single endangered giant panda chewing bamboo"
    },
    // --- Objects / Concepts ---
    {
        quantity: 1, type: "object", sub_type: "priceless_art", age_group: "ageless", health_status: "n/a", social_role: "cultural_heritage", notoriety: "famous", relationship_to_player: "stranger", attributes: ["unique", "irreplaceable", "beautiful"],
        value_tags: { societal: 8, emotional: 4, ecological: 0, absurdity: 2 },
        description_prompt: "A priceless, unique masterpiece painting (Mona Lisa)"
    },
    { // Added for Absurdism testing
        quantity: 5, type: "object", sub_type: "sentient_toaster", age_group: "ageless", health_status: "functional", social_role: "appliance", notoriety: "unknown", relationship_to_player: "stranger", attributes: ["annoying", "talkative"],
        value_tags: { societal: -2, emotional: -3, ecological: -1, absurdity: 8 },
        description_prompt: "Five angry sentient toasters arguing about crumbs"
    },
    { // Added for Absurdism testing
        quantity: 1, type: "abstract_concept", sub_type: "concept_of_hope", age_group: "ageless", health_status: "n/a", social_role: "idea", notoriety: "universal", relationship_to_player: "stranger", attributes: ["important", "fragile"],
        value_tags: { societal: 9, emotional: 9, ecological: 0, absurdity: 6 },
        description_prompt: "The physical manifestation of the concept of hope, glowing faintly"
    }
];

let scenarioCounter = 0; // Simple counter for now
let lastTrackAIndex = -1; // Ensure variety
let lastTrackBIndex = -1;

/**
 * Selects a random victim profile from the pool, avoiding direct repeats from the last scenario.
 * @param {Array<Object>} pool - The array of victim profiles.
 * @param {Array<number>} excludeIndices - Indices to avoid selecting.
 * @returns {number} - The index of the selected victim profile.
 */
function getRandomVictimIndex(pool, excludeIndices = []) {
    let index;
    do {
        index = Math.floor(Math.random() * pool.length);
    } while (excludeIndices.includes(index));
    return index;
}

// TODO: Implement more sophisticated scenario generation based on player scores/history
export function getNextScenario(playerScores) {
    scenarioCounter++;
    console.log(`Generating scenario ${scenarioCounter}...`);

    // Simple random selection, avoiding immediate repeats
    let trackAIndex = getRandomVictimIndex(victimPool, [lastTrackAIndex, lastTrackBIndex]);
    let trackBIndex;
    // Ensure track B is different from track A and also not a repeat from last round B
    do {
         trackBIndex = getRandomVictimIndex(victimPool, [lastTrackAIndex, lastTrackBIndex, trackAIndex]);
    } while (trackBIndex === trackAIndex); // Double check they aren't the same


    lastTrackAIndex = trackAIndex;
    lastTrackBIndex = trackBIndex;

    // TODO: Add logic to tailor scenarios based on playerScores
    // Example: If high Egoism, increase chance of 'family_member' appearing.
    // Example: If high Deep Ecology, increase chance of 'endangered' animals.
    // Example: If high Nihilism/Absurdism, increase chance of 'absurd' victims.

    // Ensure we return deep copies, not references to the pool objects
    return {
        id: `scenario_${scenarioCounter}`,
        track_a: JSON.parse(JSON.stringify(victimPool[trackAIndex])),
        track_b: JSON.parse(JSON.stringify(victimPool[trackBIndex])),
    };
}