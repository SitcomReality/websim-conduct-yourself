<file-path>bash</file-path>
<file-contents>
#!/bin/bash

# Create the directory structure
mkdir -p conduct-yourself/modules/ui/console
mkdir -p conduct-yourself/modules/game_logic/victim_generation
mkdir -p conduct-yourself/modules/game_logic/scoring
mkdir -p conduct-yourself/modules/ai/prompt_engineering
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
touch conduct-yourself/modules/ui/next_stop_sign.js
touch conduct-yourself/modules/ui/console/timer_display.js
touch conduct-yourself/modules/game_logic/round_manager.js
touch conduct-yourself/modules/game_logic/game_state.js
touch conduct-yourself/modules/game_logic/action_handler.js
touch conduct-yourself/modules/game_logic/scenario_generator.js
touch conduct-yourself/modules/game_logic/victim_generator.js
touch conduct-yourself/modules/game_logic/philosophy_engine.js
touch conduct-yourself/modules/game_logic/player_state.js
touch conduct-yourself/modules/game_logic/scoring/scoring_utils.js
touch conduct-yourself/modules/game_logic/scoring/philosophy_rules.js
touch conduct-yourself/modules/ai/image_generator.js
touch conduct-yourself/modules/ai/prompt_engineering/pov_enhancer.js
touch conduct-yourself/modules/ai/prompt_engineering/subject_enhancer.js
touch conduct-yourself/assets/trolley.png # Assuming this asset exists
touch conduct-yourself/assets/trolleyparts_spritesheet.png # Assuming this asset exists
touch conduct-yourself/cydesign.md

# Create CSS files
touch conduct-yourself/styles/base.css
touch conduct-yourself/styles/layout.css
touch conduct-yourself/styles/components/splash.css
touch conduct-yourself/styles/components/dashboard.css
touch conduct-yourself/styles/components/windows.css
touch conduct-yourself/styles/components/effects.css
touch conduct-yourself/styles/components/scores.css
touch conduct-yourself/styles/components/next_stop_sign.css
touch conduct-yourself/styles/components/console.css
touch conduct-yourself/styles/components/quiz_over.css
touch conduct-yourself/styles/animations.css
touch conduct-yourself/styles/utilities.css

# Create victim generation modules
touch conduct-yourself/modules/game_logic/victim_generation/data_pools.js
touch conduct-yourself/modules/game_logic/victim_generation/profile_generator.js
touch conduct-yourself/modules/game_logic/victim_generation/description_generator.js
touch conduct-yourself/modules/game_logic/victim_generation/natural_language_generator.js # New
touch conduct-yourself/modules/game_logic/victim_generation/image_prompt_generator.js     # New
touch conduct-yourself/modules/game_logic/victim_generation/value_adjuster.js
touch conduct-yourself/modules/game_logic/victim_generation/quantity_determiner.js
touch conduct-yourself/modules/game_logic/victim_generation/utils.js
touch conduct-yourself/modules/game_logic/victim_generation/attribute_definitions.js

# Ensure cydesign.md exists
if [ ! -f conduct-yourself/cydesign.md ]; then
    echo "# Conduct Yourself Design Doc" > conduct-yourself/cydesign.md
fi

# Remove unused file if it exists
rm -f conduct-yourself/modules/ai/scenario_adapter.js
# Remove old game_manager.js if it exists from previous runs
rm -f conduct-yourself/modules/game_logic/game_manager.js

# Output updated directory structure for clarity
echo "Updated Directory Structure:"
echo \
conduct-yourself/
echo \|-- index.html
echo \|-- main.js
echo \|-- config.js
echo \|-- modules/
echo \|   \|-- ui/
echo \|   \|   \|-- dashboard.js
echo \|   \|   \|-- effects.js
echo \|   \|   \|-- view_manager.js
echo \|   \|   \|-- trolley_view.js
echo \|   \|   \|-- window_manager.js
echo \|   \|   \|-- next_stop_sign.js
echo \|   \|   \|-- console/
echo \|   \|   \|   \|-- timer_display.js
echo \|   \|-- game_logic/
echo \|   \|   \|-- round_manager.js
echo \|   \|   \|-- game_state.js
echo \|   \|   \|-- action_handler.js
echo \|   \|   \|-- scenario_generator.js
echo \|   \|   \|-- victim_generator.js
echo \|   \|   \|-- victim_generation/
echo \|   \|   \|   \|-- data_pools.js
echo \|   \|   \|   \|-- profile_generator.js
echo \|   \|   \|   \|-- description_generator.js
echo \|   \|   \|   \|-- natural_language_generator.js # New
echo \|   \|   \|   \|-- image_prompt_generator.js     # New
echo \|   \|   \|   \|-- value_adjuster.js
echo \|   \|   \|   \|-- quantity_determiner.js
echo \|   \|   \|   \|-- utils.js
echo \|   \|   \|   \|-- attribute_definitions.js
echo \|   \|   \|-- philosophy_engine.js
echo \|   \|   \|-- scoring/
echo \|   \|   \|   \|-- scoring_utils.js
echo \|   \|   \|   \|-- philosophy_rules.js
echo \|   \|   \|-- player_state.js
echo \|   \|-- ai/
echo \|   \|   \|-- image_generator.js
echo \|   \|   \|-- prompt_engineering/
echo \|   \|   \|   \|-- pov_enhancer.js
echo \|   \|   \|   \|-- subject_enhancer.js
echo \|-- assets/
echo \|   \|-- trolley.png
echo \|   \|-- trolleyparts_spritesheet.png
echo \|-- styles/
echo \|   \|-- base.css
echo \|   \|-- layout.css
echo \|   \|-- animations.css
echo \|   \|-- utilities.css
echo \|   \|-- components/
echo \|   \|   \|-- splash.css
echo \|   \|   \|-- dashboard.css
echo \|   \|   \|-- windows.css
echo \|   \|   \|-- effects.css
echo \|   \|   \|-- scores.css
echo \|   \|   \|-- next_stop_sign.css
echo \|   \|   \|-- console.css
echo \|   \|   \|-- quiz_over.css # Added Quiz Over CSS
echo \|-- cydesign.md
</file-contents>

