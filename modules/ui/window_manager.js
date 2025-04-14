// Manages the content and appearance of the left and right window views.

import * as ImageGenerator from '../ai/image_generator.js'; 
import * as NextStopSign from 'next_stop_sign'; 

// --- DOM Element References ---
let imageLeft = null;
let imageRight = null;

// --- State Variables ---
let currentViewScenarioId = null;
let viewGameInProgress = false;
let viewGenerateImages = true;

// --- Constants for Perspective Styles ---
const BASE_TRANSFORM_LEFT_INACTIVE = `matrix3d(1, 0, 0, 0.004, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1) rotate3d(0, 0, 1, 2deg) scale(1.5)`;
const POSITION_LEFT_INACTIVE = { top: '-50px', left: '20px' };

const BASE_TRANSFORM_RIGHT_INACTIVE = `matrix3d(1, 0, 0, -0.004, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1) rotate3d(0, 0, 1, -2deg) scale(1.5)`;
const POSITION_RIGHT_INACTIVE = { top: '-30px', left: '-40px' };


/**
 * Initializes references to window elements.
 */
export function init() {
    imageLeft = document.getElementById('image-left');
    imageRight = document.getElementById('image-right');
    // NextStopSign initialization happens within its own module if imported/used elsewhere,
    // but we might call its methods directly here if needed.

    if (!imageLeft || !imageRight) {
        console.error("WindowManager: Failed to find one or more required window image DOM elements!");
    }
    reset();
}

/**
 * Resets position and transform styles for window images.
 */
function resetWindowStyles(element) {
    if (element) {
        element.style.transform = 'scale(1)';
        element.style.top = '';
        element.style.left = '';
        // Ensure transform-origin is centered for consistent scaling
        element.style.transformOrigin = 'center center';
    }
}

/**
 * Updates the zoom/perspective effect on the window images based on time remaining.
 * Applies an ease-in effect to the scaling and perspective transforms to the non-active window.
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
    const easedProgress = linearProgress * linearProgress;

    // --- Define Scaling Parameters ---
    // Active window scales from 1.0 up to new max
    const baseActiveScale = 1.0;
    const maxActiveScale = 20.0 * 1.5; // Increased by 50%

    // Inactive window scales from its base transform scale (1.5) up relative to its max
    const baseInactiveScale = 1.5; // Matches the scale in BASE_TRANSFORM_*
    const maxInactiveScale = 10.0 * 1.5; // Increased by 50%

    // --- Calculate Dynamic Scales ---
    const activeScaleValue = baseActiveScale + easedProgress * (maxActiveScale - baseActiveScale);

    // Calculate a multiplier for the inactive scale. Starts at 1 (no extra scaling)
    // and goes up towards (maxInactiveScale / baseInactiveScale).
    // This ensures the easing applies relative to the base 1.5 scale.
    const inactiveScaleMultiplier = 1 + easedProgress * ((maxInactiveScale / baseInactiveScale) - 1);

    // --- Construct Final Transform Strings ---
    const activeTransform = `scale(${activeScaleValue})`;
    // Append the dynamic scaling multiplier *after* the base perspective transform
    const inactiveTransformLeft = `${BASE_TRANSFORM_LEFT_INACTIVE} scale(${inactiveScaleMultiplier})`;
    const inactiveTransformRight = `${BASE_TRANSFORM_RIGHT_INACTIVE} scale(${inactiveScaleMultiplier})`;

    // --- Reset styles before applying new ones ---
    resetWindowStyles(imageLeft);
    resetWindowStyles(imageRight);

    // --- Apply transforms and positions based on the active track ---
    if (activeTrack === 'A') {
        imageLeft.style.transform = activeTransform;

        imageRight.style.transform = inactiveTransformRight;
        imageRight.style.top = POSITION_RIGHT_INACTIVE.top;
        imageRight.style.left = POSITION_RIGHT_INACTIVE.left;
    } else if (activeTrack === 'B') {
        imageRight.style.transform = activeTransform;

        imageLeft.style.transform = inactiveTransformLeft;
        imageLeft.style.top = POSITION_LEFT_INACTIVE.top;
        imageLeft.style.left = POSITION_LEFT_INACTIVE.left;
    } else {
        // Reset scale if track is invalid (e.g., during reset)
        // resetWindowStyles handles this via the initial call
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

    // Reset image styles, content, and transforms before loading new ones
    resetWindowStyles(imageLeft);
    resetWindowStyles(imageRight);
    imageLeft.style.backgroundImage = 'none';
    imageLeft.textContent = "";
    imageRight.style.backgroundImage = 'none';
    imageRight.textContent = "";
    NextStopSign.reset(); // Reset signs

    if (trackAData) {
        NextStopSign.updateSign('left', `Track A: ${trackAData.description_prompt}`);
        if (viewGenerateImages) {
            imageLeft.textContent = "Generating...";
            ImageGenerator.generate(trackAData.description_prompt)
                .then(url => {
                    if (viewGameInProgress && currentViewScenarioId === scenarioId && url) {
                        imageLeft.style.backgroundImage = `url(${url})`;
                        imageLeft.textContent = '';
                    } else if (viewGameInProgress && currentViewScenarioId === scenarioId) {
                        imageLeft.textContent = "Image Failed";
                    }
                })
                .catch(error => {
                    console.error("Error generating image for left window (Track A):", error);
                    if (viewGameInProgress && currentViewScenarioId === scenarioId) {
                        imageLeft.textContent = "Image Error";
                    }
                });
        } else {
            imageLeft.textContent = `[Image Disabled]\n${trackAData.description_prompt}`;
        }
    } else {
        NextStopSign.updateSign('left', "Error: Missing Track A data");
        imageLeft.textContent = "Error";
    }

    if (trackBData) {
        NextStopSign.updateSign('right', `Track B: ${trackBData.description_prompt}`);
        if (viewGenerateImages) {
            imageRight.textContent = "Generating...";
            ImageGenerator.generate(trackBData.description_prompt)
                .then(url => {
                    if (viewGameInProgress && currentViewScenarioId === scenarioId && url) {
                        imageRight.style.backgroundImage = `url(${url})`;
                        imageRight.textContent = '';
                    } else if (viewGameInProgress && currentViewScenarioId === scenarioId) {
                        imageRight.textContent = "Image Failed";
                    }
                })
                .catch(error => {
                    console.error("Error generating image for right window (Track B):", error);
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
    resetWindowStyles(imageLeft);
    resetWindowStyles(imageRight);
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