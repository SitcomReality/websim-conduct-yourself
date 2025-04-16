// Manages the display and content of the Quiz Over screen, including the personality assessment.

import * as PersonalityAssessment from '../ai/personality_assessment.js';

let quizOverScreen = null;
let finalScoresContainer = null;
let assessmentContainer = null;
let assessmentLoadingText = null;
let assessmentContent = null;
let returnToMenuButton = null;

/**
 * Initializes references to the Quiz Over screen elements.
 */
export function init() {
    quizOverScreen = document.getElementById('quiz-over-screen');
    finalScoresContainer = document.getElementById('final-scores-container');
    assessmentContainer = document.getElementById('personality-assessment-container');
    assessmentLoadingText = document.getElementById('assessment-loading-text');
    assessmentContent = document.getElementById('assessment-text-content');
    returnToMenuButton = document.getElementById('return-to-menu-button'); // Already exists, just get reference

    if (!quizOverScreen || !finalScoresContainer || !assessmentContainer || !assessmentLoadingText || !assessmentContent || !returnToMenuButton) {
        console.error("QuizOverView: One or more required elements not found!");
    } else {
        console.log("QuizOverView initialized.");
        hide(); // Ensure hidden initially
    }
}

/**
 * Populates the final scores display.
 * @param {Object} scores - The final scores object.
 */
function populateScores(scores) {
    if (!finalScoresContainer) return;
    finalScoresContainer.innerHTML = ''; // Clear previous scores

    // Add the optional heading back if desired
    const heading = document.createElement('h3');
    heading.textContent = "Score Breakdown";
    finalScoresContainer.appendChild(heading);


    for (const philosophy in scores) {
        // Format the philosophy name (replace underscores, capitalize)
        const displayName = philosophy.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        const scoreValue = scores[philosophy];
        const elementId = `final-score-${philosophy.toLowerCase().replace(/ /g, '-')}`; // Use hyphen for CSS compatibility

        const scoreItemDiv = document.createElement('div');
        scoreItemDiv.classList.add('score-item');
        scoreItemDiv.textContent = `${displayName}: `;

        const scoreElement = document.createElement('span');
        scoreElement.id = elementId;
        scoreElement.textContent = scoreValue.toFixed(0);

        scoreItemDiv.appendChild(scoreElement);
        finalScoresContainer.appendChild(scoreItemDiv);
    }
}

/**
 * Fetches and displays the personality assessment text.
 * @param {Object} scores - The final scores object.
 */
async function displayAssessment(scores) {
    if (!assessmentLoadingText || !assessmentContent || !assessmentContainer) return;

    assessmentLoadingText.classList.remove('hidden');
    assessmentContent.innerHTML = ''; // Clear previous assessment
    assessmentContent.classList.add('hidden');
    assessmentContainer.classList.remove('hidden'); // Show container

    try {
        const assessmentText = await PersonalityAssessment.generateAssessment(scores);
        if (assessmentText) {
            assessmentContent.textContent = assessmentText; // Use textContent to avoid potential HTML injection
        } else {
            assessmentContent.textContent = "Diagnosis inconclusive. Perhaps your conduct defies categorization... or the AI is just tired.";
        }
    } catch (error) {
        console.error("Error generating personality assessment:", error);
        assessmentContent.textContent = "An error occurred during diagnosis. The philosophical implications are... uncertain.";
    } finally {
        assessmentLoadingText.classList.add('hidden');
        assessmentContent.classList.remove('hidden');
    }
}

/**
 * Shows the Quiz Over screen, populates scores, and triggers assessment generation.
 * @param {Object} finalScores - The final scores object from PlayerState.
 */
export function show(finalScores) {
    if (!quizOverScreen) {
        console.error("Cannot show Quiz Over screen, element not found.");
        return;
    }
    console.log("QuizOverView: Showing screen.");
    populateScores(finalScores);
    quizOverScreen.classList.remove('hidden');
    displayAssessment(finalScores); // Start assessment generation
}

/**
 * Hides the Quiz Over screen and resets assessment area.
 */
export function hide() {
    if (!quizOverScreen) return;
    console.log("QuizOverView: Hiding screen.");
    quizOverScreen.classList.add('hidden');
    // Reset assessment area when hiding
    if (assessmentLoadingText) assessmentLoadingText.classList.remove('hidden');
    if (assessmentContent) assessmentContent.innerHTML = '';
    if (assessmentContainer) assessmentContainer.classList.add('hidden');
}

// Note: The 'Return to Menu' button's event listener is still handled in main.js,
// but main.js will now call QuizOverView.hide() before showing the splash screen.