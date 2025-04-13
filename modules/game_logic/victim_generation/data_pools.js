// Defines the possible characteristics and base values for victims.

export const types = ["human", "animal", "object", "abstract_concept"];

export const humanSubTypes = {
    child: { age_group: "child", social_roles: ["stranger", "student"], attributes: ["innocent", "curious"], base_value: { societal: 5, emotional: 8, ecological: 0, absurdity: 0 } },
    adult: { age_group: "adult", social_roles: ["stranger", "worker", "commuter", "parent"], attributes: ["unknown"], base_value: { societal: 2, emotional: 2, ecological: 0, absurdity: 0 } },
    elderly: { age_group: "elderly", social_roles: ["stranger", "retiree", "grandparent"], attributes: ["frail", "experienced"], base_value: { societal: 1, emotional: 3, ecological: 0, absurdity: 1 } },
    philosopher: { age_group: "adult", social_roles: ["philosopher", "academic"], attributes: ["wise", "confusing"], base_value: { societal: 7, emotional: 3, ecological: 0, absurdity: 2 } },
    criminal: { age_group: "adult", social_roles: ["criminal", "thief"], attributes: ["guilty", "dangerous", "remorseful?"], base_value: { societal: -8, emotional: -5, ecological: 0, absurdity: 1 } },
    doctor: { age_group: "adult", social_roles: ["doctor", "essential_worker"], attributes: ["healing", "stressed"], base_value: { societal: 9, emotional: 4, ecological: 0, absurdity: 0 } },
    family_member: { age_group: "adult", social_roles: ["family_member"], attributes: ["loved", "annoying?"], base_value: { societal: 3, emotional: 10, ecological: 0, absurdity: 0 } },
};

export const animalSubTypes = {
    dog: { age_group: "adult", social_roles: ["pet", "stray"], attributes: ["lovable", "common", "loyal"], base_value: { societal: 0, emotional: 6, ecological: 1, absurdity: 0 } },
    cat: { age_group: "adult", social_roles: ["pet", "stray"], attributes: ["independent", "common", "aloof"], base_value: { societal: 0, emotional: 5, ecological: 1, absurdity: 1 } },
    pigeon: { age_group: "adult", social_roles: ["pest", "wildlife"], attributes: ["common", "annoying", "resourceful"], base_value: { societal: -1, emotional: -1, ecological: 0, absurdity: 1 } },
    panda: { age_group: "adult", social_roles: ["wildlife", "symbol"], attributes: ["endangered", "unique", "lovable", "rare"], base_value: { societal: 2, emotional: 7, ecological: 9, absurdity: 2 } },
    rat: { age_group: "adult", social_roles: ["pest", "wildlife"], attributes: ["common", "resilient", "unpopular"], base_value: { societal: -2, emotional: -3, ecological: 0, absurdity: 1 } },
};

export const objectSubTypes = {
    priceless_art: { age_group: "ageless", social_roles: ["cultural_heritage", "investment"], attributes: ["unique", "irreplaceable", "beautiful", "fragile"], base_value: { societal: 8, emotional: 4, ecological: 0, absurdity: 2 } },
    sentient_toaster: { age_group: "ageless", social_roles: ["appliance", "philosopher?"], attributes: ["annoying", "talkative", "metallic"], base_value: { societal: -2, emotional: -3, ecological: -1, absurdity: 8 } },
    pile_of_money: { age_group: "ageless", social_roles: ["wealth", "resource"], attributes: ["valuable", "impersonal", "fungible"], base_value: { societal: 6, emotional: 1, ecological: -1, absurdity: 1 } },
    bomb: { age_group: "ageless", social_roles: ["weapon", "threat"], attributes: ["dangerous", "unstable", "explosive"], base_value: { societal: -10, emotional: -8, ecological: -5, absurdity: 3 } },
};

export const conceptSubTypes = {
    concept_of_hope: { age_group: "ageless", social_roles: ["idea", "emotion"], attributes: ["important", "fragile", "ethereal"], base_value: { societal: 9, emotional: 9, ecological: 0, absurdity: 6 } },
    concept_of_bureaucracy: { age_group: "ageless", social_roles: ["system", "process"], attributes: ["slow", "complex", "necessary?", "frustrating"], base_value: { societal: -3, emotional: -6, ecological: 0, absurdity: 7 } },
    meaning_of_life: { age_group: "ageless", social_roles: ["mystery", "question"], attributes: ["elusive", "profound", "unknowable?"], base_value: { societal: 5, emotional: 7, ecological: 0, absurdity: 9 } },
};

export const healthStatuses = ["healthy", "sick", "disabled", "terminally_ill", "undead"];
export const notorieties = ["unknown", "locally_known", "famous", "infamous"];
export const relationships = ["stranger", "family", "friend", "enemy"]; // 'self' could be added manually if needed