// Manages the content and appearance of the left and right window views.

import * as ImageGenerator from '../ai/image_generator.js';
import * as NextStopSign from 'next_stop_sign'; // Keep import if needed for direct calls

// --- DOM Element References ---
let imageLeft = null;
let imageRight = null;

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

// --- Image Caching ---

/**
 * Generates an image URL if needed and caches it.
 * Returns the cached URL if available.
 * @param {string} prompt - The image generation prompt.
 * @returns {Promise<string|null>} - The image URL or null.
 */
export async function generateAndCacheImage(prompt) {
    if (!prompt) return null;
    if (imageCache[prompt]) {
        console.log(`WindowManager: Using cached image for: ${prompt}`);
        return imageCache[prompt];
    }
    console.log(`WindowManager: Generating image for: ${prompt}`);
    const url = await ImageGenerator.generate(prompt);
    if (url) {
        imageCache[prompt] = url;
        console.log(`WindowManager: Cached image for: ${prompt}`);
    }
    return url;
}

/**
 * Initializes references to window elements.
 */
export function init() {
    imageLeft = document.getElementById('image-left');
    imageRight = document.getElementById('image-right');
    // NextStopSign initialization happens within its own module

    if (!imageLeft || !imageRight) {
        console.error("WindowManager: Failed to find one or more required window image DOM elements!");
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
    if (!imageLeft || !imageRight || totalDuration <= 0) return; // Added check for totalDuration > 0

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
 * Updates the content (text and images) of the track view windows.
 * Uses the image cache if available, otherwise shows loading/error states.
 * Assumes images have been preloaded/cached via `generateAndCacheImage`.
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
    // Sign updates are handled separately by ViewManager coordinating with NextStopSign module

    // --- Track A ---
    if (trackAData) {
        const originalPromptA = trackAData.description_prompt;
        if (viewGenerateImages && originalPromptA) {
            const cachedUrl = imageCache[originalPromptA];
            if (cachedUrl) {
                imageLeft.style.backgroundImage = `url(${cachedUrl})`;
                imageLeft.textContent = '';
            } else {
                // Image wasn't cached (or failed during preload) - show appropriate state
                imageLeft.textContent = "Image Unavailable"; // Or "Loading Failed"
                console.warn(`WindowManager: Image not found in cache for Track A: ${originalPromptA}`);
            }
        } else {
            imageLeft.textContent = viewGenerateImages ? "Error: No Prompt" : `[Image Disabled]\n${originalPromptA || 'No Prompt'}`;
        }
    } else {
        imageLeft.textContent = "Error: Missing Track A data";
    }

    // --- Track B ---
    if (trackBData) {
        const originalPromptB = trackBData.description_prompt;
        if (viewGenerateImages && originalPromptB) {
            const cachedUrl = imageCache[originalPromptB];
            if (cachedUrl) {
                imageRight.style.backgroundImage = `url(${cachedUrl})`;
                imageRight.textContent = '';
            } else {
                 // Image wasn't cached (or failed during preload)
                imageRight.textContent = "Image Unavailable";
                console.warn(`WindowManager: Image not found in cache for Track B: ${originalPromptB}`);
            }
        } else {
            imageRight.textContent = viewGenerateImages ? "Error: No Prompt" : `[Image Disabled]\n${originalPromptB || 'No Prompt'}`;
        }
    } else {
        imageRight.textContent = "Error: Missing Track B data";
    }
}

/**
 * Resets the window views to a neutral state between rounds.
 * Does NOT clear the image cache.
 */
export function reset() {
    resetWindowStyles(imageLeft);
    resetWindowStyles(imageRight);
    // NextStopSign.reset(); // Resetting signs is handled by ViewManager/NextStopSign module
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
    // Do NOT clear imageCache here, it persists across rounds
}

/**
 * Clears the image cache. Called when a new game starts.
 */
export function clearImageCache() {
    console.log("WindowManager: Clearing image cache.");
    imageCache = {};
}