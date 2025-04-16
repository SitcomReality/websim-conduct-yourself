// Manages the simple tutorial overlay.

import * as ViewManager from './view_manager.js'; // Needed to trigger game start on auto-plow
import * as GameState from '../game_logic/game_state.js'; // Needed to check auto-plow

const TUTORIAL_STORAGE_KEY = 'conductYourselfTutorialCompleted';

let tutorialOverlay = null;
let tutorialBox = null;
let tutorialTitle = null;
let tutorialText = null;
let nextButton = null;
let skipButton = null;
let currentStep = 0;
let highlightedElement = null;
let isAutoStartingGame = false; // Flag if tutorial completion should auto-start the game

// Define tutorial steps
const steps = [
    {
        title: "Welcome, Conductor!",
        text: "You're in control of a runaway trolley! Ahead, you'll see the unfortunate souls tied to the tracks in the windows.",
        highlight: null // No highlight for intro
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

/**
 * Initializes the tutorial module, getting references and setting up listeners.
 */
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

    nextButton.addEventListener('click', nextStep);
    skipButton.addEventListener('click', hide);
    // Add listener for Enter key within the tutorial overlay
    tutorialOverlay.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && isActive()) {
            event.preventDefault();
            nextStep();
        }
    });
    console.log("Tutorial module initialized.");
}

/**
 * Checks if the tutorial has been completed previously.
 * @returns {boolean} True if the tutorial completion flag exists in localStorage.
 */
export function isCompleted() {
    return localStorage.getItem(TUTORIAL_STORAGE_KEY) === 'true';
}

/**
 * Checks if the tutorial overlay is currently visible.
 * @returns {boolean} True if the tutorial overlay is active.
 */
export function isActive() {
    return tutorialOverlay && !tutorialOverlay.classList.contains('hidden');
}

/**
 * Shows the tutorial overlay and starts from the first step.
 * @param {boolean} [autoStart=false] - If true, completing the tutorial will trigger the game start (used for auto-plow).
 */
export function show(autoStart = false) {
    if (!tutorialOverlay || isCompleted()) {
        // If already completed or overlay doesn't exist, trigger auto-start immediately if needed
        if (autoStart && !isCompleted()) {
            console.log("Tutorial: Skipped (already completed), proceeding with auto-start.");
            ViewManager.startNextRoundVisuals(); // Ensure game starts
        } else if (!tutorialOverlay) {
            console.error("Tutorial: Cannot show, overlay element not found.");
        }
        return;
    }
    console.log(`Tutorial: Showing (AutoStart: ${autoStart})`);
    isAutoStartingGame = autoStart;
    currentStep = 0;
    updateStepContent();
    tutorialOverlay.classList.remove('hidden');
    tutorialOverlay.focus(); // Set focus for keyboard events
}

/**
 * Hides the tutorial overlay and marks it as completed.
 * If auto-starting, triggers the game start.
 */
export function hide() {
    if (!tutorialOverlay) return;
    console.log("Tutorial: Hiding.");
    tutorialOverlay.classList.add('hidden');
    localStorage.setItem(TUTORIAL_STORAGE_KEY, 'true');
    removeHighlight(); // Ensure highlight is removed when skipped/finished

    // If this tutorial completion should trigger the game start (auto-plow mode)
    if (isAutoStartingGame) {
        console.log("Tutorial: Completed, triggering auto-start.");
        ViewManager.startNextRoundVisuals();
    }
    isAutoStartingGame = false; // Reset flag
}

/**
 * Advances the tutorial to the next step or hides it if finished.
 */
function nextStep() {
    currentStep++;
    if (currentStep >= steps.length) {
        hide();
    } else {
        updateStepContent();
    }
}

/**
 * Updates the tutorial box content and highlights the relevant element for the current step.
 */
function updateStepContent() {
    if (currentStep >= steps.length) return;

    const stepData = steps[currentStep];
    tutorialTitle.textContent = stepData.title;
    tutorialText.textContent = stepData.text;

    // Update button text on the last step
    if (currentStep === steps.length - 1) {
        nextButton.textContent = "Finish";
    } else {
        nextButton.textContent = "Next";
    }

    // Handle highlighting
    removeHighlight(); // Remove previous highlight
    if (stepData.highlight) {
        if (Array.isArray(stepData.highlight)) {
            stepData.highlight.forEach(selector => addHighlight(selector));
        } else {
            addHighlight(stepData.highlight);
        }
    }
}

/**
 * Adds the highlight class to the specified element(s).
 * @param {string} selector - CSS selector for the element(s) to highlight.
 */
function addHighlight(selector) {
    try {
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
            elements.forEach(el => {
                el.classList.add('tutorial-highlight');
                // Store reference to the first highlighted element (or array if multiple)
                highlightedElement = elements.length === 1 ? elements[0] : Array.from(elements);
            });
        } else {
            console.warn(`Tutorial: Element not found for highlight selector: ${selector}`);
            highlightedElement = null;
        }
    } catch (e) {
        console.error(`Tutorial: Invalid selector for highlight: ${selector}`, e);
        highlightedElement = null;
    }
}

/**
 * Removes the highlight class from the previously highlighted element(s).
 */
function removeHighlight() {
    if (highlightedElement) {
        if (Array.isArray(highlightedElement)) {
            highlightedElement.forEach(el => el.classList.remove('tutorial-highlight'));
        } else {
            highlightedElement.classList.remove('tutorial-highlight');
        }
        highlightedElement = null;
    }
    // Also remove from any element just in case state gets weird
    document.querySelectorAll('.tutorial-highlight').forEach(el => el.classList.remove('tutorial-highlight'));
}