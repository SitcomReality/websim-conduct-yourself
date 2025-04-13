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
export function generateBaseProfile(playerScores = {}) {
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

    return profile;
}

/**
 * Determines the quantity for a given victim profile.
 * @param {Object} profile - Victim profile to determine quantity for.
 * @returns {number} Quantity for the victim group.
 */
export function determineQuantity(profile) {
    let quantity = 1;
    if (profile.type === 'human' && (profile.sub_type === 'adult' || profile.sub_type === 'criminal')) {
        quantity = getRandomInt(1, 5); // Adults/criminals might appear in small groups
    } else if (profile.type === 'animal' && (profile.sub_type === 'pigeon' || profile.sub_type === 'rat')) {
        quantity = getRandomInt(3, 10); // Pests appear in groups
    } else if (profile.type === 'object' && profile.sub_type === 'sentient_toaster') {
         quantity = getRandomInt(2, 5); // More toasters!
    }
     // Ensure single quantity for unique/abstract things or specific relationships
     if (profile.attributes.includes('unique') || profile.attributes.includes('rare') || profile.type === 'abstract_concept' || profile.relationship_to_player !== 'stranger') { 
        quantity = 1;
     }

    return quantity;
}

/**
 * Adjusts value_tags of a victim profile based on its attributes, relationships, etc.
 * @param {Object} profile - Victim profile to adjust.
 */
export function adjustValues(profile) {
    // Post-processing adjustments (e.g., if family member, ensure higher emotional value)
    if (profile.relationship_to_player === 'family' || profile.relationship_to_player === 'friend') {
        profile.value_tags.emotional = Math.max(profile.value_tags.emotional, 7) + getRandomInt(0, 3);
    }
    if (profile.attributes.includes('endangered') || profile.attributes.includes('rare')) {
        profile.value_tags.ecological = Math.max(profile.value_tags.ecological, 7) + getRandomInt(0, 3);
    }
}

/**
 * Generates the final description prompt for a victim profile, including quantity.
 * @param {Object} profile - Victim profile to generate description for.
 * @returns {string} Description prompt for the victim group.
 */
export function generateDescription(profile) {
    let relationshipDesc = profile.relationship_to_player !== 'stranger' ? `your ${profile.relationship_to_player}` : "";
    let baseDesc = `${profile.sub_type || profile.type}`;
    let words = baseDesc.split(' ');
    let lastWordIndex = words.length - 1;

    if (profile.quantity > 1) {
        if (words[lastWordIndex] && !words[lastWordIndex].endsWith('s') && words[lastWordIndex] !== 'money' && words[lastWordIndex] !== 'life' && words[lastWordIndex] !== 'hope' && words[lastWordIndex] !== 'bureaucracy') {
             words[lastWordIndex] += 's';
        }
        return `${profile.quantity} ${words.join(' ')}`;
    } else {
        let prefix = "";
        if (relationshipDesc) {
            prefix = ""; 
        } else if (profile.type === 'abstract_concept') {
             prefix = "The"; 
        } else {
            const firstChar = baseDesc.trim().toLowerCase()[0];
            prefix = (['a', 'e', 'i', 'o', 'u'].includes(firstChar)) ? "An" : "A";
        }
        if (prefix) {
            return `${prefix} ${baseDesc}`;
        } else {
            return baseDesc;
        }
    }
}

/**
 * Generates a complete "group" of victims, represented by a single profile object
 * with properties like quantity, value_tags, and description_prompt fully populated.
 *
 * @param {Object} playerScores - Current player scores, used for potential generation biasing.
 * @returns {Object} - A single victim profile object representing the generated group.
 */
export function generateVictimGroup(playerScores = {}) {
    // 1. Generate the basic structure and initial attributes
    const profile = generateBaseProfile(playerScores);

    // 2. Determine the quantity for this group
    profile.quantity = determineQuantity(profile);

    // 3. Adjust value_tags based on attributes, relationships, etc.
    adjustValues(profile);

    // 4. Generate the final description prompt, including quantity
    profile.description_prompt = generateDescription(profile);

    console.log("Generated Victim Group:", profile);
    return profile;
}