import { config } from 'config';
import * as Dashboard from 'dashboard';
import * as Effects from 'effects';
import * as PlayerState from 'player_state';
import * as ScenarioGenerator from 'scenario_generator';
import * as ImageGenerator from 'image_generator'; 
import * as PhilosophyEngine from './modules/game_logic/philosophy_engine.js'; 

console.log("Conduct Yourself - Initializing Game...");

let currentScenario = null;
let playerChoice = null; 
let initialTrackSetting = config.INITIAL_TRACK;
let activeTrack = initialTrackSetting === 'RANDOM' ? (Math.random() < 0.5 ? 'A' : 'B') : initialTrackSetting;

let gameInProgress = false;
let roundStartTime = 0; 

function updateTrackImages(scenario) {
    const imageA = document.getElementById('image-a');
    const imageB = document.getElementById('image-b');
    const descA = document.getElementById('desc-a');
    const descB = document.getElementById('desc-b');

    descA.textContent = scenario.track_a.description_prompt;
    descB.textContent = scenario.track_b.description_prompt;

    imageA.textContent = "Generating...";
    imageA.style.backgroundImage = 'none';
    imageB.textContent = "Generating...";
    imageB.style.backgroundImage = 'none';

    ImageGenerator.generate(scenario.track_a.description_prompt)
      .then(url => {
          if (url) {
              imageA.style.backgroundImage = `url(${url})`;
              imageA.textContent = ''; 
          } else {
              imageA.textContent = "Image Failed"; 
          }
      })
      .catch(error => {
           console.error("Error generating image A:", error);
           imageA.textContent = "Image Error";
      });

    ImageGenerator.generate(scenario.track_b.description_prompt)
      .then(url => {
          if (url) {
              imageB.style.backgroundImage = `url(${url})`;
              imageB.textContent = ''; 
          } else {
               imageB.textContent = "Image Failed"; 
          }
      })
      .catch(error => {
           console.error("Error generating image B:", error);
           imageB.textContent = "Image Error";
      });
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
    playerChoice = null; 
    Dashboard.stopTimer(); 
    endRound();
}

function startRound() {
    console.log("Starting new round...");
    gameInProgress = true;
    playerChoice = null;
    Effects.resetWiper(); 
    currentScenario = ScenarioGenerator.getNextScenario(PlayerState.getScores()); 

    console.log(`Starting on track: ${activeTrack}`);
    Dashboard.updateCurrentTrack(activeTrack);

    updateTrackImages(currentScenario);

    roundStartTime = Date.now(); 
    Dashboard.startTimer(config.TIMER_DURATION, handleTimeout);
}

function endRound() {
    if (!gameInProgress) return;
    gameInProgress = false;
    console.log("Ending round...");

    const hesitationTime = (Date.now() - roundStartTime) / 1000; 
    const chosenTrackId = playerChoice !== null ? playerChoice : activeTrack; 
    const didSwitch = playerChoice !== null && playerChoice !== activeTrack; 
    const timerRanOut = playerChoice === null;

    const impactedTrackData = (chosenTrackId === 'A') ? currentScenario.track_a : currentScenario.track_b;
    const sparedTrackData = (chosenTrackId === 'A') ? currentScenario.track_b : currentScenario.track_a;

    console.log(`Impact on Track ${chosenTrackId}:`, impactedTrackData);
    console.log(`Spared Track ${chosenTrackId === 'A' ? 'B' : 'A'}:`, sparedTrackData);

    const scoreChanges = PhilosophyEngine.updateScores(
        playerChoice,
        chosenTrackId,
        activeTrack, 
        currentScenario,
        hesitationTime,
        didSwitch,
        timerRanOut
    );
    PlayerState.updateScores(scoreChanges);
    Dashboard.updateScoreDisplay(PlayerState.getScores());

    activeTrack = chosenTrackId;

    Effects.triggerSplat();
    setTimeout(() => {
        Effects.triggerWipe(() => {
            setTimeout(startRound, 500); 
        });
    }, 300); 
}

document.addEventListener('DOMContentLoaded', () => {
    Dashboard.init(handlePlayerChoice); 
    PlayerState.init(); 
    Dashboard.updateScoreDisplay(PlayerState.getScores()); 

    setTimeout(startRound, 1000); 
});