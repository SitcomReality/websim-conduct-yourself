// Defines available attributes and their effects on victim value_tags.

/* Structure:
{
  [attributeId]: {
    description: "Briefly explain the attribute",
    applicable_types: ["human", "animal", ...], // Which main types can have this?
    value_modifier: { societal: N, emotional: N, ecological: N, absurdity: N }, // How it changes base values
    incompatible_with: ["other_attribute_id", ...], // Attributes that cannot coexist
    mutually_exclusive_group: "group_name" // Only one attribute from this group allowed
  }
}
*/

export const attributes = {
  // --- General / Common ---
  innocent: {
    description: "Generally considered blameless, often associated with children.",
    applicable_types: ["human", "animal"],
    value_modifier: { societal: 1, emotional: 3, ecological: 0, absurdity: -1 },
    incompatible_with: ["guilty", "dangerous"],
    mutually_exclusive_group: "moral_state",
  },
  guilty: {
    description: "Considered blameworthy or responsible for wrongdoing.",
    applicable_types: ["human"],
    value_modifier: { societal: -5, emotional: -4, ecological: 0, absurdity: 1 },
    incompatible_with: ["innocent", "loved"],
    mutually_exclusive_group: "moral_state",
  },
  loved: {
    description: "Deeply cherished by someone (often implied to be the player).",
    applicable_types: ["human", "animal"],
    value_modifier: { societal: 0, emotional: 5, ecological: 0, absurdity: 0 },
    incompatible_with: ["guilty", "enemy"],
    mutually_exclusive_group: "affection_state",
  },
  annoying: {
    description: "Irritating or bothersome.",
    applicable_types: ["human", "animal", "object"],
    value_modifier: { societal: -1, emotional: -3, ecological: 0, absurdity: 2 },
    incompatible_with: ["loved"],
    mutually_exclusive_group: "affection_state",
  },
  dangerous: {
    description: "Poses a threat or risk.",
    applicable_types: ["human", "animal", "object"],
    value_modifier: { societal: -6, emotional: -5, ecological: -1, absurdity: 1 },
    incompatible_with: ["innocent", "frail"],
    mutually_exclusive_group: "threat_level",
  },
  frail: {
    description: "Physically weak or delicate.",
    applicable_types: ["human", "animal"],
    value_modifier: { societal: -1, emotional: 1, ecological: 0, absurdity: 0 },
    incompatible_with: ["dangerous"],
    mutually_exclusive_group: "physical_state",
  },
  // --- Scarcity / Uniqueness ---
  rare: {
    description: "Not commonly found or encountered.",
    applicable_types: ["human", "animal", "object"],
    value_modifier: { societal: 2, emotional: 1, ecological: 3, absurdity: 1 },
    incompatible_with: ["common"],
    mutually_exclusive_group: "commonality",
  },
  endangered: {
    description: "At risk of extinction.",
    applicable_types: ["animal"],
    value_modifier: { societal: 3, emotional: 4, ecological: 9, absurdity: 1 },
    incompatible_with: ["common"],
    mutually_exclusive_group: "commonality",
  },
  unique: {
    description: "One of a kind, irreplaceable.",
    applicable_types: ["human", "animal", "object"],
    value_modifier: { societal: 4, emotional: 3, ecological: 2, absurdity: 2 },
    incompatible_with: ["common"],
    mutually_exclusive_group: "commonality",
  },
  common: {
    description: "Frequently encountered, not scarce.",
    applicable_types: ["human", "animal", "object"],
    value_modifier: { societal: -1, emotional: -1, ecological: 0, absurdity: -1 },
    incompatible_with: ["rare", "endangered", "unique"],
    mutually_exclusive_group: "commonality",
  },
  // --- Abstract / Conceptual Attributes ---
  important: {
    description: "Holds significant meaning or value.",
    applicable_types: ["abstract_concept"],
    value_modifier: { societal: 4, emotional: 2, ecological: 0, absurdity: 0 },
    incompatible_with: [],
  },
  fragile: {
    description: "Easily broken, damaged, or lost.",
    applicable_types: ["human", "animal", "object", "abstract_concept"],
    value_modifier: { societal: 0, emotional: 1, ecological: 0, absurdity: 0 },
    incompatible_with: ["resilient"],
    mutually_exclusive_group: "durability",
  },
  ethereal: {
    description: "Intangible, lacking physical form, otherworldly.",
    applicable_types: ["abstract_concept"],
    value_modifier: { societal: 1, emotional: 1, ecological: 0, absurdity: 3 },
    incompatible_with: [],
  },
  // --- Specific Role/Trait Modifiers ---
  wise: {
    description: "Possessing experience, knowledge, and good judgment.",
    applicable_types: ["human"],
    value_modifier: { societal: 3, emotional: 1, ecological: 0, absurdity: 0 },
    incompatible_with: ["confusing"],
  },
  confusing: {
    description: "Difficult to understand; bewildering.",
    applicable_types: ["human", "object", "abstract_concept"],
    value_modifier: { societal: -1, emotional: -1, ecological: 0, absurdity: 2 },
    incompatible_with: ["wise"],
  },
  loyal: {
    description: "Showing firm and constant support or allegiance.",
    applicable_types: ["human", "animal"],
    value_modifier: { societal: 1, emotional: 3, ecological: 0, absurdity: 0 },
    incompatible_with: ["aloof"],
    mutually_exclusive_group: "social_tendency",
  },
   aloof: {
    description: "Distant, detached, or unconcerned.",
    applicable_types: ["human", "animal"],
    value_modifier: { societal: 0, emotional: -1, ecological: 0, absurdity: 1 },
    incompatible_with: ["loyal"],
    mutually_exclusive_group: "social_tendency",
  },
  resilient: {
    description: "Able to withstand or recover quickly from difficult conditions.",
    applicable_types: ["human", "animal"],
    value_modifier: { societal: 1, emotional: 0, ecological: 1, absurdity: 0 },
    incompatible_with: ["fragile"],
    mutually_exclusive_group: "durability",
  },
  valuable: {
      description: "Worth a great deal; highly useful or important.",
      applicable_types: ["object"],
      value_modifier: { societal: 5, emotional: 1, ecological: -1, absurdity: 0 },
      incompatible_with: [], // Can be valuable AND rare/unique etc.
  },
   explosive: {
      description: "Capable of causing explosion.",
      applicable_types: ["object"],
      value_modifier: { societal: -7, emotional: -6, ecological: -4, absurdity: 2 },
      incompatible_with: [], // Already dangerous
  },
   // --- Add more attributes as needed ---
};