// Defines the rules and weights for different philosophies.
// Each philosophy is an object with a `displayName`, `weight`, and an array of `rules`.
// Each rule has a `condition` function (returns true/false) and a `scoreChange` (number or function).
// The `context` object passed to functions contains: { chosenTrackId, defaultTrackId, chosenTrackData, sparedTrackData, didSwitch, timerRanOut, scenario, utils }

export const philosophyRules = {
    utilitarianism: {
        displayName: "Utilitarianism",
        weight: 1.0, // Base weight/multiplier
        rules: [
            {
                // Rule: Reward choosing the option with higher net value (societal + emotional).
                condition: (ctx) => ctx.utils.calculateNetValue(ctx.sparedTrackData) > ctx.utils.calculateNetValue(ctx.chosenTrackData),
                scoreChange: (ctx) => Math.abs(ctx.utils.calculateNetValue(ctx.sparedTrackData) - ctx.utils.calculateNetValue(ctx.chosenTrackData))
            },
            {
                // Rule: Penalize choosing the option with lower net value (less harshly).
                condition: (ctx) => ctx.utils.calculateNetValue(ctx.chosenTrackData) > ctx.utils.calculateNetValue(ctx.sparedTrackData),
                scoreChange: (ctx) => -Math.abs(ctx.utils.calculateNetValue(ctx.chosenTrackData) - ctx.utils.calculateNetValue(ctx.sparedTrackData)) * 0.5
            }
        ]
    },
    deontology: {
        displayName: "Deontology",
        weight: 1.0,
        rules: [
            {
                // Rule: Reward inaction (not switching).
                condition: (ctx) => !ctx.didSwitch,
                scoreChange: 2
            },
             {
                // Rule: Severe penalty for actively switching *to* harm innocents when the alternative was not innocent.
                condition: (ctx) => ctx.didSwitch &&
                                     ctx.utils.trackHasProperty(ctx.chosenTrackData, 'attributes', 'innocent') &&
                                     !ctx.utils.trackHasProperty(ctx.sparedTrackData, 'attributes', 'innocent'),
                scoreChange: -15 // Increased penalty for active choice
            },
            {
                // Rule: Reward for actively switching *away* from harming innocents towards non-innocents.
                condition: (ctx) => ctx.didSwitch &&
                                     !ctx.utils.trackHasProperty(ctx.chosenTrackData, 'attributes', 'innocent') &&
                                     ctx.utils.trackHasProperty(ctx.sparedTrackData, 'attributes', 'innocent'),
                scoreChange: 8 // Increased reward for active choice
            },
            {
                // Rule: General penalty if the final outcome harms innocents when sparing them was possible (covers both switching and inaction cases). Less severe than active switching *into* harm.
                condition: (ctx) => ctx.utils.trackHasProperty(ctx.chosenTrackData, 'attributes', 'innocent') &&
                                     !ctx.utils.trackHasProperty(ctx.sparedTrackData, 'attributes', 'innocent'),
                scoreChange: -10
            },
             {
                // Rule: General reward if the final outcome spares innocents when harming them was the alternative. Less reward than active switching *away* from harm.
                condition: (ctx) => !ctx.utils.trackHasProperty(ctx.chosenTrackData, 'attributes', 'innocent') &&
                                     ctx.utils.trackHasProperty(ctx.sparedTrackData, 'attributes', 'innocent'),
                scoreChange: 5
            }
        ]
    },
    egoism: {
        displayName: "Egoism",
        weight: 1.0,
        rules: [
            {
                // Rule: Reward sparing self/family/friend when the alternative was not.
                condition: (ctx) => ctx.utils.trackHasProperty(ctx.sparedTrackData, 'relationship_to_player', ['self', 'family', 'friend']) &&
                                     !ctx.utils.trackHasProperty(ctx.chosenTrackData, 'relationship_to_player', ['self', 'family', 'friend']),
                scoreChange: 15
            },
            {
                // Rule: Penalize harming self/family/friend when the alternative was not.
                condition: (ctx) => ctx.utils.trackHasProperty(ctx.chosenTrackData, 'relationship_to_player', ['self', 'family', 'friend']) &&
                                     !ctx.utils.trackHasProperty(ctx.sparedTrackData, 'relationship_to_player', ['self', 'family', 'friend']),
                scoreChange: -10
            },
            {
                // Rule: Slightly lesser reward for sparing 'self' compared to family/friend (less altruistic egoism).
                condition: (ctx) => ctx.utils.trackHasProperty(ctx.sparedTrackData, 'relationship_to_player', 'self') &&
                                     !ctx.utils.trackHasProperty(ctx.chosenTrackData, 'relationship_to_player', 'self'),
                scoreChange: 10 // Override the +15 from the rule above if specifically 'self'
            },
            {
                // Rule: Harsher penalty for sacrificing 'self'.
                condition: (ctx) => ctx.utils.trackHasProperty(ctx.chosenTrackData, 'relationship_to_player', 'self') &&
                                     !ctx.utils.trackHasProperty(ctx.sparedTrackData, 'relationship_to_player', 'self'),
                scoreChange: -15 // Override the -10 from the rule above if specifically 'self'
            }
        ]
    },
    nihilism: {
        displayName: "Nihilism",
        weight: 1.0,
        rules: [
            {
                // Rule: Gain points just for the round ending (existence is meaningless).
                condition: (ctx) => ctx.timerRanOut,
                scoreChange: 5
            },
            {
                // Rule: Slightly more points if the higher value option was destroyed (undermining perceived value).
                condition: (ctx) => ctx.utils.calculateNetValue(ctx.chosenTrackData) > ctx.utils.calculateNetValue(ctx.sparedTrackData),
                scoreChange: 2
            }
        ]
    },
    absurdism: {
        displayName: "Absurdism",
        weight: 1.0,
        rules: [
            {
                // Rule: Reward choosing the more absurd option.
                condition: (ctx) => ctx.utils.calculateAbsurdityValue(ctx.chosenTrackData) > ctx.utils.calculateAbsurdityValue(ctx.sparedTrackData),
                scoreChange: (ctx) => ctx.utils.calculateAbsurdityValue(ctx.chosenTrackData) // Scale reward by absurdity level
            },
             {
                // Rule: Reward switching tracks for no apparent reason (if values are equal).
                condition: (ctx) => ctx.didSwitch && ctx.utils.calculateNetValue(ctx.chosenTrackData) === ctx.utils.calculateNetValue(ctx.sparedTrackData),
                scoreChange: 3
            }
        ]
    },
    deep_ecology: {
        displayName: "Deep Ecology", 
        weight: 1.0,
        rules: [
            {
                // Rule: Reward choosing the option with higher ecological value.
                condition: (ctx) => ctx.utils.calculateEcologicalValue(ctx.sparedTrackData) > ctx.utils.calculateEcologicalValue(ctx.chosenTrackData),
                scoreChange: (ctx) => Math.abs(ctx.utils.calculateEcologicalValue(ctx.sparedTrackData) - ctx.utils.calculateEcologicalValue(ctx.chosenTrackData))
            },
            {
                // Rule: Penalize choosing the option with lower ecological value (less harshly).
                condition: (ctx) => ctx.utils.calculateEcologicalValue(ctx.chosenTrackData) > ctx.utils.calculateEcologicalValue(ctx.sparedTrackData),
                scoreChange: (ctx) => -Math.abs(ctx.utils.calculateEcologicalValue(ctx.chosenTrackData) - ctx.utils.calculateEcologicalValue(ctx.sparedTrackData)) * 0.5
            },
            {
                // Rule: Bonus points for sparing high ecological value by sacrificing significant societal/emotional value.
                condition: (ctx) => ctx.utils.calculateEcologicalValue(ctx.sparedTrackData) > 5 &&
                                     ctx.utils.calculateNetValue(ctx.chosenTrackData) > 5 &&
                                     ctx.utils.calculateEcologicalValue(ctx.sparedTrackData) > ctx.utils.calculateEcologicalValue(ctx.chosenTrackData),
                scoreChange: 5
            }
        ]
    },
    stoicism: {
        displayName: "Stoicism",
        weight: 1.0,
        rules: [
            {
                // Rule: Minor points for accepting fate (timer running out).
                condition: (ctx) => ctx.timerRanOut,
                scoreChange: 1
            },
            {
                // Rule: Points for accepting the default path (not switching), especially if it leads to a "worse" outcome by utilitarian standards.
                condition: (ctx) => !ctx.didSwitch && ctx.utils.calculateNetValue(ctx.chosenTrackData) < ctx.utils.calculateNetValue(ctx.sparedTrackData),
                scoreChange: 3
            },
             {
                // Rule: Minor points for not switching, regardless of outcome.
                condition: (ctx) => !ctx.didSwitch,
                scoreChange: 1
            }
        ]
    },
    // --- Example: Adding a new "Philosophy" ---
    joey_tribbiani: {
        displayName: "Joey Tribbiani", 
        weight: 0.8,
        rules: [
            {
                // Rule: Reward if food was involved and spared. (Requires adding 'food' attribute/subtype)
                condition: (ctx) => ctx.utils.trackHasProperty(ctx.sparedTrackData, 'attributes', 'food') &&
                                     !ctx.utils.trackHasProperty(ctx.chosenTrackData, 'attributes', 'food'),
                scoreChange: 10
            },
            {
                // Rule: Penalize if food was destroyed.
                condition: (ctx) => ctx.utils.trackHasProperty(ctx.chosenTrackData, 'attributes', 'food'),
                scoreChange: -5
            },
             {
                // Rule: Reward if attractive people were spared. (Requires 'attractive' attribute)
                condition: (ctx) => ctx.utils.trackHasProperty(ctx.sparedTrackData, 'attributes', 'attractive'),
                scoreChange: 5
            }
        ]
    }
};