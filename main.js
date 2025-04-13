import { config } from 'config';
import * as Dashboard from 'dashboard';
import * as Effects from 'effects';
import * as PlayerState from 'player_state';
import * as ScenarioGenerator from 'scenario_generator';
// import * as ImageGenerator from 'image_generator'; // Import when ready to use
// import * as PhilosophyEngine from './modules/game_logic/philosophy_engine.js'; // Import when ready

console.log("Conduct Yourself - Initializing Game...");

let currentScenario = null;
let playerChoice = null; // 'A', 'B', or null (if timer runs out)
let activeTrack = config.INITIAL_TRACK === 'RANDOM' ? (Math.random() < 0.5 ? 'A' : 'B') : config.INITIAL_TRACK;
let gameInProgress = false;

function updateTrackImages(scenario) {
    const imageA = document.getElementById('image-a');
    const imageB = document.getElementById('image-b');
    const descA = document.getElementById('desc-a');
    const descB = document.getElementById('desc-b');

    // Placeholder: Use descriptions for now
    imageA.textContent = scenario.track_a.description_prompt;
    imageA.style.backgroundImage = 'none'; // Reset background image
    descA.textContent = scenario.track_a.description_prompt;

    imageB.textContent = scenario.track_b.description_prompt;
    imageB.style.backgroundImage = 'none'; // Reset background image
    descB.textContent = scenario.track_b.description_prompt;

    // TODO: Integrate ImageGenerator.generate(prompt) here
    // Example:
    // ImageGenerator.generate(scenario.track_a.description_prompt).then(url => {
    //     imageA.style.backgroundImage = `url(${url})`;
    //     imageA.textContent = ''; // Clear placeholder text
    // });
    // ImageGenerator.generate(scenario.track_b.description_prompt).then(url => {
    //     imageB.style.backgroundImage = `url(${url})`;
    //     imageB.textContent = ''; // Clear placeholder text
    // });
}

function handlePlayerChoice(chosenTrackId) {
    if (!gameInProgress) return;
    console.log(`Player chose track: ${chosenTrackId}`);
    playerChoice = chosenTrackId;
    Dashboard.stopTimer();
    endRound();
}

function handleTimeout() {
    if (!gameInProgress) return;
    console.log("Time ran out!");
    playerChoice = null; // Indicate timeout
    endRound();
}

function startRound() {
    console.log("Starting new round...");
    gameInProgress = true;
    playerChoice = null;
    currentScenario = ScenarioGenerator.getNextScenario(PlayerState.getScores()); // Pass scores for adaptive difficulty later

    // Determine default track for this round
    // For now, just sticks to the previously chosen/assigned track
    const defaultTrack = activeTrack;
    console.log(`Starting on track: ${defaultTrack}`);
    Dashboard.updateCurrentTrack(defaultTrack);

    updateTrackImages(currentScenario);

    Dashboard.startTimer(config.TIMER_DURATION, handleTimeout);
}

function endRound() {
    if (!gameInProgress) return;
    gameInProgress = false;
    console.log("Ending round...");

    const chosenTrackId = playerChoice || activeTrack; // If timeout, the chosen track is the active one
    const impactedTrack = (chosenTrackId === 'A') ? currentScenario.track_a : currentScenario.track_b;
    const sparedTrack = (chosenTrackId === 'A') ? currentScenario.track_b : currentScenario.track_a;

    console.log(`Impact on Track ${chosenTrackId}:`, impactedTrack);
    console.log(`Spared Track ${chosenTrackId === 'A' ? 'B' : 'A'}:`, sparedTrack);

    // TODO: Calculate score updates using PhilosophyEngine
    // PhilosophyEngine.updateScores(playerChoice, chosenTrackId, activeTrack, currentScenario, Dashboard.getElapsedTime());
    // PlayerState.updateScores(calculatedScores);
    // Dashboard.updateScoreDisplay(PlayerState.getScores());

    // Update the active track for the next round
    activeTrack = chosenTrackId;

    // Visual Effects
    Effects.triggerSplat();
    setTimeout(() => {
        Effects.triggerWipe(() => {
            // Start next round after wipe animation completes
            setTimeout(startRound, 500); // Small delay before next round
        });
    }, 300); // Delay splat before wiping
}

document.addEventListener('DOMContentLoaded', () => {
    const switchButton = document.getElementById('switch-button');
    const timerDisplay = document.getElementById('timer');
    const splatEffect = document.getElementById('splat-effect');

    if (switchButton) {
        switchButton.addEventListener('click', () => {
            console.log('Switch button clicked!');
            // Placeholder: Trigger splat effect for demonstration
            splatEffect.classList.add('visible');
            setTimeout(() => {
                splatEffect.classList.remove('visible');
            }, 500); // Hide splat after half a second
            // Placeholder: Simulate timer reset
            timerDisplay.textContent = '30';
        });
    }

    Dashboard.init(handlePlayerChoice); // Pass the choice handler
    PlayerState.init(); // Initialize player state
    Dashboard.updateScoreDisplay(PlayerState.getScores()); // Show initial scores
    // TODO: Add intro sequence or start screen

    // Kick off the first round
    setTimeout(startRound, 1000); // Start after a short delay
});