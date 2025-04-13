import { config } from 'config';

let timerInterval = null;
let timeLeft = 0;
let timerCallback = null;
let switchCallback = null;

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

function updateTimerDisplay() {
    if (timerDisplay) {
        timerDisplay.textContent = timeLeft;
    }
    // Optional: Add visual urgency as time runs out
    if (timeLeft <= 5 && timerDisplay) {
        timerDisplay.style.color = '#ff0000'; // Intense red
        timerDisplay.style.transform = 'scale(1.1)';
    } else if(timerDisplay) {
        timerDisplay.style.color = '#ff4d4d'; // Normal red
        timerDisplay.style.transform = 'scale(1)';
    }
}

function countdown() {
    timeLeft--;
    updateTimerDisplay();
    if (timeLeft <= 0) {
        stopTimer();
        if (timerCallback) {
            timerCallback(); // Execute timeout callback
        }
    }
}

export function startTimer(duration, onTimeout) {
    stopTimer(); // Clear any existing timer
    timeLeft = duration;
    timerCallback = onTimeout;
    updateTimerDisplay();
    timerInterval = setInterval(countdown, 1000);
    switchButton.disabled = false; // Ensure button is enabled
}

export function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    if(timerDisplay) {
         timerDisplay.style.color = '#ff4d4d'; // Reset color on stop
         timerDisplay.style.transform = 'scale(1)'; // Reset scale
    }
    switchButton.disabled = true; // Disable button when timer stops/round ends
}

export function getElapsedTime() {
    // Return the actual elapsed time, not just the remaining time subtracted from duration
    // This requires tracking the start time, which is now done in main.js
    // This function might be less useful now, main.js calculates hesitationTime directly.
    // Keeping it simple: return duration - timeLeft, assuming timer wasn't stopped early by choice.
    return config.TIMER_DURATION - Math.max(0, timeLeft);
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

export function init(onSwitch) {
    switchCallback = onSwitch;
    if (switchButton) {
        switchButton.addEventListener('click', () => {
             // Determine which track the player is switching *to*
             const currentTrack = currentTrackDisplay.textContent;
             const targetTrack = (currentTrack === 'A') ? 'B' : 'A';
            if (switchCallback) {
                switchCallback(targetTrack); // Pass the track they are choosing
            }
        });
         switchButton.disabled = true; // Initially disabled until round starts
    }
    updateTimerDisplay(); // Initialize display
}