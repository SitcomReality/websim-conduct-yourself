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
// Updated position for inactive left window
const BASE_TRANSFORM_LEFT_INACTIVE = `matrix3d(1, 0, 0, 0.004, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1) rotate3d(0, 0, 1, 2deg) scale(1.5)`;
// Position the *right edge* further away from the container's right edge (pushing the element left, away from center)
const POSITION_LEFT_INACTIVE = { top: '-30px', right: '60px' }; // Positive value pushes it left
const TRANSFORM_ORIGIN_LEFT_INACTIVE = 'right center'; // Scale away from center

const BASE_TRANSFORM_RIGHT_INACTIVE = `matrix3d(1, 0, 0, -0.004, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1) rotate3d(0, 0, 1, -2deg) scale(1.5)`;
// Position the *left edge* further away from the container's left edge (pushing the element right, away from center)
const POSITION_RIGHT_INACTIVE = { top: '-30px', left: '60px' }; // Positive value pushes it right
const TRANSFORM_ORIGIN_RIGHT_INACTIVE = 'left center'; // Scale away from center

// --- Image Preloading ---
let preloadedImages = {};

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
 * Resets position, transform, and transform-origin styles for window images.
 */
function resetWindowStyles(element) {
    if (element) {
        element.style.transform = 'scale(1)';
        element.style.top = '';
        element.style.left = '';
        element.style.right = ''; // Also reset right position
        // Reset transform-origin to default (center center)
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

    // Apply strong ease-in function (power function: progress^N)
    // Using N=12 to make it reach ~50% progress at 2 seconds left
    const easedProgress = Math.pow(linearProgress, 12);
    // console.log(`Time: ${timeLeft}s, Linear: ${linearProgress.toFixed(3)}, Eased: ${easedProgress.toFixed(3)}`); // Debugging

    // --- Define Scaling Parameters ---
    // Active window scales from 1.0 up to new max
    const baseActiveScale = 1.0;
    const maxActiveScale = 20.0 * 1.5; // Increased by 50%

    // Inactive window scales from its base transform scale (1.5) up relative to its max
    const baseInactiveScale = 1.5; // Matches the scale in BASE_TRANSFORM_*
    const maxInactiveScale = 3.5 * 1.5; // Increased by 50%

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

    // --- Apply transforms, positions, and transform-origins based on the active track ---
    if (activeTrack === 'A') {
        // Left is active
        imageLeft.style.transform = activeTransform;
        imageLeft.style.transformOrigin = 'center center'; // Active uses center origin
        // No specific position change needed for active left

        // Right is inactive
        imageRight.style.transform = inactiveTransformRight;
        imageRight.style.transformOrigin = TRANSFORM_ORIGIN_RIGHT_INACTIVE; // Scale from left edge
        imageRight.style.top = POSITION_RIGHT_INACTIVE.top;
        imageRight.style.left = POSITION_RIGHT_INACTIVE.left; // Use left position (now positive)
        imageRight.style.right = ''; // Clear potentially conflicting right
    } else if (activeTrack === 'B') {
        // Right is active
        imageRight.style.transform = activeTransform;
        imageRight.style.transformOrigin = 'center center'; // Active uses center origin
        // No specific position change needed for active right

        // Left is inactive
        imageLeft.style.transform = inactiveTransformLeft;
        imageLeft.style.transformOrigin = TRANSFORM_ORIGIN_LEFT_INACTIVE; // Scale from right edge
        imageLeft.style.top = POSITION_LEFT_INACTIVE.top;
        imageLeft.style.right = POSITION_LEFT_INACTIVE.right; // Use right position (now positive)
        imageLeft.style.left = ''; // Clear potentially conflicting left
    } else {
        // Reset scale and origin if track is invalid (e.g., during reset)
        // resetWindowStyles handles this via the initial call
    }
}

/**
 * Preloads an image for the next round.
 * Pass the original scenario prompt; the image generator will enhance it.
 * @param {string} originalPrompt - The original image prompt from the scenario.
 * @param {Function} callback - Function to call when image is loaded.
 */
export function preloadImage(originalPrompt, callback) {
    if (!originalPrompt) {
        if (callback) callback(null);
        return;
    }

    // Check if we already have this image cached (using the original prompt as the key)
    if (preloadedImages[originalPrompt]) {
        console.log(`WindowManager: Using preloaded image for "${originalPrompt}"`);
        if (callback) callback(preloadedImages[originalPrompt]);
        return;
    }

    console.log(`WindowManager: Preloading image for "${originalPrompt}" (will be enhanced by generator)`);
    // Pass the original prompt to the generator. It will handle the enhancement internally.
    ImageGenerator.generate(originalPrompt)
        .then(url => {
            if (url) {
                preloadedImages[originalPrompt] = url; // Cache using original prompt key
                console.log(`WindowManager: Successfully preloaded image for "${originalPrompt}"`);
                if (callback) callback(url);
            } else {
                console.warn(`WindowManager: Failed to preload image for "${originalPrompt}"`);
                if (callback) callback(null);
            }
        })
        .catch(error => {
            console.error(`WindowManager: Error preloading image for "${originalPrompt}":`, error);
            if (callback) callback(null);
        });
}

/**
 * Updates the content (text and images) of the track view windows and next stop signs.
 * Passes the original description_prompt to the image generator.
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
            const originalPromptA = trackAData.description_prompt;

            // Check for preloaded image first (using original prompt)
            if (preloadedImages[originalPromptA]) {
                console.log(`WindowManager: Using preloaded image for Track A: ${originalPromptA}`);
                imageLeft.style.backgroundImage = `url(${preloadedImages[originalPromptA]})`;
                imageLeft.textContent = '';
                // Remove from cache after use
                delete preloadedImages[originalPromptA];
            } else {
                // Generate new image if not preloaded (pass original prompt)
                ImageGenerator.generate(originalPromptA)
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
            }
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
             const originalPromptB = trackBData.description_prompt;

            // Check for preloaded image first (using original prompt)
            if (preloadedImages[originalPromptB]) {
                console.log(`WindowManager: Using preloaded image for Track B: ${originalPromptB}`);
                imageRight.style.backgroundImage = `url(${preloadedImages[originalPromptB]})`;
                imageRight.textContent = '';
                // Remove from cache after use
                delete preloadedImages[originalPromptB];
            } else {
                // Generate new image if not preloaded (pass original prompt)
                ImageGenerator.generate(originalPromptB)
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
            }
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
    // Clear preloaded images cache
    preloadedImages = {};
}