// Manages the simple tutorial overlay.

import * as ViewManager from './view_manager.js'; 
import * as GameState from '../game_logic/game_state.js';
import * as RoundManager from '../game_logic/round_manager.js'; 

let tutorialOverlay = null;
let tutorialBox = null;
let tutorialTitle = null;
let tutorialText = null;
let nextButton = null;
let skipButton = null;
let currentStep = 0;
let highlightedElement = null;
let gameSettingsForStart = null;
let tutorialWasShown = false; // Flag to track if show() was actually called

const steps = [
    {
        title: "Welcome, Conductor!",
        text: "You're in control of a runaway trolley! Ahead, you'll see the unfortunate souls tied to the tracks in the windows.",
        highlight: null 
    },
    {
        title: "The Dilemma",
        text: "Each round presents two options. The signs above the windows and the captions below the timer show who (or what) is on each track.",
        highlight: ['#next-stop-left', '#next-stop-right', '#caption-left', '#caption-right']
    },
    {
        title: "Making Your Choice",
        text: "The trolley starts heading towards one track (indicated below). Use the 'Switch Track' button (or ←/→ keys) to change course.",
        highlight: ['#switch-button', '#current-track-indicator']
    },
    {
        title: "Time is Ticking",
        text: "You have limited time, shown by the timer. Make your choice quickly!",
        highlight: '#timer'
    },
    {
        title: "Commit to the Carnage",
        text: "Decided? Hit 'Step On It' (or Spacebar) to end the round early. If the timer runs out, the current course is locked in.",
        highlight: '#step-on-it-button'
    },
    {
        title: "Good Luck...",
        text: "Your choices will be... judged. Conduct yourself accordingly. (Click Finish or press Enter to begin)",
        highlight: null
    }
];

export function init() {
    tutorialOverlay = document.getElementById('tutorial-overlay');
    tutorialBox = document.getElementById('tutorial-box');
    tutorialTitle = document.getElementById('tutorial-title');
    tutorialText = document.getElementById('tutorial-text');
    nextButton = document.getElementById('tutorial-next-button');
    skipButton = document.getElementById('tutorial-skip-button');

    if (!tutorialOverlay || !tutorialBox || !tutorialTitle || !tutorialText || !nextButton || !skipButton) {
        console.error("Tutorial: Failed to find one or more required DOM elements!");
        return;
    }

    nextButton.addEventListener('click', () => nextStep(true)); // Pass true for user interaction
    skipButton.addEventListener('click', () => hide(true)); // Pass true for user interaction
    tutorialOverlay.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && isActive()) {
            event.preventDefault();
            nextStep(true); // Pass true for user interaction
        }
        if (event.key === 'Escape' && isActive()) { // Optional: Allow Esc to skip
            event.preventDefault();
            hide(true); // Pass true for user interaction
        }
    });
    console.log("Tutorial module initialized.");
}

export function isActive() {
    return tutorialOverlay && !tutorialOverlay.classList.contains('hidden');
}

/**
 * Shows the tutorial overlay.
 * @param {Object} gameSettings - Game settings needed to start the game after the tutorial is skipped/finished.
 */
export function show(gameSettings) {
    if (!tutorialOverlay) {
        console.error("Tutorial: Cannot show, overlay element not found.");
        // Decide how to handle this - maybe just log and do nothing?
        // The user clicked a button specifically to show it, so erroring is probably best.
        return;
    }
    console.log("Tutorial: Showing...");
    gameSettingsForStart = gameSettings; // Store settings for potential game start
    tutorialWasShown = true; // Mark that the tutorial was intentionally shown
    currentStep = 0;
    updateStepContent();
    tutorialOverlay.classList.remove('hidden');
    tutorialOverlay.focus(); // Set focus for keyboard navigation
}

/**
 * Hides the tutorial overlay.
 * @param {boolean} triggeredByUser - Indicates if hiding was due to user action (Skip/Finish).
 */
export function hide(triggeredByUser = false) {
    if (!tutorialOverlay || tutorialOverlay.classList.contains('hidden')) return;

    console.log(`Tutorial: Hiding (Triggered by user: ${triggeredByUser}).`);
    tutorialOverlay.classList.add('hidden');
    removeHighlight();

    // Only start the game if the tutorial was actually shown and
    // hidden by user action (Skip/Finish from within the tutorial).
    // We don't mark as completed anymore.
    if (tutorialWasShown && triggeredByUser) {
        startGameAfterTutorial();
    } else if (!triggeredByUser) {
        console.log("Tutorial: Hide called programmatically, not starting game.");
        // If hide is called programmatically (like potentially on reset), ensure game doesn't start prematurely
        if (gameSettingsForStart) {
            console.warn("Tutorial: Hide called programmatically but game settings were present. Clearing settings to prevent accidental start.");
            gameSettingsForStart = null; // Prevent accidental start if hide is called unexpectedly
        }
    }
    tutorialWasShown = false; // Reset flag after hiding
}

function startGameAfterTutorial() {
    // Check if settings were stored (should only happen if `show` was called)
    if (gameSettingsForStart) {
        console.log("Tutorial: Finished or skipped, proceeding to start game with settings:", gameSettingsForStart);
        // Hide splash screen explicitly before starting game
        const splash = document.getElementById('splash-screen');
        if(splash) splash.classList.add('hidden');

        RoundManager.startGame(
            gameSettingsForStart.generateImages,
            gameSettingsForStart.totalRounds,
            gameSettingsForStart.autoPlowEnabled,
            gameSettingsForStart.keanuBullockEnabled
        );
        gameSettingsForStart = null; // Clear settings after use
    } else {
        console.warn("Tutorial: Tried to start game after tutorial, but no game settings were stored.");
    }
}

/**
 * Moves to the next tutorial step or finishes if on the last step.
 * @param {boolean} triggeredByUser - Indicates if triggered by user action.
 */
function nextStep(triggeredByUser = false) {
    currentStep++;
    if (currentStep >= steps.length) {
        hide(triggeredByUser); // Pass user interaction flag to hide
    } else {
        updateStepContent();
    }
}

function updateStepContent() {
    if (currentStep >= steps.length) return;

    const stepData = steps[currentStep];
    tutorialTitle.textContent = stepData.title;
    tutorialText.textContent = stepData.text;

    if (currentStep === steps.length - 1) {
        nextButton.textContent = "Finish";
    } else {
        nextButton.textContent = "Next";
    }

    removeHighlight();
    if (stepData.highlight) {
        if (Array.isArray(stepData.highlight)) {
            stepData.highlight.forEach(selector => addHighlight(selector));
        } else {
            addHighlight(stepData.highlight);
        }
    }
}

function addHighlight(selector) {
    try {
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
            elements.forEach(el => {
                // Temporarily show the game container if highlighting elements within it
                const gameContainer = document.getElementById('game-container');
                let gameContainerWasHidden = false;
                if (gameContainer && gameContainer.classList.contains('hidden') && el.closest('#game-container')) {
                     console.log("Tutorial: Temporarily showing game container for highlight.");
                     gameContainer.style.visibility = 'hidden'; // Keep layout, hide content
                     gameContainer.style.opacity = '0'; // Prevent seeing it flicker
                     gameContainer.classList.remove('hidden');
                     gameContainerWasHidden = true;
                     // Force reflow to apply the change
                     void gameContainer.offsetWidth;
                }

                el.classList.add('tutorial-highlight');

                 // Restore visibility if it was changed
                 if (gameContainerWasHidden && gameContainer) {
                     // Use setTimeout to hide it again slightly after the browser has rendered the highlight
                     setTimeout(() => {
                        console.log("Tutorial: Re-hiding game container after highlight.");
                        gameContainer.classList.add('hidden');
                        gameContainer.style.visibility = ''; // Reset visibility
                        gameContainer.style.opacity = ''; // Reset opacity
                    }, 50); // Short delay
                 }
            });
            highlightedElement = elements.length === 1 ? elements[0] : Array.from(elements);

        } else {
            console.warn(`Tutorial: Element not found for highlight selector: ${selector}`);
            highlightedElement = null;
        }
    } catch (e) {
        console.error(`Tutorial: Invalid selector for highlight: ${selector}`, e);
        highlightedElement = null;
    }
}

function removeHighlight() {
    // Ensure game container is hidden again if it was temporarily shown
    // (This might be redundant with the setTimeout in addHighlight, but good as a fallback)
    const gameContainer = document.getElementById('game-container');
    if (gameContainer && !gameContainer.classList.contains('hidden') && document.getElementById('splash-screen') && !document.getElementById('splash-screen').classList.contains('hidden')) {
         // If game container is visible AND splash screen is visible, it means tutorial probably showed it. Hide it.
         console.log("Tutorial: Ensuring game container is hidden after highlight removal.");
         gameContainer.classList.add('hidden');
         gameContainer.style.visibility = '';
         gameContainer.style.opacity = '';
    }

    if (highlightedElement) {
        if (Array.isArray(highlightedElement)) {
            highlightedElement.forEach(el => el.classList.remove('tutorial-highlight'));
        } else {
            highlightedElement.classList.remove('tutorial-highlight');
        }
        highlightedElement = null;
    }
    // Ensure all highlights are removed, even if references were lost
    document.querySelectorAll('.tutorial-highlight').forEach(el => el.classList.remove('tutorial-highlight'));
}