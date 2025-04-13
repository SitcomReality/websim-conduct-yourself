// Manages the content and appearance of the left and right window views.

import * as ImageGenerator from '../ai/image_generator.js';

// --- DOM Element References ---
let imageLeft = null;
let imageRight = null;
let descLeft = null;
let descRight = null;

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
    descLeft = document.getElementById('desc-left');
    descRight = document.getElementById('desc-right');

    if (!imageLeft || !imageRight || !descLeft || !descRight) {
        console.error("WindowManager: Failed to find one or more required window DOM elements!");
    }
    reset(); // Set initial state
}

/**
 * Updates the zoom/perspective effect on the window images based on time remaining.
 * @param {number} timeLeft - Time remaining in the current round.
 * @param {number} totalDuration - Total duration of the round timer.
 * @param {string} activeTrack - The track the trolley is heading towards ('A' or 'B').
 */
export function updateZoom(timeLeft, totalDuration, activeTrack) {
    if (!imageLeft || !imageRight) return;

    // Calculate progress (0 = start, 1 = end)
    const clampedTimeLeft = Math.max(0, timeLeft); // Ensure time doesn't go negative
    const progress = 1 - (clampedTimeLeft / totalDuration);

    // Define scaling factors - adjust these multipliers for desired effect intensity
    const baseScale = 1.0;          // Starting scale
    const maxActiveScale = 20.0;    // Final scale for the front window (was 20)
    const maxSideScale = 10.0;      // Final vertical/base scale for the side window (was 10)
    const maxSideStretch = 10.0;     // Additional horizontal stretch factor for the side window (was 9, now total 10*10 = 100x width?)

    const activeScale = baseScale + progress * (maxActiveScale - baseScale);
    const sideScale = baseScale + progress * (maxSideScale - baseScale);
    const sideStretchFactor = 1 + progress * (maxSideStretch - 1); // Interpolate stretch factor
    const sideTransform = `scale(${sideScale * sideStretchFactor}, ${sideScale})`; // Combined scale
    const activeTransform = `scale(${activeScale})`;


    // Apply transforms based on the active track
    if (activeTrack === 'A') {
        imageLeft.style.transform = activeTransform;
        imageRight.style.transform = sideTransform;
    } else if (activeTrack === 'B') {
        imageRight.style.transform = activeTransform;
        imageLeft.style.transform = sideTransform;
    } else {
        // Reset if track is unknown (e.g., before first round)
        imageLeft.style.transform = 'scale(1)';
        imageRight.style.transform = 'scale(1)';
    }
}

/**
 * Updates the content (text and images) of the track view windows.
 * @param {Object} scenario - The current scenario data.
 * @param {boolean} generateImages - Flag indicating if images should be generated.
 * @param {boolean} gameInProgress - Current game progress state.
 * @param {string} scenarioId - ID of the current scenario to prevent race conditions.
 */
export function updateViews(scenario, generateImages, gameInProgress, scenarioId) {
     if (!imageLeft || !imageRight || !descLeft || !descRight || !scenario) return;

    currentViewScenarioId = scenarioId; // Store ID for async checks
    viewGameInProgress = gameInProgress;
    viewGenerateImages = generateImages;

    const trackAData = scenario.track_a;
    const trackBData = scenario.track_b;

    // Reset views before updating
    imageLeft.style.backgroundImage = 'none';
    imageLeft.textContent = "";
    descLeft.textContent = "";
    imageRight.style.backgroundImage = 'none';
    imageRight.textContent = "";
    descRight.textContent = "";

    // --- Update Left Window (Track A) ---
    if (trackAData) {
        descLeft.textContent = `Track A: ${trackAData.description_prompt}`;
        if (viewGenerateImages) {
            imageLeft.textContent = "Generating...";
            ImageGenerator.generate(trackAData.description_prompt)
                .then(url => {
                    // Check if the game is still in progress AND if this is still the current scenario
                    if (viewGameInProgress && currentViewScenarioId === scenarioId && url) {
                        imageLeft.style.backgroundImage = `url(${url})`;
                        imageLeft.textContent = ''; // Clear "Generating..." text
                    } else if (viewGameInProgress && currentViewScenarioId === scenarioId) {
                         imageLeft.textContent = "Image Failed"; // Show failure if URL missing
                    }
                })
                .catch(error => {
                    console.error("Error generating image for left window (Track A):", error);
                     if (viewGameInProgress && currentViewScenarioId === scenarioId) {
                        imageLeft.textContent = "Image Error"; // Show error message
                    }
                });
        } else {
            // Display text fallback if image generation is disabled
            imageLeft.textContent = `[Image Disabled]\n${trackAData.description_prompt}`;
        }
    } else {
        descLeft.textContent = "Error: Missing Track A data";
        imageLeft.textContent = "Error";
    }

    // --- Update Right Window (Track B) ---
    if (trackBData) {
        descRight.textContent = `Track B: ${trackBData.description_prompt}`;
         if (viewGenerateImages) {
            imageRight.textContent = "Generating...";
            ImageGenerator.generate(trackBData.description_prompt)
                .then(url => {
                    // Check if the game is still in progress AND if this is still the current scenario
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
        descRight.textContent = "Error: Missing Track B data";
        imageRight.textContent = "Error";
    }
}

/**
 * Resets the window views to a neutral state (no content, no zoom).
 */
export function reset() {
    // Reset zoom
    if (imageLeft) imageLeft.style.transform = 'scale(1)';
    if (imageRight) imageRight.style.transform = 'scale(1)';
    // Reset descriptions and image placeholders
    if(descLeft) descLeft.textContent = "";
    if(descRight) descRight.textContent = "";
    if(imageLeft) {
        imageLeft.textContent = "";
        imageLeft.style.backgroundImage = "none";
    }
     if(imageRight) {
        imageRight.textContent = "";
        imageRight.style.backgroundImage = "none";
    }
    // Reset state variables used for async checks
    currentViewScenarioId = null;
    viewGameInProgress = false;
    // viewGenerateImages should persist based on initial setting, not reset here
}