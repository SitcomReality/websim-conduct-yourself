#!/bin/bash

# Create the directory structure
mkdir -p conduct-yourself/modules/ui
mkdir -p conduct-yourself/modules/game_logic/victim_generation
mkdir -p conduct-yourself/modules/game_logic/scoring # New directory
mkdir -p conduct-yourself/modules/ai
mkdir -p conduct-yourself/assets
mkdir -p conduct-yourself/styles/components

# Create the files
touch conduct-yourself/index.html
touch conduct-yourself/main.js
touch conduct-yourself/config.js
touch conduct-yourself/modules/ui/dashboard.js
touch conduct-yourself/modules/ui/effects.js
touch conduct-yourself/modules/ui/view_manager.js
touch conduct-yourself/modules/ui/trolley_view.js
touch conduct-yourself/modules/ui/window_manager.js
touch conduct-yourself/modules/game_logic/game_manager.js
touch conduct-yourself/modules/game_logic/scenario_generator.js
touch conduct-yourself/modules/game_logic/victim_generator.js
touch conduct-yourself/modules/game_logic/philosophy_engine.js
touch conduct-yourself/modules/game_logic/player_state.js
touch conduct-yourself/modules/game_logic/scoring/scoring_utils.js # New file
touch conduct-yourself/modules/ai/image_generator.js
touch conduct-yourself/modules/ai/scenario_adapter.js
touch conduct-yourself/assets/trolley.png
touch conduct-yourself/design.md # Should be cydesign.md based on previous context

# Create new CSS files
touch conduct-yourself/styles/base.css
touch conduct-yourself/styles/layout.css
touch conduct-yourself/styles/components/splash.css
touch conduct-yourself/styles/components/dashboard.css
touch conduct-yourself/styles/components/windows.css
touch conduct-yourself/styles/components/effects.css
touch conduct-yourself/styles/components/scores.css
touch conduct-yourself/styles/animations.css
touch conduct-yourself/styles/utilities.css

# Create new victim generation modules
touch conduct-yourself/modules/game_logic/victim_generation/data_pools.js
touch conduct-yourself/modules/game_logic/victim_generation/profile_generator.js
touch conduct-yourself/modules/game_logic/victim_generation/description_generator.js
touch conduct-yourself/modules/game_logic/victim_generation/value_adjuster.js
touch conduct-yourself/modules/game_logic/victim_generation/quantity_determiner.js
touch conduct-yourself/modules/game_logic/victim_generation/utils.js


# Ensure cydesign.md exists (might be missed if only touching)
# Correcting filename to cydesign.md
if [ ! -f conduct-yourself/cydesign.md ]; then
    echo "# Conduct Yourself Design Doc" > conduct-yourself/cydesign.md
fi
# Remove potential duplicate design.md if it exists
if [ -f conduct-yourself/design.md ]; then
    rm conduct-yourself/design.md
fi


conduct-yourself/
|-- index.html             # Main HTML file
|-- main.js                # Entry point, splash screen logic, initializes managers
|-- config.js              # Game constants (timer duration, weights, API keys?)
|-- modules/
|   |-- ui/
|   |   |-- dashboard.js   # Handles dashboard elements (button, timer, dynamic scores)
|   |   |-- effects.js     # Handles splat, wipers animations
|   |   |-- view_manager.js # Handles updating visuals (trolley, windows, zoom, descriptions)
|   |   |-- trolley_view.js # Manages trolley interior/windshield visuals
|   |   |-- window_manager.js # Manages window content (images, descriptions, zoom)
|   |-- game_logic/
|   |   |-- game_manager.js # Core game loop, state management, module coordination
|   |   |-- scenario_generator.js # Logic for creating dilemmas
|   |   |-- victim_generator.js   # Orchestrates victim group creation
|   |   |-- victim_generation/    # Modules for victim profile details
|   |   |   |-- data_pools.js
|   |   |   |-- profile_generator.js
|   |   |   |-- description_generator.js
|   |   |   |-- value_adjuster.js
|   |   |   |-- quantity_determiner.js
|   |   |   |-- utils.js
|   |   |-- philosophy_engine.js  # Applies scoring rules based on outcome
|   |   |-- scoring/              # Utilities for score calculation
|   |   |   |-- scoring_utils.js
|   |   |-- player_state.js       # Manages current track, dynamic scores, history
|   |-- ai/
|   |   |-- image_generator.js # Interface with websim.imageGen
|   |   |-- scenario_adapter.js # (Optional) Use LLM to refine scenarios/prompts?
|-- assets/                  # Store SVGs, etc. (if any)
|   |-- trolley.png        # Trolley interior image
|-- styles/                  # CSS Stylesheets
|   |-- base.css
|   |-- layout.css
|   |-- animations.css
|   |-- utilities.css
|   |-- components/
|   |   |-- splash.css
|   |   |-- dashboard.css
|   |   |-- windows.css
|   |   |-- effects.css
|   |   |-- scores.css
|-- cydesign.md              # This file (Corrected Name)

