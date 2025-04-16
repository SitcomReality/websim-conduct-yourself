import { config } from 'config';
import * as TimerDisplay from 'timer_display'; // Use import map key

let timerInterval = null;
let timeLeft = config.TIMER_DURATION; // Default value, will be overwritten by startTimer
let timeoutCallback = null;
let tickCallback = null;
let switchCallback = null;
let stepOnItCallback = null; // Added callback for step on it action
let isTimerPaused = false;
let gameInProgressRef = () => false; // Reference to check game progress state

const switchButton = document.getElementById('switch-button');
const stepOnItButton = document.getElementById('step-on-it-button');
const currentTrackDisplay = document.getElementById('current-track-value');
const scoresContainer = document.getElementById('philosophy-scores-container');
const timerElement = document.getElementById('timer');
// --- New: Caption references ---
const captionLeft = document.getElementById('caption-left');
const captionRight = document.getElementById('caption-right');
// --- End New ---

function countdown() {
    if (isTimerPaused) return;

    timeLeft--;
    // Call tick callback BEFORE checking for timeout
    if (tickCallback) {
        tickCallback(timeLeft); // Pass current time left to update game logic/zoom/display
    }

    if (timeLeft <= 0) {
        // Timer reaches zero
        clearInterval(timerInterval);
        timerInterval = null;
        if (stepOnItButton) {
            stepOnItButton.disabled = true;
        }
        if (timeoutCallback) {
            timeoutCallback();
        }
    }
}

/**
 * Starts the timer.
 * @param {number} duration - The timer duration in seconds.
 * @param {Function} onTimeout - Callback when the timer runs out.
 * @param {Function} onTick - Callback on each timer tick.
 * @param {Function} checkGameProgress - Function that returns true if the game is currently in progress.
 */
export function startTimer(duration, onTimeout, onTick, checkGameProgress) {
    stopTimer(); // Clear any existing timer remnants
    isTimerPaused = false;
    timeLeft = duration;
    timeoutCallback = onTimeout;
    tickCallback = onTick;
    gameInProgressRef = checkGameProgress; // Store the function to check game state
    if (switchButton) {
        switchButton.disabled = false;
    } else {
        console.warn("Switch button not found when trying to enable it in startTimer.");
    }
    if (stepOnItButton) {
        stepOnItButton.disabled = false;
    } else {
        console.warn("Step on it button not found when trying to enable it in startTimer.");
    }

    // Reset timer display to initial state
    TimerDisplay.reset(timeLeft);

    // Initial tick call
    if (tickCallback) {
        tickCallback(timeLeft); // Call tick handler immediately for initial state (zoom + display update)
    }

    timerInterval = setInterval(countdown, 1000);
    console.log("Dashboard: Timer started with duration:", duration);
}

export function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    isTimerPaused = false;
    tickCallback = null;
    // Reset game progress checker to the default safe function
    gameInProgressRef = () => false;

    // Reset timer display state via TimerDisplay module
    TimerDisplay.reset(0); // Show 0 when stopped explicitly

    if (switchButton) {
        switchButton.disabled = true;
    } else {
        console.warn("Switch button not found when trying to disable it in stopTimer.");
    }
    if (stepOnItButton) {
        stepOnItButton.disabled = true;
    } else {
        console.warn("Step on it button not found when trying to disable it in stopTimer.");
    }
    console.log("Dashboard: Timer stopped.");
}

export function pauseTimer() {
    if (timerInterval && !isTimerPaused) {
        isTimerPaused = true;
        TimerDisplay.setPaused(true); // Update display state
        console.log("Dashboard: Timer paused.");
    }
}

export function resumeTimer() {
    if (timerInterval && isTimerPaused) {
        isTimerPaused = false;
        TimerDisplay.setPaused(false); // Update display state
        console.log("Dashboard: Timer resumed.");
    }
}

export function getTimeLeft() {
    return timeLeft;
}

export function updateCurrentTrack(trackId) {
    if (currentTrackDisplay) {
        currentTrackDisplay.textContent = trackId;
    }
}

/**
 * Updates the score display area dynamically.
 * Creates score elements if they don't exist.
 * @param {Object} scores - The current scores object from PlayerState.
 */
export function updateScoreDisplay(scores) {
    if (!scoresContainer) {
        console.error("Scores container not found!");
        return;
    }

    // Iterate through the scores received
    for (const philosophy in scores) {
        const scoreValue = scores[philosophy];
        const elementId = `score-${philosophy.toLowerCase().replace(/ /g, '_')}`; // Create a safe ID
        let scoreElement = document.getElementById(elementId);

        // If the element doesn't exist, create it
        if (!scoreElement) {
            const scoreItemDiv = document.createElement('div');
            scoreItemDiv.classList.add('score-item');

            // Format the philosophy name (e.g., 'deep_ecology' -> 'Deep Ecology')
            const displayName = philosophy.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

            scoreItemDiv.textContent = `${displayName}: `; // Add label text

            scoreElement = document.createElement('span');
            scoreElement.id = elementId;
            scoreItemDiv.appendChild(scoreElement); // Append the span to the div
            scoresContainer.appendChild(scoreItemDiv); // Append the div to the container
            console.log(`Created score display for: ${philosophy}`);
        }

        // Update the score value
        scoreElement.textContent = scoreValue.toFixed(0); // Display rounded score
    }
}

/**
 * Logic for the "Step On It" button action. Reduces timer to 1 second.
 */
function performStepOnIt() {
     // Check if the game is actually in progress using the reference function
     // Also verify that gameInProgressRef is actually a function before calling it
    if (typeof gameInProgressRef !== 'function' || !gameInProgressRef() || !timerInterval || timeLeft <= 1) {
        console.log("Step on it: ignored (game not in progress, timer not running, or less than 1s remaining).");
        if (typeof gameInProgressRef !== 'function') {
            console.error("Step on it: gameInProgressRef is not a function!");
        }
        return;
    }

    console.log(`Step on it: Reducing timer from ${timeLeft}s to 1s.`);
    timeLeft = 1; // Set time to 1 second

    // Immediately trigger the tick callback to update zoom/perspective AND display
    if (tickCallback) {
        tickCallback(timeLeft);
    }

    if (stepOnItButton) {
        stepOnItButton.disabled = true; // Disable button after use
    }
}

// Internal handler for the button click
function handleStepOnItClick() {
    performStepOnIt();
}

// --- New: Caption Click Handlers ---
function handleCaptionClick(targetTrack) {
    console.log(`Caption clicked for track ${targetTrack}.`);
    if (switchCallback && typeof gameInProgressRef === 'function' && gameInProgressRef()) {
        // Call the existing switchCallback, it should handle the logic
        // of checking if the game is active and if the track is different.
        switchCallback(targetTrack);
    } else {
        console.log("Ignoring caption click (no switch callback, game not in progress, or ref missing).");
    }
}
// --- End New ---

// Exported function for programmatic triggering (e.g., Keanu Mode)
export function triggerStepOnIt() {
    console.log("Dashboard: Programmatically triggering Step On It.");
    performStepOnIt();
}

export function init(onSwitch) {
    switchCallback = onSwitch;
    // Initialize the timer display module, passing the element reference
    TimerDisplay.init(timerElement, config.TIMER_DURATION);

    if (switchButton) {
        switchButton.addEventListener('click', () => {
             // Check if game is running before allowing switch
             if (typeof gameInProgressRef === 'function' && gameInProgressRef()) {
                 const currentTrack = currentTrackDisplay?.textContent || 'A';
                 const targetTrack = (currentTrack === 'A') ? 'B' : 'A';
                 console.log(`Switch button clicked. Current: ${currentTrack}, Requesting switch to: ${targetTrack}`);
                 if (switchCallback) {
                     switchCallback(targetTrack);
                 }
             } else {
                 console.log("Switch button clicked, but game not in progress.");
             }
        });
         switchButton.disabled = true;
         console.log("Dashboard initialized, switch button initially disabled.");
    } else {
        console.error("Switch button not found during dashboard initialization!");
    }

    if (stepOnItButton) {
        stepOnItButton.addEventListener('click', handleStepOnItClick);
        stepOnItButton.disabled = true;
        console.log("Dashboard initialized, step on it button initially disabled.");
    } else {
        console.error("Step on it button not found during dashboard initialization!");
    }

    // --- New: Add listeners for captions ---
    if (captionLeft) {
        captionLeft.addEventListener('click', () => handleCaptionClick('A'));
        console.log("Dashboard initialized, click listener added to left caption.");
    } else {
        console.error("Left caption panel not found during dashboard initialization!");
    }

    if (captionRight) {
        captionRight.addEventListener('click', () => handleCaptionClick('B'));
         console.log("Dashboard initialized, click listener added to right caption.");
    } else {
        console.error("Right caption panel not found during dashboard initialization!");
    }
    // --- End New ---

     if (scoresContainer) {
        scoresContainer.innerHTML = '';
     } else {
         console.error("Scores container not found during dashboard initialization!");
     }
    TimerDisplay.reset(config.TIMER_DURATION); // Ensure initial display is set via new module
    gameInProgressRef = () => false; // Ensure it's reset to a safe default function on init
}