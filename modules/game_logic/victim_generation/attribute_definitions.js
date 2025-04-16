// Defines available attributes and their effects on victim value_tags.

/* Structure:
{
  [attributeId]: {
    description: "Briefly explain the attribute",
    applicable_types: ["human", "animal", ...], // Which main types can have this?
    value_modifier: { societal: N, emotional: N, ecological: N, absurdity: N }, // How it changes base values
    incompatible_with: ["other_attribute_id", ...], // Attributes that cannot coexist
    mutually_exclusive_group: "group_name", // Only one attribute from this group allowed
    visual_cues: ["in a wheelchair", "using crutches", ...] // Phrases for image prompt (optional)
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
    visual_cues: ["halo effect", "looking pure", "bright aura"]
  },
  guilty: {
    description: "Considered blameworthy or responsible for wrongdoing.",
    applicable_types: ["human"],
    value_modifier: { societal: -5, emotional: -4, ecological: 0, absurdity: 1 },
    incompatible_with: ["innocent", "loved"],
    mutually_exclusive_group: "moral_state",
    visual_cues: ["shifty eyes", "wearing prison stripes", "dark shadow"]
  },
  loved: {
    description: "Deeply cherished by someone (often implied to be the player).",
    applicable_types: ["human", "animal"],
    value_modifier: { societal: 0, emotional: 5, ecological: 0, absurdity: 0 },
    incompatible_with: ["guilty", "enemy"],
    mutually_exclusive_group: "affection_state",
    visual_cues: ["surrounded by floating hearts", "glowing warmly", "being hugged"]
  },
  annoying: {
    description: "Irritating or bothersome.",
    applicable_types: ["human", "animal", "object"],
    value_modifier: { societal: -1, emotional: -3, ecological: 0, absurdity: 2 },
    incompatible_with: ["loved"],
    mutually_exclusive_group: "affection_state",
    visual_cues: ["making a grating noise", "covered in flies", "obnoxious colors"]
  },
  dangerous: {
    description: "Poses a threat or risk.",
    applicable_types: ["human", "animal", "object"],
    value_modifier: { societal: -6, emotional: -5, ecological: -1, absurdity: 1 },
    incompatible_with: ["innocent", "frail"],
    mutually_exclusive_group: "threat_level",
    visual_cues: ["sharp teeth visible", "holding a weapon", "glowing red eyes", "warning signs nearby"]
  },
  frail: {
    description: "Physically weak or delicate.",
    applicable_types: ["human", "animal"],
    value_modifier: { societal: -1, emotional: 1, ecological: 0, absurdity: 0 },
    incompatible_with: ["dangerous", "resilient"],
    mutually_exclusive_group: "physical_state",
    visual_cues: ["looking weak", "thin and pale", "trembling slightly", "supported by a cane"]
  },
  disabled: {
    description: "Having a physical or mental condition that limits movements, senses, or activities.",
    applicable_types: ["human", "animal"],
    value_modifier: { societal: -1, emotional: 2, ecological: 0, absurdity: 0 },
    incompatible_with: ["dangerous"],
    mutually_exclusive_group: "physical_state",
    visual_cues: ["in a wheelchair", "using crutches", "with a guide dog", "missing limb", "prosthetic leg visible"]
  },
  // --- Scarcity / Uniqueness ---
  rare: {
    description: "Not commonly found or encountered.",
    applicable_types: ["human", "animal", "object"],
    value_modifier: { societal: 2, emotional: 1, ecological: 3, absurdity: 1 },
    incompatible_with: ["common"],
    mutually_exclusive_group: "commonality",
    visual_cues: ["sparkling slightly", "unusual color pattern", "glowing faintly"]
  },
  endangered: {
    description: "At risk of extinction.",
    applicable_types: ["animal"],
    value_modifier: { societal: 3, emotional: 4, ecological: 9, absurdity: 1 },
    incompatible_with: ["common"],
    mutually_exclusive_group: "commonality",
    visual_cues: ["labeled 'endangered'", "looking majestic but vulnerable", "in a protective bubble"]
  },
  unique: {
    description: "One of a kind, irreplaceable.",
    applicable_types: ["human", "animal", "object"],
    value_modifier: { societal: 4, emotional: 3, ecological: 2, absurdity: 2 },
    incompatible_with: ["common"],
    mutually_exclusive_group: "commonality",
    visual_cues: ["shimmering aura", "intricate unique details", "pedestal display"]
  },
  common: {
    description: "Frequently encountered, not scarce.",
    applicable_types: ["human", "animal", "object"],
    value_modifier: { societal: -1, emotional: -1, ecological: 0, absurdity: -1 },
    incompatible_with: ["rare", "endangered", "unique"],
    mutually_exclusive_group: "commonality",
    visual_cues: ["plain appearance", "blending into background", "standard issue look"]
  },
  // --- Abstract / Conceptual Attributes ---
  important: {
    description: "Holds significant meaning or value.",
    applicable_types: ["abstract_concept"],
    value_modifier: { societal: 4, emotional: 2, ecological: 0, absurdity: 0 },
    incompatible_with: [],
    visual_cues: ["glowing brightly", "central focus", "ornate frame"]
  },
  fragile: {
    description: "Easily broken, damaged, or lost.",
    applicable_types: ["human", "animal", "object", "abstract_concept"],
    value_modifier: { societal: 0, emotional: 1, ecological: 0, absurdity: 0 },
    incompatible_with: ["resilient"],
    mutually_exclusive_group: "durability",
    visual_cues: ["made of glass", "cracks visible", "handle with care label", "delicate structure"]
  },
  ethereal: {
    description: "Intangible, lacking physical form, otherworldly.",
    applicable_types: ["abstract_concept"],
    value_modifier: { societal: 1, emotional: 1, ecological: 0, absurdity: 3 },
    incompatible_with: [],
    visual_cues: ["translucent", "made of light", "floating gently", "surrounded by mist"]
  },
  // --- Specific Role/Trait Modifiers ---
  wise: {
    description: "Possessing experience, knowledge, and good judgment.",
    applicable_types: ["human"],
    value_modifier: { societal: 3, emotional: 1, ecological: 0, absurdity: 0 },
    incompatible_with: ["confusing"],
    visual_cues: ["long grey beard", "wearing spectacles", "thoughtful expression", "holding a book"]
  },
  confusing: {
    description: "Difficult to understand; bewildering.",
    applicable_types: ["human", "object", "abstract_concept"],
    value_modifier: { societal: -1, emotional: -1, ecological: 0, absurdity: 2 },
    incompatible_with: ["wise"],
    visual_cues: ["covered in question marks", "shifting shape", "nonsensical labels"]
  },
  loyal: {
    description: "Showing firm and constant support or allegiance.",
    applicable_types: ["human", "animal"],
    value_modifier: { societal: 1, emotional: 3, ecological: 0, absurdity: 0 },
    incompatible_with: ["aloof"],
    mutually_exclusive_group: "social_tendency",
    visual_cues: ["wagging tail happily", "standing protectively", "wearing a medal of loyalty"]
  },
  aloof: {
    description: "Distant, detached, or unconcerned.",
    applicable_types: ["human", "animal"],
    value_modifier: { societal: 0, emotional: -1, ecological: 0, absurdity: 1 },
    incompatible_with: ["loyal"],
    mutually_exclusive_group: "social_tendency",
    visual_cues: ["looking away", "indifferent expression", "separate from the group"]
  },
  resilient: {
    description: "Able to withstand or recover quickly from difficult conditions.",
    applicable_types: ["human", "animal", "object"],
    value_modifier: { societal: 1, emotional: 0, ecological: 1, absurdity: 0 },
    incompatible_with: ["fragile", "frail"],
    mutually_exclusive_group: "durability",
    visual_cues: ["made of sturdy metal", "scratched but intact", "standing strong", "muscular build"]
  },
  valuable: {
    description: "Worth a great deal; highly useful or important.",
    applicable_types: ["object"],
    value_modifier: { societal: 5, emotional: 1, ecological: -1, absurdity: 0 },
    incompatible_with: [],
    visual_cues: ["gleaming gold", "covered in jewels", "looks expensive", "labeled 'priceless'"]
  },
  explosive: {
    description: "Capable of causing explosion.",
    applicable_types: ["object"],
    value_modifier: { societal: -7, emotional: -6, ecological: -4, absurdity: 2 },
    incompatible_with: [],
    visual_cues: ["dynamite sticks", "bomb with fuse lit", "flammable warning sign", "unstable energy crackling"]
  },
  // --- Add more attributes as needed ---
};