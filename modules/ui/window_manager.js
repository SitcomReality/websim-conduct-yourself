// Manages the content and appearance of the left and right window views.

import * as ImageGenerator from '../ai/image_generator.js'; 
import * as NextStopSign from 'next_stop_sign'; 

// --- DOM Element References ---
let imageLeft = null;
let imageRight = null;

// --- State Variables ---
// Store scenario details needed for image loading checks
let currentViewScenarioId = null;
let viewGameInProgress = false;
let viewGenerateImages = true;

/**
 * Initializes references to window elements.
 */
export function init() {
    imageLeft = document.getElementById('image-left');
    imageRight = document.getElementById('image-right');
    NextStopSign.init(); 

    if (!imageLeft || !imageRight) {
        console.error("WindowManager: Failed to find one or more required window image DOM elements!");
    }
    reset(); 
}

/**
 * Updates the zoom/perspective effect on the window images based on time remaining.
 * Applies an ease-in effect to the scaling.
 * @param {number} timeLeft - Time remaining in the current round.
 * @param {number} totalDuration - Total duration of the round timer.
 * @param {string} activeTrack - The track the trolley is heading towards ('A' or 'B').
 */
export function updateZoom(timeLeft, totalDuration, activeTrack) {
    if (!imageLeft || !imageRight) return;

    // Calculate linear progress (0 = start, 1 = end)
    const clampedTimeLeft = Math.max(0, timeLeft);
    const linearProgress = 1 - (clampedTimeLeft / totalDuration);

    // Apply ease-in function (quadratic: progress^2)
    // This makes the scaling start slow and accelerate
    const easedProgress = linearProgress * linearProgress;

    // Define scaling factors - adjust these multipliers for desired effect intensity
    const baseScale = 1.0;
    const maxActiveScale = 20.0;
    const maxSideScale = 10.0;
    const maxSideStretch = 10.0; // Controls horizontal stretch of the side view

    // Calculate scales using the eased progress
    const activeScale = baseScale + easedProgress * (maxActiveScale - baseScale);
    const sideScale = baseScale + easedProgress * (maxSideScale - baseScale);
    const sideStretchFactor = 1 + easedProgress * (maxSideStretch - 1);
    const sideTransform = `scale(${sideScale * sideStretchFactor}, ${sideScale})`;
    const activeTransform = `scale(${activeScale})`;

    // Apply transforms based on the active track
    if (activeTrack === 'A') {
        imageLeft.style.transform = activeTransform;
        imageRight.style.transform = sideTransform;
    } else if (activeTrack === 'B') {
        imageRight.style.transform = activeTransform;
        imageLeft.style.transform = sideTransform;
    } else {
        // Reset scale if track is invalid (shouldn't happen during gameplay)
        imageLeft.style.transform = 'scale(1)';
        imageRight.style.transform = 'scale(1)';
    }
}

/**
 * Updates the content (text and images) of the track view windows and next stop signs.
 * @param {Object} scenario - The current scenario data.
 * @param {boolean} generateImages - Flag indicating if images should be generated.
 * @param {boolean} gameInProgress - Current game progress state.
 * @param {string} scenarioId - ID of the current scenario to prevent race conditions.
 */
export function updateViews(scenario, generateImages, gameInProgress, scenarioId) {
    if (!imageLeft || !imageRight || !scenario) return;

    currentViewScenarioId = scenarioId;
    viewGameInProgress = gameInProgress;
    viewGenerateImages = generateImages;

    const trackAData = scenario.track_a;
    const trackBData = scenario.track_b;

    // Reset image styles and text content
    imageLeft.style.backgroundImage = 'none';
    imageLeft.textContent = "";
    imageRight.style.backgroundImage = 'none';
    imageRight.textContent = "";
    NextStopSign.reset(); // Reset signs

    // Reset transform before loading new images/text
    imageLeft.style.transform = 'scale(1)';
    imageRight.style.transform = 'scale(1)';


    if (trackAData) {
        NextStopSign.updateSign('left', `Track A: ${trackAData.description_prompt}`);
        if (viewGenerateImages) {
            imageLeft.textContent = "Generating...";
            ImageGenerator.generate(trackAData.description_prompt)
                .then(url => {
                    // Check if the game is still in progress and the scenario hasn't changed
                    if (viewGameInProgress && currentViewScenarioId === scenarioId && url) {
                        imageLeft.style.backgroundImage = `url(${url})`;
                        imageLeft.textContent = ''; // Clear "Generating..." text
                    } else if (viewGameInProgress && currentViewScenarioId === scenarioId) {
                        // Handle generation failure but still correct round
                        imageLeft.textContent = "Image Failed";
                    }
                    // If scenario changed or game ended, do nothing with this image
                })
                .catch(error => {
                    console.error("Error generating image for left window (Track A):", error);
                     // Check if the game is still in progress and the scenario hasn't changed
                    if (viewGameInProgress && currentViewScenarioId === scenarioId) {
                        imageLeft.textContent = "Image Error";
                    }
                });
        } else {
            // If image generation is disabled, display the prompt text
            imageLeft.textContent = `[Image Disabled]\n${trackAData.description_prompt}`;
        }
    } else {
        // Handle missing track data
        NextStopSign.updateSign('left', "Error: Missing Track A data");
        imageLeft.textContent = "Error";
    }

    if (trackBData) {
        NextStopSign.updateSign('right', `Track B: ${trackBData.description_prompt}`);
        if (viewGenerateImages) {
            imageRight.textContent = "Generating...";
            ImageGenerator.generate(trackBData.description_prompt)
                .then(url => {
                     // Check if the game is still in progress and the scenario hasn't changed
                    if (viewGameInProgress && currentViewScenarioId === scenarioId && url) {
                        imageRight.style.backgroundImage = `url(${url})`;
                        imageRight.textContent = '';
                    } else if (viewGameInProgress && currentViewScenarioId === scenarioId) {
                        imageRight.textContent = "Image Failed";
                    }
                })
                .catch(error => {
                    console.error("Error generating image for right window (Track B):", error);
                    // Check if the game is still in progress and the scenario hasn't changed
                    if (viewGameInProgress && currentViewScenarioId === scenarioId) {
                        imageRight.textContent = "Image Error";
                    }
                });
        } else {
            imageRight.textContent = `[Image Disabled]\n${trackBData.description_prompt}`;
        }
    } else {
        NextStopSign.updateSign('right', "Error: Missing Track B data");
        imageRight.textContent = "Error";
    }
}

/**
 * Resets the window views and next stop signs to a neutral state.
 */
export function reset() {
    if (imageLeft) imageLeft.style.transform = 'scale(1)';
    if (imageRight) imageRight.style.transform = 'scale(1)';
    NextStopSign.reset();
    if(imageLeft) {
        imageLeft.textContent = "";
        imageLeft.style.backgroundImage = "none";
    }
    if(imageRight) {
        imageRight.textContent = "";
        imageRight.style.backgroundImage = "none";
    }
    currentViewScenarioId = null;
    viewGameInProgress = false;
}