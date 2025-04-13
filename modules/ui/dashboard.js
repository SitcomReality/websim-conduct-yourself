import { config } from 'config';

let timerInterval = null;
let timeLeft = config.TIMER_DURATION; // Initialize with config value
let timeoutCallback = null; // Renamed from timerCallback for clarity
let tickCallback = null; // Callback for each timer tick
let switchCallback = null; // Will point to main.js:switchActiveTrack

const timerDisplay = document.getElementById('timer');
const switchButton = document.getElementById('switch-button');
const currentTrackDisplay = document.getElementById('current-track-value');
const scoreDisplays = {
    utilitarianism: document.getElementById('score-utilitarianism'),
    deontology: document.getElementById('score-deontology'),
    egoism: document.getElementById('score-egoism'),
    nihilism: document.getElementById('score-nihilism'),
    deep_ecology: document.getElementById('score-deep_ecology'),
    stoicism: document.getElementById('score-stoicism'),
    absurdism: document.getElementById('score-absurdism'),
};

// Modified to accept an optional value for initialization
export function updateTimerDisplay(value = timeLeft) {
    if (timerDisplay) {
        // Ensure displayed value doesn't go below 0
        const displayValue = Math.max(0, value);
        timerDisplay.textContent = displayValue;
    }
    // Optional: Add visual urgency as time runs out
    if (value <= 5 && timerDisplay) {
        timerDisplay.style.color = '#ff0000'; // Intense red
        timerDisplay.style.transform = 'scale(1.1)';
    } else if(timerDisplay) {
        timerDisplay.style.color = '#ff4d4d'; // Normal red
        timerDisplay.style.transform = 'scale(1)';
    }
}

function countdown() {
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
        if (timeoutCallback) {
            timeoutCallback(); // Execute timeout callback (main.js:handleTimeout)
        }
    }
}

export function startTimer(duration, onTimeout, onTick) {
    stopTimer(); // Clear any existing timer remnants (if any)
    timeLeft = duration;
    timeoutCallback = onTimeout;
    tickCallback = onTick; // Store the tick callback
    if (switchButton) {
        switchButton.disabled = false; // Enable switching when round starts
    } else {
        console.warn("Switch button not found when trying to enable it in startTimer.");
    }
    // Initial display and tick call
    updateTimerDisplay(timeLeft); // Display initial time immediately
    if (tickCallback) {
        tickCallback(timeLeft); // Call tick handler immediately for initial state (e.g., zoom)
    }

    timerInterval = setInterval(countdown, 1000);
    console.log("Timer started with duration:", duration);
}

export function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    tickCallback = null; // Clear tick callback on stop
    // timeoutCallback is not cleared here, it's used by handleTimeout
    if(timerDisplay) {
         timerDisplay.style.color = '#ff4d4d'; // Reset color on stop
         timerDisplay.style.transform = 'scale(1)'; // Reset scale
    }
    if (switchButton) {
        switchButton.disabled = true; // Disable button when timer stops/round ends
    } else {
        console.warn("Switch button not found when trying to disable it in stopTimer.");
    }
    console.log("Timer stopped.");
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

export function updateScoreDisplay(scores) {
    for (const philosophy in scores) {
        if (scoreDisplays[philosophy]) {
            scoreDisplays[philosophy].textContent = scores[philosophy].toFixed(0); // Display rounded score
        }
    }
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
     if (timerDisplay) {
        timerDisplay.textContent = config.TIMER_DURATION; // Show initial duration
     } else {
        console.error("Timer display not found during dashboard initialization!");
     }
    updateTimerDisplay(config.TIMER_DURATION); // Ensure initial display is set
}