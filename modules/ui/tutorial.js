// Manages the simple tutorial overlay.

import * as ViewManager from './view_manager.js'; 
import * as GameState from '../game_logic/game_state.js';
import * as RoundManager from '../game_logic/round_manager.js'; 

const TUTORIAL_STORAGE_KEY = 'conductYourselfTutorialCompleted';

let tutorialOverlay = null;
let tutorialBox = null;
let tutorialTitle = null;
let tutorialText = null;
let nextButton = null;
let skipButton = null;
let currentStep = 0;
let highlightedElement = null;
let gameSettingsForStart = null;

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

    nextButton.addEventListener('click', nextStep);
    skipButton.addEventListener('click', hide);
    tutorialOverlay.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && isActive()) {
            event.preventDefault();
            nextStep();
        }
    });
    console.log("Tutorial module initialized.");
}

export function isCompleted() {
    return localStorage.getItem(TUTORIAL_STORAGE_KEY) === 'true';
}

export function markAsCompleted() {
    localStorage.setItem(TUTORIAL_STORAGE_KEY, 'true');
}

export function isActive() {
    return tutorialOverlay && !tutorialOverlay.classList.contains('hidden');
}

export function show(gameSettings) {
    if (!tutorialOverlay) {
        console.error("Tutorial: Cannot show, overlay element not found.");
        startGameAfterTutorial();
        return;
    }
    console.log("Tutorial: Showing...");
    gameSettingsForStart = gameSettings; 
    currentStep = 0;
    updateStepContent();
    tutorialOverlay.classList.remove('hidden');
    tutorialOverlay.focus(); 
}

export function hide() {
    if (!tutorialOverlay) return;
    console.log("Tutorial: Hiding.");
    tutorialOverlay.classList.add('hidden');
    markAsCompleted(); 
    removeHighlight(); 

    startGameAfterTutorial();
}

function startGameAfterTutorial() {
    if (gameSettingsForStart) {
        console.log("Tutorial: Finished or skipped, proceeding to start game with settings:", gameSettingsForStart);
        RoundManager.startGame(
            gameSettingsForStart.generateImages,
            gameSettingsForStart.totalRounds,
            gameSettingsForStart.autoPlowEnabled,
            gameSettingsForStart.keanuBullockEnabled
        );
        gameSettingsForStart = null; 
    } else {
        console.warn("Tutorial: Tried to start game after tutorial, but no game settings were stored.");
    }
}

function nextStep() {
    currentStep++;
    if (currentStep >= steps.length) {
        hide(); 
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
                if (el.closest('#game-container') && el.closest('#game-container').classList.contains('hidden')) {
                } else {
                     el.classList.add('tutorial-highlight');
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
    if (highlightedElement) {
        if (Array.isArray(highlightedElement)) {
            highlightedElement.forEach(el => el.classList.remove('tutorial-highlight'));
        } else {
            highlightedElement.classList.remove('tutorial-highlight');
        }
        highlightedElement = null;
    }
    document.querySelectorAll('.tutorial-highlight').forEach(el => el.classList.remove('tutorial-highlight'));
}