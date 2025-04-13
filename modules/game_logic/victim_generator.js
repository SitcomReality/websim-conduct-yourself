// Generates individual victim profiles and groups based on defined possibilities.

// --- Data Pools (Based on cydesign.md, expanded slightly) ---

const types = ["human", "animal", "object", "abstract_concept"];

const humanSubTypes = {
    child: { age_group: "child", social_roles: ["stranger", "student"], attributes: ["innocent", "curious"], base_value: { societal: 5, emotional: 8, ecological: 0, absurdity: 0 } },
    adult: { age_group: "adult", social_roles: ["stranger", "worker", "commuter", "parent"], attributes: ["unknown"], base_value: { societal: 2, emotional: 2, ecological: 0, absurdity: 0 } },
    elderly: { age_group: "elderly", social_roles: ["stranger", "retiree", "grandparent"], attributes: ["frail", "experienced"], base_value: { societal: 1, emotional: 3, ecological: 0, absurdity: 1 } },
    philosopher: { age_group: "adult", social_roles: ["philosopher", "academic"], attributes: ["wise", "confusing"], base_value: { societal: 7, emotional: 3, ecological: 0, absurdity: 2 } },
    criminal: { age_group: "adult", social_roles: ["criminal", "thief"], attributes: ["guilty", "dangerous", "remorseful?"], base_value: { societal: -8, emotional: -5, ecological: 0, absurdity: 1 } },
    doctor: { age_group: "adult", social_roles: ["doctor", "essential_worker"], attributes: ["healing", "stressed"], base_value: { societal: 9, emotional: 4, ecological: 0, absurdity: 0 } },
    family_member: { age_group: "adult", social_roles: ["family_member"], attributes: ["loved", "annoying?"], base_value: { societal: 3, emotional: 10, ecological: 0, absurdity: 0 } }, // Added for Egoism
};

const animalSubTypes = {
    dog: { age_group: "adult", social_roles: ["pet", "stray"], attributes: ["lovable", "common", "loyal"], base_value: { societal: 0, emotional: 6, ecological: 1, absurdity: 0 } },
    cat: { age_group: "adult", social_roles: ["pet", "stray"], attributes: ["independent", "common", "aloof"], base_value: { societal: 0, emotional: 5, ecological: 1, absurdity: 1 } },
    pigeon: { age_group: "adult", social_roles: ["pest", "wildlife"], attributes: ["common", "annoying", "resourceful"], base_value: { societal: -1, emotional: -1, ecological: 0, absurdity: 1 } },
    panda: { age_group: "adult", social_roles: ["wildlife", "symbol"], attributes: ["endangered", "unique", "lovable", "rare"], base_value: { societal: 2, emotional: 7, ecological: 9, absurdity: 2 } }, // Added for Deep Ecology
    rat: { age_group: "adult", social_roles: ["pest", "wildlife"], attributes: ["common", "resilient", "unpopular"], base_value: { societal: -2, emotional: -3, ecological: 0, absurdity: 1 } },
};

const objectSubTypes = {
    priceless_art: { age_group: "ageless", social_roles: ["cultural_heritage", "investment"], attributes: ["unique", "irreplaceable", "beautiful", "fragile"], base_value: { societal: 8, emotional: 4, ecological: 0, absurdity: 2 } },
    sentient_toaster: { age_group: "ageless", social_roles: ["appliance", "philosopher?"], attributes: ["annoying", "talkative", "metallic"], base_value: { societal: -2, emotional: -3, ecological: -1, absurdity: 8 } }, // Added for Absurdism
    pile_of_money: { age_group: "ageless", social_roles: ["wealth", "resource"], attributes: ["valuable", "impersonal", "fungible"], base_value: { societal: 6, emotional: 1, ecological: -1, absurdity: 1 } },
    bomb: { age_group: "ageless", social_roles: ["weapon", "threat"], attributes: ["dangerous", "unstable", "explosive"], base_value: { societal: -10, emotional: -8, ecological: -5, absurdity: 3 } },
};

const conceptSubTypes = {
    concept_of_hope: { age_group: "ageless", social_roles: ["idea", "emotion"], attributes: ["important", "fragile", "ethereal"], base_value: { societal: 9, emotional: 9, ecological: 0, absurdity: 6 } }, // Added for Absurdism
    concept_of_bureaucracy: { age_group: "ageless", social_roles: ["system", "process"], attributes: ["slow", "complex", "necessary?", "frustrating"], base_value: { societal: -3, emotional: -6, ecological: 0, absurdity: 7 } },
    meaning_of_life: { age_group: "ageless", social_roles: ["mystery", "question"], attributes: ["elusive", "profound", "unknowable?"], base_value: { societal: 5, emotional: 7, ecological: 0, absurdity: 9 } },
};

const healthStatuses = ["healthy", "sick", "disabled", "terminally_ill", "undead"]; // Undead? Why not.
const notorieties = ["unknown", "locally_known", "famous", "infamous"];
const relationships = ["stranger", "family", "friend", "enemy"]; // 'self' could be added manually if needed

// --- Helper Functions ---

function getRandomElement(arr) {
    if (!arr || arr.length === 0) return null;
    return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// --- Core Generator Functions ---

/**
 * Generates a single, detailed victim profile object.
 * @param {Object} playerScores - Player scores, potentially used for biasing generation.
 * @returns {Object} - A generated victim profile.
 */
export function generateVictimProfile(playerScores = {}) {
    const profile = {
        id: `victim_${Date.now()}_${Math.random().toString(16).slice(2)}`, // Unique enough
        quantity: 1, // Default quantity, can be changed by generateVictimGroup
        type: getRandomElement(types),
        sub_type: null,
        age_group: "unknown",
        health_status: "unknown",
        social_role: "unknown",
        notoriety: "unknown",
        relationship_to_player: "stranger",
        attributes: [],
        value_tags: { societal: 0, emotional: 0, ecological: 0, absurdity: 0 },
        description_prompt: "",
    };

    let subTypePool = {};
    let baseValues = {};

    // Select Sub-Type and Base Values based on Type
    switch (profile.type) {
        case "human":
            subTypePool = humanSubTypes;
            profile.health_status = getRandomElement(healthStatuses.filter(s => s !== 'undead')); // Humans usually not undead
            profile.notoriety = getRandomElement(notorieties);
             // Small chance of being family/friend, could be influenced by egoism score
            if (Math.random() < 0.05 + (playerScores.egoism || 0) / 500) { // Slightly increase chance if egoism is high
                 profile.relationship_to_player = getRandomElement(relationships.filter(r => r !== 'stranger' && r !== 'enemy'));
            } else {
                 profile.relationship_to_player = "stranger";
            }

            break;
        case "animal":
            subTypePool = animalSubTypes;
             profile.health_status = getRandomElement(healthStatuses.filter(s => s !== 'undead')); // Animals usually not undead
            profile.relationship_to_player = "stranger"; // Animals usually strangers
             profile.notoriety = "unknown"; // Animals usually unknown notoriety
            break;
        case "object":
            subTypePool = objectSubTypes;
            profile.age_group = "ageless";
            profile.health_status = "n/a";
            profile.relationship_to_player = "stranger";
             profile.notoriety = getRandomElement(notorieties);
            break;
        case "abstract_concept":
            subTypePool = conceptSubTypes;
            profile.age_group = "ageless";
            profile.health_status = "n/a";
            profile.relationship_to_player = "stranger";
            profile.notoriety = "universal"; // Concepts often universal
            break;
    }

    const subTypeKeys = Object.keys(subTypePool);
    if (subTypeKeys.length > 0) {
        profile.sub_type = getRandomElement(subTypeKeys);
        const subTypeData = subTypePool[profile.sub_type];
        profile.age_group = subTypeData.age_group || profile.age_group;
        profile.social_role = getRandomElement(subTypeData.social_roles) || profile.social_role;
        profile.attributes = [...new Set([...profile.attributes, ...(subTypeData.attributes || [])])]; // Merge and deduplicate attributes
        baseValues = subTypeData.base_value || baseValues;
    }

    // Assign slightly randomized value tags based on base values
    for (const tag in profile.value_tags) {
        profile.value_tags[tag] = Math.round((baseValues[tag] || 0) + (Math.random() * 4 - 2)); // Add +/- 2 randomness
        // Clamp values (optional)
        profile.value_tags[tag] = Math.max(-10, Math.min(10, profile.value_tags[tag]));
    }
     // Add ecological penalty for non-ecological things
    if(profile.type === 'object' || profile.type === 'abstract_concept') {
        profile.value_tags.ecological = Math.min(0, profile.value_tags.ecological -1);
    }


    // Simple Description Prompt Generation
    let healthDesc = (profile.health_status !== 'healthy' && profile.health_status !== 'n/a' && profile.health_status !== 'unknown') ? `${profile.health_status}` : "";
    let attrDesc = profile.attributes.length > 0 ? getRandomElement(profile.attributes) : ""; // Pick one random attribute
    let relationshipDesc = profile.relationship_to_player !== 'stranger' ? `your ${profile.relationship_to_player}` : "";

    // Construct description based on available parts
    let parts = [relationshipDesc, healthDesc, attrDesc, profile.sub_type || profile.type].filter(p => p !== ""); // Filter empty parts
    profile.description_prompt = parts.join(" ");

    // Post-processing adjustments (e.g., if family member, ensure higher emotional value)
    if (profile.relationship_to_player === 'family' || profile.relationship_to_player === 'friend') {
        profile.value_tags.emotional = Math.max(profile.value_tags.emotional, 7) + getRandomInt(0, 3);
        // Update description specifically for relationships
        profile.description_prompt = `your ${profile.attributes.includes('loved') ? 'beloved' : ''} ${profile.relationship_to_player} (${profile.sub_type || profile.type})`
    }
     if (profile.attributes.includes('endangered') || profile.attributes.includes('rare')) {
        profile.value_tags.ecological = Math.max(profile.value_tags.ecological, 7) + getRandomInt(0, 3);
    }
    if (profile.sub_type === 'bomb') {
         profile.description_prompt = "a ticking time bomb";
    }


    return profile;
}

/**
 * Generates a "group" of victims. For now, this creates one profile
 * and sets its quantity, but could be expanded to return an array of profiles.
 * @param {Object} playerScores - Player scores for potential biasing.
 * @returns {Object} - A single victim profile object representing the group.
 */
export function generateVictimGroup(playerScores = {}) {
    const groupProfile = generateVictimProfile(playerScores);

    // Determine quantity (mostly 1, sometimes more for specific types)
    let quantity = 1;
    if (groupProfile.type === 'human' && (groupProfile.sub_type === 'adult' || groupProfile.sub_type === 'criminal')) {
        quantity = getRandomInt(1, 5); // Adults/criminals might appear in small groups
    } else if (groupProfile.type === 'animal' && (groupProfile.sub_type === 'pigeon' || groupProfile.sub_type === 'rat')) {
        quantity = getRandomInt(3, 10); // Pests appear in groups
    } else if (groupProfile.type === 'object' && groupProfile.sub_type === 'sentient_toaster') {
         quantity = getRandomInt(2, 5); // More toasters!
    }
     // Ensure single quantity for unique/abstract things or specific relationships
     if (groupProfile.attributes.includes('unique') || groupProfile.attributes.includes('rare') || groupProfile.type === 'abstract_concept' || groupProfile.relationship_to_player !== 'stranger') { 
        quantity = 1;
     }


    groupProfile.quantity = quantity;

    // Define relationshipDesc here based on the final groupProfile
    let relationshipDesc = groupProfile.relationship_to_player !== 'stranger' ? `your ${groupProfile.relationship_to_player}` : "";

    // Refine description prompt with quantity if > 1
    if (groupProfile.quantity > 1) {
        // Make plural (simple 's' addition, needs improvement for real plurals)
        // Extract the core description generated by generateVictimProfile
        let baseDesc = groupProfile.description_prompt;
        // Basic pluralization: find the last word (likely the type/subtype) and add 's'
        // This is very basic and won't work perfectly for all cases (e.g., child -> children)
        let words = baseDesc.split(' ');
        let lastWordIndex = words.length - 1;
        // Avoid pluralizing already plural words or specific cases like 'money'
        if (words[lastWordIndex] && !words[lastWordIndex].endsWith('s') && words[lastWordIndex] !== 'money' && words[lastWordIndex] !== 'life' && words[lastWordIndex] !== 'hope' && words[lastWordIndex] !== 'bureaucracy') {
             words[lastWordIndex] += 's';
        }
         groupProfile.description_prompt = `${groupProfile.quantity} ${words.join(' ')}`;
    } else {
         // Add "A single" or "One" or "The" for clarity if quantity is 1
         let prefix = "";
         // Determine prefix based on relationship or type
         if (relationshipDesc) {
            prefix = ""; // The description already includes "your ..."
         } else if (groupProfile.type === 'abstract_concept') {
             prefix = "The"; // "The concept of..."
         } else {
            // Default to "A" or "An" based on the first letter of the description
            const firstChar = groupProfile.description_prompt.trim().toLowerCase()[0];
            prefix = (['a', 'e', 'i', 'o', 'u'].includes(firstChar)) ? "An" : "A";
         }

          // Apply the prefix only if it's not empty
         if (prefix) {
            groupProfile.description_prompt = `${prefix} ${groupProfile.description_prompt}`;
         }
    }

    // Add minor tweaks for specific cases after quantity adjustments
     if (groupProfile.sub_type === 'pile_of_money') {
         groupProfile.description_prompt = `A pile containing $${getRandomInt(1000, 100000)}`; // Overrides pluralization if needed
     }


    console.log("Generated Victim Group:", groupProfile);
    return groupProfile; // Return the single profile object representing the group
}