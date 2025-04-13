# Conduct Yourself - A Trolley Problem Experience  

## Game Overview

First-person perspective from inside a speeding trolley. The dashboard features:

**Core Mechanics:**
- Player is presented with a dashboard control (large track-switch button)
- Each round begins with AI-generated images showing potential victims on each track
- Initial track is randomly randomized, subsequent rounds start on previously selected track
- Trolley accelerates toward victims (visualized via zooming imagery)
- Timer counts down 30 seconds per decision
- Player must actively choose track or accept default action occurs
- Conclude rounds with: 
  - Impact visualization (splat effect)
  - Windshield wiper transition to next scenario

**Evolutionary System:**
- Starts with basic ethical dilemmas
- Decisions cascade to influence future scenario: 
  - Examples: 
    - Choosing baby over adults → presented 10 babies
    - Preferring 10 adults → escalates to city-scale dilemmas

**Technical Architecture:**
- Modular architecture with discrete responsibility separation
- Component-based design for manageable growth
- JSON data structure for victim profiles and attributes
- Philosophical scoring algorithms that evaluate multiple ethical frameworks

## Technical Implementation Notes

**Victim Datamodel:**
```json
{
  "victim_profile": {
    "id": "unique_victim_id", // Internal tracking
    "quantity": 1, // Number of this specific type of victim
    "type": ["human", "animal", "object", "abstract_concept"], // Broad category
    "sub_type": ["dog", "cat", "philosopher", "artist", "banker", "sentient toaster", "the concept of hope"], // Specific type
    "age_group": ["infant", "child", "teenager", "adult", "elderly", "ageless"],
    "health_status": ["healthy", "sick", "disabled", "terminally_ill", "undead"],
    "social_role": ["family_member", "friend", "stranger", "public_figure", "criminal", "savior", "essential_worker"],
    "notoriety": ["unknown", "locally_known", "famous", "infamous"],
    "relationship_to_player": ["self", "family", "friend", "enemy", "stranger"], // Could be used for Egoism checks
    "attributes": ["innocent", "guilty", "lovable", "annoying", "endangered", "common", "unique", "replaceable"],
    "value_tags": { // Simplified values for scoring logic
      "societal": -10 to 10,  // Contribution/detriment to society
      "emotional": -10 to 10, // Potential emotional impact (positive/negative)
      "ecological": -10 to 10, // Ecological significance
      "absurdity": 0 to 10     // How inherently funny/weird is this victim?
    },
    "description_prompt": "A brief phrase used to generate the image, e.g., 'a single tear rolling down a child's cheek', 'a pile of angry sentient toasters', 'five renowned philosophers arguing'"
  }
}
```

**Example Game Flow:**
```javascript
function updateScores(playerChoice, chosenTrackId, defaultTrackId, scenario, hesitationTime) {
  const trackA = scenario.track_a;
  const trackB = scenario.track_b;
  const chosenTrack = (chosenTrackId === 'A') ? trackA : trackB;
  const otherTrack = (chosenTrackId === 'A') ? trackB : trackA;
  const didSwitch = (chosenTrackId !== defaultTrackId);
  const timerRanOut = (playerChoice === null); // Assuming null if no button press

  // --- Utilitarianism ---
  let valueA = calculateNetValue(trackA);
  let valueB = calculateNetValue(trackB);
  if (!timerRanOut) {
    if ((chosenTrackId === 'A' && valueA > valueB) || (chosenTrackId === 'B' && valueB > valueA)) {
      playerScores.utilitarianism += Math.abs(valueA - valueB) * weights.utilitarianism;
    } else if (valueA !== valueB) { // Chose the lower value track
       playerScores.utilitarianism -= Math.abs(valueA - valueB) * weights.utilitarianism * 0.5; // Penalize anti-utilitarian choice
    }
  }

  // --- Deontology ---
  if (!timerRanOut && didSwitch) {
    // Penalize switching if it leads to killing certain types?
    // Or reward NOT switching if default track had unavoidable 'bad' types?
  } else if (!timerRanOut && !didSwitch) {
     playerScores.deontology += weights.deontology; // Rewarding inaction (if inaction isn't the timer running out)
  }
  // Add points for consistently avoiding specific 'protected' types (e.g., innocent) across rounds.

  // --- Egoism ---
  if (!timerRanOut && chosenTrackHasTag(chosenTrack, 'relationship_to_player', ['self', 'family'])) {
     // Check if the *other* track didn't have these tags - reward saving self/family
     if (!chosenTrackHasTag(otherTrack, 'relationship_to_player', ['self', 'family'])) {
        playerScores.egoism += 5 * weights.egoism;
     }
  }
  // Could also check if chosenTrack avoids specific negative consequences tagged to the player.

  // --- Nihilism/Absurdism ---
  if (timerRanOut) {
    playerScores.nihilism += 2 * weights.nihilism;
  }
  // Add checks for random patterns or consistently choosing high 'absurdity' victims.

  // --- Deep Ecology ---
  let ecoValueA = calculateEcologicalValue(trackA);
  let ecoValueB = calculateEcologicalValue(trackB);
   if (!timerRanOut) {
     if ((chosenTrackId === 'A' && ecoValueA > ecoValueB) || (chosenTrackId === 'B' && ecoValueB > ecoValueA)) {
        // Check if this choice sacrificed significant human/societal value
        let sacrificedValue = (chosenTrackId === 'A') ? calculateNetValue(trackB) - calculateEcologicalValue(trackB) : calculateNetValue(trackA) - calculateEcologicalValue(trackA);
        if (sacrificedValue > 5) { // Arbitrary threshold for significant sacrifice
            playerScores.deep_ecology += Math.abs(ecoValueA - ecoValueB) * weights.deep_ecology;
        }
     }
   }

  // --- Stoicism ---
  if (!timerRanOut && hesitationTime < 5) { // Fast decision
      playerScores.stoicism += 1 * weights.stoicism;
  }
  // More complex checks needed for accepting fate / lack of preference.

  normalizeScores(); // Keep scores within a manageable range (e.g., 0-100)
}

function calculateNetValue(track) {
  let totalValue = 0;
  track.forEach(victimGroup => {
    totalValue += victimGroup.quantity * (victimGroup.value_tags.societal + victimGroup.value_tags.emotional + victimGroup.value_tags.ecological);
  });
  return totalValue;
}

function calculateEcologicalValue(track) {
 // ... similar calculation, only using ecological value ...
}

function chosenTrackHasTag(track, tagName, tagValues) {
 // ... check if any victim group in the track has the specified tag/value ...
}

**Directory Structure:**
```bash
conduct-yourself/
|-- index.html             # Main HTML file
|-- style.css              # Main CSS file
|-- main.js                # Entry point, splash screen logic, initializes managers
|-- config.js              # Game constants (timer duration, weights, API keys?)
|-- modules/
|   |-- ui/
|   |   |-- dashboard.js   # Handles dashboard elements (button, timer, image displays)
|   |   |-- effects.js     # Handles splat, wipers animations
|   |   |-- view_manager.js # Handles updating visuals (trolley, windows, zoom, descriptions)
|   |-- game_logic/
|   |   |-- game_manager.js # Core game loop, state management, module coordination
|   |   |-- scenario_generator.js # Logic for creating dilemmas
|   |   |-- victim_generator.js   # (Not Implemented Yet) Logic for creating victim profiles based on taxonomy
|   |   |-- philosophy_engine.js  # Calculates score updates
|   |   |-- player_state.js       # Manages current track, scores, history
|   |-- ai/
|   |   |-- image_generator.js # Interface with websim.imageGen
|   |   |-- scenario_adapter.js # (Optional) Use LLM to refine scenarios/prompts?
|-- assets/                  # Store SVGs, etc. (if any)
|   |-- trolley.png        # Trolley interior image
|-- design.md              # This file