// Manages the content and appearance of the left and right window views.

import * as ImageGenerator from '../ai/image_generator.js';
import * as NextStopSign from 'next_stop_sign';

// --- DOM Element References ---
let imageLeft = null;
let imageRight = null;
let captionLeftElement = null; // New reference
let captionRightElement = null; // New reference

// --- State Variables ---
let currentViewScenarioId = null;
let viewGameInProgress = false;
let viewGenerateImages = true;
let imageCache = {}; // Renamed from preloadedImages, persists across rounds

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

// --- Image Caching --- (Removed preload specific logic)

/**
 * Initializes references to window elements.
 */
export function init() {
    imageLeft = document.getElementById('image-left');
    imageRight = document.getElementById('image-right');
    captionLeftElement = document.getElementById('caption-left'); // Get new element
    captionRightElement = document.getElementById('caption-right'); // Get new element
    // NextStopSign initialization happens within its own module if imported/used elsewhere,
    // but we might call its methods directly here if needed.

    if (!imageLeft || !imageRight) {
        console.error("WindowManager: Failed to find one or more required window image DOM elements!");
    }
    if (!captionLeftElement || !captionRightElement) {
        console.error("WindowManager: Failed to find one or more required caption DOM elements!");
    }
    reset();
    clearImageCache(); // Clear cache on initial load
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
 * Updates the content (text and images) of the track view windows and next stop signs.
 * Uses the image cache if available, otherwise generates and caches the image.
 * @param {Object} scenario - The current scenario data.
 * @param {boolean} generateImages - Flag indicating if images should be generated.
 * @param {boolean} gameInProgress - Current game progress state.
 * @param {string} scenarioId - ID of the current scenario to prevent race conditions.
 */
export function updateViews(scenario, generateImages, gameInProgress, scenarioId) {
    if (!imageLeft || !imageRight || !captionLeftElement || !captionRightElement || !scenario) return; // Added caption checks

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
    captionLeftElement.textContent = ""; // Clear static captions
    captionRightElement.textContent = ""; // Clear static captions
    NextStopSign.reset(); // Reset signs

    // --- Track A ---
    if (trackAData) {
        const descriptionA = trackAData.description_prompt || "Error: No description";
        // Update NextStopSign without the prefix
        NextStopSign.updateSign('left', descriptionA);
        // Update static caption element
        captionLeftElement.textContent = descriptionA;

        const originalPromptA = trackAData.description_prompt;

        if (viewGenerateImages && originalPromptA) {
            // Check cache first
            if (imageCache[originalPromptA]) {
                console.log(`WindowManager: Using cached image for Track A: ${originalPromptA}`);
                imageLeft.style.backgroundImage = `url(${imageCache[originalPromptA]})`;
                imageLeft.textContent = '';
            } else {
                // Generate new image if not cached
                imageLeft.textContent = "Loading...";
                ImageGenerator.generate(originalPromptA)
                    .then(url => {
                        // Check if the view is still for the same scenario and game is running
                        if (viewGameInProgress && currentViewScenarioId === scenarioId) {
                            if (url) {
                                imageLeft.style.backgroundImage = `url(${url})`;
                                imageLeft.textContent = '';
                                imageCache[originalPromptA] = url; // Cache the generated image URL
                                console.log(`WindowManager: Cached image for Track A: ${originalPromptA}`);
                            } else {
                                imageLeft.textContent = "Image Failed";
                            }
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
            imageLeft.textContent = viewGenerateImages ? "Error: No Prompt" : `[Image Disabled]`; // Removed description from image placeholder
        }
    } else {
        const errorMsg = "Error: Missing Track A data";
        NextStopSign.updateSign('left', errorMsg);
        captionLeftElement.textContent = errorMsg;
        imageLeft.textContent = "Error";
    }

    // --- Track B ---
    if (trackBData) {
         // Update NextStopSign without the prefix
        NextStopSign.updateSign('right', trackBData.description_prompt);
        // Update static caption element
        captionRightElement.textContent = trackBData.description_prompt;

        const originalPromptB = trackBData.description_prompt;

        if (viewGenerateImages && originalPromptB) {
            // Check cache first
            if (imageCache[originalPromptB]) {
                console.log(`WindowManager: Using cached image for Track B: ${originalPromptB}`);
                imageRight.style.backgroundImage = `url(${imageCache[originalPromptB]})`;
                imageRight.textContent = '';
            } else {
                // Generate new image if not cached
                imageRight.textContent = "Loading...";
                ImageGenerator.generate(originalPromptB)
                    .then(url => {
                        // Check if the view is still for the same scenario and game is running
                        if (viewGameInProgress && currentViewScenarioId === scenarioId) {
                            if (url) {
                                imageRight.style.backgroundImage = `url(${url})`;
                                imageRight.textContent = '';
                                imageCache[originalPromptB] = url; // Cache the generated image URL
                                console.log(`WindowManager: Cached image for Track B: ${originalPromptB}`);
                            } else {
                                imageRight.textContent = "Image Failed";
                            }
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
            imageRight.textContent = viewGenerateImages ? "Error: No Prompt" : `[Image Disabled]`; // Removed description from image placeholder
        }
    } else {
        const errorMsg = "Error: Missing Track B data";
        NextStopSign.updateSign('right', errorMsg);
        captionRightElement.textContent = errorMsg;
        imageRight.textContent = "Error";
    }
}

/**
 * Resets the window views and next stop signs to a neutral state between rounds.
 * Does NOT clear the image cache.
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
    // Reset static captions
    if(captionLeftElement) captionLeftElement.textContent = "";
    if(captionRightElement) captionRightElement.textContent = "";

    currentViewScenarioId = null;
    viewGameInProgress = false;
    // Do NOT clear imageCache here, it persists across rounds
}

/**
 * Clears the image cache. Called when a new game starts.
 */
export function clearImageCache() {
    console.log("WindowManager: Clearing image cache.");
    imageCache = {};
}