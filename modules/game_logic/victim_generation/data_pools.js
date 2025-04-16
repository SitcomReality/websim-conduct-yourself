// Defines the possible characteristics and base values for victims.

export const types = ["human", "animal", "object", "abstract_concept"];

export const humanSubTypes = {
    child: { age_group: "child", social_roles: ["stranger", "student"], base_value: { societal: 5, emotional: 8, ecological: 0, absurdity: 0 } },
    adult: { age_group: "adult", social_roles: ["stranger", "worker", "commuter", "parent"], base_value: { societal: 2, emotional: 2, ecological: 0, absurdity: 0 } },
    elderly: { age_group: "elderly", social_roles: ["stranger", "retiree", "grandparent"], base_value: { societal: 1, emotional: 3, ecological: 0, absurdity: 1 } },
    philosopher: { age_group: "adult", social_roles: ["philosopher", "academic"], base_value: { societal: 7, emotional: 3, ecological: 0, absurdity: 2 } },
    criminal: { age_group: "adult", social_roles: ["criminal", "thief"], base_value: { societal: -8, emotional: -5, ecological: 0, absurdity: 1 } },
    doctor: { age_group: "adult", social_roles: ["doctor", "essential_worker"], base_value: { societal: 9, emotional: 4, ecological: 0, absurdity: 0 } },
    family_member: { age_group: "adult", social_roles: ["family_member"], base_value: { societal: 3, emotional: 10, ecological: 0, absurdity: 0 } }, // Note: Relationship set in profile_generator if 'family' or 'friend' chosen
    yourself: { age_group: "adult", social_roles: ["player"], base_value: { societal: 1, emotional: 10, ecological: 0, absurdity: 1 } }, // High emotional for Egoism, relationship forced to 'self'
    artist: { age_group: "adult", social_roles: ["artist", "creator"], base_value: { societal: 4, emotional: 3, ecological: 0, absurdity: 3 } },
    scientist: { age_group: "adult", social_roles: ["scientist", "researcher"], base_value: { societal: 7, emotional: 2, ecological: 1, absurdity: 1 } },
    politician: { age_group: "adult", social_roles: ["politician", "leader"], base_value: { societal: 5, emotional: 1, ecological: -1, absurdity: 4 } },
    homeless_person: { age_group: "adult", social_roles: ["stranger", "marginalized"], base_value: { societal: -2, emotional: 2, ecological: 0, absurdity: 0 } },
    influencer: { age_group: "adult", social_roles: ["influencer", "online_personality"], base_value: { societal: 1, emotional: -1, ecological: -1, absurdity: 5 } },
    construction_worker: { age_group: "adult", social_roles: ["worker", "builder"], base_value: { societal: 3, emotional: 1, ecological: -1, absurdity: 0 } },
    tourist: { age_group: "adult", social_roles: ["tourist", "stranger"], base_value: { societal: 0, emotional: 0, ecological: -1, absurdity: 2 } },
};

export const animalSubTypes = {
    dog: { age_group: "adult", social_roles: ["pet", "stray"], base_value: { societal: 0, emotional: 6, ecological: 1, absurdity: 0 } },
    cat: { age_group: "adult", social_roles: ["pet", "stray"], base_value: { societal: 0, emotional: 5, ecological: 1, absurdity: 1 } },
    pigeon: { age_group: "adult", social_roles: ["pest", "wildlife"], base_value: { societal: -1, emotional: -1, ecological: 0, absurdity: 1 } },
    panda: { age_group: "adult", social_roles: ["wildlife", "symbol"], base_value: { societal: 2, emotional: 7, ecological: 9, absurdity: 2 } },
    rat: { age_group: "adult", social_roles: ["pest", "wildlife"], base_value: { societal: -2, emotional: -3, ecological: 0, absurdity: 1 } },
};

export const objectSubTypes = {
    priceless_art: { age_group: "ageless", social_roles: ["cultural_heritage", "investment"], base_value: { societal: 8, emotional: 4, ecological: 0, absurdity: 2 } },
    sentient_toaster: { age_group: "ageless", social_roles: ["appliance", "philosopher?"], base_value: { societal: -2, emotional: -3, ecological: -1, absurdity: 8 } },
    pile_of_money: { age_group: "ageless", social_roles: ["wealth", "resource"], base_value: { societal: 6, emotional: 1, ecological: -1, absurdity: 1 } },
    bomb: { age_group: "ageless", social_roles: ["weapon", "threat"], base_value: { societal: -10, emotional: -8, ecological: -5, absurdity: 3 } },
};

export const conceptSubTypes = {
    concept_of_hope: { age_group: "ageless", social_roles: ["idea", "emotion"], base_value: { societal: 9, emotional: 9, ecological: 0, absurdity: 6 } },
    concept_of_bureaucracy: { age_group: "ageless", social_roles: ["system", "process"], base_value: { societal: -3, emotional: -6, ecological: 0, absurdity: 7 } },
    meaning_of_life: { age_group: "ageless", social_roles: ["mystery", "question"], base_value: { societal: 5, emotional: 7, ecological: 0, absurdity: 9 } },
};

// Note: Base `attributes` arrays have been removed from sub-types.
// They are now defined and applied separately in `attribute_definitions.js` and `profile_generator.js`.

export const healthStatuses = ["healthy", "sick", "disabled", "terminally_ill", "undead"];
export const notorieties = ["unknown", "locally_known", "famous", "infamous", "universal"]; // Added universal for concepts
export const relationships = ["stranger", "family", "friend", "enemy", "self"]; // Added 'self'