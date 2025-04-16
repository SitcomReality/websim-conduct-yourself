// Import necessary modules for initialization and top-level control
import * as RoundManager from 'round_manager'; // Updated import from game_manager
import * as ViewManager from 'view_manager';
import * as Dashboard from 'dashboard'; // Keep dashboard import for pause/resume logic
import * as QuizOverView from 'quiz_over_view'; // Added import
import * as ActionHandler from 'action_handler'; // Added import for track switching
import * as GameState from 'game_state'; // Added import to check game state

// --- Global Variables ---
const splashScreen = document.getElementById('splash-screen');
const gameContainer = document.getElementById('game-container');
// const quizOverScreen = document.getElementById('quiz-over-screen'); // Managed by QuizOverView
const startGameButton = document.getElementById('start-game-button');
const toggleImagesCheckbox = document.getElementById('toggle-images-checkbox');
const toggleAutoPlowCheckbox = document.getElementById('toggle-auto-plow-checkbox');
const toggleKeanuCheckbox = document.getElementById('toggle-keanu-bullock-checkbox');
const quizLengthInput = document.getElementById('quiz-length'); // Get the new input
const nextRoundButton = document.getElementById('next-round-button');
const returnToMenuButton = document.getElementById('return-to-menu-button');
const helpButton = document.getElementById('help-button'); // New
const helpModal = document.getElementById('help-modal'); // New
const closeHelpModalButton = document.getElementById('close-help-modal-button'); // New

let isInitialLoading = false; // Flag for initial load state

// --- Functions ---

/**
 * Sets the initial loading state to false.
 * Called by ViewManager when the first round is ready to be displayed.
 */
export function setLoadingComplete() {
    console.log("Main: Setting initial loading complete.");
    isInitialLoading = false;
}

function hideAllScreens() {
    if(splashScreen) splashScreen.classList.add('hidden');
    if(gameContainer) gameContainer.classList.add('hidden');
    // Call the hide function of the QuizOverView module
    QuizOverView.hide();
}

function showSplashScreen() {
    hideAllScreens(); // This now correctly hides the quiz over screen via QuizOverView.hide()
    if(splashScreen) splashScreen.classList.remove('hidden');
    if(startGameButton) {
        startGameButton.textContent = "Begin"; // Reset button text
        startGameButton.disabled = false;
    }
    // isInitialLoading = false; // DO NOT reset loading flag here, reset only when loading actually finishes

    // Reset checkboxes on return to menu
    if (toggleImagesCheckbox) toggleImagesCheckbox.checked = true;
    if (toggleAutoPlowCheckbox) toggleAutoPlowCheckbox.checked = false;
    if (toggleKeanuCheckbox) toggleKeanuCheckbox.checked = false;
    if (quizLengthInput) quizLengthInput.value = 10; // Reset quiz length to default
}

function startGame() {
    if (isInitialLoading) return; // Prevent multiple clicks while loading

    console.log("Conduct Yourself - Initializing Game...");
    // Don't hide splash screen yet
    // Don't show game container yet

    // Hide help button during initial load? Or keep visible? Keep visible for now.
    // if (helpButton) helpButton.classList.add('hidden');

    // Update button state for loading
    if (startGameButton) {
        startGameButton.textContent = "Loading...";
        startGameButton.disabled = true;
    }
    isInitialLoading = true; // Set loading flag HERE

    // Read settings
    const generateImages = toggleImagesCheckbox.checked;
    const autoPlowEnabled = toggleAutoPlowCheckbox.checked;
    const keanuBullockEnabled = toggleKeanuCheckbox.checked;
    const totalRounds = parseInt(quizLengthInput.value) || 10; // Default to 10 if invalid

    console.log(`Image Generation Enabled: ${generateImages}`);
    console.log(`Auto-Plow Enabled: ${autoPlowEnabled}`);
    console.log(`Keanu Bullock Mode Enabled: ${keanuBullockEnabled}`);
    console.log(`Selected Quiz Length: ${totalRounds}`);

    // Initialize and start the game logic via RoundManager.
    // RoundManager will handle when to hide splash and show game container
    // after the first round is prepared.
    RoundManager.startGame(generateImages, totalRounds, autoPlowEnabled, keanuBullockEnabled);
}

// --- Help Modal ---
function showHelpModal() {
    if (!helpModal) return;
    console.log("Showing Help Modal");
    helpModal.classList.remove('hidden');
    helpModal.classList.add('visible'); // Use 'visible' class for potential animation/transition
}

function hideHelpModal() {
    if (!helpModal) return;
    console.log("Hiding Help Modal");
    helpModal.classList.add('hidden');
    helpModal.classList.remove('visible');
}

// --- Keyboard Controls ---
function handleKeyDown(event) {
    // Ignore inputs if focused on an input element (like quiz length) or during initial load
    if (event.target.tagName === 'INPUT' || isInitialLoading) {
        console.log(`Keydown ignored: Target=${event.target.tagName}, isInitialLoading=${isInitialLoading}`);
        return;
    }

    // Log the key pressed - RE-ENABLED
    console.log(`Key pressed: ${event.key}`);

    const isGameActive = GameState.isGameInProgress();
    const isNextRoundButtonAvailable = nextRoundButton && !nextRoundButton.classList.contains('hidden');
    const isNextRoundButtonEnabled = nextRoundButton && !nextRoundButton.disabled;
    const isNextRoundButtonActive = isNextRoundButtonAvailable && isNextRoundButtonEnabled;
    const isSplashScreenVisible = splashScreen && !splashScreen.classList.contains('hidden');
    const quizOverScreenElement = document.getElementById('quiz-over-screen'); // Get element reference
    const isQuizOverVisible = quizOverScreenElement && !quizOverScreenElement.classList.contains('hidden');

    // Log state for debugging - RE-ENABLED
    console.log(`handleKeyDown State: isGameActive=${isGameActive}, isNextRoundButtonActive=${isNextRoundButtonActive} (Available=${isNextRoundButtonAvailable}, Enabled=${isNextRoundButtonEnabled}), isSplash=${isSplashScreenVisible}, isQuizOver=${isQuizOverVisible}`);

    // GAME ACTIVE KEYS (A/D/Space)
    if (isGameActive) {
        // ADDED log inside the active check
        console.log(`Key Press: ${event.key} - Game Active Check Passed`);
        switch (event.key) {
            case 'ArrowLeft':
            case 'a':
            case 'A':
                // ADDED ACTION log
                console.log("Key Press Action: Left (A) - Switch Track A");
                ActionHandler.handleSwitchTrackAction('A');
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                 // ADDED ACTION log
                console.log("Key Press Action: Right (D) - Switch Track B");
                ActionHandler.handleSwitchTrackAction('B');
                break;
            case ' ': // Spacebar
                // ADDED ACTION log
                console.log("Key Press Action: Space (Step On It)");
                event.preventDefault(); // Prevent default spacebar scroll
                Dashboard.triggerStepOnIt();
                break;
        }
    } else {
        // Log if game-active keys are pressed when game is not active
        if (['ArrowLeft', 'a', 'A', 'ArrowRight', 'd', 'D', ' '].includes(event.key)) {
            // Kept this log
            console.log(`Key Press: ${event.key} ignored (Reason: Game not active)`);
        }
    } // End of isGameActive block

    // NEXT ROUND BUTTON KEYS (W/Up/Enter)
    // This check happens *outside* the isGameActive block.
    if (isNextRoundButtonActive && (event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W' || event.key === 'Enter')) {
        // ADDED ACTION log
        console.log("Key Press Action: Up/W/Enter (Next/Start Round)");
        event.preventDefault(); // Prevent default Enter/Space behavior if needed
        // Trigger the button click handler which now calls ViewManager.proceedToNextRound()
        nextRoundButton.click();
    } else {
         // Log if next-round keys are pressed when button is not active
        if (['ArrowUp', 'w', 'W', 'Enter'].includes(event.key) && !isNextRoundButtonActive) {
             // Kept this log, slightly more detailed
             console.log(`Key Press: ${event.key} ignored (Reason: Next Round Button not active - Available=${isNextRoundButtonAvailable}, Enabled=${isNextRoundButtonEnabled})`);
        }
    }

    // SPLASH SCREEN KEY (Enter)
    if (isSplashScreenVisible && event.key === 'Enter') {
        // ADDED ACTION log
        console.log("Key Press Action: Enter (Start Game)");
        event.preventDefault();
        if (startGameButton && !startGameButton.disabled) {
            startGameButton.click();
        } else {
            // Kept this log
             console.log("Start game button blocked (disabled or missing).");
        }
    } else {
        // Log if Enter pressed when splash not visible (and not handled by other cases)
        if (!isGameActive && !isNextRoundButtonActive && !isQuizOverVisible && event.key === 'Enter') {
            // Check if the key press was ignored because of the initial loading flag
            // The check at the top of the function already handles this, so just log general ignore
            console.log(`Key Press: Enter ignored (Reason: Splash not visible and not handled by other cases)`);
        }
    }

    // QUIZ OVER KEY (Enter)
    if (isQuizOverVisible && event.key === 'Enter') {
         // ADDED ACTION log
        console.log("Key Press Action: Enter (Return to Menu)");
        event.preventDefault();
        if (returnToMenuButton) {
            returnToMenuButton.click();
        } else {
            // Kept this log
             console.log("Return to menu button missing.");
        }
    } else {
         // Log if Enter pressed when quiz over not visible (and not handled by other cases)
        if (!isGameActive && !isNextRoundButtonActive && !isSplashScreenVisible && event.key === 'Enter') {
             console.log(`Key Press: Enter ignored (Reason: Quiz Over not visible and not handled by other cases)`);
        }
    }
}

// --- Event Listeners ---

document.addEventListener('DOMContentLoaded', () => {
    // Initialize modules that need DOM references early
    ViewManager.initViewManager(); // Initializes sub-modules including QuizOverView

    if (startGameButton) {
        startGameButton.addEventListener('click', startGame);
    } else {
        console.error("Start game button not found!");
    }

    // Add listener for the next round button (which also serves as "Start Round" for round 1)
    if (nextRoundButton) {
        nextRoundButton.addEventListener('click', () => {
            // Call ViewManager to handle the button click logic (determines if wipe needed)
            ViewManager.proceedToNextRound();
        });
    } else {
        console.error("Next Round button not found!");
    }

    // Add listener for the return to menu button (remains the same, showSplashScreen handles hiding)
    if (returnToMenuButton) {
        returnToMenuButton.addEventListener('click', showSplashScreen);
    } else {
        console.error("Return to Menu button not found!");
    }

    // Add listener for the help button
    if (helpButton) {
        helpButton.addEventListener('click', showHelpModal);
    } else {
        console.error("Help button not found!");
    }

    // Add listener for the close help modal button
    if (closeHelpModalButton) {
        closeHelpModalButton.addEventListener('click', hideHelpModal);
    } else {
        console.error("Close Help Modal button not found!");
    }

    // Optional: Close help modal on clicking outside the content
    if (helpModal) {
        helpModal.addEventListener('click', (event) => {
            // Check if the click is directly on the modal backdrop (not the content)
            if (event.target === helpModal) {
                hideHelpModal();
            }
        });
    }

    // Add global keyboard listener
    document.addEventListener('keydown', handleKeyDown);

    // Initial setup: show splash screen, hide others
    showSplashScreen();
});