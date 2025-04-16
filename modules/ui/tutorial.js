// Manages the display and interaction of the tutorial overlay.

let tutorialOverlay = null;
let contentArea = null;
let steps = [];
let currentStepIndex = 0;
let prevButton = null;
let nextButton = null;
let skipButton = null;
let finishButton = null;
let currentTrackSpan = null; // Span to show current track in step 2

let onCompleteCallback = null; // Function to call when tutorial is finished/skipped

export function init() {
    tutorialOverlay = document.getElementById('tutorial-overlay');
    contentArea = tutorialOverlay?.querySelector('.tutorial-content');
    prevButton = tutorialOverlay?.querySelector('#tutorial-prev');
    nextButton = tutorialOverlay?.querySelector('#tutorial-next');
    skipButton = tutorialOverlay?.querySelector('#tutorial-skip');
    finishButton = tutorialOverlay?.querySelector('#tutorial-finish');
    currentTrackSpan = tutorialOverlay?.querySelector('#tutorial-current-track');

    if (!tutorialOverlay || !contentArea || !prevButton || !nextButton || !skipButton || !finishButton || !currentTrackSpan) {
        console.error("Tutorial: One or more required elements not found!");
        return;
    }

    steps = [
        tutorialOverlay.querySelector('#tutorial-step-1'),
        tutorialOverlay.querySelector('#tutorial-step-2'),
        tutorialOverlay.querySelector('#tutorial-step-3'),
        tutorialOverlay.querySelector('#tutorial-step-4'),
    ];

    if (steps.some(step => !step)) {
        console.error("Tutorial: Failed to find all tutorial step elements!");
        steps = []; // Clear steps if any are missing
        return;
    }

    prevButton.addEventListener('click', showPreviousStep);
    nextButton.addEventListener('click', showNextStep);
    skipButton.addEventListener('click', finishTutorial);
    finishButton.addEventListener('click', finishTutorial);

    console.log("Tutorial module initialized.");
}

function showStep(index) {
    if (index < 0 || index >= steps.length) return;

    // Hide all steps
    steps.forEach(step => step.classList.add('hidden'));

    // Show the current step
    steps[index].classList.remove('hidden');
    currentStepIndex = index;

    // Update button visibility
    prevButton.classList.toggle('hidden', index === 0);
    nextButton.classList.toggle('hidden', index === steps.length - 1);
    finishButton.classList.toggle('hidden', index !== steps.length - 1);
    skipButton.classList.toggle('hidden', index === steps.length - 1); // Hide skip on last step

    // Update dynamic content (example for step 2)
    if (index === 1 && currentTrackSpan) {
        // Assume starting on Track A for tutorial explanation
        currentTrackSpan.textContent = 'A';
    }
}

function showNextStep() {
    showStep(currentStepIndex + 1);
}

function showPreviousStep() {
    showStep(currentStepIndex - 1);
}

function finishTutorial() {
    console.log("Tutorial finished or skipped.");
    hide();
    if (typeof onCompleteCallback === 'function') {
        onCompleteCallback();
    }
    onCompleteCallback = null; // Clear callback
}

/**
 * Shows the tutorial overlay and sets the completion callback.
 * @param {Function} onComplete - The function to call when the tutorial is finished or skipped.
 */
export function show(onComplete) {
    if (!tutorialOverlay || steps.length === 0) {
        console.warn("Tutorial cannot be shown, elements missing or not initialized.");
        if (typeof onComplete === 'function') onComplete(); // Immediately call callback if tutorial can't show
        return;
    }
    console.log("Showing tutorial.");
    onCompleteCallback = onComplete;
    showStep(0); // Start at the first step
    tutorialOverlay.classList.remove('hidden');
}

/**
 * Hides the tutorial overlay.
 */
export function hide() {
    if (tutorialOverlay) {
        tutorialOverlay.classList.add('hidden');
    }
    // Don't clear the callback here, only in finishTutorial
}