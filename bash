#!/bin/bash

# Create the directory structure
mkdir -p conduct-yourself/modules/ui
mkdir -p conduct-yourself/modules/game_logic/victim_generation # New directory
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
touch conduct-yourself/modules/ai/image_generator.js
touch conduct-yourself/modules/ai/scenario_adapter.js
touch conduct-yourself/assets/trolley.png
touch conduct-yourself/design.md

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
echo "# Conduct Yourself Design Doc" > conduct-yourself/design.md

