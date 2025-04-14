import { config } from 'config';

let timerInterval = null;
let timeLeft = config.TIMER_DURATION; // Initialize with config value
let timeoutCallback = null; // Renamed from timerCallback for clarity
let tickCallback = null; // Callback for each timer tick
let switchCallback = null; // Will point to main.js:switchActiveTrack
let isTimerPaused = false; // Added pause state flag for timer

const timerDisplay = document.getElementById('timer');
const switchButton = document.getElementById('switch-button');
const stepOnItButton = document.getElementById('step-on-it-button'); // Get the new button
const currentTrackDisplay = document.getElementById('current-track-value');
const scoresContainer = document.getElementById('philosophy-scores-container'); // Container for scores

// Modified to accept an optional value for initialization
export function updateTimerDisplay(value = timeLeft) {
    if (timerDisplay) {
        // Ensure displayed value doesn't go below 0
        const displayValue = Math.max(0, value);
        timerDisplay.textContent = displayValue;

        // Optional: Add visual urgency as time runs out - using class now
        if (value <= 5) {
            timerDisplay.classList.add('low-time'); // Add class for styling low time
        } else {
            timerDisplay.classList.remove('low-time'); // Remove class otherwise
        }
    }
}

function countdown() {
    if (isTimerPaused) return; // Do nothing if paused

    timeLeft--;
    // Call tick callback BEFORE checking for timeout
    if (tickCallback) {
        tickCallback(timeLeft); // Pass current time left
    }

    // updateTimerDisplay is now called by tickCallback in main.js

    if (timeLeft <= 0) {
        // Timer reaches zero
        clearInterval(timerInterval); // Stop interval first
        timerInterval = null;
        if (stepOnItButton) {
            stepOnItButton.disabled = true; // Ensure disabled when timer hits 0 naturally
        }
        if (timeoutCallback) {
            timeoutCallback(); // Execute timeout callback (main.js:handleTimeout)
        }
    }
}

export function startTimer(duration, onTimeout, onTick) {
    stopTimer(); // Clear any existing timer remnants (if any)
    isTimerPaused = false; // Ensure timer starts unpaused
    timeLeft = duration;
    timeoutCallback = onTimeout;
    tickCallback = onTick; // Store the tick callback
    if (switchButton) {
        switchButton.disabled = false; // Enable switching when round starts
    } else {
        console.warn("Switch button not found when trying to enable it in startTimer.");
    }
    if (stepOnItButton) {
        stepOnItButton.disabled = false; // Enable step on it button
    } else {
        console.warn("Step on it button not found when trying to enable it in startTimer.");
    }
    // Initial display and tick call
    updateTimerDisplay(timeLeft); // Display initial time immediately
    if (tickCallback) {
        tickCallback(timeLeft); // Call tick handler immediately for initial state (e.g., zoom)
    }

    timerInterval = setInterval(countdown, 1000);
    console.log("Dashboard: Timer started with duration:", duration);
}

export function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    isTimerPaused = false; // Ensure timer is not paused when stopped
    tickCallback = null; // Clear tick callback on stop
    // timeoutCallback is not cleared here, it's used by handleTimeout
    if(timerDisplay) {
        timerDisplay.classList.remove('low-time'); // Reset visual state on stop
    }
    if (switchButton) {
        switchButton.disabled = true; // Disable button when timer stops/round ends
    } else {
        console.warn("Switch button not found when trying to disable it in stopTimer.");
    }
    if (stepOnItButton) {
        stepOnItButton.disabled = true; // Disable step on it button too
    } else {
        console.warn("Step on it button not found when trying to disable it in stopTimer.");
    }
    console.log("Dashboard: Timer stopped.");
}

// Function to pause the timer
export function pauseTimer() {
    if (timerInterval && !isTimerPaused) {
        isTimerPaused = true;
        console.log("Dashboard: Timer paused.");
        // Optionally visually indicate pause (e.g., change timer color)
        if(timerDisplay) timerDisplay.classList.add('paused');
    }
}

// Function to resume the timer
export function resumeTimer() {
    if (timerInterval && isTimerPaused) {
        isTimerPaused = false;
        console.log("Dashboard: Timer resumed.");
        // Remove pause indication
        if(timerDisplay) timerDisplay.classList.remove('paused');
    }
}

// New function to get the current time left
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

    // Optional: Remove score elements from the DOM if they are no longer in the scores object
    // (Not strictly necessary if scores only ever increase or stay)
    // const existingScoreItems = scoresContainer.querySelectorAll('.score-item span');
    // existingScoreItems.forEach(span => {
    //     const philosophyKey = span.id.replace('score-', '').replace(/_/g, ' '); // Derive key from ID
    //     if (!scores.hasOwnProperty(philosophyKey) && !scores.hasOwnProperty(span.id.replace('score-', ''))) { // Check original and transformed key
    //         span.parentElement.remove();
    //         console.log(`Removed score display for: ${span.id.replace('score-', '')}`);
    //     }
    // });
}

// New function to handle "Step on it" button click
function handleStepOnIt() {
    if (!timerInterval || timeLeft <= 1) {
        console.log("Step on it: ignored (timer not running or less than 1s remaining).");
        return; // Do nothing if timer isn't running or time is already 1s or less
    }

    console.log(`Step on it: Reducing timer from ${timeLeft}s to 1s.`);
    timeLeft = 1; // Set time to 1 second

    // Immediately update the timer display
    updateTimerDisplay(timeLeft);

    // Immediately trigger the tick callback to update zoom/perspective
    if (tickCallback) {
        tickCallback(timeLeft);
    }

    // Disable the button after use for this round
    if (stepOnItButton) {
        stepOnItButton.disabled = true;
    }

    // The existing interval will handle the final countdown from 1 to 0
}

export function init(onSwitch) { // onSwitch is main.js:switchActiveTrack
    switchCallback = onSwitch;
    if (switchButton) {
        switchButton.addEventListener('click', () => {
             // Determine which track the player wants to switch *to*
             const currentTrack = currentTrackDisplay?.textContent || 'A'; // Get current track
             const targetTrack = (currentTrack === 'A') ? 'B' : 'A'; // Calculate the other track
            console.log(`Switch button clicked. Current: ${currentTrack}, Requesting switch to: ${targetTrack}`);
            if (switchCallback) {
                // Call the main logic handler, passing the INTENDED target track
                switchCallback(targetTrack);
            }
        });
         switchButton.disabled = true; // Initially disabled until round starts via startTimer
         console.log("Dashboard initialized, switch button initially disabled.");
    } else {
        console.error("Switch button not found during dashboard initialization!");
    }

    // Add event listener for the new button
    if (stepOnItButton) {
        stepOnItButton.addEventListener('click', handleStepOnIt);
        stepOnItButton.disabled = true; // Also initially disabled
        console.log("Dashboard initialized, step on it button initially disabled.");
    } else {
        console.error("Step on it button not found during dashboard initialization!");
    }

     if (timerDisplay) {
        timerDisplay.textContent = config.TIMER_DURATION; // Show initial duration
        timerDisplay.classList.remove('low-time'); // Ensure urgency class is removed initially
     } else {
        console.error("Timer display not found during dashboard initialization!");
     }
     // Clear any stale scores from previous page loads (if any were hardcoded in HTML)
     if (scoresContainer) {
        scoresContainer.innerHTML = '';
     } else {
         console.error("Scores container not found during dashboard initialization!");
     }
    updateTimerDisplay(config.TIMER_DURATION); // Ensure initial display is set
}