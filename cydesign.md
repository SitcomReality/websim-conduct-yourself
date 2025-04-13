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
- Dynamic philosophical scoring algorithms that evaluate multiple ethical frameworks, allowing easy addition of new philosophies.

## Technical Implementation Notes

**Victim Datamodel:**
```json
{
  "victim_profile": {
    "id": "unique_victim_id",
    "quantity": 1,
    "type": ["human", "animal", "object", "abstract_concept"],
    "sub_type": ["dog", "cat", "philosopher", "artist", "banker", "sentient toaster", "the concept of hope"],
    "age_group": ["infant", "child", "teenager", "adult", "elderly", "ageless"],
    "health_status": ["healthy", "sick", "disabled", "terminally_ill", "undead"],
    "social_role": ["family_member", "friend", "stranger", "public_figure", "criminal", "savior", "essential_worker"],
    "notoriety": ["unknown", "locally_known", "famous", "infamous"],
    "relationship_to_player": ["self", "family", "friend", "enemy", "stranger"],
    "attributes": ["innocent", "guilty", "lovable", "annoying", "endangered", "common", "unique", "replaceable"],
    "value_tags": {
      "societal": -10 to 10,
      "emotional": -10 to 10,
      "ecological": -10 to 10,
      "absurdity": 0 to 10
    },
    "description_prompt": "A brief phrase used to generate the image, e.g., 'a single tear rolling down a child's cheek', 'a pile of angry sentient toasters', 'five renowned philosophers arguing'"
  }
}
```


## Directory Structure:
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